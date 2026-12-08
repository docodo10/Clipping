//! Fork policy, checked against the `opennow-core` binary the application ships.
//!
//! The OpenNOW team runs a reporting service, an update feed and a community
//! proxy for its own releases. A fork build must use none of them, so every
//! test here also watches the network: the core is given a proxy that records
//! each host it asks for, and nothing may be asked for at all.

#![cfg(not(feature = "upstream-services"))]

use opennow_core::fork::{COMMUNITY_PROXY_MESSAGE, REPORTING_MESSAGE, UPDATES_MESSAGE};
use serde_json::{Value, json};
use std::io::{BufRead, BufReader, Write};
use std::net::TcpListener;
use std::path::Path;
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, mpsc};
use std::thread::{self, JoinHandle};
use std::time::{Duration, Instant};

/// Stands in for the system proxy and records what the core asks it for.
struct Network {
    address: String,
    requests: Arc<Mutex<Vec<String>>>,
    stop: Arc<AtomicBool>,
    thread: Option<JoinHandle<()>>,
}

impl Network {
    fn listen() -> Self {
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        listener.set_nonblocking(true).unwrap();
        let address = format!("http://{}", listener.local_addr().unwrap());
        let requests = Arc::new(Mutex::new(Vec::new()));
        let stop = Arc::new(AtomicBool::new(false));
        let thread = {
            let requests = Arc::clone(&requests);
            let stop = Arc::clone(&stop);
            thread::spawn(move || {
                while !stop.load(Ordering::Acquire) {
                    let Ok((stream, _)) = listener.accept() else {
                        thread::sleep(Duration::from_millis(10));
                        continue;
                    };
                    let _ = stream.set_nonblocking(false);
                    let _ = stream.set_read_timeout(Some(Duration::from_secs(2)));
                    let mut request = String::new();
                    let _ = BufReader::new(stream).read_line(&mut request);
                    requests.lock().unwrap().push(request.trim().to_owned());
                }
            })
        };
        Self {
            address,
            requests,
            stop,
            thread: Some(thread),
        }
    }

    fn requests(&mut self) -> Vec<String> {
        self.stop.store(true, Ordering::Release);
        if let Some(thread) = self.thread.take() {
            thread.join().unwrap();
        }
        self.requests.lock().unwrap().clone()
    }
}

struct Core {
    child: Child,
    stdin: Option<ChildStdin>,
    messages: mpsc::Receiver<Value>,
    data: tempfile::TempDir,
    network: Network,
    requests: u32,
}

impl Core {
    fn start() -> Self {
        let data = tempfile::tempdir().unwrap();
        let network = Network::listen();
        let mut command = Command::new(env!("CARGO_BIN_EXE_opennow-core"));
        command
            .arg("--data-dir")
            .arg(data.path())
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::null());
        for name in [
            "OPENNOW_REPORTS_API",
            "OPENNOW_UPDATE_PLAN",
            "FLATPAK_ID",
            "NO_PROXY",
            "no_proxy",
        ] {
            command.env_remove(name);
        }
        for name in [
            "HTTPS_PROXY",
            "https_proxy",
            "HTTP_PROXY",
            "http_proxy",
            "ALL_PROXY",
            "all_proxy",
        ] {
            command.env(name, &network.address);
        }
        let mut child = command.spawn().unwrap();
        let stdout = child.stdout.take().unwrap();
        let (sender, messages) = mpsc::channel();
        thread::spawn(move || {
            for line in BufReader::new(stdout).lines() {
                let Ok(line) = line else { break };
                if let Ok(message) = serde_json::from_str::<Value>(&line)
                    && sender.send(message).is_err()
                {
                    break;
                }
            }
        });
        let mut core = Self {
            stdin: child.stdin.take(),
            child,
            messages,
            data,
            network,
            requests: 0,
        };
        let hello = core.call("core.hello", json!({"protocolVersion":6, "shell":"qt"}));
        assert_eq!(hello["ok"], true, "{hello}");
        core
    }

    /// Sends one request and returns its response, skipping events.
    fn call(&mut self, method: &str, params: Value) -> Value {
        self.requests += 1;
        let id = format!("fork-{}", self.requests);
        writeln!(
            self.stdin.as_mut().unwrap(),
            "{}",
            json!({"type":"request", "id":id, "method":method, "params":params})
        )
        .unwrap();
        loop {
            let message = self
                .messages
                .recv_timeout(Duration::from_secs(30))
                .unwrap_or_else(|_| panic!("{method} got no response"));
            if message["type"] == "response" && message["id"] == id.as_str() {
                return message;
            }
        }
    }

    fn result(&mut self, method: &str, params: Value) -> Value {
        let response = self.call(method, params);
        assert_eq!(response["ok"], true, "{method}: {response}");
        response["result"].clone()
    }

    fn error(&mut self, method: &str, params: Value) -> Value {
        let response = self.call(method, params);
        assert_eq!(response["ok"], false, "{method}: {response}");
        response["error"].clone()
    }

    fn settings(&mut self) -> Value {
        self.result("settings.get", json!({}))["settings"].clone()
    }

    fn data_dir(&self) -> &Path {
        self.data.path()
    }

    /// Lets the core exit, then fails the test if it asked for any host.
    fn finish(mut self) {
        drop(self.stdin.take());
        let deadline = Instant::now() + Duration::from_secs(20);
        while self.child.try_wait().unwrap().is_none() {
            if Instant::now() > deadline {
                let _ = self.child.kill();
                let _ = self.child.wait();
                panic!("the core did not exit after its input closed");
            }
            thread::sleep(Duration::from_millis(20));
        }
        let requests = self.network.requests();
        assert!(requests.is_empty(), "the core went online: {requests:?}");
    }
}

