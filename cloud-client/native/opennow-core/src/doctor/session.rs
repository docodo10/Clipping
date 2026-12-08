//! Fork: the black box of a game session.
//!
//! While a game is streamed the shell asks for a watch
//! (`doctor.session.start`): from then on the home router is pinged ten times
//! a second. The shell keeps what the stream measures and, when the game
//! ends, hands it over in pieces (`doctor.session.feed`) and asks for the
//! review (`doctor.session.finish`, rules in `review.rs`). The review of the
//! last game is kept in the data folder (`doctor.session.last`), so it can
//! still be read after the application was closed.
//!
//! As in the doctor's test, only the router of the home network is pinged.
//! The review stays on this computer.

use super::analysis::Sample;
use super::review::{self, Hitch, Incident, Review, Second};
use super::route::{self, LinkKind};
use super::{home_address, icmp, tenth};
use serde_json::{Value, json};
use std::net::Ipv4Addr;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, Mutex, PoisonError};
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

/// A ping every 100 ms, as in the test: five lanes that each send one every
/// 500 ms, so a slow answer never delays the next ping.
const PING_LANES: u8 = 5;
const PING_PERIOD: Duration = Duration::from_millis(500);
const PING_TIMEOUT: Duration = Duration::from_millis(500);
/// A watch nobody ended stops by itself. No session lasts this long.
const LONGEST_WATCH: Duration = Duration::from_secs(12 * 3_600);
const LONGEST_WATCH_MS: u64 = 12 * 3_600_000;

/// One request stays far below the size limit of a protocol line
/// (`maximumRows` in qml/fork/SessionBlackBox.qml).
const MAX_ROWS: usize = 2_000;
/// What a watch keeps at most: twelve hours of seconds, and a number of
/// standstills that only a broken stream reaches.
const MAX_SECONDS: usize = 12 * 3_600;
const MAX_HITCHES: usize = 20_000;
/// A game shorter than this says nothing about a connection.
const SHORTEST_GAME_MS: u64 = 60_000;
/// The report lists this many incidents: enough to tune the rules on real
/// homes, small enough to copy.
const LISTED_INCIDENTS: usize = 120;
const TITLE_CHARACTERS: usize = 120;

const LAST_REVIEW_FILE: &str = "doctor-last-session.json";

type Failure = (String, String);

fn invalid(message: &str) -> Failure {
    ("invalid_params".to_owned(), message.to_owned())
}

/// The router pings of one watch, shared with the lanes that send them.
#[derive(Default)]
struct Pings {
    samples: Mutex<Vec<Sample>>,
    /// Why a lane could not ping at all.
    failure: Mutex<Option<String>>,
    stop: AtomicBool,
}

impl Pings {
    fn fail(&self, message: String) {
        *self.failure.lock().unwrap_or_else(PoisonError::into_inner) = Some(message);
    }
}

struct Watch {
    id: String,
    started: Instant,
    link: route::Link,
    router: Option<Ipv4Addr>,
    /// `false` for a review asked without a watch: nothing was pinged.
    watched: bool,
    pings: Arc<Pings>,
    seconds: Vec<Second>,
    hitches: Vec<Hitch>,
}

impl Drop for Watch {
    /// However a watch ends, its lanes stop pinging.
    fn drop(&mut self) {
        self.pings.stop.store(true, Ordering::Relaxed);
    }
}

impl Watch {
    fn accept(&mut self, rows: Rows) {
        let room = MAX_SECONDS.saturating_sub(self.seconds.len());
        self.seconds.extend(rows.seconds.into_iter().take(room));
        let room = MAX_HITCHES.saturating_sub(self.hitches.len());
        self.hitches.extend(rows.hitches.into_iter().take(room));
    }
}

/// One watch at a time: a computer streams one game.
#[derive(Default)]
struct BlackBox {
    watch: Mutex<Option<Watch>>,
    next: AtomicU64,
}

static BOX: BlackBox = BlackBox {
    watch: Mutex::new(None),
    next: AtomicU64::new(0),
};

/// Handles the `doctor.session.*` requests.
pub fn handle(method: &str, params: &Value) -> Result<Value, Failure> {
    match method {
        "doctor.session.start" => BOX.start(params),
        "doctor.session.feed" => BOX.feed(params),
        "doctor.session.finish" => BOX.finish(params, Some(&data_dir())),
        "doctor.session.last" => Ok(json!({"report":last(&data_dir())})),
        _ => Err((
            "method_not_found".to_owned(),
            format!("Unknown core method: {method}"),
        )),
    }
}

fn data_dir() -> PathBuf {
    crate::settings::resolve_data_dir(crate::argument_value("--data-dir").map(PathBuf::from))
}

