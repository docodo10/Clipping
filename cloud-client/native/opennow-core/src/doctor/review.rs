//! Fork: the rules of the black box.
//!
//! Pure functions, like `analysis.rs`. During a game the shell notes every
//! moment the picture stood still and what the stream measured each second,
//! while the core keeps pinging the home router (`session.rs`). Once the game
//! is over each standstill is placed by asking what the router did then:
//!
//! - it was late too: the trouble was inside the home (Wi-Fi, cable);
//! - it answered as usual: the trouble was somewhere else, which can be the
//!   internet line, the server, the game or this computer;
//! - it could not be asked: nobody can tell.
//!
//! Before any of that, the application says how long its own interface was
//! stuck during each standstill. A computer too busy to run the interface
//! cannot show an image whatever the network does, and its router pings come
//! back late for the same reason: such a standstill is this computer's.
//!
//! Some routers are late, or ignore pings, all game long whatever the
//! network does. A late answer next to a standstill then proves nothing, so
//! the home is only blamed when the router was late more than it usually is
//! (`LUCK_LIMIT`). When it was not, the trouble is still placed somewhere
//! else if nearly every ping came back on time (`MOSTLY_ON_TIME`); otherwise
//! nobody can tell.
//!
//! A standstill is what a player sees. A late router answer alone is not
//! counted as one: many go unnoticed.

use super::analysis::{self, Grade, Sample, Summary};

/// One second of the stream, as the streamer measured it. `at_ms` is when the
/// second ended, counted from the start of the watch.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Second {
    pub at_ms: u32,
    pub fps: Option<f32>,
    pub ping_ms: Option<f32>,
    pub jitter_ms: Option<f32>,
    pub loss_percent: Option<f32>,
    pub decode_ms: Option<f32>,
    pub bitrate_mbps: Option<f32>,
    /// Images thrown away on this computer because they came too late.
    pub drops: u32,
    /// The streamer said no image was making progress.
    pub stalled: bool,
    /// The application said this computer could not decode fast enough.
    pub limited: bool,
}

/// No new image for `gap_ms`, until one came at `at_ms`. For `stuck_ms` of
/// it the interface of the application did not run at all.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Hitch {
    pub at_ms: u32,
    pub gap_ms: u32,
    pub stuck_ms: u32,
}

/// The router pings of the whole game.
#[derive(Clone, Copy)]
pub struct Router<'a> {
    /// Sorted by the time they left.
    pub samples: &'a [Sample],
    /// How long a ping waits before it counts as lost.
    pub timeout_ms: u32,
    /// How far the clock of the standstills may be from the clock of these
    /// pings: the shell and the core each have their own.
    pub clock_slack_ms: u32,
}

pub struct Input<'a> {
    pub duration_ms: u32,
    pub seconds: &'a [Second],
    pub hitches: &'a [Hitch],
    /// `None` when the router was not pinged at all.
    pub router: Option<Router<'a>>,
}

/// Standstills closer than this are one incident.
const JOIN_GAP_MS: u32 = 1_000;
/// A ping every 100 ms can leave just after a stall began, and the picture
/// stands still a little after the network did. What the two clocks may
/// differ by comes on top (`Router::clock_slack_ms`), up to a limit: beyond
/// it nothing can be matched any more.
const ROUTER_SLACK_MS: u32 = 150;
const MAX_CLOCK_SLACK_MS: u32 = 2_000;
/// The home is cleared only when the router answered on time this close to
/// the incident.
const CLEAR_WINDOW_MS: u32 = 500;
/// The router is taken to have shared a standstill when finding that many
/// late answers around it by luck alone, given how often the router was late
/// over the whole game, had less than this chance.
const LUCK_LIMIT: f64 = 0.10;
/// One late answer among many does not make a standstill: with at most this
/// share of late answers around an incident the router answered as usual.
const MOSTLY_ON_TIME: f64 = 0.05;
/// With the interface stuck for this share of an incident, the computer was
/// too busy to show images: nothing else needs to have gone wrong.
const STUCK_SHARE: f32 = 0.5;
/// The streamer reports a second once it is over, so what it says about an
/// incident arrives up to a second and a half after it.
const STREAM_BEFORE_MS: u32 = 500;
const STREAM_AFTER_MS: u32 = 1_500;

/// From this share of lost packets a second counts as lossy. The application
/// uses the same mark for its own warning.
const LOSS_MARK_PERCENT: f32 = 0.5;
const PING_MARGIN_MS: f32 = analysis::SPIKE_MARGIN_MS;
const JITTER_MARGIN_MS: f32 = 8.0;

/// A long run of short standstills on a healthy network is a game that sends
/// few images (a loading screen, a heavy scene), not a series of hiccups.
/// Shorter than two seconds it is felt as one hiccup, and counted as one.
const SLOW_LENGTH_MS: u32 = 2_000;
const SLOW_GAPS: u32 = 10;
const SLOW_LONGEST_MS: u32 = 500;

/// One incident every ten minutes is hardly noticed; one a minute spoils a
/// game. The time spent frozen counts as well: a single long freeze is bad.
const FAIR_PER_HOUR: f32 = 6.0;
const BAD_PER_HOUR: f32 = 60.0;
const FAIR_FROZEN_SHARE: f32 = 0.001;
const BAD_FROZEN_SHARE: f32 = 0.01;
/// The part that holds this share of the frozen time is named as the cause.
const DOMINANT_SHARE: f32 = 0.6;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Cause {
    Home,
    Outside,
    Computer,
    Unknown,
    /// Few images for a long while with nothing wrong on the network.
    Slow,
}

