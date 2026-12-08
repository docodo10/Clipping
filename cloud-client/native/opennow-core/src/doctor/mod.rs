//! Fork: the network doctor. Nothing in this folder exists in OpenNOW.
//!
//! One request, `doctor.run`, measures three things at once for a few
//! seconds: the home router, the streaming server in use and a second server
//! as a witness. Comparing them tells where a hiccup happens (see
//! `analysis.rs`). While it runs it sends `doctor.progress` events.
//!
//! It only talks to the router of the home network (a private address) and
//! to streaming regions the shell passes in, which the application already
//! contacts to compare them. Nothing else is contacted and the test stores
//! nothing.
//!
//! The `doctor.session.*` requests are the black box of a game: the router
//! is watched while the game is streamed, and every standstill of the picture
//! is placed once the game is over (`session.rs`, rules in `review.rs`).

mod analysis;
mod http;
mod icmp;
mod review;
mod route;
mod session;

pub use session::handle as session;

use analysis::{Limits, Path, Sample, Summary, Verdict};
use route::LinkKind;
use serde_json::{Value, json};
use std::net::Ipv4Addr;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Mutex, PoisonError, mpsc};
use std::thread;
use std::time::{Duration, Instant};

const DEFAULT_SECONDS: u64 = 20;
const SHORTEST_SECONDS: u64 = 5;
const LONGEST_SECONDS: u64 = 60;
/// The shell sends at most this many (`maximumRegions` in NetworkDoctor.qml).
const MAX_REGIONS: usize = 64;

/// Probes leave from several lanes at staggered times, so one slow answer
/// never delays the next probe: the router gets a ping every 100 ms and each
/// server a request every 250 ms, whatever happens to the ones before.
const ROUTER_LANES: u8 = 5;
const ROUTER_PERIOD: Duration = Duration::from_millis(500);
const ROUTER_TIMEOUT: Duration = Duration::from_millis(500);
const REMOTE_LANES: u8 = 4;
const REMOTE_PERIOD: Duration = Duration::from_millis(1_000);
const REMOTE_TIMEOUT: Duration = Duration::from_millis(2_000);

const PROGRESS_EVERY: Duration = Duration::from_millis(500);
/// How often a running test looks whether it was stopped.
const STOP_CHECK_EVERY: Duration = Duration::from_millis(50);
/// How long a new test waits for a stopped one to let go. A stopped test
/// ends with the probes it had already sent, the slowest of which is the
/// opening of a connection to a server that does not answer.
const STOPPING_PATIENCE: Duration = Duration::from_secs(10);
/// A server is called faster only when the gap is worth changing server for.
const WORTHWHILE_GAIN_MS: f32 = 15.0;
/// How much later than usual an answer must be to be listed in the report.
/// Less than a hiccup: the list is there to tune the rules on real homes.
const LISTED_MARGIN_MS: f32 = 10.0;
/// A report stays small even on a very bad connection.
const LISTED_AT_MOST: usize = 120;

/// One test at a time: two would disturb each other's measurements. Holds
/// the cancellation of the test that is running.
static RUNNING: Mutex<Option<crate::requests::Cancellation>> = Mutex::new(None);

/// The right to run a test, given back when the test ends, however it ends.
struct Turn;

impl Drop for Turn {
    fn drop(&mut self) {
        *RUNNING.lock().unwrap_or_else(PoisonError::into_inner) = None;
    }
}

/// Refuses a test while another one is really running. When the other one
/// was stopped, waits for it to let go instead: the player who presses Stop
/// and then Start must not be told that a test is already running.
fn take_turn(cancellation: &crate::requests::Cancellation) -> Result<Turn, (String, String)> {
    let patience = Instant::now() + STOPPING_PATIENCE;
    loop {
        {
            let mut running = RUNNING.lock().unwrap_or_else(PoisonError::into_inner);
            match running.as_ref() {
                None => {
                    *running = Some(cancellation.clone());
                    return Ok(Turn);
                }
                Some(other) if !other.cancelled() || Instant::now() >= patience => {
                    return Err((
                        "doctor_busy".to_owned(),
                        "A network test is already running.".to_owned(),
                    ));
                }
                Some(_) => {}
            }
        }
        if cancellation.cancelled() {
            return Err(stopped());
        }
        thread::sleep(STOP_CHECK_EVERY / 2);
    }
}

fn stopped() -> (String, String) {
    (
        "cancelled".to_owned(),
        "The network test was stopped.".to_owned(),
    )
}

struct Region {
    url: String,
    name: String,
}