impl BlackBox {
    fn start(&self, params: &Value) -> Result<Value, Failure> {
        let asked = match &params["router"] {
            Value::Null => None,
            value => Some(
                value
                    .as_str()
                    .and_then(|text| text.parse::<Ipv4Addr>().ok())
                    .filter(home_address)
                    .ok_or_else(|| invalid("router must be an address of the home network"))?,
            ),
        };
        let link = route::default_link();
        let router = asked.or(link.gateway.filter(home_address));
        let id = format!("watch-{}", self.next.fetch_add(1, Ordering::Relaxed) + 1);
        let pings = Arc::new(Pings::default());
        let started = Instant::now();
        if let Some(address) = router {
            for lane in 0..PING_LANES {
                let lane_pings = Arc::clone(&pings);
                let spawned = thread::Builder::new()
                    .name(format!("opennow-doctor-watch-{lane}"))
                    .spawn(move || ping_lane(address, lane, started, &lane_pings));
                if let Err(error) = spawned {
                    pings.fail(error.to_string());
                }
            }
        }
        let reply = json!({
            "watchId":id,
            "link":link_json(&link),
            "router":{
                "address":router.map(|address| address.to_string()),
                "reason":if router.is_some() { "" } else { super::no_router_reason(&link) },
            },
            // How long ago the watch started: the shell sets its own clock
            // by it, so that both count from the same moment.
            "elapsedMs":started.elapsed().as_secs_f64() * 1_000.0,
        });
        let watch = Watch {
            id,
            started,
            link,
            router,
            watched: true,
            pings,
            seconds: Vec::new(),
            hitches: Vec::new(),
        };
        // A watch that was still running ends here: its lanes stop.
        *self.watch.lock().unwrap_or_else(PoisonError::into_inner) = Some(watch);
        Ok(reply)
    }

    fn feed(&self, params: &Value) -> Result<Value, Failure> {
        let rows = Rows::from_params(params)?;
        let mut held = self.watch.lock().unwrap_or_else(PoisonError::into_inner);
        let watch = held
            .as_mut()
            .filter(|watch| params["watchId"].as_str() == Some(watch.id.as_str()))
            .ok_or_else(|| {
                (
                    "no_watch".to_owned(),
                    "This watch is not running.".to_owned(),
                )
            })?;
        watch.accept(rows);
        Ok(json!({"seconds":watch.seconds.len(), "hitches":watch.hitches.len()}))
    }

    /// Ends the watch and reviews the game. `store` is where the review is
    /// kept for later.
    fn finish(&self, params: &Value, store: Option<&Path>) -> Result<Value, Failure> {
        let rows = Rows::from_params(params)?;
        // A shell that never learned the name of its watch (the answer to
        // `start` got lost) sends none: the running watch is its own.
        let wanted = params["watchId"].as_str().unwrap_or_default();
        let running = {
            let mut held = self.watch.lock().unwrap_or_else(PoisonError::into_inner);
            if held
                .as_ref()
                .is_some_and(|watch| wanted.is_empty() || wanted == watch.id)
            {
                held.take()
            } else {
                None
            }
        };
        // Without a watch (it could not be started, or the core was
        // restarted meanwhile) the game is reviewed without the router.
        let mut watch = running.unwrap_or_else(|| Watch {
            id: String::new(),
            started: Instant::now(),
            link: route::default_link(),
            router: None,
            watched: false,
            pings: Arc::new(Pings::default()),
            seconds: Vec::new(),
            hitches: Vec::new(),
        });
        watch.pings.stop.store(true, Ordering::Relaxed);
        watch.accept(rows);
        let duration_ms = match &params["durationMs"] {
            Value::Null => watch.started.elapsed().as_millis() as u64,
            value => value
                .as_f64()
                .filter(|ms| ms.is_finite() && *ms >= 0.0)
                .ok_or_else(|| invalid("durationMs must be a length of time"))?
                as u64,
        }
        .min(LONGEST_WATCH_MS);
        // How far the shell's clock may be from this one: it knows how long
        // its `start` request took to be answered.
        let clock_slack_ms = params["clockSlackMs"]
            .as_f64()
            .filter(|ms| ms.is_finite() && *ms >= 0.0)
            .map_or(0, |ms| ms.min(60_000.0).ceil() as u32);
        let title: String = params["title"]
            .as_str()
            .unwrap_or_default()
            .chars()
            .filter(|character| !character.is_control())
            .take(TITLE_CHARACTERS)
            .collect();

        if duration_ms < SHORTEST_GAME_MS || watch.seconds.is_empty() {
            return Ok(json!({"report":null, "reason":"too_short"}));
        }
        let report = report(&watch, duration_ms as u32, clock_slack_ms, &title);
        if let Some(folder) = store {
            // The review is still shown when it cannot be kept.
            let _ = keep(folder, &report);
        }
        Ok(json!({"report":report}))
    }
}

