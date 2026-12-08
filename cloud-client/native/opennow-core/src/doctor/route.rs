//! Fork: finds the home router and how this computer is linked to it.
//!
//! The network doctor pings the router, so it needs its address: the next hop
//! of the default route. The kind of link (Wi-Fi, cable, VPN) decides the
//! advice given when the home network turns out to be the problem.

// The lookup exists for Windows and Linux: elsewhere the link stays unknown
// and most of this file has no caller.
#![cfg_attr(not(any(windows, target_os = "linux")), allow(dead_code))]

use std::net::Ipv4Addr;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum LinkKind {
    Wifi,
    Ethernet,
    /// The traffic leaves through a tunnel: the next hop is not the router.
    Vpn,
    Cellular,
    Unknown,
}

impl LinkKind {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Wifi => "wifi",
            Self::Ethernet => "ethernet",
            Self::Vpn => "vpn",
            Self::Cellular => "cellular",
            Self::Unknown => "unknown",
        }
    }
}

/// The link the internet traffic of this computer leaves through.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Link {
    pub gateway: Option<Ipv4Addr>,
    pub kind: LinkKind,
    /// The name the system gives the adapter, such as "Wi-Fi".
    pub name: String,
    /// The speed the adapter negotiated with the router, when it says so.
    pub speed_mbps: Option<u32>,
}

impl Link {
    fn unknown() -> Self {
        Self {
            gateway: None,
            kind: LinkKind::Unknown,
            name: String::new(),
            speed_mbps: None,
        }
    }
}

/// Never fails: what cannot be found is reported as unknown.
pub fn default_link() -> Link {
    let mut link = platform::default_link().unwrap_or_else(Link::unknown);
    if link.kind == LinkKind::Vpn {
        // The next hop of a tunnel is the far end of the tunnel, not the router.
        link.gateway = None;
    }
    link
}

/// Adapter names that give a VPN away when its type says "Ethernet": the
/// usual technical words, then products whose adapters use none of them.
fn names_a_vpn(text: &str) -> bool {
    let text = text.to_ascii_lowercase();
    [
        "vpn",
        "tunnel",
        "tap-",
        "wintun",
        "wireguard",
        "pptp",
        "l2tp",
        "sstp",
        "ikev2",
        "nordlynx",
        "tailscale",
        "zerotier",
        "hamachi",
        "anyconnect",
        "pangp",
        "globalprotect",
        "fortinet",
        "netextender",
        "warp",
        "mullvad",
        "proton",
        "surfshark",
        "cyberghost",
    ]
    .iter()
    .any(|mark| text.contains(mark))
}

/// Interface types as Windows reports them: the numbers IANA assigned.
#[cfg(any(windows, test))]
mod iana {
    pub const ETHERNET: u32 = 6;
    pub const PROPRIETARY_VIRTUAL: u32 = 53;
    pub const WIFI: u32 = 71;
    pub const TUNNEL: u32 = 131;
    pub const MOBILE_GSM: u32 = 243;
    pub const MOBILE_CDMA: u32 = 244;
}

/// The kind of a Windows adapter, from its type and its two names.
#[cfg(any(windows, test))]
fn windows_kind(interface_type: u32, name: &str, description: &str) -> LinkKind {
    if names_a_vpn(name) || names_a_vpn(description) {
        return LinkKind::Vpn;
    }
    match interface_type {
        iana::WIFI => LinkKind::Wifi,
        iana::ETHERNET => LinkKind::Ethernet,
        iana::TUNNEL | iana::PROPRIETARY_VIRTUAL => LinkKind::Vpn,
        iana::MOBILE_GSM | iana::MOBILE_CDMA => LinkKind::Cellular,
        // A point-to-point link (23) is a dial-up line as often as a VPN:
        // only its name can tell.
        _ => LinkKind::Unknown,
    }
}

/// The router a Windows route goes through, when it goes through one. A
/// direct route reaches its destination without a router, which is how
/// tunnels and dial-up lines appear: Windows then fills the next hop with
/// this computer's own address, or leaves it empty.
#[cfg(any(windows, test))]
fn windows_gateway(next_hop: Ipv4Addr, direct: bool, destination: Ipv4Addr) -> Option<Ipv4Addr> {
    (!direct && !next_hop.is_unspecified() && next_hop != destination).then_some(next_hop)
}

