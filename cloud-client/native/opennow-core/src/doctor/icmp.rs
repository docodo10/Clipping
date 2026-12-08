//! Fork: the ping the network doctor sends to the home router.
//!
//! A plain ICMP echo, the same thing the `ping` command sends. Each platform
//! offers a way to send one without administrator rights: the ICMP helper of
//! Windows, and ICMP datagram sockets elsewhere.

use std::net::Ipv4Addr;
use std::time::Duration;

/// What one ping found.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Echo {
    /// The router answered after this many milliseconds.
    Answered(f32),
    /// Nothing came back in time.
    Lost,
}

/// One ping channel to one address. A lane of the doctor owns one; it is not
/// shared between threads.
pub struct Pinger(platform::Pinger);

impl Pinger {
    /// Fails when this system does not let the application send pings.
    pub fn open(target: Ipv4Addr, timeout: Duration) -> Result<Self, String> {
        platform::Pinger::open(target, timeout).map(Self)
    }

    pub fn ping(&mut self, sequence: u16) -> Echo {
        self.0.ping(sequence)
    }
}

#[cfg(windows)]
mod platform {
    use super::Echo;
    use std::ffi::c_void;
    use std::net::Ipv4Addr;
    use std::time::{Duration, Instant};
    use windows_sys::Win32::Foundation::{HANDLE, INVALID_HANDLE_VALUE};
    use windows_sys::Win32::NetworkManagement::IpHelper::{
        ICMP_ECHO_REPLY, IP_SUCCESS, IcmpCloseHandle, IcmpCreateFile, IcmpSendEcho,
    };

    const PAYLOAD: [u8; 16] = *b"network-doctor\0\0";

    /// Room for one reply, the echoed payload and, as the system asks, eight
    /// more bytes for an ICMP error. Aligned for `ICMP_ECHO_REPLY`.
    #[repr(C, align(8))]
    struct ReplyBuffer([u8; 128]);

    pub struct Pinger {
        handle: HANDLE,
        target: u32,
        timeout_ms: u32,
    }

    impl Pinger {
        pub fn open(target: Ipv4Addr, timeout: Duration) -> Result<Self, String> {
            // SAFETY: no arguments; the handle is closed in `Drop`.
            let handle = unsafe { IcmpCreateFile() };
            if handle == INVALID_HANDLE_VALUE || handle.is_null() {
                return Err("Windows did not open an ICMP channel".to_owned());
            }
            Ok(Self {
                handle,
                // The system wants the address as it sits in a packet.
                target: u32::from_ne_bytes(target.octets()),
                timeout_ms: u32::try_from(timeout.as_millis()).unwrap_or(u32::MAX),
            })
        }

        pub fn ping(&mut self, _sequence: u16) -> Echo {
            let mut reply = ReplyBuffer([0; 128]);
            let started = Instant::now();
            // SAFETY: the handle is open, the payload and the reply buffer
            // outlive the call, and the sizes passed are the real ones.
            let replies = unsafe {
                IcmpSendEcho(
                    self.handle,
                    self.target,
                    PAYLOAD.as_ptr().cast::<c_void>(),
                    PAYLOAD.len() as u16,
                    std::ptr::null(),
                    reply.0.as_mut_ptr().cast::<c_void>(),
                    reply.0.len() as u32,
                    self.timeout_ms,
                )
            };
            let elapsed = started.elapsed();
            if replies == 0 {
                return Echo::Lost;
            }
            // SAFETY: a non-zero return means the buffer starts with a reply,
            // and the buffer is aligned for it.
            let status = unsafe { (*reply.0.as_ptr().cast::<ICMP_ECHO_REPLY>()).Status };
            if status == IP_SUCCESS {
                Echo::Answered(elapsed.as_secs_f32() * 1000.0)
            } else {
                Echo::Lost
            }
        }
    }

    impl Drop for Pinger {
        fn drop(&mut self) {
            // SAFETY: the handle came from `IcmpCreateFile` and is closed once.
            unsafe { IcmpCloseHandle(self.handle) };
        }
    }
}

#[cfg(unix)]
mod platform {
    use super::Echo;
    use std::net::Ipv4Addr;
    use std::os::fd::{AsRawFd, FromRawFd, OwnedFd};
    use std::sync::atomic::{AtomicU16, Ordering};
    use std::time::{Duration, Instant};

    const ECHO_REQUEST: u8 = 8;
    const ECHO_REPLY: u8 = 0;
    const PAYLOAD: &[u8; 16] = b"network-doctor\0\0";

    /// The lanes share one process, so each takes its own identifier.
    static NEXT_IDENTIFIER: AtomicU16 = AtomicU16::new(0);

    pub struct Pinger {
        socket: OwnedFd,
        timeout: Duration,
        /// A raw socket sees every ICMP packet of the machine and keeps the
        /// identifier it was given; a datagram socket is given one by the
        /// system and only sees its own answers.
        raw: bool,
        identifier: u16,
    }