/// Sends one ping per period from this lane until the watch ends.
fn ping_lane(address: Ipv4Addr, lane: u8, clock: Instant, pings: &Pings) {
    let mut pinger = match icmp::Pinger::open(address, PING_TIMEOUT) {
        Ok(pinger) => pinger,
        Err(message) => {
            pings.fail(message);
            return;
        }
    };
    let deadline = clock + LONGEST_WATCH;
    let mut next = clock + PING_PERIOD / u32::from(PING_LANES) * u32::from(lane);
    let mut sequence = 0_u16;
    loop {
        loop {
            let now = Instant::now();
            if pings.stop.load(Ordering::Relaxed) || now >= deadline {
                return;
            }
            if now >= next {
                break;
            }
            // A watch runs for hours: sleep until the next ping instead of
            // waking up often to look whether it was stopped.
            thread::sleep(next - now);
        }
        let at_ms = clock.elapsed().as_millis() as u32;
        let rtt_ms = match pinger.ping(sequence) {
            icmp::Echo::Answered(elapsed_ms) => Some(elapsed_ms),
            icmp::Echo::Lost => None,
        };
        pings
            .samples
            .lock()
            .unwrap_or_else(PoisonError::into_inner)
            .push(Sample {
                at_ms,
                rtt_ms,
                lane,
            });
        sequence = sequence.wrapping_add(1);
        // A slow answer gives up the slots it covered.
        let now = Instant::now();
        next += PING_PERIOD;
        while next <= now {
            next += PING_PERIOD;
        }
    }
}

/// What the shell hands over: seconds of the stream and standstills.
#[derive(Default)]
struct Rows {
    seconds: Vec<Second>,
    hitches: Vec<Hitch>,
}

impl Rows {
    /// `seconds` holds one row per second: when it ended, images per second,
    /// ping, jitter, lost packets (percent), decoding time, bitrate, images
    /// thrown away and marks (1: the stream stalled, 2: this computer could
    /// not decode fast enough). `hitches` holds when a standstill ended, how
    /// long it lasted and, when the shell timed it, how much of it its
    /// interface was stuck. Times are milliseconds since the watch started; a
    /// measurement the stream did not give is `null`.
    fn from_params(params: &Value) -> Result<Self, Failure> {
        let list = |name: &str| -> Result<&[Value], Failure> {
            match &params[name] {
                Value::Null => Ok(&[]),
                Value::Array(rows) if rows.len() <= MAX_ROWS => Ok(rows),
                Value::Array(_) => Err(invalid("Too many rows in one request")),
                _ => Err(invalid("seconds and hitches must be lists")),
            }
        };
        let time = |value: &Value| {
            value
                .as_f64()
                .filter(|ms| (0.0..=LONGEST_WATCH_MS as f64).contains(ms))
                .map(|ms| ms as u32)
        };
        let measured = |value: &Value| {
            value
                .as_f64()
                .filter(|number| number.is_finite() && *number >= 0.0)
                .map(|number| number as f32)
        };
        // A shell may write a whole number as 3 or as 3.0.
        let count = |value: &Value| {
            value
                .as_f64()
                .filter(|number| number.is_finite() && *number >= 0.0)
                .map_or(0, |number| number as u64)
        };
        let mut rows = Self::default();
        for row in list("seconds")? {
            let cells = row
                .as_array()
                .filter(|cells| cells.len() == 9)
                .ok_or_else(|| invalid("A second needs nine values"))?;
            let marks = count(&cells[8]);
            rows.seconds.push(Second {
                at_ms: time(&cells[0]).ok_or_else(|| invalid("A second needs its time"))?,
                fps: measured(&cells[1]),
                ping_ms: measured(&cells[2]),
                jitter_ms: measured(&cells[3]),
                loss_percent: measured(&cells[4]),
                decode_ms: measured(&cells[5]),
                bitrate_mbps: measured(&cells[6]),
                drops: count(&cells[7]).min(100_000) as u32,
                stalled: marks & 1 != 0,
                limited: marks & 2 != 0,
            });
        }
        for row in list("hitches")? {
            let cells = row
                .as_array()
                .filter(|cells| (2..=3).contains(&cells.len()))
                .ok_or_else(|| invalid("A standstill needs two or three values"))?;
            let stuck_ms = match cells.get(2) {
                Some(value) => time(value),
                None => Some(0),
            };
            match (time(&cells[0]), time(&cells[1]), stuck_ms) {
                (Some(at_ms), Some(gap_ms), Some(stuck_ms)) => rows.hitches.push(Hitch {
                    at_ms,
                    gap_ms,
                    stuck_ms: stuck_ms.min(gap_ms),
                }),
                _ => return Err(invalid("A standstill needs its time and its lengths")),
            }
        }
        Ok(rows)
    }
}

fn link_json(link: &route::Link) -> Value {
    json!({
        "kind":link.kind.as_str(),
        "name":link.name,
        "speedMbps":link.speed_mbps,
    })
}