#[cfg(windows)]
mod platform {
    use super::{Link, windows_gateway, windows_kind};
    use std::net::Ipv4Addr;
    use windows_sys::Win32::Foundation::{ERROR_BUFFER_OVERFLOW, NO_ERROR};
    use windows_sys::Win32::NetworkManagement::IpHelper::{
        GAA_FLAG_SKIP_ANYCAST, GAA_FLAG_SKIP_DNS_SERVER, GAA_FLAG_SKIP_MULTICAST,
        GAA_FLAG_SKIP_UNICAST, GetAdaptersAddresses, GetBestRoute, IP_ADAPTER_ADDRESSES_LH,
        MIB_IPFORWARDROW, MIB_IPROUTE_TYPE_DIRECT,
    };

    const AF_INET: u32 = 2;
    /// Any address on the internet: only the route to it is looked up, and
    /// nothing is sent there.
    const FAR_ADDRESS: Ipv4Addr = Ipv4Addr::new(1, 1, 1, 1);
    /// Adapters report this when they do not know their speed.
    const UNKNOWN_SPEED: u64 = u64::MAX;

    pub fn default_link() -> Option<Link> {
        // SAFETY: the row is plain data for which all zeroes is valid.
        let mut route: MIB_IPFORWARDROW = unsafe { std::mem::zeroed() };
        // SAFETY: a valid row is passed for the system to fill.
        let found =
            unsafe { GetBestRoute(u32::from_ne_bytes(FAR_ADDRESS.octets()), 0, &mut route) };
        if found != NO_ERROR {
            return None;
        }
        let next_hop = Ipv4Addr::from(route.dwForwardNextHop.to_ne_bytes());
        // SAFETY: both views of the union are the same 32-bit number.
        let direct = unsafe { route.Anonymous1.ForwardType } == MIB_IPROUTE_TYPE_DIRECT;
        let mut link = adapter(route.dwForwardIfIndex).unwrap_or_else(Link::unknown);
        link.gateway = windows_gateway(next_hop, direct, FAR_ADDRESS);
        Some(link)
    }

    /// Describes the adapter with this interface index.
    fn adapter(index: u32) -> Option<Link> {
        let flags = GAA_FLAG_SKIP_UNICAST
            | GAA_FLAG_SKIP_ANYCAST
            | GAA_FLAG_SKIP_MULTICAST
            | GAA_FLAG_SKIP_DNS_SERVER;
        // The list is of unknown size: ask, grow, ask again. `u64` storage
        // keeps the buffer aligned for the structures written into it.
        let mut size = 16 * 1024_u32;
        let mut buffer: Vec<u64> = Vec::new();
        let mut filled = false;
        for _ in 0..4 {
            buffer.resize((size as usize).div_ceil(8), 0);
            // SAFETY: the buffer is at least `size` bytes and aligned.
            let status = unsafe {
                GetAdaptersAddresses(
                    AF_INET,
                    flags,
                    std::ptr::null(),
                    buffer.as_mut_ptr().cast::<IP_ADAPTER_ADDRESSES_LH>(),
                    &mut size,
                )
            };
            if status == NO_ERROR {
                filled = true;
                break;
            }
            if status != ERROR_BUFFER_OVERFLOW {
                return None;
            }
        }
        if !filled {
            return None;
        }
        let mut current = buffer.as_ptr().cast::<IP_ADAPTER_ADDRESSES_LH>();
        while !current.is_null() {
            // SAFETY: the system filled the buffer with a linked list of
            // adapters that lives as long as `buffer`.
            let entry = unsafe { &*current };
            // SAFETY: both views of the union start with the same two fields.
            if unsafe { entry.Anonymous1.Anonymous.IfIndex } == index {
                // SAFETY: the names are null-terminated strings in `buffer`.
                let name = unsafe { wide_text(entry.FriendlyName) };
                // SAFETY: as above.
                let description = unsafe { wide_text(entry.Description) };
                let kind = windows_kind(entry.IfType, &name, &description);
                let speed = entry.ReceiveLinkSpeed.min(entry.TransmitLinkSpeed);
                return Some(Link {
                    gateway: None,
                    kind,
                    name,
                    speed_mbps: (speed != UNKNOWN_SPEED && speed >= 1_000_000)
                        .then(|| u32::try_from(speed / 1_000_000).unwrap_or(u32::MAX)),
                });
            }
            current = entry.Next;
        }
        None
    }

