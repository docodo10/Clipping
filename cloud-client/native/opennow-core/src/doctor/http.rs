//! Fork: the probe the network doctor sends to a streaming server.
//!
//! The servers do not promise to answer pings, but they answer HTTPS, which
//! the application already uses to compare regions. One probe is one small
//! request on a connection kept open: the time it takes is one trip to the
//! server and back.

use hyper_util::client::legacy::connect::HttpInfo;
use std::net::SocketAddr;
use std::time::{Duration, Instant};

/// Opening a connection takes several trips; it gets more time than a probe.
const OPEN_TIMEOUT: Duration = Duration::from_secs(4);

/// What one probe found.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Trip {
    /// The server answered after this many milliseconds.
    Answered(f32),
    /// Nothing came back in time.
    Lost,
    /// The answer came on a fresh connection: its time includes opening the
    /// connection, so it says nothing about one trip.
    Reconnected,
}

#[derive(Clone, Copy, PartialEq, Eq)]
struct Connection {
    local: SocketAddr,
    remote: SocketAddr,
}

/// One connection to one server. A lane of the doctor owns one.
pub struct Probe {
    client: reqwest::blocking::Client,
    url: String,
    timeout: Duration,
    connection: Option<Connection>,
}

impl Probe {
    /// Connects and sends a first request, so the probes that follow reuse
    /// the connection. The stream itself never goes through a proxy, so the
    /// probe does not either.
    pub fn open(url: &str, timeout: Duration) -> Result<Self, String> {
        let client = reqwest::blocking::Client::builder()
            .no_proxy()
            .redirect(reqwest::redirect::Policy::none())
            .connect_timeout(OPEN_TIMEOUT)
            .pool_max_idle_per_host(1)
            .pool_idle_timeout(Duration::from_secs(30))
            .build()
            .map_err(|_| "HTTPS client unavailable".to_owned())?;
        let mut probe = Self {
            client,
            url: url.to_owned(),
            timeout,
            connection: None,
        };
        match probe.request(OPEN_TIMEOUT) {
            Some((_, connection)) => {
                probe.connection = connection;
                Ok(probe)
            }
            None => Err("The server did not answer".to_owned()),
        }
    }

    pub fn sample(&mut self) -> Trip {
        let Some((elapsed_ms, connection)) = self.request(self.timeout) else {
            self.connection = None;
            return Trip::Lost;
        };
        let reused = connection.is_some() && connection == self.connection;
        self.connection = connection;
        if reused {
            Trip::Answered(elapsed_ms)
        } else {
            Trip::Reconnected
        }
    }

    fn request(&self, timeout: Duration) -> Option<(f32, Option<Connection>)> {
        let started = Instant::now();
        let response = self.client.head(&self.url).timeout(timeout).send().ok()?;
        let elapsed_ms = started.elapsed().as_secs_f32() * 1000.0;
        let connection = response
            .extensions()
            .get::<HttpInfo>()
            .map(|info| Connection {
                local: info.local_addr(),
                remote: info.remote_addr(),
            });
        Some((elapsed_ms, connection))
    }
}

/// Accepts the address of a streaming region and nothing else: an `http` or
/// `https` URL with a host.
pub fn valid_url(url: &str) -> bool {
    url::Url::parse(url).is_ok_and(|parsed| {
        matches!(parsed.scheme(), "https" | "http")
            && parsed.host_str().is_some_and(|host| !host.is_empty())
    })
}

#[cfg(test)]
pub(super) mod tests {
    use super::*;
    use std::io::{Read, Write};
    use std::net::TcpListener;
    use std::sync::Arc;
    use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
    use std::thread;

    /// A local stand-in for a streaming server. It answers every request on
    /// a kept-open connection, after `delay` milliseconds, and stops when
    /// dropped. Setting `delay` to more than a probe waits loses the probe.
    pub struct Server {
        pub url: String,
        pub delay_ms: Arc<AtomicU32>,
        /// When set, the server closes the connection after each answer.
        pub close_each_time: Arc<AtomicBool>,
        stop: Arc<AtomicBool>,
    }