/// The review of a game, as the shell shows it and as it is kept on disk.
fn report(watch: &Watch, duration_ms: u32, clock_slack_ms: u32, title: &str) -> Value {
    let mut pings = watch
        .pings
        .samples
        .lock()
        .unwrap_or_else(PoisonError::into_inner)
        .clone();
    pings.sort_by_key(|sample| sample.at_ms);
    let failure = watch
        .pings
        .failure
        .lock()
        .unwrap_or_else(PoisonError::into_inner)
        .clone();
    let found = review::review(&review::Input {
        duration_ms,
        seconds: &watch.seconds,
        hitches: &watch.hitches,
        router: (!pings.is_empty()).then_some(review::Router {
            samples: &pings,
            timeout_ms: PING_TIMEOUT.as_millis() as u32,
            clock_slack_ms,
        }),
    });

    let mut router = match &found.router {
        Some(summary) => json!({
            "measured":true,
            "reason":"",
            "sent":summary.sent,
            "received":summary.received,
            "lossPercent":tenth(summary.loss_percent),
            "medianMs":tenth(summary.median_ms),
            "p95Ms":tenth(summary.p95_ms),
            "maxMs":tenth(summary.max_ms),
            "jitterMs":tenth(summary.jitter_ms),
            "spikes":summary.spikes,
            "grade":summary.grade.as_str(),
            "hiccups":found.router_hiccups,
        }),
        None => json!({
            "measured":false,
            "reason":if !watch.watched {
                "not_watched"
            } else if watch.router.is_none() {
                super::no_router_reason(&watch.link)
            } else if pings.is_empty() && failure.is_some() {
                "not_permitted"
            } else {
                "no_reply"
            },
            "sent":pings.len(),
            "received":0,
        }),
    };
    router["address"] = json!(watch.router.map(|address| address.to_string()));

    let count = |count: review::Count| json!({"count":count.incidents, "frozenMs":count.frozen_ms});
    let counted = found.counted();
    let stream = &found.stream;
    json!({
        "title":title,
        "endedAt":SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_or(0, |since| since.as_secs()),
        "durationMs":duration_ms,
        "clockSlackMs":clock_slack_ms,
        "link":link_json(&watch.link),
        "router":router,
        "stream":{
            "seconds":stream.seconds,
            "fps":stream.fps.map(tenth),
            "pingMs":stream.ping_ms.map(tenth),
            "jitterMs":stream.jitter_ms.map(tenth),
            "bitrateMbps":stream.bitrate_mbps.map(tenth),
            "decodeMs":stream.decode_ms.map(tenth),
            "lossySeconds":stream.lossy_seconds,
            "worstLossPercent":tenth(stream.worst_loss_percent),
            "drops":stream.drops,
            "stalledSeconds":stream.stalled_seconds,
            "limitedSeconds":stream.limited_seconds,
        },
        "hitches":{
            "count":counted.incidents,
            "frozenMs":counted.frozen_ms,
            "longestMs":found.incidents.iter()
                .filter(|incident| incident.cause != review::Cause::Slow)
                .map(|incident| incident.longest_ms)
                .max()
                .unwrap_or_default(),
            // How much of the frozen time the interface was stuck.
            "stuckMs":found.incidents.iter()
                .filter(|incident| incident.cause != review::Cause::Slow)
                .map(|incident| u64::from(incident.stuck_ms))
                .sum::<u64>(),
            "home":count(found.home),
            "outside":count(found.outside),
            "computer":count(found.computer),
            "unknown":count(found.unknown),
            "slow":count(found.slow),
        },
        "incidents":found.incidents.iter().take(LISTED_INCIDENTS).map(incident_json).collect::<Vec<_>>(),
        "incidentsTotal":found.incidents.len(),
        "verdict":{
            "grade":found.grade.as_str(),
            "cause":found.cause,
        },
        "advice":advice(&found, watch.link.kind),
    })
}

fn incident_json(incident: &Incident) -> Value {
    // What the stream showed around the incident, one letter each: lost
    // packets, late ping, jitter, stalled stream, decoding too slow.
    let marks: String = [
        (incident.lossy, 'l'),
        (incident.ping_late, 'p'),
        (incident.jittery, 'j'),
        (incident.stalled, 's'),
        (incident.limited, 'd'),
    ]
    .iter()
    .filter(|(set, _)| *set)
    .map(|(_, letter)| *letter)
    .collect();
    json!({
        "atMs":incident.start_ms,
        "lengthMs":incident.end_ms - incident.start_ms,
        "frozenMs":incident.frozen_ms,
        "longestMs":incident.longest_ms,
        "gaps":incident.gaps,
        "cause":incident.cause.as_str(),
        // The worst late router answer: a time, "lost", or nothing late.
        "router":match incident.router {
            Some(Some(rtt_ms)) => json!(tenth(rtt_ms)),
            Some(None) => json!("lost"),
            None => Value::Null,
        },
        // How many pings were late around it, out of how many.
        "routerLate":incident.router_late,
        "routerPings":incident.router_pings,
        // How much of it the interface of the application was stuck.
        "stuckMs":incident.stuck_ms,
        "lossPercent":incident.loss_percent.map(tenth),
        "pingMs":incident.ping_ms.map(tenth),
        "jitterMs":incident.jitter_ms.map(tenth),
        "fps":incident.fps.map(tenth),
        "drops":incident.drops,
        "marks":marks,
    })
}