impl Cause {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Home => "home",
            Self::Outside => "outside",
            Self::Computer => "computer",
            Self::Unknown => "unknown",
            Self::Slow => "slow",
        }
    }
}

/// One or several standstills in a row, with what was going on around them.
#[derive(Clone, Debug, PartialEq)]
pub struct Incident {
    pub start_ms: u32,
    pub end_ms: u32,
    /// Time without a new image, all standstills together.
    pub frozen_ms: u32,
    pub longest_ms: u32,
    pub gaps: u32,
    /// How much of the frozen time the interface of the application was
    /// stuck.
    pub stuck_ms: u32,
    pub cause: Cause,
    /// The worst router answer among the late ones: `Some(None)` when a ping
    /// got no answer, `None` when no ping was late.
    pub router: Option<Option<f32>>,
    /// How many pings were late around the incident, out of how many that
    /// could have been.
    pub router_late: u32,
    pub router_pings: u32,
    /// The worst values the stream reported around the incident.
    pub loss_percent: Option<f32>,
    pub ping_ms: Option<f32>,
    pub jitter_ms: Option<f32>,
    pub fps: Option<f32>,
    pub drops: u32,
    pub lossy: bool,
    pub ping_late: bool,
    pub jittery: bool,
    pub stalled: bool,
    pub limited: bool,
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Count {
    pub incidents: u32,
    pub frozen_ms: u32,
}

/// The usual values of the stream over the whole game.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Stream {
    pub seconds: u32,
    pub fps: Option<f32>,
    pub ping_ms: Option<f32>,
    pub jitter_ms: Option<f32>,
    pub bitrate_mbps: Option<f32>,
    pub decode_ms: Option<f32>,
    pub lossy_seconds: u32,
    pub worst_loss_percent: f32,
    pub drops: u64,
    pub stalled_seconds: u32,
    pub limited_seconds: u32,
}

#[derive(Clone, Debug, PartialEq)]
pub struct Review {
    /// `None` when the router was not pinged or never answered.
    pub router: Option<Summary>,
    /// Runs of late router answers, seen or not on the screen.
    pub router_hiccups: u32,
    pub stream: Stream,
    /// Every incident, in the order it happened.
    pub incidents: Vec<Incident>,
    pub home: Count,
    pub outside: Count,
    pub computer: Count,
    pub unknown: Count,
    pub slow: Count,
    pub grade: Grade,
    /// `none`, `home`, `outside`, `computer`, `unknown` or `mixed`.
    pub cause: &'static str,
}

impl Review {
    /// Incidents a player would call lag: everything but a slow game.
    pub fn counted(&self) -> Count {
        [self.home, self.outside, self.computer, self.unknown]
            .iter()
            .fold(Count::default(), |total, count| Count {
                incidents: total.incidents + count.incidents,
                frozen_ms: total.frozen_ms.saturating_add(count.frozen_ms),
            })
    }
}

/// Places every standstill of a game and grades the whole.
pub fn review(input: &Input<'_>) -> Review {
    let router_summary = input.router.and_then(|router| {
        analysis::summarize(router.samples, input.duration_ms, analysis::ROUTER)
    });
    let pings = match (input.router, &router_summary) {
        (Some(router), Some(summary)) => Some(Pings::new(router, summary)),
        _ => None,
    };
    let router_hiccups = match (input.router, &router_summary) {
        (Some(router), Some(summary)) => analysis::incidents(analysis::Path {
            samples: router.samples,
            summary,
            timeout_ms: router.timeout_ms,
        })
        .len() as u32,
        _ => 0,
    };

    let mut seconds: Vec<Second> = input.seconds.to_vec();
    seconds.sort_by_key(|second| second.at_ms);
    let stream = describe(&seconds);

    let mut review = Review {
        router: router_summary,
        router_hiccups,
        incidents: Vec::new(),
        home: Count::default(),
        outside: Count::default(),
        computer: Count::default(),
        unknown: Count::default(),
        slow: Count::default(),
        grade: Grade::Good,
        cause: "none",
        stream,
    };
    for run in runs(input.hitches) {
        let incident = place(run, &seconds, &review.stream, pings.as_ref());
        let count = match incident.cause {
            Cause::Home => &mut review.home,
            Cause::Outside => &mut review.outside,
            Cause::Computer => &mut review.computer,
            Cause::Unknown => &mut review.unknown,
            Cause::Slow => &mut review.slow,
        };
        count.incidents += 1;
        count.frozen_ms = count.frozen_ms.saturating_add(incident.frozen_ms);
        review.incidents.push(incident);
    }
    let (grade, cause) = judge(&review, input.duration_ms);
    review.grade = grade;
    review.cause = cause;
    review
}

/// Standstills that follow each other closely, before they are placed.
struct Run {
    start_ms: u32,
    end_ms: u32,
    frozen_ms: u32,
    longest_ms: u32,
    gaps: u32,
    stuck_ms: u32,
}

fn runs(hitches: &[Hitch]) -> Vec<Run> {
    let mut ordered: Vec<Hitch> = hitches
        .iter()
        .copied()
        .filter(|hitch| hitch.gap_ms > 0)
        .collect();
    ordered.sort_by_key(|hitch| hitch.at_ms);
    let mut found: Vec<Run> = Vec::new();
    for hitch in ordered {
        let start_ms = hitch.at_ms.saturating_sub(hitch.gap_ms);
        // Never more than the standstill itself.
        let stuck_ms = hitch.stuck_ms.min(hitch.gap_ms);
        match found.last_mut() {
            Some(open) if start_ms <= open.end_ms.saturating_add(JOIN_GAP_MS) => {
                open.end_ms = open.end_ms.max(hitch.at_ms);
                open.frozen_ms = open.frozen_ms.saturating_add(hitch.gap_ms);
                open.longest_ms = open.longest_ms.max(hitch.gap_ms);
                open.gaps += 1;
                open.stuck_ms = open.stuck_ms.saturating_add(stuck_ms);
            }
            _ => found.push(Run {
                start_ms,
                end_ms: hitch.at_ms,
                frozen_ms: hitch.gap_ms,
                longest_ms: hitch.gap_ms,
                gaps: 1,
                stuck_ms,
            }),
        }
    }
    found
}