struct Plan {
    duration: Duration,
    regions: Vec<Region>,
    selected: String,
    /// Replaces the router found on this computer. For tests and for homes
    /// where the lookup fails.
    router: Option<Ipv4Addr>,
}

impl Plan {
    fn from_params(params: &Value) -> Result<Self, String> {
        let seconds = match &params["durationSeconds"] {
            Value::Null => DEFAULT_SECONDS,
            value => value
                .as_u64()
                .ok_or_else(|| "durationSeconds must be a whole number".to_owned())?,
        };
        let mut regions: Vec<Region> = Vec::new();
        if let Some(listed) = params["regions"].as_array() {
            if listed.len() > MAX_REGIONS {
                return Err(format!(
                    "At most {MAX_REGIONS} regions can be tested at once"
                ));
            }
            for region in listed {
                let url = region["url"].as_str().unwrap_or_default();
                if !http::valid_url(url) {
                    return Err("Every region needs an http or https url".to_owned());
                }
                if regions.iter().all(|known| known.url != url) {
                    regions.push(Region {
                        url: url.to_owned(),
                        name: region["name"].as_str().unwrap_or(url).to_owned(),
                    });
                }
            }
        } else if !params["regions"].is_null() {
            return Err("regions must be a list".to_owned());
        }
        let router = match &params["router"] {
            Value::Null => None,
            value => Some(
                value
                    .as_str()
                    .and_then(|text| text.parse::<Ipv4Addr>().ok())
                    .filter(home_address)
                    .ok_or_else(|| "router must be an address of the home network".to_owned())?,
            ),
        };
        Ok(Self {
            duration: Duration::from_secs(seconds.clamp(SHORTEST_SECONDS, LONGEST_SECONDS)),
            regions,
            selected: params["selected"].as_str().unwrap_or_default().to_owned(),
            router,
        })
    }
}

/// Addresses a home router can have. The doctor pings nothing else: a next
/// hop with any other address is equipment of the internet provider, and its
/// hiccups must not be blamed on the home.
fn home_address(address: &Ipv4Addr) -> bool {
    address.is_private() || address.is_loopback() || address.is_link_local()
}

/// Why this link has no home router to ping.
fn no_router_reason(link: &route::Link) -> &'static str {
    if link.kind == LinkKind::Vpn {
        "vpn"
    } else if link.gateway.is_some() {
        // The next hop exists but belongs to the provider.
        "direct"
    } else {
        "no_router"
    }
}

/// Handles `doctor.run`.
pub fn run(
    params: &Value,
    output: &mpsc::Sender<Value>,
    request_id: &str,
) -> Result<Value, (String, String)> {
    let plan =
        Plan::from_params(params).map_err(|message| ("invalid_params".to_owned(), message))?;
    let cancellation = crate::requests::current();
    let _turn = take_turn(&cancellation)?;
    let report = measure(&plan, &|| cancellation.cancelled(), &|mut payload| {
        payload["requestId"] = json!(request_id);
        let _ = output.send(json!({"type":"event", "name":"doctor.progress", "payload":payload}));
    });
    report.ok_or_else(stopped)
}

/// What the lanes of one target collected.
#[derive(Default)]
struct Track {
    samples: Mutex<Vec<Sample>>,
    /// Why a lane could not probe at all.
    failure: Mutex<Option<String>>,
}

impl Track {
    fn record(&self, sample: Sample) {
        self.samples
            .lock()
            .expect("doctor samples poisoned")
            .push(sample);
    }

    fn fail(&self, message: String) {
        *self.failure.lock().expect("doctor failure poisoned") = Some(message);
    }

    /// The latest answer, for the live display.
    fn latest_ms(&self) -> Option<f32> {
        let samples = self.samples.lock().expect("doctor samples poisoned");
        samples
            .iter()
            .max_by_key(|sample| sample.at_ms)
            .and_then(|sample| sample.rtt_ms)
    }

    fn finish(self) -> (Vec<Sample>, Option<String>) {
        let mut samples = self.samples.into_inner().expect("doctor samples poisoned");
        samples.sort_by_key(|sample| sample.at_ms);
        (
            samples,
            self.failure.into_inner().expect("doctor failure poisoned"),
        )
    }
}

/// Timing shared by the lanes of a test.
struct Schedule<'a> {
    clock: Instant,
    deadline: Instant,
    stop: &'a AtomicBool,
}