/// What to try, most useful first. The shell turns each code into a sentence.
fn advice(found: &Review, link: LinkKind) -> Vec<&'static str> {
    let mut steps = Vec::new();
    if link == LinkKind::Vpn {
        steps.push("disable_vpn");
    }
    let home: [&'static str; 3] = match link {
        LinkKind::Wifi => ["use_cable", "move_closer", "pause_downloads"],
        LinkKind::Ethernet => ["check_cable", "restart_router", "pause_downloads"],
        _ => ["use_cable", "restart_router", "pause_downloads"],
    };
    match found.cause {
        "home" => steps.extend(home),
        // The test before a game can tell the line from the server.
        "outside" => steps.extend(["run_test", "pause_downloads"]),
        "computer" => {
            // A stuck interface points at what else runs on this computer,
            // slow decoding at a stream that is too heavy for it.
            let (stuck, frozen) = found
                .incidents
                .iter()
                .filter(|incident| incident.cause == review::Cause::Computer)
                .fold((0_u64, 0_u64), |(stuck, frozen), incident| {
                    (
                        stuck + u64::from(incident.stuck_ms),
                        frozen + u64::from(incident.frozen_ms),
                    )
                });
            if stuck > 0 && stuck * 2 >= frozen {
                steps.extend(["close_programs", "lighter_stream"]);
            } else {
                steps.extend(["lighter_stream", "close_programs"]);
            }
        }
        "mixed" => {
            if found.home.incidents > 0 {
                steps.extend(home);
            }
            steps.push("run_test");
        }
        "unknown" => steps.push("run_test"),
        _ => {}
    }
    // A computer that struggled for a while is worth a word even when it is
    // not what froze the picture the longest.
    if found.stream.limited_seconds >= 10 && !steps.contains(&"lighter_stream") {
        steps.push("lighter_stream");
    }
    steps
}

/// Keeps the review of the last game. Written next to its final name first,
/// so a crash never leaves half a file.
fn keep(folder: &Path, report: &Value) -> std::io::Result<()> {
    let target = folder.join(LAST_REVIEW_FILE);
    let draft = folder.join(format!("{LAST_REVIEW_FILE}.tmp"));
    std::fs::write(&draft, serde_json::to_vec(report)?)?;
    std::fs::rename(&draft, &target)
}