    impl Pinger {
        pub fn open(target: Ipv4Addr, timeout: Duration) -> Result<Self, String> {
            let (socket, raw) = open_socket()?;
            // SAFETY: `sockaddr_in` is plain data for which all zeroes is valid.
            let mut address: libc::sockaddr_in = unsafe { std::mem::zeroed() };
            address.sin_family = libc::AF_INET as libc::sa_family_t;
            address.sin_addr.s_addr = u32::from_ne_bytes(target.octets());
            #[cfg(any(
                target_os = "macos",
                target_os = "ios",
                target_os = "freebsd",
                target_os = "openbsd",
                target_os = "netbsd",
                target_os = "dragonfly"
            ))]
            {
                address.sin_len = std::mem::size_of::<libc::sockaddr_in>() as u8;
            }
            // SAFETY: the address is a valid `sockaddr_in` of the size given.
            let connected = unsafe {
                libc::connect(
                    socket.as_raw_fd(),
                    std::ptr::from_ref(&address).cast::<libc::sockaddr>(),
                    std::mem::size_of::<libc::sockaddr_in>() as libc::socklen_t,
                )
            };
            if connected != 0 {
                return Err(format!(
                    "Could not reach {target}: {}",
                    std::io::Error::last_os_error()
                ));
            }
            Ok(Self {
                socket,
                timeout,
                raw,
                identifier: (std::process::id() as u16)
                    .wrapping_add(NEXT_IDENTIFIER.fetch_add(1, Ordering::Relaxed)),
            })
        }

        pub fn ping(&mut self, sequence: u16) -> Echo {
            let packet = echo_request(self.identifier, sequence);
            let started = Instant::now();
            // SAFETY: the packet outlives the call and its real length is passed.
            let sent = unsafe {
                libc::send(
                    self.socket.as_raw_fd(),
                    packet.as_ptr().cast::<libc::c_void>(),
                    packet.len(),
                    0,
                )
            };
            if sent != packet.len() as isize {
                return Echo::Lost;
            }
            let mut buffer = [0_u8; 512];
            loop {
                let Some(remaining) = self.timeout.checked_sub(started.elapsed()) else {
                    return Echo::Lost;
                };
                let mut waiting = libc::pollfd {
                    fd: self.socket.as_raw_fd(),
                    events: libc::POLLIN,
                    revents: 0,
                };
                let wait_ms = i32::try_from(remaining.as_millis().max(1)).unwrap_or(i32::MAX);
                // SAFETY: one valid `pollfd` is passed with a count of one.
                if unsafe { libc::poll(&mut waiting, 1, wait_ms) } <= 0 {
                    return Echo::Lost;
                }
                // SAFETY: the buffer outlives the call and its real length is passed.
                let received = unsafe {
                    libc::recv(
                        self.socket.as_raw_fd(),
                        buffer.as_mut_ptr().cast::<libc::c_void>(),
                        buffer.len(),
                        0,
                    )
                };
                let elapsed = started.elapsed();
                if received <= 0 {
                    return Echo::Lost;
                }
                if is_answer(
                    &buffer[..received as usize],
                    sequence,
                    self.raw.then_some(self.identifier),
                ) {
                    return Echo::Answered(elapsed.as_secs_f32() * 1000.0);
                }
            }
        }
    }

    /// Opens the unprivileged kind of ICMP socket, or the raw kind when the
    /// system only offers that one.
    fn open_socket() -> Result<(OwnedFd, bool), String> {
        for (kind, raw) in [(libc::SOCK_DGRAM, false), (libc::SOCK_RAW, true)] {
            // SAFETY: plain arguments; a valid descriptor is owned right away.
            let descriptor = unsafe { libc::socket(libc::AF_INET, kind, libc::IPPROTO_ICMP) };
            if descriptor >= 0 {
                // SAFETY: the descriptor is open and owned by nothing else.
                return Ok((unsafe { OwnedFd::from_raw_fd(descriptor) }, raw));
            }
        }
        Err(format!(
            "This system does not let the application send pings: {}",
            std::io::Error::last_os_error()
        ))
    }

    pub(super) fn echo_request(identifier: u16, sequence: u16) -> [u8; 24] {
        let mut packet = [0_u8; 24];
        packet[0] = ECHO_REQUEST;
        packet[4..6].copy_from_slice(&identifier.to_be_bytes());
        packet[6..8].copy_from_slice(&sequence.to_be_bytes());
        packet[8..].copy_from_slice(PAYLOAD);
        let sum = checksum(&packet);
        packet[2..4].copy_from_slice(&sum.to_be_bytes());
        packet
    }

    /// The Internet checksum: the one's complement of the one's complement
    /// sum of the packet read as 16-bit words.
    pub(super) fn checksum(packet: &[u8]) -> u16 {
        let mut sum = 0_u32;
        for pair in packet.chunks(2) {
            sum += u32::from(u16::from_be_bytes([pair[0], *pair.get(1).unwrap_or(&0)]));
        }
        while sum > 0xffff {
            sum = (sum & 0xffff) + (sum >> 16);
        }
        !(sum as u16)
    }

    /// Whether a received packet is the answer to the echo `sequence`. Some
    /// systems hand over the IP header in front of the ICMP message. A raw
    /// socket must also check the identifier, since it sees other programs'
    /// pings.
    pub(super) fn is_answer(packet: &[u8], sequence: u16, identifier: Option<u16>) -> bool {
        let message = match packet.first() {
            Some(first) if first >> 4 == 4 => {
                let header = usize::from(first & 0x0f) * 4;
                packet.get(header..).unwrap_or_default()
            }
            _ => packet,
        };
        message.len() >= 8
            && message[0] == ECHO_REPLY
            && u16::from_be_bytes([message[6], message[7]]) == sequence
            && identifier
                .is_none_or(|expected| u16::from_be_bytes([message[4], message[5]]) == expected)
    }
}