impl Schedule<'_> {
    /// Sends one probe per `period` from this lane until the test ends. The
    /// lanes of a target start a fraction of the period apart. `probe`
    /// returns `None` for a measurement that must not be counted.
    fn run_lane(
        &self,
        (lane, lanes): (u8, u8),
        period: Duration,
        track: &Track,
        mut probe: impl FnMut(u16) -> Option<Option<f32>>,
    ) {
        let mut next = self.clock + period / u32::from(lanes) * u32::from(lane);
        let mut sequence = 0_u16;
        loop {
            loop {
                let now = Instant::now();
                if self.stop.load(Ordering::Relaxed) || now >= self.deadline {
                    return;
                }
                if now >= next {
                    break;
                }
                thread::sleep((next - now).min(Duration::from_millis(20)));
            }
            let at_ms = self.clock.elapsed().as_millis() as u32;
            if let Some(rtt_ms) = probe(sequence) {
                track.record(Sample {
                    at_ms,
                    rtt_ms,
                    lane,
                });
            }
            sequence = sequence.wrapping_add(1);
            // A slow answer gives up the slots it covered.
            let now = Instant::now();
            next += period;
            while next <= now {
                next += period;
            }
        }
    }
}

/// A region with how fast it answered when the servers were chosen.
struct Candidate<'a> {
    region: &'a Region,
    quick_ms: f32,
}

/// Times every region once and returns the ones that answered, fastest first.
fn reachable<'a>(
    regions: &'a [Region],
    cancelled: &(dyn Fn() -> bool + Sync),
) -> Vec<Candidate<'a>> {
    let found = Mutex::new(Vec::new());
    thread::scope(|scope| {
        for region in regions {
            let found = &found;
            scope.spawn(move || {
                if cancelled() {
                    return;
                }
                let Ok(mut probe) = http::Probe::open(&region.url, REMOTE_TIMEOUT) else {
                    return;
                };
                // A stopped test skips the probes it has not sent yet.
                let quick_ms = (0..2)
                    .filter_map(|_| match (!cancelled()).then(|| probe.sample()) {
                        Some(http::Trip::Answered(elapsed_ms)) => Some(elapsed_ms),
                        _ => None,
                    })
                    .min_by(f32::total_cmp);
                if let Some(quick_ms) = quick_ms {
                    found
                        .lock()
                        .expect("doctor candidates poisoned")
                        .push(Candidate { region, quick_ms });
                }
            });
        }
    });
    let mut found = found.into_inner().expect("doctor candidates poisoned");
    found.sort_by(|left, right| left.quick_ms.total_cmp(&right.quick_ms));
    found
}