/// The review of the last game, when there is one that can be read.
fn last(folder: &Path) -> Value {
    std::fs::read(folder.join(LAST_REVIEW_FILE))
        .ok()
        .and_then(|bytes| serde_json::from_slice::<Value>(&bytes).ok())
        .filter(|report| report["verdict"]["grade"].is_string())
        .unwrap_or(Value::Null)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::doctor::analysis::Grade;

    /// A steady stream: `[at, fps, ping, jitter, loss, decode, bitrate,
    /// drops, marks]` once a second.
    fn steady(seconds: u32) -> Vec<Value> {
        (1..=seconds)
            .map(|index| json!([index * 1_000, 120, 18.2, 1.4, 0, 3.1, 42.5, 0, 0]))
            .collect()
    }

    #[test]
    fn the_rows_the_shell_sends_are_checked() {
        let rows = Rows::from_params(&json!({
            "seconds":[
                [1000, 119.6, 18.2, 1.4, 0.7, 3.1, 42.5, 2, 3],
                [2000, null, null, null, null, null, null, 0, 0],
                [3000, -5, 18.0, 1.0, 0, 3.0, 40, 0, 1],
                [4000.0, 60.0, 18.0, 1.0, 0.0, 3.0, 40.0, 2.0, 3.0],
            ],
            "hitches":[[1500, 180], [2600.4, 90.9, 70.2], [3900, 120, 500]],
        }))
        .unwrap();
        assert_eq!(rows.seconds.len(), 4);
        let written_with_decimals = rows.seconds[3];
        assert_eq!(written_with_decimals.at_ms, 4_000);
        assert_eq!(written_with_decimals.drops, 2);
        assert!(written_with_decimals.stalled && written_with_decimals.limited);
        let first = rows.seconds[0];
        assert_eq!(first.at_ms, 1_000);
        assert_eq!(first.fps, Some(119.6));
        assert_eq!(first.loss_percent, Some(0.7));
        assert_eq!(first.drops, 2);
        assert!(first.stalled && first.limited);
        let second = rows.seconds[1];
        assert_eq!(
            (second.fps, second.ping_ms, second.decode_ms),
            (None, None, None)
        );
        assert!(!second.stalled && !second.limited);
        assert_eq!(
            rows.seconds[2].fps, None,
            "a negative value is no measurement"
        );
        assert!(rows.seconds[2].stalled && !rows.seconds[2].limited);
        assert_eq!(
            rows.hitches,
            [
                Hitch {
                    at_ms: 1_500,
                    gap_ms: 180,
                    stuck_ms: 0
                },
                Hitch {
                    at_ms: 2_600,
                    gap_ms: 90,
                    stuck_ms: 70
                },
                // Never stuck for longer than the standstill lasted.
                Hitch {
                    at_ms: 3_900,
                    gap_ms: 120,
                    stuck_ms: 120
                }
            ]
        );

        let nothing = Rows::from_params(&json!({})).unwrap();
        assert!(nothing.seconds.is_empty() && nothing.hitches.is_empty());

        for wrong in [
            json!({"seconds":"many"}),
            json!({"hitches":17}),
            json!({"seconds":[[1000, 120]]}),
            json!({"seconds":[{"atMs":1000}]}),
            json!({"seconds":[[null, 120, 18, 1, 0, 3, 40, 0, 0]]}),
            json!({"seconds":[[-1, 120, 18, 1, 0, 3, 40, 0, 0]]}),
            json!({"seconds":[[LONGEST_WATCH_MS + 1, 120, 18, 1, 0, 3, 40, 0, 0]]}),
            json!({"hitches":[[1500]]}),
            json!({"hitches":[[1500, "long"]]}),
            json!({"hitches":[[1500, 100, "busy"]]}),
            json!({"hitches":[[1500, 100, null]]}),
            json!({"hitches":[[1500, 100, 80, 1]]}),
            json!({"seconds":vec![json!([1000, 120, 18, 1, 0, 3, 40, 0, 0]); MAX_ROWS + 1]}),
            json!({"hitches":vec![json!([1500, 100]); MAX_ROWS + 1]}),
        ] {
            assert!(Rows::from_params(&wrong).is_err(), "{wrong}");
        }
    }

    #[test]
    fn a_watch_pings_the_router_until_the_game_ends() {
        let recorder = BlackBox::default();
        let started = recorder.start(&json!({"router":"127.0.0.1"})).unwrap();
        let watch_id = started["watchId"].as_str().unwrap().to_owned();
        assert_eq!(started["router"]["address"], "127.0.0.1");
        assert_eq!(started["router"]["reason"], "");
        assert!((0.0..1_000.0).contains(&started["elapsedMs"].as_f64().unwrap()));
        assert!(started["link"]["kind"].is_string());
        let pings = Arc::clone(
            &recorder
                .watch
                .lock()
                .unwrap()
                .as_ref()
                .expect("the watch is running")
                .pings,
        );

        thread::sleep(Duration::from_millis(900));
        let fed = recorder
            .feed(&json!({"watchId":watch_id, "seconds":steady(60), "hitches":[[400, 150]]}))
            .unwrap();
        assert_eq!(fed, json!({"seconds":60, "hitches":1}));
        let finished = recorder
            .finish(
                &json!({
                    "watchId":watch_id,
                    "durationMs":90_000,
                    "title":"Some Game\n",
                    "seconds":steady(90)[60..],
                    "hitches":[[80_000, 200]],
                }),
                None,
            )
            .unwrap();
        let report = &finished["report"];
        assert_eq!(report["title"], "Some Game");
        assert_eq!(report["durationMs"], 90_000);
        assert!(report["endedAt"].as_u64().unwrap() > 1_700_000_000);
        assert_eq!(report["stream"]["seconds"], 90);
        assert_eq!(report["stream"]["fps"], 120.0);
        assert_eq!(report["stream"]["pingMs"], 18.2);
        assert_eq!(report["incidentsTotal"], 2);
        assert_eq!(report["hitches"]["count"], 2);
        assert_eq!(report["hitches"]["frozenMs"], 350);
        assert_eq!(report["hitches"]["longestMs"], 200);

        let router = &report["router"];
        if router["measured"] == true {
            // This machine answers its own pings: about nine were sent.
            let sent = router["sent"].as_u64().unwrap();
            assert!((5..=12).contains(&sent), "{router}");
            assert_eq!(router["lossPercent"], 0.0, "{router}");
            assert_eq!(router["address"], "127.0.0.1");
            // The first standstill happened while the router answered on
            // time; the second long after the pings recorded here.
            assert_eq!(report["incidents"][0]["cause"], "outside");
            assert_eq!(report["hitches"]["outside"]["count"], 1);
        } else {
            // A machine that may not ping at all (some containers).
            assert_eq!(router["reason"], "not_permitted", "{router}");
            assert_eq!(report["incidents"][0]["cause"], "unknown");
        }
        assert_eq!(report["incidents"][1]["cause"], "unknown");
        assert_eq!(report["incidents"][1]["atMs"], 79_800);
        assert_eq!(report["incidents"][1]["router"], Value::Null);
        assert_eq!(report["incidents"][1]["routerLate"], 0);
        assert_eq!(report["incidents"][1]["routerPings"], 0);
        assert_eq!(report["incidents"][1]["stuckMs"], 0);
        assert_eq!(report["hitches"]["stuckMs"], 0);

        // The watch is over: its lanes stop and it takes nothing more.
        assert!(pings.stop.load(Ordering::Relaxed));
        assert!(recorder.watch.lock().unwrap().is_none());
        let late = recorder.feed(&json!({"watchId":watch_id, "seconds":steady(1)}));
        assert_eq!(late.unwrap_err().0, "no_watch");
        let count = pings.samples.lock().unwrap().len();
        thread::sleep(Duration::from_millis(700));
        assert_eq!(
            pings.samples.lock().unwrap().len(),
            count,
            "no ping after the end"
        );
    }

    #[test]
    fn a_new_watch_replaces_the_one_before() {
        let recorder = BlackBox::default();
        let first = recorder.start(&json!({"router":"127.0.0.1"})).unwrap();
        let first_pings = Arc::clone(&recorder.watch.lock().unwrap().as_ref().unwrap().pings);
        let second = recorder.start(&json!({"router":"127.0.0.1"})).unwrap();
        assert_ne!(first["watchId"], second["watchId"]);
        assert!(
            first_pings.stop.load(Ordering::Relaxed),
            "the first one stops"
        );

        let stale = recorder.feed(&json!({"watchId":first["watchId"], "seconds":steady(1)}));
        assert_eq!(stale.unwrap_err().0, "no_watch");
        recorder
            .feed(&json!({"watchId":second["watchId"], "seconds":steady(1)}))
            .unwrap();

        // Finishing the old watch reviews what comes with the request,
        // without the router, and leaves the new watch alone.
        let finished = recorder
            .finish(
                &json!({"watchId":first["watchId"], "durationMs":120_000, "seconds":steady(120)}),
                None,
            )
            .unwrap();
        assert_eq!(finished["report"]["router"]["reason"], "not_watched");
        assert_eq!(finished["report"]["router"]["measured"], false);
        assert!(recorder.watch.lock().unwrap().is_some());

        // A shell that does not know the name of its watch gets the running one.
        let finished = recorder
            .finish(&json!({"durationMs":120_000, "seconds":steady(120)}), None)
            .unwrap();
        assert_ne!(finished["report"]["router"]["reason"], "not_watched");
        assert!(recorder.watch.lock().unwrap().is_none());
    }

    #[test]
    fn only_a_home_router_is_pinged() {
        let recorder = BlackBox::default();
        for wrong in [json!("8.8.8.8"), json!("router"), json!(7)] {
            let refused = recorder.start(&json!({"router":wrong}));
            assert_eq!(refused.unwrap_err().0, "invalid_params");
        }
        assert!(recorder.watch.lock().unwrap().is_none());
    }

    #[test]
    fn a_game_too_short_to_judge_has_no_report() {
        let recorder = BlackBox::default();
        let short = recorder
            .finish(&json!({"durationMs":59_000, "seconds":steady(59)}), None)
            .unwrap();
        assert_eq!(short, json!({"report":null, "reason":"too_short"}));
        let empty = recorder
            .finish(&json!({"durationMs":600_000}), None)
            .unwrap();
        assert_eq!(empty["report"], Value::Null);
        let wrong = recorder.finish(&json!({"durationMs":"long", "seconds":steady(90)}), None);
        assert_eq!(wrong.unwrap_err().0, "invalid_params");
        let negative = recorder.finish(&json!({"durationMs":-1, "seconds":steady(90)}), None);
        assert_eq!(negative.unwrap_err().0, "invalid_params");
        // A shell may write a whole number of milliseconds as 90000.0.
        let decimal = recorder
            .finish(&json!({"durationMs":90_000.0, "seconds":steady(90)}), None)
            .unwrap();
        assert_eq!(decimal["report"]["durationMs"], 90_000);
        assert_eq!(decimal["report"]["clockSlackMs"], 0);
        // How far the clocks may be apart is kept with the review.
        let unsure = recorder
            .finish(
                &json!({"durationMs":90_000, "clockSlackMs":12.4, "seconds":steady(90)}),
                None,
            )
            .unwrap();
        assert_eq!(unsure["report"]["clockSlackMs"], 13);
    }

    #[test]
    fn the_review_of_the_last_game_is_kept() {
        let folder = tempfile::tempdir().unwrap();
        assert_eq!(last(folder.path()), Value::Null, "no game yet");

        let recorder = BlackBox::default();
        let finished = recorder
            .finish(
                &json!({"durationMs":120_000, "title":"Kept", "seconds":steady(120)}),
                Some(folder.path()),
            )
            .unwrap();
        assert_eq!(last(folder.path()), finished["report"]);
        assert_eq!(last(folder.path())["title"], "Kept");
        assert!(
            !folder
                .path()
                .join(format!("{LAST_REVIEW_FILE}.tmp"))
                .exists()
        );

        // A game too short to judge does not replace it.
        recorder
            .finish(
                &json!({"durationMs":5_000, "seconds":steady(5)}),
                Some(folder.path()),
            )
            .unwrap();
        assert_eq!(last(folder.path())["title"], "Kept");

        // A file that is not a review is ignored.
        std::fs::write(folder.path().join(LAST_REVIEW_FILE), b"{\"title\":").unwrap();
        assert_eq!(last(folder.path()), Value::Null);
        std::fs::write(folder.path().join(LAST_REVIEW_FILE), b"[1, 2]").unwrap();
        assert_eq!(last(folder.path()), Value::Null);
    }

    #[test]
    fn a_long_list_of_incidents_is_cut_in_the_report() {
        let recorder = BlackBox::default();
        let hitches: Vec<Value> = (0..300)
            .map(|index| json!([10_000 + index * 5_000, 120]))
            .collect();
        let finished = recorder
            .finish(
                &json!({"durationMs":1_800_000, "seconds":steady(1_800), "hitches":hitches}),
                None,
            )
            .unwrap();
        let report = &finished["report"];
        assert_eq!(report["incidentsTotal"], 300);
        assert_eq!(
            report["incidents"].as_array().unwrap().len(),
            LISTED_INCIDENTS
        );
        assert_eq!(report["hitches"]["unknown"]["count"], 300);
        assert_eq!(report["verdict"], json!({"grade":"bad", "cause":"unknown"}));
        assert_eq!(report["advice"], json!(["run_test"]));
        assert!(serde_json::to_vec(report).unwrap().len() < 40_000);
    }

    #[test]
    fn a_stuck_interface_is_this_computers_doing() {
        let recorder = BlackBox::default();
        // Twelve standstills in ten minutes, the interface of the
        // application stuck for nearly all of each.
        let hitches: Vec<Value> = (0..12)
            .map(|index| json!([30_000 + index * 45_000, 200, 180]))
            .collect();
        let finished = recorder
            .finish(
                &json!({"durationMs":600_000, "seconds":steady(600), "hitches":hitches}),
                None,
            )
            .unwrap();
        let report = &finished["report"];
        assert_eq!(
            report["hitches"]["computer"],
            json!({"count":12, "frozenMs":2_400})
        );
        assert_eq!(report["hitches"]["stuckMs"], 2_160);
        assert_eq!(report["incidents"][0]["cause"], "computer");
        assert_eq!(report["incidents"][0]["stuckMs"], 180);
        assert_eq!(
            report["verdict"],
            json!({"grade":"bad", "cause":"computer"})
        );
        // Other programs are the first suspect, before the stream itself.
        assert_eq!(
            report["advice"],
            json!(["close_programs", "lighter_stream"])
        );
    }

    fn found(cause: &'static str, home: u32, limited_seconds: u32) -> Review {
        Review {
            router: None,
            router_hiccups: 0,
            stream: review::Stream {
                limited_seconds,
                ..review::Stream::default()
            },
            incidents: Vec::new(),
            home: review::Count {
                incidents: home,
                frozen_ms: home * 100,
            },
            outside: review::Count::default(),
            computer: review::Count::default(),
            unknown: review::Count::default(),
            slow: review::Count::default(),
            grade: if cause == "none" {
                Grade::Good
            } else {
                Grade::Bad
            },
            cause,
        }
    }

    #[test]
    fn the_advice_follows_the_cause_and_the_link() {
        assert!(advice(&found("none", 0, 0), LinkKind::Wifi).is_empty());
        assert_eq!(
            advice(&found("home", 9, 0), LinkKind::Wifi),
            ["use_cable", "move_closer", "pause_downloads"]
        );
        assert_eq!(
            advice(&found("home", 9, 0), LinkKind::Ethernet),
            ["check_cable", "restart_router", "pause_downloads"]
        );
        assert_eq!(
            advice(&found("outside", 0, 0), LinkKind::Ethernet),
            ["run_test", "pause_downloads"]
        );
        assert_eq!(
            advice(&found("computer", 0, 40), LinkKind::Wifi),
            ["lighter_stream", "close_programs"]
        );
        assert_eq!(
            advice(&found("mixed", 3, 0), LinkKind::Unknown),
            ["use_cable", "restart_router", "pause_downloads", "run_test"]
        );
        assert_eq!(advice(&found("mixed", 0, 0), LinkKind::Wifi), ["run_test"]);
        assert_eq!(
            advice(&found("unknown", 0, 0), LinkKind::Vpn),
            ["disable_vpn", "run_test"]
        );
        // A computer that struggled is mentioned next to the main cause.
        assert_eq!(
            advice(&found("home", 9, 25), LinkKind::Wifi),
            [
                "use_cable",
                "move_closer",
                "pause_downloads",
                "lighter_stream"
            ]
        );
        assert_eq!(
            advice(&found("none", 0, 25), LinkKind::Wifi),
            ["lighter_stream"]
        );
    }
}