    impl Server {
        pub fn start() -> Self {
            let listener = TcpListener::bind(("127.0.0.1", 0)).unwrap();
            let url = format!("http://{}/", listener.local_addr().unwrap());
            listener.set_nonblocking(true).unwrap();
            let delay_ms = Arc::new(AtomicU32::new(0));
            let close_each_time = Arc::new(AtomicBool::new(false));
            let stop = Arc::new(AtomicBool::new(false));
            let (delay, close, stopped) = (
                Arc::clone(&delay_ms),
                Arc::clone(&close_each_time),
                Arc::clone(&stop),
            );
            thread::spawn(move || {
                while !stopped.load(Ordering::Relaxed) {
                    let Ok((mut stream, _)) = listener.accept() else {
                        thread::sleep(Duration::from_millis(2));
                        continue;
                    };
                    let (delay, close, stopped) =
                        (Arc::clone(&delay), Arc::clone(&close), Arc::clone(&stopped));
                    thread::spawn(move || {
                        stream.set_nonblocking(false).unwrap();
                        stream
                            .set_read_timeout(Some(Duration::from_millis(50)))
                            .unwrap();
                        let mut pending = Vec::new();
                        let mut chunk = [0_u8; 1024];
                        while !stopped.load(Ordering::Relaxed) {
                            match stream.read(&mut chunk) {
                                Ok(0) => return,
                                Ok(read) => pending.extend_from_slice(&chunk[..read]),
                                Err(_) => continue,
                            }
                            while let Some(end) =
                                pending.windows(4).position(|window| window == b"\r\n\r\n")
                            {
                                pending.drain(..end + 4);
                                thread::sleep(Duration::from_millis(u64::from(
                                    delay.load(Ordering::Relaxed),
                                )));
                                let closing = close.load(Ordering::Relaxed);
                                let answer = format!(
                                    "HTTP/1.1 200 OK\r\nContent-Length: 0\r\nConnection: {}\r\n\r\n",
                                    if closing { "close" } else { "keep-alive" }
                                );
                                if stream.write_all(answer.as_bytes()).is_err() || closing {
                                    return;
                                }
                            }
                        }
                    });
                }
            });
            Self {
                url,
                delay_ms,
                close_each_time,
                stop,
            }
        }
    }

    impl Drop for Server {
        fn drop(&mut self) {
            self.stop.store(true, Ordering::Relaxed);
        }
    }

    #[test]
    fn a_probe_times_one_trip_on_a_kept_connection() {
        let server = Server::start();
        let mut probe = Probe::open(&server.url, Duration::from_millis(1_000)).unwrap();
        for _ in 0..3 {
            let Trip::Answered(elapsed_ms) = probe.sample() else {
                panic!("the local server answers");
            };
            assert!(elapsed_ms < 200.0, "loopback took {elapsed_ms} ms");
        }

        server.delay_ms.store(120, Ordering::Relaxed);
        let Trip::Answered(elapsed_ms) = probe.sample() else {
            panic!("a slow answer is still an answer");
        };
        assert!(
            (120.0..600.0).contains(&elapsed_ms),
            "the delay shows in the measurement: {elapsed_ms} ms"
        );
    }

    #[test]
    fn an_answer_that_comes_too_late_is_lost() {
        let server = Server::start();
        let mut probe = Probe::open(&server.url, Duration::from_millis(150)).unwrap();
        server.delay_ms.store(600, Ordering::Relaxed);
        assert_eq!(probe.sample(), Trip::Lost);

        // The connection was given up; the next answer arrives on a new one
        // and is not mistaken for a single trip.
        server.delay_ms.store(0, Ordering::Relaxed);
        assert_eq!(probe.sample(), Trip::Reconnected);
        assert!(matches!(probe.sample(), Trip::Answered(_)));
    }

    #[test]
    fn a_server_that_closes_every_connection_gives_no_measurement() {
        let server = Server::start();
        server.close_each_time.store(true, Ordering::Relaxed);
        let mut probe = Probe::open(&server.url, Duration::from_millis(1_000)).unwrap();
        for _ in 0..3 {
            assert_eq!(probe.sample(), Trip::Reconnected);
        }
    }

    #[test]
    fn a_server_that_is_not_there_cannot_be_opened() {
        let listener = TcpListener::bind(("127.0.0.1", 0)).unwrap();
        let url = format!("http://{}/", listener.local_addr().unwrap());
        drop(listener);
        assert!(Probe::open(&url, Duration::from_millis(500)).is_err());
    }

    #[test]
    fn only_web_addresses_with_a_host_are_accepted() {
        for url in [
            "https://eu-central.example.net/",
            "http://127.0.0.1:8080/",
            "https://[::1]/v2",
        ] {
            assert!(valid_url(url), "{url}");
        }
        for url in [
            "",
            "eu-central.example.net",
            "ftp://example.net/",
            "file:///etc/passwd",
            "https://",
            "javascript:alert(1)",
        ] {
            assert!(!valid_url(url), "{url}");
        }
    }
}