/// Runs the whole test. `None` when it was cancelled.
fn measure(
    plan: &Plan,
    cancelled: &(dyn Fn() -> bool + Sync),
    progress: &(dyn Fn(Value) + Sync),
) -> Option<Value> {
    let duration_ms = plan.duration.as_millis() as u32;
    progress(json!({"phase":"preparing", "elapsedMs":0, "durationMs":duration_ms}));

    let link = route::default_link();
    let router_address = plan.router.or(link.gateway.filter(home_address));
    let candidates = reachable(&plan.regions, cancelled);
    if cancelled() {
        return None;
    }
    // Every server that answered, fastest first, for whoever reads the report.
    let regions: Vec<Value> = candidates
        .iter()
        .map(|candidate| json!({"name":candidate.region.name, "ms":tenth(candidate.quick_ms)}))
        .collect();
    // The server the player uses, or the fastest when none is chosen or the
    // chosen one does not answer. The witness is the fastest of the others.
    let server = candidates
        .iter()
        .find(|candidate| candidate.region.url == plan.selected)
        .or(candidates.first());
    let witness = server.and_then(|server| {
        candidates
            .iter()
            .find(|candidate| candidate.region.url != server.region.url)
    });

    let (router_track, server_track, witness_track) =
        (Track::default(), Track::default(), Track::default());
    let stop = AtomicBool::new(false);
    let clock = Instant::now();
    let schedule = Schedule {
        clock,
        deadline: clock + plan.duration,
        stop: &stop,
    };
    let mut was_cancelled = false;
    thread::scope(|scope| {
        if let Some(address) = router_address {
            for lane in 0..ROUTER_LANES {
                let (schedule, track) = (&schedule, &router_track);
                scope.spawn(move || match icmp::Pinger::open(address, ROUTER_TIMEOUT) {
                    Ok(mut pinger) => {
                        schedule.run_lane((lane, ROUTER_LANES), ROUTER_PERIOD, track, |sequence| {
                            Some(match pinger.ping(sequence) {
                                icmp::Echo::Answered(elapsed_ms) => Some(elapsed_ms),
                                icmp::Echo::Lost => None,
                            })
                        });
                    }
                    Err(message) => track.fail(message),
                });
            }
        }
        for (target, track) in [(server, &server_track), (witness, &witness_track)] {
            let Some(target) = target else { continue };
            for lane in 0..REMOTE_LANES {
                let (schedule, url) = (&schedule, target.region.url.as_str());
                scope.spawn(move || match http::Probe::open(url, REMOTE_TIMEOUT) {
                    Ok(mut probe) => {
                        schedule.run_lane((lane, REMOTE_LANES), REMOTE_PERIOD, track, |_| {
                            match probe.sample() {
                                http::Trip::Answered(elapsed_ms) => Some(Some(elapsed_ms)),
                                http::Trip::Lost => Some(None),
                                http::Trip::Reconnected => None,
                            }
                        });
                    }
                    Err(message) => track.fail(message),
                });
            }
        }

        let mut next_progress = clock;
        loop {
            if cancelled() {
                was_cancelled = true;
                break;
            }
            let elapsed = clock.elapsed();
            if elapsed >= plan.duration {
                break;
            }
            if Instant::now() >= next_progress {
                next_progress += PROGRESS_EVERY;
                progress(json!({
                    "phase":"measuring",
                    "elapsedMs":elapsed.as_millis() as u64,
                    "durationMs":duration_ms,
                    "routerMs":router_track.latest_ms().map(tenth),
                    "serverMs":server_track.latest_ms().map(tenth),
                    "witnessMs":witness_track.latest_ms().map(tenth),
                }));
            }
            thread::sleep(STOP_CHECK_EVERY.min(plan.duration - elapsed));
        }
        stop.store(true, Ordering::Relaxed);
    });
    if was_cancelled {
        return None;
    }

    let router = Measured::new(router_track, duration_ms, analysis::ROUTER, ROUTER_TIMEOUT);
    let server_result = Measured::new(server_track, duration_ms, analysis::REMOTE, REMOTE_TIMEOUT);
    let witness_result =
        Measured::new(witness_track, duration_ms, analysis::REMOTE, REMOTE_TIMEOUT);
    let verdict = analysis::diagnose(
        router.path(),
        server_result.path(),
        witness_result.path(),
        duration_ms,
    );
    // The witness is the fastest of the other servers. When the whole test
    // shows it clearly ahead of the server in use, it is worth suggesting.
    let faster = match (witness, &server_result.summary, &witness_result.summary) {
        (Some(witness), Some(in_use), Some(other))
            if other.median_ms + WORTHWHILE_GAIN_MS <= in_use.median_ms =>
        {
            Some(json!({
                "name":witness.region.name,
                "url":witness.region.url,
                "ms":tenth(other.median_ms),
                "serverMs":tenth(in_use.median_ms),
            }))
        }
        _ => None,
    };

    let mut router_json = router.to_json(match router_address {
        Some(_) => "no_reply",
        None => no_router_reason(&link),
    });
    router_json["address"] = json!(router_address.map(|address| address.to_string()));
    let remote_json = |measured: &Measured, target: Option<&Candidate<'_>>| {
        let mut value = measured.to_json(match target {
            Some(_) => "no_reply",
            None if plan.regions.is_empty() => "not_tested",
            None => "unreachable",
        });
        value["name"] = json!(target.map(|target| target.region.name.as_str()));
        value["url"] = json!(target.map(|target| target.region.url.as_str()));
        value
    };
    Some(json!({
        "durationMs":duration_ms,
        "link":{
            "kind":link.kind.as_str(),
            "name":link.name,
            "speedMbps":link.speed_mbps,
        },
        "router":router_json,
        "server":remote_json(&server_result, server),
        "witness":remote_json(&witness_result, witness),
        "faster":faster,
        "regions":regions,
        "regionsAsked":plan.regions.len(),
        "incidents":{
            "home":verdict.incidents.home.incidents,
            "line":verdict.incidents.line.incidents,
            "server":verdict.incidents.server.incidents,
        },
        "verdict":{
            "cause":verdict.cause,
            "grade":verdict.grade.as_str(),
            "home":verdict.home.map(analysis::Grade::as_str),
            "line":verdict.line.map(analysis::Grade::as_str),
            "server":verdict.server.map(analysis::Grade::as_str),
            "latency":verdict.latency.map(analysis::Grade::as_str),
        },
        "advice":advice(&verdict, link.kind, faster.is_some()),
    }))
}

/// One target once the test is over.
struct Measured {
    samples: Vec<Sample>,
    summary: Option<Summary>,
    failure: Option<String>,
    timeout_ms: u32,
}