#[cfg(not(any(windows, unix)))]
mod platform {
    use super::Echo;
    use std::net::Ipv4Addr;
    use std::time::Duration;

    pub struct Pinger;

    impl Pinger {
        pub fn open(_target: Ipv4Addr, _timeout: Duration) -> Result<Self, String> {
            Err("Pings are not available on this system".to_owned())
        }

        pub fn ping(&mut self, _sequence: u16) -> Echo {
            Echo::Lost
        }
    }
}

#[cfg(test)]
mod tests {
    #[cfg(unix)]
    use super::platform::{checksum, echo_request, is_answer};
    use super::*;

    #[cfg(unix)]
    #[test]
    fn an_echo_request_carries_a_valid_checksum() {
        let packet = echo_request(0x1234, 7);
        assert_eq!(packet[0], 8, "type: echo request");
        assert_eq!(packet[1], 0, "code");
        assert_eq!(&packet[4..6], &[0x12, 0x34]);
        assert_eq!(&packet[6..8], &[0, 7]);
        // Summing a packet together with its own checksum gives zero.
        assert_eq!(checksum(&packet), 0);
    }

    #[cfg(unix)]
    #[test]
    fn the_checksum_matches_a_known_packet() {
        // The worked example of RFC 1071, section 3.
        assert_eq!(
            checksum(&[0x00, 0x01, 0xf2, 0x03, 0xf4, 0xf5, 0xf6, 0xf7]),
            !0xddf2
        );
        assert_eq!(checksum(&[0xff]), !0xff00, "an odd length is padded");
    }

    #[cfg(unix)]
    #[test]
    fn only_the_matching_reply_is_an_answer() {
        let mut reply = echo_request(0x1234, 7);
        reply[0] = 0;
        assert!(is_answer(&reply, 7, None));
        assert!(is_answer(&reply, 7, Some(0x1234)));
        assert!(!is_answer(&reply, 8, None), "another sequence");
        assert!(
            !is_answer(&reply, 7, Some(0x9999)),
            "another program's ping"
        );
        assert!(
            !is_answer(&echo_request(0x1234, 7), 7, None),
            "our own request"
        );
        assert!(!is_answer(&reply[..6], 7, None), "cut short");

        // The same reply behind a 20-byte IP header.
        let mut with_header = vec![0x45_u8];
        with_header.extend_from_slice(&[0; 19]);
        with_header.extend_from_slice(&reply);
        assert!(is_answer(&with_header, 7, Some(0x1234)));
        assert!(!is_answer(&with_header[..22], 7, None), "header only");
    }

    #[test]
    fn this_machine_answers_its_own_ping() {
        // Skipped where the system forbids pings (some containers do).
        let Ok(mut pinger) = Pinger::open(Ipv4Addr::LOCALHOST, Duration::from_millis(500)) else {
            eprintln!("pings are not permitted here; skipped");
            return;
        };
        let echoes: Vec<Echo> = (0..5).map(|sequence| pinger.ping(sequence)).collect();
        // Shown by `cargo test -- --nocapture`, to read what a system does.
        eprintln!("loopback pings: {echoes:?}");
        let answers = echoes
            .iter()
            .filter(|echo| matches!(echo, Echo::Answered(_)))
            .count();
        assert!(answers >= 4, "loopback answered {answers} of 5 pings");
    }

    #[test]
    fn a_ping_nobody_answers_is_lost_within_the_timeout() {
        // 203.0.113.0/24 is reserved for documentation: no host has such an
        // address, so on most networks nothing comes back.
        let timeout = Duration::from_millis(300);
        let Ok(mut pinger) = Pinger::open(Ipv4Addr::new(203, 0, 113, 1), timeout) else {
            eprintln!("pings are not permitted here; skipped");
            return;
        };
        let started = std::time::Instant::now();
        let echo = pinger.ping(0);
        let waited = started.elapsed();
        eprintln!("ping to a documentation address: {echo:?} after {waited:?}");
        if echo != Echo::Lost {
            eprintln!("this network answers for every address; skipped");
            return;
        }
        assert!(
            waited < timeout + Duration::from_millis(700),
            "a lost ping gave up after {waited:?}"
        );
    }
}