    /// Reads a null-terminated UTF-16 string.
    ///
    /// # Safety
    /// `text` is null or points to a null-terminated UTF-16 string.
    unsafe fn wide_text(text: *const u16) -> String {
        if text.is_null() {
            return String::new();
        }
        let mut length = 0;
        // SAFETY: the caller guarantees a terminator, so this stays in bounds.
        while unsafe { *text.add(length) } != 0 && length < 512 {
            length += 1;
        }
        // SAFETY: `length` characters were just read from this pointer.
        String::from_utf16_lossy(unsafe { std::slice::from_raw_parts(text, length) })
    }
}

#[cfg(target_os = "linux")]
mod platform {
    use super::{Device, Link, kind_of, parse_default_route};
    use std::path::Path;

    pub fn default_link() -> Option<Link> {
        let table = std::fs::read_to_string("/proc/net/route").ok()?;
        let (gateway, interface) = parse_default_route(&table)?;
        let device = Path::new("/sys/class/net").join(&interface);
        let read = |file: &str| std::fs::read_to_string(device.join(file)).unwrap_or_default();
        let kind = kind_of(&Device {
            name: &interface,
            tunnel: device.join("tun_flags").exists(),
            wireless: device.join("wireless").exists() || device.join("phy80211").exists(),
            uevent: &read("uevent"),
            hardware: &read("type"),
        });
        let speed_mbps = std::fs::read_to_string(device.join("speed"))
            .ok()
            .and_then(|speed| speed.trim().parse::<u32>().ok())
            .filter(|speed| *speed > 0);
        Some(Link {
            gateway: Some(gateway),
            kind,
            name: interface,
            speed_mbps,
        })
    }
}

#[cfg(not(any(windows, target_os = "linux")))]
mod platform {
    use super::Link;

    pub fn default_link() -> Option<Link> {
        None
    }
}

/// What Linux says about a network device, under `/sys/class/net/<name>/`.
#[cfg(any(target_os = "linux", test))]
struct Device<'a> {
    name: &'a str,
    /// The device was made by a tunnel driver.
    tunnel: bool,
    wireless: bool,
    /// The `uevent` file, which names the type of some devices.
    uevent: &'a str,
    /// The `type` file: the kind of hardware address, as a number.
    hardware: &'a str,
}

#[cfg(any(target_os = "linux", test))]
fn kind_of(device: &Device<'_>) -> LinkKind {
    let named = |kind: &str| {
        device
            .uevent
            .lines()
            .any(|line| line.trim().strip_prefix("DEVTYPE=") == Some(kind))
    };
    if device.tunnel || names_a_vpn(device.name) {
        LinkKind::Vpn
    } else if named("wwan") {
        // Asked before the hardware address: mobile modems have none either.
        LinkKind::Cellular
    } else if device.wireless || named("wlan") {
        LinkKind::Wifi
    } else if device.hardware.trim() == "1" {
        LinkKind::Ethernet
    } else if matches!(device.hardware.trim(), "65534" | "512") {
        // No hardware address, or point-to-point: a tunnel.
        LinkKind::Vpn
    } else {
        LinkKind::Unknown
    }
}