impl Measured {
    fn new(track: Track, duration_ms: u32, limits: Limits, timeout: Duration) -> Self {
        let (samples, failure) = track.finish();
        Self {
            summary: analysis::summarize(&samples, duration_ms, limits),
            samples,
            failure,
            timeout_ms: timeout.as_millis() as u32,
        }
    }

    fn path(&self) -> Option<Path<'_>> {
        self.summary.as_ref().map(|summary| Path {
            samples: &self.samples,
            summary,
            timeout_ms: self.timeout_ms,
        })
    }

    /// `silent` says why there is nothing when probes were sent or planned
    /// and none came back.
    fn to_json(&self, silent: &str) -> Value {
        match &self.summary {
            Some(summary) => json!({
                "measured":true,
                "reason":"",
                "sent":summary.sent,
                "received":summary.received,
                "lossPercent":tenth(summary.loss_percent),
                "medianMs":tenth(summary.median_ms),
                "averageMs":tenth(summary.average_ms),
                "p95Ms":tenth(summary.p95_ms),
                "maxMs":tenth(summary.max_ms),
                "jitterMs":tenth(summary.jitter_ms),
                "spikes":summary.spikes,
                "grade":summary.grade.as_str(),
                "late":late_answers(&self.samples, summary.median_ms),
            }),
            None => json!({
                "measured":false,
                "reason":if self.samples.is_empty() && self.failure.is_some() && silent == "no_reply" {
                    "not_permitted"
                } else {
                    silent
                },
                "sent":self.samples.len(),
                "received":0,
            }),
        }
    }
}

/// The answers that came late or not at all, in the order they were asked
/// for: when the probe left, in milliseconds from the start of the test, and
/// how long the answer took (`null` when nothing came back).
fn late_answers(samples: &[Sample], median_ms: f32) -> Vec<Value> {
    samples
        .iter()
        .filter(|sample| {
            sample
                .rtt_ms
                .is_none_or(|rtt| rtt > median_ms + LISTED_MARGIN_MS)
        })
        .take(LISTED_AT_MOST)
        .map(|sample| json!([sample.at_ms, sample.rtt_ms.map(tenth)]))
        .collect()
}

/// Rounds to one decimal: finer than that is noise on a home network.
fn tenth(value: f32) -> f64 {
    (f64::from(value) * 10.0).round() / 10.0
}

/// What to try, most useful first. The shell turns each code into a sentence.
fn advice(verdict: &Verdict, link: LinkKind, faster_server_exists: bool) -> Vec<&'static str> {
    let mut steps = Vec::new();
    if link == LinkKind::Vpn {
        steps.push("disable_vpn");
    }
    match (verdict.cause, link) {
        ("home", LinkKind::Wifi) => steps.extend(["use_cable", "move_closer", "pause_downloads"]),
        ("home", LinkKind::Ethernet) => {
            steps.extend(["check_cable", "restart_router", "pause_downloads"]);
        }
        ("home", _) => steps.extend(["use_cable", "restart_router", "pause_downloads"]),
        ("home_or_line", LinkKind::Ethernet) => {
            steps.extend(["restart_router", "pause_downloads"]);
        }
        ("home_or_line", _) => steps.extend(["use_cable", "restart_router", "pause_downloads"]),
        ("line", _) => steps.extend(["restart_router", "pause_downloads", "contact_provider"]),
        ("server", _) => steps.push("other_server"),
        ("line_or_server", _) => steps.extend(["other_server", "restart_router"]),
        // Hiccups that could not be placed: the two cheapest things to try.
        ("unknown", _) if verdict.grade != analysis::Grade::Good => {
            steps.extend(["restart_router", "other_server"]);
        }
        _ => {}
    }
    // A far server is a separate matter from an unsteady one.
    if verdict
        .latency
        .is_some_and(|latency| latency != analysis::Grade::Good)
        && !steps.contains(&"other_server")
    {
        steps.push(if faster_server_exists {
            "closer_server"
        } else {
            "server_distance"
        });
    }
    steps
}

#[cfg(test)]
mod tests {
    use super::*;
    use analysis::{Attribution, Grade};
    use http::tests::Server;

    fn verdict(cause: &'static str, latency: Option<Grade>) -> Verdict {
        Verdict {
            cause,
            grade: if cause == "none" {
                Grade::Good
            } else {
                Grade::Bad
            },
            home: None,
            line: None,
            server: None,
            latency,
            incidents: Attribution::default(),
        }
    }