/// The router pings, with the late ones set apart: they are few, and every
/// incident asks about them.
struct Pings<'a> {
    samples: &'a [Sample],
    threshold_ms: f32,
    timeout_ms: u32,
    /// How far from an incident a late ping still belongs to it.
    slack_ms: u32,
    /// When a late ping left, when it stopped waiting, and its answer.
    late: Vec<(u32, u32, Option<f32>)>,
    /// The share of all pings that were late or lost.
    late_share: f64,
}

/// What the router did around one incident.
struct Around {
    /// The worst late answer: `None` when a ping got no answer.
    worst: Option<f32>,
    late: u32,
    /// The pings that could have been late there: those on their way, and
    /// those that would have been had they been lost.
    pings: u32,
    /// Whether that is more late answers than the router's usual share.
    telling: bool,
}

impl Around {
    fn mostly_on_time(&self) -> bool {
        f64::from(self.late) <= MOSTLY_ON_TIME * f64::from(self.pings)
    }
}

impl<'a> Pings<'a> {
    fn new(router: Router<'a>, summary: &Summary) -> Self {
        debug_assert!(router.samples.is_sorted_by_key(|sample| sample.at_ms));
        let threshold_ms = summary.spike_threshold_ms;
        let late = router
            .samples
            .iter()
            .filter(|sample| sample.rtt_ms.is_none_or(|rtt| rtt > threshold_ms))
            .map(|sample| {
                let waited = sample
                    .rtt_ms
                    .map_or(router.timeout_ms, |rtt| rtt.ceil() as u32);
                (
                    sample.at_ms,
                    sample.at_ms.saturating_add(waited),
                    sample.rtt_ms,
                )
            })
            .collect::<Vec<_>>();
        Self {
            samples: router.samples,
            threshold_ms,
            timeout_ms: router.timeout_ms,
            slack_ms: ROUTER_SLACK_MS + router.clock_slack_ms.min(MAX_CLOCK_SLACK_MS),
            late_share: late.len() as f64 / router.samples.len().max(1) as f64,
            late,
        }
    }

    /// The late answers among the pings that were on their way while
    /// `start..=end` was going on. `None` when there was none.
    fn late_during(&self, start_ms: u32, end_ms: u32) -> Option<Around> {
        let from = start_ms.saturating_sub(self.slack_ms);
        let to = end_ms.saturating_add(self.slack_ms);
        // Nothing that left earlier than this can still have been waiting.
        let earliest = from.saturating_sub(self.timeout_ms.max(1));
        let after = self.late.partition_point(|(left, _, _)| *left <= to);
        let mut worst: Option<Option<f32>> = None;
        let mut late = 0_u32;
        for (left, landed, rtt) in self.late[..after].iter().rev() {
            if *left < earliest {
                break;
            }
            if *landed < from {
                continue;
            }
            late += 1;
            worst = Some(match (worst, rtt) {
                (Some(None), _) | (_, None) => None,
                (Some(Some(known)), Some(rtt)) => Some(known.max(*rtt)),
                (None, Some(rtt)) => Some(*rtt),
            });
        }
        let worst = worst?;
        let first = self
            .samples
            .partition_point(|sample| sample.at_ms < earliest);
        let last = self.samples.partition_point(|sample| sample.at_ms <= to);
        let pings = (last.saturating_sub(first) as u32).max(late);
        Some(Around {
            worst,
            late,
            pings,
            telling: luck(pings, late, self.late_share) <= LUCK_LIMIT,
        })
    }

    /// Whether the router answered as usual close to `start..=end`.
    fn on_time_near(&self, start_ms: u32, end_ms: u32) -> bool {
        let from = start_ms.saturating_sub(CLEAR_WINDOW_MS);
        let to = end_ms.saturating_add(CLEAR_WINDOW_MS);
        let first = self.samples.partition_point(|sample| sample.at_ms < from);
        self.samples[first..]
            .iter()
            .take_while(|sample| sample.at_ms <= to)
            .any(|sample| sample.rtt_ms.is_some_and(|rtt| rtt <= self.threshold_ms))
    }
}

/// The chance that `late` or more out of `pings` answers are late when each
/// one is late with a chance of `share`, whatever the picture does.
fn luck(pings: u32, late: u32, share: f64) -> f64 {
    if late == 0 || share >= 1.0 {
        return 1.0;
    }
    if share <= 0.0 {
        return 0.0;
    }
    // In logarithms: a long incident holds thousands of pings.
    let step = (share / (1.0 - share)).ln();
    let mut exactly = f64::from(pings) * (1.0 - share).ln();
    let mut chance = 0.0;
    for count in 0..=pings {
        if count >= late {
            chance += exactly.exp();
        }
        exactly += (f64::from(pings - count) / f64::from(count + 1)).ln() + step;
    }
    chance.min(1.0)
}