/// Reads the default route out of Linux's `/proc/net/route`: the line whose
/// destination is 0.0.0.0 and that goes through a gateway. With several, the
/// lowest metric is the one the system uses.
#[cfg(any(target_os = "linux", test))]
fn parse_default_route(table: &str) -> Option<(Ipv4Addr, String)> {
    const USABLE_GATEWAY: u32 = 0x0001 | 0x0002;
    table
        .lines()
        .skip(1)
        .filter_map(|line| {
            let fields: Vec<&str> = line.split_whitespace().collect();
            let [interface, destination, gateway, flags, _, _, metric, ..] = fields[..] else {
                return None;
            };
            let flags = u32::from_str_radix(flags, 16).ok()?;
            if destination != "00000000" || flags & USABLE_GATEWAY != USABLE_GATEWAY {
                return None;
            }
            // The kernel prints the address as the bytes sit in memory.
            let gateway = Ipv4Addr::from(u32::from_str_radix(gateway, 16).ok()?.to_ne_bytes());
            Some((
                metric.parse::<u32>().unwrap_or(u32::MAX),
                gateway,
                interface.to_owned(),
            ))
        })
        .min_by_key(|(metric, ..)| *metric)
        .map(|(_, gateway, interface)| (gateway, interface))
}

#[cfg(test)]
mod tests {
    use super::*;

    const HEADER: &str =
        "Iface\tDestination\tGateway \tFlags\tRefCnt\tUse\tMetric\tMask\t\tMTU\tWindow\tIRTT\n";

    #[test]
    fn the_default_route_names_the_router() {
        let table = format!(
            "{HEADER}wlan0\t00000000\t0101A8C0\t0003\t0\t0\t600\t00000000\t0\t0\t0\n\
             wlan0\t0001A8C0\t00000000\t0001\t0\t0\t600\t00FFFFFF\t0\t0\t0\n"
        );
        assert_eq!(
            parse_default_route(&table),
            Some((Ipv4Addr::new(192, 168, 1, 1), "wlan0".to_owned()))
        );
    }

    #[test]
    fn the_lowest_metric_wins_between_two_default_routes() {
        let table = format!(
            "{HEADER}wlan0\t00000000\t0101A8C0\t0003\t0\t0\t600\t00000000\t0\t0\t0\n\
             eth0\t00000000\tFE00000A\t0003\t0\t0\t100\t00000000\t0\t0\t0\n"
        );
        assert_eq!(
            parse_default_route(&table),
            Some((Ipv4Addr::new(10, 0, 0, 254), "eth0".to_owned()))
        );
    }

    #[test]
    fn a_table_without_a_gateway_has_no_router() {
        let on_link =
            format!("{HEADER}tun0\t00000000\t00000000\t0001\t0\t0\t50\t00000000\t0\t0\t0\n");
        assert_eq!(parse_default_route(&on_link), None);
        let down =
            format!("{HEADER}eth0\t00000000\t0101A8C0\t0002\t0\t0\t100\t00000000\t0\t0\t0\n");
        assert_eq!(parse_default_route(&down), None, "the route is not up");
        assert_eq!(parse_default_route(HEADER), None);
        assert_eq!(parse_default_route(""), None);
        assert_eq!(parse_default_route("garbage\nmore garbage\n"), None);
    }

    #[test]
    fn vpn_adapters_are_recognised_by_name() {
        for name in [
            "TAP-Windows Adapter V9",
            "WireGuard Tunnel",
            "NordLynx",
            "Wintun Userspace Tunnel",
            "tailscale0",
            "My VPN",
            "TAP-Surfshark Windows Adapter V9",
            "Cisco AnyConnect Secure Mobility Client Virtual Miniport Adapter for Windows x64",
            "PANGP Virtual Ethernet Adapter",
            "Fortinet Virtual Ethernet Adapter (NDIS 6.30)",
            "Cloudflare WARP Interface Tunnel",
            "WAN Miniport (L2TP)",
            "proton0",
        ] {
            assert!(names_a_vpn(name), "{name}");
        }
        for name in [
            "Wi-Fi",
            "Ethernet",
            "Ethernet 2",
            "Local Area Connection",
            "Intel(R) Wi-Fi 6 AX201 160MHz",
            "MediaTek Wi-Fi 6 MT7921 Wireless LAN Card",
            "Realtek PCIe GbE Family Controller",
            "Killer E2600 Gigabit Ethernet Controller",
            "Intel(R) Ethernet Connection (7) I219-V",
            "Hyper-V Virtual Ethernet Adapter",
            "vEthernet (External Switch)",
            "Bluetooth Network Connection",
            "wlan0",
            "eth0",
            "enp3s0",
        ] {
            assert!(!names_a_vpn(name), "{name}");
        }
    }