    #[test]
    fn the_request_is_checked_before_anything_is_measured() {
        let plan = Plan::from_params(&json!({})).unwrap();
        assert_eq!(plan.duration, Duration::from_secs(20));
        assert!(plan.regions.is_empty());
        assert_eq!(plan.router, None);

        let plan = Plan::from_params(&json!({
            "durationSeconds":600,
            "selected":"https://b.example/",
            "router":"192.168.1.1",
            "regions":[
                {"url":"https://a.example/", "name":"A"},
                {"url":"https://b.example/"},
                {"url":"https://a.example/", "name":"A again"},
            ],
        }))
        .unwrap();
        assert_eq!(plan.duration, Duration::from_secs(60), "capped");
        assert_eq!(plan.regions.len(), 2, "the same server is tested once");
        assert_eq!(plan.regions[0].name, "A");
        assert_eq!(plan.regions[1].name, "https://b.example/", "unnamed");
        assert_eq!(plan.selected, "https://b.example/");
        assert_eq!(plan.router, Some(Ipv4Addr::new(192, 168, 1, 1)));
        assert_eq!(
            Plan::from_params(&json!({"durationSeconds":1}))
                .unwrap()
                .duration,
            Duration::from_secs(5),
            "raised to the shortest useful test"
        );

        for wrong in [
            json!({"durationSeconds":"long"}),
            json!({"regions":"https://a.example/"}),
            json!({"regions":[{"url":"ftp://a.example/"}]}),
            json!({"regions":[{"name":"no url"}]}),
            json!({"regions":vec![json!({"url":"https://a.example/"}); MAX_REGIONS + 1]}),
            json!({"router":"8.8.8.8"}),
            json!({"router":"not an address"}),
            json!({"router":17}),
        ] {
            assert!(Plan::from_params(&wrong).is_err(), "{wrong}");
        }
    }

    #[test]
    fn only_addresses_of_a_home_network_can_be_pinged() {
        for address in [
            "192.168.1.1",
            "10.0.0.138",
            "172.16.0.1",
            "169.254.1.1",
            "127.0.0.1",
        ] {
            assert!(home_address(&address.parse().unwrap()), "{address}");
        }
        // 100.64.0.0/10 is the provider's side of a shared address.
        for address in [
            "8.8.8.8",
            "1.1.1.1",
            "100.64.0.1",
            "172.32.0.1",
            "192.0.2.1",
            "0.0.0.0",
        ] {
            assert!(!home_address(&address.parse().unwrap()), "{address}");
        }
    }

    #[test]
    fn the_advice_follows_the_cause_and_the_link() {
        let near = Some(Grade::Good);
        assert!(advice(&verdict("none", near), LinkKind::Wifi, false).is_empty());
        assert_eq!(
            advice(&verdict("home", near), LinkKind::Wifi, false),
            ["use_cable", "move_closer", "pause_downloads"]
        );
        assert_eq!(
            advice(&verdict("home", near), LinkKind::Ethernet, false),
            ["check_cable", "restart_router", "pause_downloads"]
        );
        assert_eq!(
            advice(&verdict("line", near), LinkKind::Ethernet, false),
            ["restart_router", "pause_downloads", "contact_provider"]
        );
        assert_eq!(
            advice(&verdict("server", near), LinkKind::Wifi, true),
            ["other_server"]
        );
        assert_eq!(
            advice(&verdict("home_or_line", near), LinkKind::Unknown, false),
            ["use_cable", "restart_router", "pause_downloads"]
        );
        assert_eq!(
            advice(&verdict("home_or_line", near), LinkKind::Ethernet, false),
            ["restart_router", "pause_downloads"],
            "a cable is already in use"
        );
        assert_eq!(
            advice(&verdict("none", near), LinkKind::Vpn, false),
            ["disable_vpn"]
        );
        assert_eq!(
            advice(&verdict("unknown", near), LinkKind::Wifi, false),
            ["restart_router", "other_server"],
            "hiccups that could not be placed"
        );
        let nothing_measured = Verdict {
            grade: Grade::Good,
            ..verdict("unknown", None)
        };
        assert!(advice(&nothing_measured, LinkKind::Unknown, false).is_empty());
    }

    #[test]
    fn a_far_server_gets_its_own_advice() {
        let far = Some(Grade::Fair);
        assert_eq!(
            advice(&verdict("none", far), LinkKind::Ethernet, true),
            ["closer_server"]
        );
        assert_eq!(
            advice(&verdict("none", far), LinkKind::Ethernet, false),
            ["server_distance"],
            "no faster server to suggest"
        );
        assert_eq!(
            advice(&verdict("server", far), LinkKind::Ethernet, true),
            ["other_server"],
            "changing server is already advised"
        );
        assert_eq!(
            advice(&verdict("home", far), LinkKind::Wifi, true),
            [
                "use_cable",
                "move_closer",
                "pause_downloads",
                "closer_server"
            ]
        );
    }