fn place(run: Run, seconds: &[Second], usual: &Stream, pings: Option<&Pings<'_>>) -> Incident {
    let from = run.start_ms.saturating_sub(STREAM_BEFORE_MS);
    let to = run.end_ms.saturating_add(STREAM_AFTER_MS);
    let first = seconds.partition_point(|second| second.at_ms < from);
    let around = seconds[first..]
        .iter()
        .take_while(|second| second.at_ms <= to);

    let router = pings.and_then(|pings| pings.late_during(run.start_ms, run.end_ms));
    let mut incident = Incident {
        start_ms: run.start_ms,
        end_ms: run.end_ms,
        frozen_ms: run.frozen_ms,
        longest_ms: run.longest_ms,
        gaps: run.gaps,
        stuck_ms: run.stuck_ms,
        cause: Cause::Unknown,
        router: router.as_ref().map(|around| around.worst),
        router_late: router.as_ref().map_or(0, |around| around.late),
        router_pings: router.as_ref().map_or(0, |around| around.pings),
        loss_percent: None,
        ping_ms: None,
        jitter_ms: None,
        fps: None,
        drops: 0,
        lossy: false,
        ping_late: false,
        jittery: false,
        stalled: false,
        limited: false,
    };
    for second in around {
        incident.loss_percent = highest(incident.loss_percent, second.loss_percent);
        incident.ping_ms = highest(incident.ping_ms, second.ping_ms);
        incident.jitter_ms = highest(incident.jitter_ms, second.jitter_ms);
        incident.fps = match (incident.fps, second.fps) {
            (Some(known), Some(fps)) => Some(known.min(fps)),
            (known, fps) => known.or(fps),
        };
        incident.drops = incident.drops.saturating_add(second.drops);
        incident.stalled |= second.stalled;
        incident.limited |= second.limited;
    }
    incident.lossy = incident
        .loss_percent
        .is_some_and(|loss| loss >= LOSS_MARK_PERCENT);
    incident.ping_late = match (incident.ping_ms, usual.ping_ms) {
        (Some(ping), Some(usual)) => ping >= usual + PING_MARGIN_MS,
        _ => false,
    };
    incident.jittery = match (incident.jitter_ms, usual.jitter_ms) {
        (Some(jitter), Some(usual)) => jitter >= usual + JITTER_MARGIN_MS,
        _ => false,
    };

    let network = incident.lossy || incident.ping_late;
    let slow = run.gaps >= SLOW_GAPS
        && run.longest_ms < SLOW_LONGEST_MS
        && run.end_ms - run.start_ms >= SLOW_LENGTH_MS
        && !network
        && !incident.jittery
        && !incident.stalled;
    let stuck = run.stuck_ms as f32 >= STUCK_SHARE * run.frozen_ms as f32;
    incident.cause = if stuck {
        Cause::Computer
    } else if router.as_ref().is_some_and(|around| around.telling) {
        Cause::Home
    } else if incident.limited && !network {
        Cause::Computer
    } else if slow {
        Cause::Slow
    } else if router.as_ref().is_none_or(Around::mostly_on_time)
        && pings.is_some_and(|pings| pings.on_time_near(run.start_ms, run.end_ms))
    {
        Cause::Outside
    } else {
        // The router could not be asked, or it was late, but no more than
        // it is all the time.
        Cause::Unknown
    };
    incident
}

fn highest(known: Option<f32>, value: Option<f32>) -> Option<f32> {
    match (known, value) {
        (Some(known), Some(value)) => Some(known.max(value)),
        (known, value) => known.or(value),
    }
}

fn describe(seconds: &[Second]) -> Stream {
    let median = |pick: fn(&Second) -> Option<f32>| {
        let mut values: Vec<f32> = seconds
            .iter()
            .filter_map(pick)
            .filter(|value| value.is_finite())
            .collect();
        values.sort_by(f32::total_cmp);
        // The lower middle of an even count: a value that was really measured.
        (!values.is_empty()).then(|| values[(values.len() - 1) / 2])
    };
    Stream {
        seconds: seconds.len() as u32,
        fps: median(|second| second.fps),
        ping_ms: median(|second| second.ping_ms),
        jitter_ms: median(|second| second.jitter_ms),
        bitrate_mbps: median(|second| second.bitrate_mbps),
        decode_ms: median(|second| second.decode_ms),
        lossy_seconds: seconds
            .iter()
            .filter(|second| {
                second
                    .loss_percent
                    .is_some_and(|loss| loss >= LOSS_MARK_PERCENT)
            })
            .count() as u32,
        worst_loss_percent: seconds
            .iter()
            .filter_map(|second| second.loss_percent)
            .fold(0.0, f32::max),
        drops: seconds.iter().map(|second| u64::from(second.drops)).sum(),
        stalled_seconds: seconds.iter().filter(|second| second.stalled).count() as u32,
        limited_seconds: seconds.iter().filter(|second| second.limited).count() as u32,
    }
}

/// Grades the game and names the part that froze the picture the longest.
fn judge(review: &Review, duration_ms: u32) -> (Grade, &'static str) {
    let counted = review.counted();
    // One incident says little about how often a game hiccups: alone, only
    // the time it froze the picture counts.
    let per_hour = if counted.incidents <= 1 {
        0.0
    } else {
        counted.incidents as f32 * 3_600_000.0 / duration_ms.max(1) as f32
    };
    let frozen_share = counted.frozen_ms as f32 / duration_ms.max(1) as f32;
    let grade = if per_hour >= BAD_PER_HOUR || frozen_share >= BAD_FROZEN_SHARE {
        Grade::Bad
    } else if per_hour > FAIR_PER_HOUR || frozen_share >= FAIR_FROZEN_SHARE {
        Grade::Fair
    } else {
        Grade::Good
    };
    if grade == Grade::Good {
        return (grade, "none");
    }
    let dominant =
        |count: Count| count.frozen_ms as f32 >= DOMINANT_SHARE * counted.frozen_ms.max(1) as f32;
    let cause = if dominant(review.home) {
        "home"
    } else if dominant(review.outside) {
        "outside"
    } else if dominant(review.computer) {
        "computer"
    } else if dominant(review.unknown) {
        "unknown"
    } else {
        "mixed"
    };
    (grade, cause)
}