    #[test]
    fn windows_adapters_are_told_apart() {
        let kind = windows_kind;
        assert_eq!(kind(71, "Wi-Fi", "Intel(R) Wi-Fi 6 AX201"), LinkKind::Wifi);
        assert_eq!(
            kind(6, "Ethernet", "Realtek PCIe GbE Family Controller"),
            LinkKind::Ethernet
        );
        assert_eq!(
            kind(6, "Ethernet 2", "TAP-Windows Adapter V9"),
            LinkKind::Vpn,
            "a VPN that calls itself Ethernet"
        );
        assert_eq!(kind(53, "Home", "Some Virtual Adapter"), LinkKind::Vpn);
        assert_eq!(kind(131, "Work", "Work"), LinkKind::Vpn);
        assert_eq!(
            kind(243, "Cellular", "Generic Mobile Broadband Adapter"),
            LinkKind::Cellular
        );
        assert_eq!(kind(244, "Cellular 2", "Modem"), LinkKind::Cellular);
        assert_eq!(
            kind(23, "Broadband Connection", "Broadband Connection"),
            LinkKind::Unknown,
            "a dial-up line is not a VPN"
        );
        assert_eq!(kind(23, "Office VPN", "Office VPN"), LinkKind::Vpn);
        assert_eq!(kind(23, "Office", "WAN Miniport (SSTP)"), LinkKind::Vpn);
        assert_eq!(
            kind(
                24,
                "Loopback Pseudo-Interface 1",
                "Software Loopback Interface 1"
            ),
            LinkKind::Unknown
        );
    }

    #[test]
    fn only_a_windows_route_through_a_router_names_one() {
        let far = Ipv4Addr::new(1, 1, 1, 1);
        let router = Ipv4Addr::new(192, 168, 1, 1);
        assert_eq!(windows_gateway(router, false, far), Some(router));
        // A tunnel: the next hop is the tunnel's own address on this computer.
        assert_eq!(windows_gateway(Ipv4Addr::new(10, 2, 0, 2), true, far), None);
        assert_eq!(windows_gateway(Ipv4Addr::UNSPECIFIED, false, far), None);
        assert_eq!(windows_gateway(far, false, far), None);
    }

    #[test]
    fn linux_devices_are_told_apart() {
        let device = |name: &'static str| Device {
            name,
            tunnel: false,
            wireless: false,
            uevent: "INTERFACE=x\nIFINDEX=2\n",
            hardware: "1\n",
        };
        assert_eq!(kind_of(&device("eth0")), LinkKind::Ethernet);
        assert_eq!(
            kind_of(&Device {
                wireless: true,
                ..device("wlan0")
            }),
            LinkKind::Wifi
        );
        assert_eq!(
            kind_of(&Device {
                uevent: "DEVTYPE=wlan\nINTERFACE=wlp2s0\n",
                ..device("wlp2s0")
            }),
            LinkKind::Wifi
        );
        assert_eq!(
            kind_of(&Device {
                uevent: "DEVTYPE=wwan\nINTERFACE=wwan0\n",
                hardware: "65534\n",
                ..device("wwan0")
            }),
            LinkKind::Cellular,
            "a modem without a hardware address is not a tunnel"
        );
        assert_eq!(
            kind_of(&Device {
                tunnel: true,
                hardware: "65534\n",
                ..device("tun0")
            }),
            LinkKind::Vpn
        );
        assert_eq!(
            kind_of(&Device {
                hardware: "65534\n",
                ..device("wg0")
            }),
            LinkKind::Vpn
        );
        assert_eq!(kind_of(&device("tailscale0")), LinkKind::Vpn, "by name");
        assert_eq!(
            kind_of(&Device {
                hardware: "772\n",
                ..device("lo")
            }),
            LinkKind::Unknown
        );
    }

    #[test]
    fn looking_up_the_link_never_fails() {
        let link = default_link();
        // Shown by `cargo test -- --nocapture`, to read what a system reports.
        eprintln!("default link: {link:?}");
        if link.kind == LinkKind::Vpn {
            assert_eq!(link.gateway, None, "a tunnel's next hop is not the router");
        }
    }
}