    fn plan(regions: &[(&Server, &str)], selected: &str, seconds: f32) -> Plan {
        Plan {
            duration: Duration::from_secs_f32(seconds),
            regions: regions
                .iter()
                .map(|(server, name)| Region {
                    url: server.url.clone(),
                    name: (*name).to_owned(),
                })
                .collect(),
            selected: selected.to_owned(),
            router: Some(Ipv4Addr::LOCALHOST),
        }
    }

    #[test]
    fn a_test_measures_the_router_and_two_servers_at_once() {
        let (near, far) = (Server::start(), Server::start());
        far.delay_ms.store(60, Ordering::Relaxed);
        let events = Mutex::new(Vec::new());
        let report = measure(
            &plan(&[(&far, "Far"), (&near, "Near")], &far.url, 2.5),
            &|| false,
            &|event| events.lock().unwrap().push(event),
        )
        .expect("not cancelled");

        assert_eq!(report["durationMs"], 2_500);
        assert_eq!(report["server"]["name"], "Far", "the chosen server is kept");
        assert_eq!(report["witness"]["name"], "Near");
        assert_eq!(report["server"]["measured"], true);
        assert_eq!(report["witness"]["measured"], true);
        // Four lanes, one request a second each, for 2.5 seconds.
        let sent = report["server"]["sent"].as_u64().unwrap();
        assert!((6..=12).contains(&sent), "{sent} probes to the server");
        assert!(report["server"]["medianMs"].as_f64().unwrap() >= 60.0);
        assert_eq!(report["faster"]["name"], "Near");
        assert_eq!(report["verdict"]["latency"], "fair");
        assert_eq!(report["regionsAsked"], 2);
        let regions = report["regions"].as_array().unwrap();
        assert_eq!(regions.len(), 2, "{regions:?}");
        assert_eq!(regions[0]["name"], "Near", "the fastest comes first");
        assert!(regions[1]["ms"].as_f64().unwrap() >= 60.0, "{regions:?}");
        assert!(
            report["advice"]
                .as_array()
                .unwrap()
                .contains(&json!("closer_server")),
            "{}",
            report["advice"]
        );

        // The router is this machine. Where the system forbids pings the
        // report says so instead of inventing a measurement.
        if report["router"]["measured"] == true {
            let pings = report["router"]["sent"].as_u64().unwrap();
            assert!((15..=30).contains(&pings), "{pings} pings to the router");
            assert_eq!(report["router"]["address"], "127.0.0.1");
        } else {
            assert_eq!(report["router"]["reason"], "not_permitted");
            assert_eq!(report["verdict"]["home"], Value::Null);
        }

        let events = events.into_inner().unwrap();
        assert_eq!(events[0]["phase"], "preparing");
        assert!(
            events
                .iter()
                .filter(|event| event["phase"] == "measuring")
                .count()
                >= 3,
            "progress is reported while measuring"
        );
    }

    #[test]
    fn a_server_that_stalls_shows_up_as_incidents() {
        let (steady, stalling) = (Server::start(), Server::start());
        let stop = AtomicBool::new(false);
        let report = thread::scope(|scope| {
            // Stall for 300 ms out of every 800 ms.
            scope.spawn(|| {
                while !stop.load(Ordering::Relaxed) {
                    stalling.delay_ms.store(0, Ordering::Relaxed);
                    thread::sleep(Duration::from_millis(500));
                    stalling.delay_ms.store(250, Ordering::Relaxed);
                    thread::sleep(Duration::from_millis(300));
                }
            });
            let report = measure(
                &plan(
                    &[(&steady, "Steady"), (&stalling, "Stalling")],
                    &stalling.url,
                    4.0,
                ),
                &|| false,
                &|_| {},
            );
            stop.store(true, Ordering::Relaxed);
            report
        })
        .expect("not cancelled");

        assert_eq!(report["server"]["name"], "Stalling");
        assert!(
            report["server"]["spikes"].as_u64().unwrap() >= 1,
            "{}",
            report["server"]
        );
        let late = report["server"]["late"].as_array().unwrap();
        assert!(!late.is_empty(), "the late answers are listed");
        assert!(
            late.iter()
                .all(|entry| entry[0].is_u64() && (entry[1].is_null() || entry[1].is_f64())),
            "{late:?}"
        );
        let incidents = &report["incidents"];
        let placed = incidents["home"].as_u64().unwrap()
            + incidents["line"].as_u64().unwrap()
            + incidents["server"].as_u64().unwrap();
        assert!(placed >= 1, "{incidents}");
        assert_ne!(report["verdict"]["cause"], "none");
        assert_ne!(report["verdict"]["grade"], "good");
    }