#[cfg(test)]
mod tests {
    use super::*;

    const HOUR_MS: u32 = 3_600_000;

    /// A router pinged every 100 ms that answers in 2 ms, except the pings
    /// that left during one of `stalls` (start, length): those wait for the
    /// stall to end, or are lost when it outlasts the timeout.
    fn router(duration_ms: u32, stalls: &[(u32, u32)]) -> Vec<Sample> {
        (0..duration_ms / 100)
            .map(|index| {
                let at_ms = index * 100;
                let stall = stalls
                    .iter()
                    .find(|(start, length)| at_ms >= *start && at_ms < start + length);
                Sample {
                    at_ms,
                    lane: (index % 5) as u8,
                    rtt_ms: match stall {
                        Some((start, length)) if start + length - at_ms >= 500 => None,
                        Some((start, length)) => Some((start + length - at_ms) as f32 + 2.0),
                        None => Some(2.0),
                    },
                }
            })
            .collect()
    }

    /// A steady stream: one report a second.
    fn stream(duration_ms: u32) -> Vec<Second> {
        (1..=duration_ms / 1_000)
            .map(|index| Second {
                at_ms: index * 1_000,
                fps: Some(120.0),
                ping_ms: Some(18.0),
                jitter_ms: Some(1.5),
                loss_percent: Some(0.0),
                decode_ms: Some(3.0),
                bitrate_mbps: Some(40.0),
                ..Second::default()
            })
            .collect()
    }

    /// A standstill during which the interface of the application kept
    /// running.
    fn hitch(at_ms: u32, gap_ms: u32) -> Hitch {
        Hitch {
            at_ms,
            gap_ms,
            stuck_ms: 0,
        }
    }

    fn reviewed(
        duration_ms: u32,
        seconds: &[Second],
        hitches: &[Hitch],
        pings: Option<&[Sample]>,
    ) -> Review {
        review(&Input {
            duration_ms,
            seconds,
            hitches,
            router: pings.map(|samples| Router {
                samples,
                timeout_ms: 500,
                clock_slack_ms: 0,
            }),
        })
    }

    #[test]
    fn a_game_without_a_standstill_is_good() {
        let pings = router(600_000, &[]);
        let found = reviewed(600_000, &stream(600_000), &[], Some(&pings));
        assert_eq!(found.grade, Grade::Good);
        assert_eq!(found.cause, "none");
        assert!(found.incidents.is_empty());
        assert_eq!(found.counted(), Count::default());
        assert_eq!(found.router_hiccups, 0);
        assert_eq!(found.stream.seconds, 600);
        assert_eq!(found.stream.fps, Some(120.0));
        assert_eq!(found.stream.ping_ms, Some(18.0));
        assert_eq!(
            found.router.as_ref().map(|router| router.median_ms),
            Some(2.0)
        );
    }