impl Drop for Core {
    fn drop(&mut self) {
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}

#[test]
fn updates_are_never_checked_downloaded_or_installed() {
    let mut core = Core::start();
    let acknowledged = core.result("updater.startup.ack", json!({}));
    assert_eq!(acknowledged["acknowledged"], false);
    let listed = core.result("updater.state.get", json!({}));
    let checked = core.result("updater.check", json!({"channel":"nightly"}));
    for state in [&listed, &checked] {
        assert_eq!(state["status"], "unsupported", "{state}");
        assert_eq!(state["message"], UPDATES_MESSAGE);
        assert_eq!(state["updateSource"], "none");
        for action in ["canCheck", "canDownload", "canInstall", "exitRequired"] {
            assert_eq!(state[action], false, "{action}");
        }
        for absent in ["availableVersion", "downloadedVersion", "releaseUrl"] {
            assert!(state[absent].is_null(), "{absent}: {state}");
        }
    }
    assert_eq!(
        core.error("updater.download", json!({}))["message"],
        UPDATES_MESSAGE
    );
    assert_eq!(
        core.error("updater.install", json!({"confirmed":true}))["message"],
        UPDATES_MESSAGE
    );
    let highlights = core.result("updater.highlights.get", json!({}));
    assert!(highlights["version"].is_null(), "{highlights}");
    assert!(highlights["bodyMarkdown"].is_null(), "{highlights}");
    core.finish();
}

#[test]
fn the_community_proxy_is_refused() {
    let mut core = Core::start();
    let error = core.error("communityProxy.provision", json!({}));
    assert_eq!(error["code"], "community_proxy_failed");
    assert_eq!(error["message"], COMMUNITY_PROXY_MESSAGE);
    core.finish();
}

#[test]
fn the_reporting_choice_is_fixed_to_disabled() {
    let mut core = Core::start();
    // The shell reads this to hide the choice instead of offering a dead one.
    assert_eq!(
        core.result("settings.get", json!({}))["reportingAvailable"],
        false
    );
    assert_eq!(core.settings()["automaticBugReports"], "disabled");
    for choice in ["enabled", "unset"] {
        let changed = core.result(
            "settings.set",
            json!({"key":"automaticBugReports", "value":choice, "source":"settings"}),
        );
        assert_eq!(changed["value"], "disabled", "{choice}: {changed}");
    }
    let settings = core.settings();
    assert_eq!(settings["automaticBugReports"], "disabled");
    assert_eq!(settings["telemetryInstallId"], "");
    core.finish();
}

#[test]
fn feedback_reports_and_usage_statistics_are_refused() {
    let mut core = Core::start();
    let feedback = core.error(
        "feedback.submit",
        json!({"category":"idea", "message":"A message long enough to be accepted.",
            "includeSystemInfo":true}),
    );
    assert_eq!(feedback["code"], "feedback_failed");
    assert_eq!(feedback["message"], REPORTING_MESSAGE);
    let report = core.error(
        "bug_report.submit",
        json!({"title":"A title long enough",
            "description":"A description long enough to pass the forty character minimum.",
            "includeDiagnostics":true}),
    );
    assert_eq!(report["code"], "bug_report_failed");
    assert_eq!(report["message"], REPORTING_MESSAGE);
    let incident = core.result(
        "bug_report.incident",
        json!({"kind":"stream_error", "code":"native_stream_error",
            "message":"The stream stopped", "metrics":{}}),
    );
    assert_eq!(incident, json!({"accepted":false, "reason":"disabled"}));
    let opened = core.result(
        "analytics.track",
        json!({"event":"app_opened", "uiSurface":"desktop", "runtimeCapabilities":{}}),
    );
    assert_eq!(opened, json!({"accepted":false, "reason":"disabled"}));

    // Nothing was gathered either: no install identifier, no queued usage
    // statistics, no report waiting for a later launch.
    assert_eq!(core.settings()["telemetryInstallId"], "");
    let data = core.data_dir().to_owned();
    assert!(!data.join("analytics").join("spool.jsonl").exists());
    assert!(!data.join("reports").join("pending").exists());
    core.finish();
}