    #[test]
    fn without_servers_only_the_router_is_tested() {
        let report = measure(&plan(&[], "", 1.0), &|| false, &|_| {}).unwrap();
        assert_eq!(report["server"]["measured"], false);
        assert_eq!(report["server"]["reason"], "not_tested");
        assert_eq!(report["witness"]["reason"], "not_tested");
        assert_eq!(report["faster"], Value::Null);
        assert_eq!(report["verdict"]["line"], Value::Null);
        assert_eq!(report["verdict"]["latency"], Value::Null);
    }

    #[test]
    fn servers_that_do_not_answer_are_reported_unreachable() {
        let gone = {
            let listener = std::net::TcpListener::bind(("127.0.0.1", 0)).unwrap();
            format!("http://{}/", listener.local_addr().unwrap())
        };
        let plan = Plan {
            duration: Duration::from_secs(1),
            regions: vec![Region {
                url: gone.clone(),
                name: "Gone".to_owned(),
            }],
            selected: gone,
            router: None,
        };
        let report = measure(&plan, &|| false, &|_| {}).unwrap();
        assert_eq!(report["server"]["measured"], false);
        assert_eq!(report["server"]["reason"], "unreachable");
        assert_eq!(report["server"]["name"], Value::Null);
    }

    #[test]
    fn the_report_lists_late_and_lost_answers() {
        let sample = |at_ms, rtt_ms| Sample {
            at_ms,
            rtt_ms,
            lane: 0,
        };
        let samples = [
            sample(0, Some(2.0)),
            sample(100, Some(11.9)),
            sample(200, Some(12.14)),
            sample(300, None),
            sample(400, Some(250.0)),
        ];
        assert_eq!(
            late_answers(&samples, 2.0),
            [json!([200, 12.1]), json!([300, null]), json!([400, 250.0])],
            "ten milliseconds later than usual, or lost"
        );
        let many = vec![sample(0, None); LISTED_AT_MOST + 50];
        assert_eq!(late_answers(&many, 2.0).len(), LISTED_AT_MOST);
    }

    #[test]
    fn one_test_runs_at_a_time_and_a_stopped_one_is_waited_for() {
        let requests = std::sync::Arc::new(crate::requests::Requests::default());
        let first = requests.admit("first", "doctor.run").unwrap();
        let second = requests.admit("second", "doctor.run").unwrap();

        // A test that is really running refuses the next one at once.
        let turn = take_turn(&first.token).expect("nothing is running");
        let started = Instant::now();
        let refused = take_turn(&second.token).err().expect("a test is running");
        assert_eq!(refused.0, "doctor_busy");
        assert!(started.elapsed() < Duration::from_secs(1), "refused late");

        // Once it is stopped, the next one waits for it to let go.
        requests.cancel("first");
        let waited = thread::scope(|scope| {
            scope.spawn(move || {
                thread::sleep(Duration::from_millis(300));
                drop(turn);
            });
            let started = Instant::now();
            let turn = take_turn(&second.token).expect("the stopped test let go");
            let waited = started.elapsed();
            drop(turn);
            waited
        });
        assert!(waited >= Duration::from_millis(250), "{waited:?}");

        // A test that is stopped while it waits gives up without running.
        let third = requests.admit("third", "doctor.run").unwrap();
        let held = take_turn(&third.token).unwrap();
        requests.cancel("third");
        requests.cancel("second");
        let given_up = take_turn(&second.token)
            .err()
            .expect("stopped while waiting");
        assert_eq!(given_up.0, "cancelled");
        drop(held);
        assert!(RUNNING.lock().unwrap().is_none(), "the turn was given back");
    }

    #[test]
    fn a_cancelled_test_reports_nothing() {
        let server = Server::start();
        let started = Instant::now();
        let asked = std::sync::atomic::AtomicU32::new(0);
        let report = measure(
            &plan(&[(&server, "Only")], "", 30.0),
            &|| asked.fetch_add(1, Ordering::Relaxed) >= 3,
            &|_| {},
        );
        assert!(report.is_none());
        assert!(
            started.elapsed() < Duration::from_secs(10),
            "a cancelled test stops early"
        );
    }
}