    #[test]
    fn a_standstill_the_router_shared_comes_from_the_home() {
        // The Wi-Fi stalls for 180 ms twenty times: images stop that long.
        let stalls: Vec<(u32, u32)> = (0..20)
            .map(|index| (30_000 + index * 25_000, 180))
            .collect();
        let hitches: Vec<Hitch> = stalls
            .iter()
            .map(|(start, length)| hitch(start + length + 4, length + 8))
            .collect();
        let pings = router(600_000, &stalls);
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.home.incidents, 20);
        assert_eq!(found.home.frozen_ms, 20 * 188);
        assert_eq!(found.outside, Count::default());
        assert_eq!(found.unknown, Count::default());
        assert_eq!(found.cause, "home");
        assert_eq!(found.grade, Grade::Bad, "two a minute");
        let first = &found.incidents[0];
        assert_eq!(first.cause, Cause::Home);
        assert_eq!((first.start_ms, first.end_ms), (29_996, 30_184));
        assert_eq!(first.router, Some(Some(182.0)), "the ping that left first");
        assert_eq!(found.router_hiccups, 20);
    }

    #[test]
    fn a_standstill_the_router_did_not_share_comes_from_outside() {
        let hitches: Vec<Hitch> = (0..8)
            .map(|index| hitch(60_000 + index * 60_000, 140))
            .collect();
        let pings = router(600_000, &[]);
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.outside.incidents, 8);
        assert_eq!(found.home, Count::default());
        assert_eq!(found.cause, "outside");
        assert_eq!(found.grade, Grade::Fair, "less than one a minute");
        assert_eq!(found.incidents[0].router, None);
    }

    #[test]
    fn without_router_pings_nothing_is_blamed() {
        let hitches: Vec<Hitch> = (0..8)
            .map(|index| hitch(60_000 + index * 60_000, 140))
            .collect();
        // Not pinged at all.
        let found = reviewed(600_000, &stream(600_000), &hitches, None);
        assert_eq!(found.unknown.incidents, 8);
        assert_eq!(found.cause, "unknown");
        assert!(found.router.is_none());
        // Pinged, but the router never answers: no usual time to compare to.
        let silent: Vec<Sample> = router(600_000, &[])
            .into_iter()
            .map(|sample| Sample {
                rtt_ms: None,
                ..sample
            })
            .collect();
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&silent));
        assert_eq!(found.unknown.incidents, 8);
        assert!(found.router.is_none());
        // The watch stopped early: the last standstills have no ping nearby.
        let early = router(200_000, &[]);
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&early));
        assert_eq!(found.outside.incidents, 3, "at 60, 120 and 180 s");
        assert_eq!(found.unknown.incidents, 5);
    }

    #[test]
    fn standstills_in_a_row_are_one_incident() {
        let hitches = [
            hitch(10_200, 200),
            hitch(10_900, 300),
            hitch(11_700, 100),
            // More than a second after the last one ended.
            hitch(13_000, 90),
            // Unsorted and empty entries do not matter.
            hitch(5_000, 0),
        ];
        let found = reviewed(600_000, &stream(600_000), &hitches, None);
        assert_eq!(found.incidents.len(), 2);
        let first = &found.incidents[0];
        assert_eq!((first.start_ms, first.end_ms), (10_000, 11_700));
        assert_eq!(
            (first.gaps, first.frozen_ms, first.longest_ms),
            (3, 600, 300)
        );
        assert_eq!(found.incidents[1].start_ms, 12_910);
    }

    #[test]
    fn the_stream_values_around_an_incident_are_kept() {
        let mut seconds = stream(600_000);
        // The streamer reports the second that held the incident once it ended.
        seconds[100] = Second {
            loss_percent: Some(3.5),
            ping_ms: Some(95.0),
            jitter_ms: Some(14.0),
            fps: Some(71.0),
            drops: 6,
            ..seconds[100]
        };
        let hitches = [hitch(100_400, 250)];
        let pings = router(600_000, &[]);
        let found = reviewed(600_000, &seconds, &hitches, Some(&pings));
        let incident = &found.incidents[0];
        assert_eq!(incident.cause, Cause::Outside);
        assert_eq!(incident.loss_percent, Some(3.5));
        assert_eq!(incident.ping_ms, Some(95.0));
        assert_eq!(incident.fps, Some(71.0));
        assert_eq!(incident.drops, 6);
        assert!(incident.lossy && incident.ping_late && incident.jittery);
        assert!(!incident.stalled && !incident.limited);
        assert_eq!(found.stream.lossy_seconds, 1);
        assert_eq!(found.stream.worst_loss_percent, 3.5);
        assert_eq!(found.stream.drops, 6);

        // A second further away says nothing about this incident.
        let far = [hitch(104_000, 250)];
        let found = reviewed(600_000, &seconds, &far, Some(&pings));
        assert!(!found.incidents[0].lossy);
    }

    #[test]
    fn a_computer_that_cannot_decode_is_named() {
        let mut seconds = stream(600_000);
        for second in &mut seconds[200..230] {
            second.limited = true;
            second.drops = 40;
        }
        let hitches: Vec<Hitch> = (0..10)
            .map(|index| hitch(201_000 + index * 2_500, 120))
            .collect();
        let pings = router(600_000, &[]);
        let found = reviewed(600_000, &seconds, &hitches, Some(&pings));
        assert_eq!(found.computer.incidents, 10);
        assert_eq!(found.cause, "computer");
        assert_eq!(found.stream.limited_seconds, 30);

        // Lost packets at the same moment: the network is the better suspect.
        for second in &mut seconds[200..230] {
            second.loss_percent = Some(2.0);
        }
        let found = reviewed(600_000, &seconds, &hitches, Some(&pings));
        assert_eq!(found.computer.incidents, 0);
        assert_eq!(found.outside.incidents, 10);
    }

    #[test]
    fn a_standstill_with_a_stuck_interface_comes_from_this_computer() {
        // The application could not run for 200 ms. No image was shown, and
        // the router pings of this same computer came back late as well.
        let pings = router(600_000, &[(100_000, 200)]);
        let stuck = |stuck_ms: u32| {
            [Hitch {
                at_ms: 100_210,
                gap_ms: 215,
                stuck_ms,
            }]
        };
        let found = reviewed(600_000, &stream(600_000), &stuck(205), Some(&pings));
        assert_eq!(found.incidents[0].cause, Cause::Computer);
        assert_eq!(found.incidents[0].stuck_ms, 205);
        assert_eq!(found.incidents[0].router, Some(Some(202.0)), "still noted");
        assert_eq!(
            found.computer,
            Count {
                incidents: 1,
                frozen_ms: 215
            }
        );
        assert_eq!(found.home, Count::default());

        // Half of the frozen time is enough, less is not: the router is
        // then the better suspect.
        let found = reviewed(600_000, &stream(600_000), &stuck(108), Some(&pings));
        assert_eq!(found.incidents[0].cause, Cause::Computer);
        let found = reviewed(600_000, &stream(600_000), &stuck(107), Some(&pings));
        assert_eq!(found.incidents[0].cause, Cause::Home);
        let found = reviewed(600_000, &stream(600_000), &stuck(0), Some(&pings));
        assert_eq!(found.incidents[0].cause, Cause::Home);
        // More than the standstill itself cannot be: it counts as all of it.
        let found = reviewed(600_000, &stream(600_000), &stuck(9_000), Some(&pings));
        assert_eq!(found.incidents[0].stuck_ms, 215);

        // Standstills in a row are judged together.
        let row = [
            Hitch {
                at_ms: 200_100,
                gap_ms: 100,
                stuck_ms: 90,
            },
            hitch(200_400, 100),
            Hitch {
                at_ms: 200_800,
                gap_ms: 100,
                stuck_ms: 70,
            },
        ];
        let quiet = router(600_000, &[]);
        let found = reviewed(600_000, &stream(600_000), &row, Some(&quiet));
        assert_eq!(found.incidents.len(), 1);
        assert_eq!(
            (found.incidents[0].frozen_ms, found.incidents[0].stuck_ms),
            (300, 160)
        );
        assert_eq!(found.incidents[0].cause, Cause::Computer);
        let found = reviewed(600_000, &stream(600_000), &row[1..], Some(&quiet));
        assert_eq!(found.incidents[0].cause, Cause::Outside, "70 of 200 ms");

        // An interface that keeps getting stuck is not a game that sends
        // few images.
        let stutter: Vec<Hitch> = (1..=100)
            .map(|index| Hitch {
                at_ms: 300_000 + index * 80,
                gap_ms: 80,
                stuck_ms: 60,
            })
            .collect();
        let found = reviewed(600_000, &stream(600_000), &stutter, Some(&quiet));
        assert_eq!(found.slow, Count::default());
        assert_eq!(found.computer.incidents, 1);
        assert_eq!(found.cause, "computer");
    }

    #[test]
    fn a_game_that_sends_few_images_is_not_called_lag() {
        // A loading screen: an image every 80 ms for eight seconds.
        let hitches: Vec<Hitch> = (1..=100)
            .map(|index| hitch(50_000 + index * 80, 80))
            .collect();
        let pings = router(600_000, &[]);
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.slow.incidents, 1);
        assert_eq!(found.slow.frozen_ms, 8_000);
        assert_eq!(found.counted(), Count::default());
        assert_eq!(found.grade, Grade::Good);
        assert_eq!(found.cause, "none");

        // Three seconds of it are a slow game as well.
        let found = reviewed(600_000, &stream(600_000), &hitches[..38], Some(&pings));
        assert_eq!(found.slow.incidents, 1);
        assert_eq!(found.counted(), Count::default());

        // One second of it is felt as a hiccup, and counted as one.
        let found = reviewed(600_000, &stream(600_000), &hitches[..12], Some(&pings));
        assert_eq!(found.slow.incidents, 0);
        assert_eq!(found.outside.incidents, 1);
        assert_eq!(found.outside.frozen_ms, 960);

        // The same with a late router is the home after all.
        let stalled = router(600_000, &[(52_000, 300)]);
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&stalled));
        assert_eq!(found.home.incidents, 1);
        assert_eq!(found.slow.incidents, 0);

        // One long freeze is never a slow game.
        let freeze = [hitch(60_000, 6_000)];
        let found = reviewed(600_000, &stream(600_000), &freeze, Some(&pings));
        assert_eq!(found.slow.incidents, 0);
        assert_eq!(found.outside.incidents, 1);
        assert_eq!(found.grade, Grade::Bad, "one percent of the game frozen");
    }

    #[test]
    fn a_lone_incident_does_not_change_the_grade() {
        let pings = router(HOUR_MS, &[]);
        let one = [hitch(100_000, 300)];
        let found = reviewed(HOUR_MS, &stream(HOUR_MS), &one, Some(&pings));
        assert_eq!(found.outside.incidents, 1, "still listed");
        assert_eq!(found.grade, Grade::Good);
        assert_eq!(found.cause, "none");
    }

    #[test]
    fn the_grade_follows_how_often_and_how_long() {
        let pings = router(HOUR_MS, &[]);
        let every = |count: u32, gap_ms: u32| -> Vec<Hitch> {
            (0..count)
                .map(|index| hitch(10_000 + index * (HOUR_MS - 20_000) / count, gap_ms))
                .collect()
        };
        let grade =
            |hitches: &[Hitch]| reviewed(HOUR_MS, &stream(HOUR_MS), hitches, Some(&pings)).grade;
        assert_eq!(grade(&every(6, 100)), Grade::Good, "one every ten minutes");
        assert_eq!(grade(&every(7, 100)), Grade::Fair);
        assert_eq!(grade(&every(59, 60)), Grade::Fair);
        assert_eq!(grade(&every(60, 60)), Grade::Bad, "one a minute");
        // Few but long: 3 x 1.3 s is more than a thousandth of the hour.
        assert_eq!(grade(&every(3, 1_300)), Grade::Fair);
        assert_eq!(grade(&every(3, 13_000)), Grade::Bad);
    }

    #[test]
    fn the_cause_is_the_part_that_froze_the_picture_the_longest() {
        let stalls: Vec<(u32, u32)> = (0..10)
            .map(|index| (20_000 + index * 30_000, 200))
            .collect();
        let mut hitches: Vec<Hitch> = stalls
            .iter()
            .map(|(start, length)| hitch(start + length, *length))
            .collect();
        // As many from outside, but half as long each.
        hitches.extend((0..10).map(|index| hitch(35_000 + index * 30_000, 100)));
        let pings = router(600_000, &stalls);
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!((found.home.incidents, found.outside.incidents), (10, 10));
        assert_eq!(found.cause, "home", "two thirds of the frozen time");

        // Equal shares: no single part to fix first.
        for hitch in &mut hitches[10..] {
            hitch.gap_ms = 200;
        }
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.cause, "mixed");
    }

    #[test]
    fn a_late_router_answer_just_before_or_after_still_counts() {
        // The stall ended 120 ms before the standstill was seen to start:
        // the two clocks are not exactly in step.
        let pings = router(600_000, &[(99_700, 180)]);
        let hitches = [hitch(100_200, 200), hitch(300_000, 200)];
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.incidents[0].cause, Cause::Home);
        assert_eq!(found.incidents[1].cause, Cause::Outside);

        // A stall that ended a second before has nothing to do with it.
        let pings = router(600_000, &[(98_500, 180)]);
        let found = reviewed(600_000, &stream(600_000), &hitches[..1], Some(&pings));
        assert_eq!(found.incidents[0].cause, Cause::Outside);

        // Unless the two clocks may be that far apart: the shell says how
        // long its request for a watch took to be answered.
        let found = review(&Input {
            duration_ms: 600_000,
            seconds: &stream(600_000),
            hitches: &hitches[..1],
            router: Some(Router {
                samples: &pings,
                timeout_ms: 500,
                clock_slack_ms: 1_200,
            }),
        });
        assert_eq!(found.incidents[0].cause, Cause::Home);
    }

    #[test]
    fn a_router_that_is_often_late_proves_nothing() {
        // This router ignores one ping in three whatever the network does:
        // a lost ping next to a standstill is then no more than luck.
        let ignoring = || {
            let mut pings = router(600_000, &[]);
            for sample in pings.iter_mut().filter(|sample| sample.at_ms % 300 == 0) {
                sample.rtt_ms = None;
            }
            pings
        };
        let pings = ignoring();
        let hitches: Vec<Hitch> = (0..20)
            .map(|index| hitch(30_180 + index * 25_000, 180))
            .collect();
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.home, Count::default());
        assert_eq!(found.outside, Count::default());
        assert_eq!(found.unknown.incidents, 20);
        assert_eq!(found.cause, "unknown");
        for incident in &found.incidents {
            assert_eq!(incident.router, Some(None));
            assert!((3..=4).contains(&incident.router_late), "{incident:?}");
            assert_eq!(incident.router_pings, 10);
        }

        // Unless it stops answering altogether while the picture stands still.
        let mut pings = ignoring();
        for sample in pings
            .iter_mut()
            .filter(|sample| (100_000..101_500).contains(&sample.at_ms))
        {
            sample.rtt_ms = None;
        }
        let hitches = [hitch(101_500, 1_500)];
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.incidents[0].cause, Cause::Home);
        assert_eq!(found.incidents[0].router_late, 17);
        assert_eq!(found.incidents[0].router_pings, 23);
    }

    #[test]
    fn one_late_answer_among_many_does_not_make_a_standstill() {
        // A router that is late for a moment every so often, and a picture
        // that stood still for ten seconds while one such answer was late:
        // 107 pings out of 108 came back on time.
        let mut stalls: Vec<(u32, u32)> =
            (0..11).map(|index| (20_000 + index * 15_000, 60)).collect();
        stalls.push((205_000, 60));
        let pings = router(600_000, &stalls);
        let hitches = [hitch(210_000, 10_000)];
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.incidents[0].router, Some(Some(62.0)));
        assert_eq!(found.incidents[0].router_late, 1);
        assert_eq!(found.incidents[0].router_pings, 108);
        assert_eq!(found.incidents[0].cause, Cause::Outside);

        // The same late answer next to a short standstill is telling.
        let hitches = [hitch(205_200, 180)];
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.incidents[0].cause, Cause::Home);

        // But not when this router is late every five seconds: one late
        // answer out of ten is then neither telling nor "as usual".
        let stalls: Vec<(u32, u32)> = (0..120).map(|index| (2_500 + index * 5_000, 60)).collect();
        let pings = router(600_000, &stalls);
        let hitches = [hitch(102_600, 180)];
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.incidents[0].router, Some(Some(62.0)));
        assert_eq!(found.incidents[0].router_late, 1);
        assert_eq!(found.incidents[0].router_pings, 10);
        assert_eq!(found.incidents[0].cause, Cause::Unknown);
    }

    #[test]
    fn luck_is_the_chance_of_that_many_late_answers() {
        let close = |found: f64, wanted: f64| (found - wanted).abs() < 1e-9;
        assert!(close(luck(10, 0, 0.3), 1.0));
        assert!(close(luck(10, 1, 0.0), 0.0));
        assert!(close(luck(10, 1, 1.0), 1.0));
        // One late answer or more out of five, each with one chance in ten.
        assert!(close(luck(5, 1, 0.1), 1.0 - 0.9_f64.powi(5)));
        // Two or more out of three, each with one chance in two.
        assert!(close(luck(3, 2, 0.5), 0.5));
        assert!(close(luck(4, 4, 0.5), 0.0625));
        // A long outage of a router that is late half of the time: far too
        // many late answers to be luck, and no number gets lost on the way.
        assert!(luck(5_000, 4_900, 0.5) < 1e-100);
        assert!(close(luck(5_000, 1, 0.5), 1.0));
    }

    #[test]
    fn a_lost_ping_is_worse_than_any_late_one() {
        // 700 ms without the router: the first pings are lost, the last late.
        let pings = router(600_000, &[(100_000, 700)]);
        let hitches = [hitch(100_720, 720)];
        let found = reviewed(600_000, &stream(600_000), &hitches, Some(&pings));
        assert_eq!(found.incidents[0].router, Some(None));
        assert_eq!(found.incidents[0].cause, Cause::Home);
    }

    #[test]
    fn the_usual_values_ignore_missing_measurements() {
        let seconds = [
            Second {
                at_ms: 1_000,
                fps: Some(60.0),
                ..Second::default()
            },
            Second {
                at_ms: 2_000,
                fps: Some(58.0),
                ping_ms: Some(20.0),
                stalled: true,
                ..Second::default()
            },
            Second {
                at_ms: 3_000,
                ..Second::default()
            },
        ];
        let found = reviewed(3_000, &seconds, &[], None);
        assert_eq!(found.stream.seconds, 3);
        assert_eq!(found.stream.fps, Some(58.0), "the lower middle of two");
        assert_eq!(found.stream.ping_ms, Some(20.0));
        assert_eq!(found.stream.jitter_ms, None);
        assert_eq!(found.stream.stalled_seconds, 1);
        assert_eq!(found.stream.worst_loss_percent, 0.0);
    }
}
