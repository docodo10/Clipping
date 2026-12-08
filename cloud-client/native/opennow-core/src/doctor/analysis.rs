//! Fork: the rules of the network doctor.
//!
//! Pure functions: they take the round-trip times the probes measured and say
//! which part of the path was unsteady. Nothing here touches the network, so
//! every rule below has a test.
//!
//! Three targets are probed at once: the home router, the streaming server
//! and a second server used as a witness. A hiccup on the way to the server
//! is placed by asking who else saw it:
//!
//! - the router saw it too: the trouble is inside the home (Wi-Fi, cable);
//! - only the witness saw it: both servers share the internet line, so the
//!   trouble is on the line;
//! - nobody else saw it: the trouble is that server, or the route to it.

/// One probe: when it left, counted from the start of the test, and how long
/// the answer took. `None` means no answer came back in time.
///
/// Probes are sent from several lanes at staggered times so a slow answer
/// never delays the next probe. A lane keeps one connection, which is why
/// steadiness is compared within a lane.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Sample {
    pub at_ms: u32,
    pub rtt_ms: Option<f32>,
    pub lane: u8,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub enum Grade {
    Good,
    Fair,
    Bad,
}

impl Grade {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Good => "good",
            Self::Fair => "fair",
            Self::Bad => "bad",
        }
    }
}

/// An answer this much later than the usual one is a hiccup a player can
/// see: 30 ms is two frames at 60 frames per second.
pub const SPIKE_MARGIN_MS: f32 = 30.0;

/// How unsteady the answers may be before a target is graded down. A router
/// sits a few metres away and answers in a millisecond or two; a server
/// answers over HTTPS, which is noisier.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Limits {
    pub fair_jitter_ms: f32,
    pub bad_jitter_ms: f32,
}

pub const ROUTER: Limits = Limits {
    fair_jitter_ms: 5.0,
    bad_jitter_ms: 15.0,
};

pub const REMOTE: Limits = Limits {
    fair_jitter_ms: 8.0,
    bad_jitter_ms: 20.0,
};

/// Below this a server feels immediate; above the second value the delay is
/// felt in every action.
const GOOD_LATENCY_MS: f32 = 40.0;
const FAIR_LATENCY_MS: f32 = 80.0;

/// A router probe is sent every 100 ms and a server probe every 250 ms, so
/// two probes that met the same hiccup can be this far apart.
const HOME_SLACK_MS: u32 = 150;
const REMOTE_SLACK_MS: u32 = 300;

/// Late answers closer than this belong to one hiccup.
const JOIN_GAP_MS: u32 = 500;

#[derive(Clone, Debug, PartialEq)]
pub struct Summary {
    pub sent: u32,
    pub received: u32,
    pub loss_percent: f32,
    pub median_ms: f32,
    pub average_ms: f32,
    pub p95_ms: f32,
    pub max_ms: f32,
    pub jitter_ms: f32,
    /// Answers that arrived more than `SPIKE_MARGIN_MS` after the usual one.
    pub spikes: u32,
    pub spike_threshold_ms: f32,
    pub grade: Grade,
}

/// Describes one target. `None` when it never answered.
pub fn summarize(samples: &[Sample], duration_ms: u32, limits: Limits) -> Option<Summary> {
    let mut answers: Vec<f32> = samples.iter().filter_map(|sample| sample.rtt_ms).collect();
    if answers.is_empty() {
        return None;
    }
    let sent = samples.len() as u32;
    let received = answers.len() as u32;
    let lost = sent - received;
    let average_ms = answers.iter().sum::<f32>() / answers.len() as f32;
    let jitter_ms = jitter(samples);
    answers.sort_by(f32::total_cmp);
    let median_ms = percentile(&answers, 50.0);
    let spike_threshold_ms = median_ms + SPIKE_MARGIN_MS;
    let spikes = answers
        .iter()
        .filter(|rtt| **rtt > spike_threshold_ms)
        .count() as u32;
    let grade =
        grade_events(spikes + lost, lost, sent, duration_ms).max(grade_jitter(jitter_ms, limits));
    Some(Summary {
        sent,
        received,
        loss_percent: lost as f32 * 100.0 / sent as f32,
        median_ms,
        average_ms,
        p95_ms: percentile(&answers, 95.0),
        max_ms: answers.last().copied().unwrap_or_default(),
        jitter_ms,
        spikes,
        spike_threshold_ms,
        grade,
    })
}

/// The usual change between one answer and the next on the same lane.
fn jitter(samples: &[Sample]) -> f32 {
    let mut previous: [Option<f32>; 256] = [None; 256];
    let mut ordered: Vec<&Sample> = samples.iter().collect();
    ordered.sort_by_key(|sample| sample.at_ms);
    let (mut total, mut steps) = (0.0_f32, 0_u32);
    for sample in ordered {
        let Some(rtt) = sample.rtt_ms else { continue };
        if let Some(before) = previous[sample.lane as usize] {
            total += (rtt - before).abs();
            steps += 1;
        }
        previous[sample.lane as usize] = Some(rtt);
    }
    if steps == 0 {
        0.0
    } else {
        total / steps as f32
    }
}

/// Nearest-rank percentile of values sorted from low to high.
fn percentile(sorted: &[f32], percent: f32) -> f32 {
    if sorted.is_empty() {
        return 0.0;
    }
    let rank = (percent / 100.0 * sorted.len() as f32).ceil() as usize;
    sorted[rank.clamp(1, sorted.len()) - 1]
}

/// Grades how often probes went wrong. One late answer in a short test says
/// little, so a lone event never changes the grade.
fn grade_events(bad: u32, lost: u32, sent: u32, duration_ms: u32) -> Grade {
    if sent == 0 || bad == 0 {
        return Grade::Good;
    }
    let share = bad as f32 / sent as f32;
    let loss = lost as f32 / sent as f32;
    let per_minute = bad as f32 * 60_000.0 / duration_ms.max(1) as f32;
    if loss >= 0.02 || share >= 0.05 {
        Grade::Bad
    } else if bad >= 2 && per_minute >= 4.0 {
        Grade::Fair
    } else {
        Grade::Good
    }
}

fn grade_jitter(jitter_ms: f32, limits: Limits) -> Grade {
    if jitter_ms >= limits.bad_jitter_ms {
        Grade::Bad
    } else if jitter_ms >= limits.fair_jitter_ms {
        Grade::Fair
    } else {
        Grade::Good
    }
}

fn grade_latency(median_ms: f32) -> Grade {
    if median_ms <= GOOD_LATENCY_MS {
        Grade::Good
    } else if median_ms <= FAIR_LATENCY_MS {
        Grade::Fair
    } else {
        Grade::Bad
    }
}

/// A target with what is needed to tell its late answers from its usual ones.
#[derive(Clone, Copy)]
pub struct Path<'a> {
    pub samples: &'a [Sample],
    pub summary: &'a Summary,
    /// How long a probe waits before it counts as lost.
    pub timeout_ms: u32,
}

impl Path<'_> {
    fn late(&self, sample: &Sample) -> bool {
        sample
            .rtt_ms
            .is_none_or(|rtt| rtt > self.summary.spike_threshold_ms)
    }

    /// When the probe stopped waiting for its answer.
    fn landed(&self, sample: &Sample) -> u32 {
        sample.at_ms
            + sample
                .rtt_ms
                .map_or(self.timeout_ms, |rtt| rtt.ceil() as u32)
    }

    /// Whether a probe of this target was late while `from..=to` was going on.
    fn disturbed(&self, from_ms: u32, to_ms: u32) -> bool {
        self.samples.iter().any(|sample| {
            self.late(sample) && sample.at_ms <= to_ms && self.landed(sample) >= from_ms
        })
    }
}

/// A run of late or lost answers on the way to the server.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Incident {
    pub start_ms: u32,
    pub end_ms: u32,
    /// Probes caught in it.
    pub samples: u32,
}

pub fn incidents(path: Path<'_>) -> Vec<Incident> {
    let mut late: Vec<&Sample> = path
        .samples
        .iter()
        .filter(|sample| path.late(sample))
        .collect();
    late.sort_by_key(|sample| sample.at_ms);
    let mut found: Vec<Incident> = Vec::new();
    for sample in late {
        let landed = path.landed(sample);
        match found.last_mut() {
            Some(open) if sample.at_ms <= open.end_ms + JOIN_GAP_MS => {
                open.end_ms = open.end_ms.max(landed);
                open.samples += 1;
            }
            _ => found.push(Incident {
                start_ms: sample.at_ms,
                end_ms: landed,
                samples: 1,
            }),
        }
    }
    found
}

/// Hiccups on the way to the server, sorted by where they happened.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Tally {
    pub incidents: u32,
    pub samples: u32,
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct Attribution {
    pub home: Tally,
    pub line: Tally,
    pub server: Tally,
}

#[derive(Clone, Debug, PartialEq)]
pub struct Verdict {
    /// `none`, `home`, `line` or `server`. When the router or the witness
    /// could not be measured: `home_or_line`, `line_or_server` or `unknown`.
    pub cause: &'static str,
    /// The worst of the three parts below.
    pub grade: Grade,
    pub home: Option<Grade>,
    pub line: Option<Grade>,
    pub server: Option<Grade>,
    /// How far the server is, whatever its steadiness.
    pub latency: Option<Grade>,
    pub incidents: Attribution,
}

/// Places every hiccup met on the way to the server, then names the part of
/// the path to fix first. The nearest part wins a tie: a home problem also
/// disturbs everything behind it.
pub fn diagnose(
    router: Option<Path<'_>>,
    server: Option<Path<'_>>,
    witness: Option<Path<'_>>,
    duration_ms: u32,
) -> Verdict {
    let home = router.map(|router| router.summary.grade);
    let Some(server_path) = server else {
        return Verdict {
            cause: match home {
                None => "unknown",
                Some(Grade::Good) => "none",
                Some(_) => "home",
            },
            grade: home.unwrap_or(Grade::Good),
            home,
            line: None,
            server: None,
            latency: None,
            incidents: Attribution::default(),
        };
    };

    let mut tally = Attribution::default();
    for incident in incidents(server_path) {
        let seen_by = |path: Path<'_>, slack_ms: u32| {
            path.disturbed(
                incident.start_ms.saturating_sub(slack_ms),
                incident.end_ms + slack_ms,
            )
        };
        let slot = if router.is_some_and(|router| seen_by(router, HOME_SLACK_MS)) {
            &mut tally.home
        } else if witness.is_some_and(|witness| seen_by(witness, REMOTE_SLACK_MS)) {
            &mut tally.line
        } else {
            &mut tally.server
        };
        slot.incidents += 1;
        slot.samples += incident.samples;
    }

    // Unsteadiness adds up along the path, so each part is charged only with
    // what the part before it does not already explain. Without a witness
    // the line and the server cannot be told apart: everything past the
    // router is charged to the server, and the cause says so below.
    let sent = server_path.summary.sent;
    let router_jitter = router.map_or(0.0, |router| router.summary.jitter_ms);
    let server_jitter = server_path.summary.jitter_ms;
    let shared_jitter = witness.map_or(router_jitter, |witness| {
        witness.summary.jitter_ms.min(server_jitter)
    });
    let line = witness.map(|_| {
        grade_events(tally.line.samples, 0, sent, duration_ms).max(grade_jitter(
            (shared_jitter - router_jitter).max(0.0),
            REMOTE,
        ))
    });
    let server_grade = grade_events(tally.server.samples, 0, sent, duration_ms).max(grade_jitter(
        (server_jitter - shared_jitter).max(0.0),
        REMOTE,
    ));

    let parts = [
        ("home", home.unwrap_or(Grade::Good)),
        ("line", line.unwrap_or(Grade::Good)),
        ("server", server_grade),
    ];
    let grade = parts
        .iter()
        .map(|(_, grade)| *grade)
        .max()
        .unwrap_or(Grade::Good);
    let worst = parts
        .iter()
        .find(|(_, part)| *part == grade)
        .map_or("none", |(name, _)| name);
    let cause = match (grade, worst) {
        (Grade::Good, _) => "none",
        // Without the router there is no telling the home from the line, and
        // without a witness no telling the line from the server. With
        // neither, the hiccups were seen but cannot be placed.
        (_, "line") if router.is_none() => "home_or_line",
        (_, "server") if witness.is_none() && router.is_none() => "unknown",
        (_, "server") if witness.is_none() => "line_or_server",
        (_, part) => part,
    };
    Verdict {
        cause,
        grade,
        home,
        line,
        server: Some(server_grade),
        latency: Some(grade_latency(server_path.summary.median_ms)),
        incidents: tally,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const DURATION_MS: u32 = 20_000;
    const ROUTER_TIMEOUT_MS: u32 = 500;
    const REMOTE_TIMEOUT_MS: u32 = 2_000;

    /// Probes every `every_ms` that all answer in `rtt_ms`, on `lanes` lanes.
    fn steady(every_ms: u32, rtt_ms: f32, lanes: u8) -> Vec<Sample> {
        (0..DURATION_MS / every_ms)
            .map(|index| Sample {
                at_ms: index * every_ms,
                rtt_ms: Some(rtt_ms),
                lane: (index % u32::from(lanes)) as u8,
            })
            .collect()
    }

    /// Makes every probe that left during `from..to` answer in `rtt_ms`.
    fn disturb(samples: &mut [Sample], from_ms: u32, to_ms: u32, rtt_ms: Option<f32>) {
        for sample in samples
            .iter_mut()
            .filter(|sample| (from_ms..to_ms).contains(&sample.at_ms))
        {
            sample.rtt_ms = rtt_ms;
        }
    }

    struct Measured {
        samples: Vec<Sample>,
        summary: Summary,
        timeout_ms: u32,
    }

    impl Measured {
        fn router(samples: Vec<Sample>) -> Self {
            let summary = summarize(&samples, DURATION_MS, ROUTER).expect("router answered");
            Self {
                samples,
                summary,
                timeout_ms: ROUTER_TIMEOUT_MS,
            }
        }

        fn remote(samples: Vec<Sample>) -> Self {
            let summary = summarize(&samples, DURATION_MS, REMOTE).expect("server answered");
            Self {
                samples,
                summary,
                timeout_ms: REMOTE_TIMEOUT_MS,
            }
        }

        fn path(&self) -> Path<'_> {
            Path {
                samples: &self.samples,
                summary: &self.summary,
                timeout_ms: self.timeout_ms,
            }
        }
    }

    fn steady_router() -> Vec<Sample> {
        steady(100, 2.0, 5)
    }

    fn steady_remote(rtt_ms: f32) -> Vec<Sample> {
        steady(250, rtt_ms, 4)
    }

    #[test]
    fn a_steady_path_has_no_cause() {
        let router = Measured::router(steady_router());
        let server = Measured::remote(steady_remote(24.0));
        let witness = Measured::remote(steady_remote(31.0));
        let verdict = diagnose(
            Some(router.path()),
            Some(server.path()),
            Some(witness.path()),
            DURATION_MS,
        );
        assert_eq!(verdict.cause, "none");
        assert_eq!(verdict.grade, Grade::Good);
        assert_eq!(verdict.home, Some(Grade::Good));
        assert_eq!(verdict.line, Some(Grade::Good));
        assert_eq!(verdict.server, Some(Grade::Good));
        assert_eq!(verdict.latency, Some(Grade::Good));
        assert_eq!(verdict.incidents, Attribution::default());
    }

    #[test]
    fn hiccups_the_router_also_saw_are_placed_in_the_home() {
        let mut router = steady_router();
        let mut server = steady_remote(24.0);
        let mut witness = steady_remote(31.0);
        for start in [3_000, 9_000, 15_000] {
            disturb(&mut router, start, start + 400, Some(180.0));
            disturb(&mut server, start, start + 400, Some(210.0));
            disturb(&mut witness, start, start + 400, Some(215.0));
        }
        let router = Measured::router(router);
        let server = Measured::remote(server);
        let witness = Measured::remote(witness);
        let verdict = diagnose(
            Some(router.path()),
            Some(server.path()),
            Some(witness.path()),
            DURATION_MS,
        );
        assert_eq!(verdict.cause, "home");
        assert_eq!(verdict.home, Some(Grade::Bad));
        assert_eq!(verdict.incidents.home.incidents, 3);
        assert_eq!(verdict.incidents.line, Tally::default());
        assert_eq!(verdict.incidents.server, Tally::default());
        assert_eq!(
            verdict.line,
            Some(Grade::Good),
            "the line is not blamed for what the home explains"
        );
    }

    #[test]
    fn hiccups_both_servers_saw_but_not_the_router_are_placed_on_the_line() {
        let router = steady_router();
        let mut server = steady_remote(24.0);
        let mut witness = steady_remote(31.0);
        for start in [2_000, 6_000, 11_000, 17_000] {
            disturb(&mut server, start, start + 500, Some(160.0));
            disturb(&mut witness, start, start + 500, Some(170.0));
        }
        let router = Measured::router(router);
        let server = Measured::remote(server);
        let witness = Measured::remote(witness);
        let verdict = diagnose(
            Some(router.path()),
            Some(server.path()),
            Some(witness.path()),
            DURATION_MS,
        );
        assert_eq!(verdict.cause, "line");
        assert_eq!(verdict.home, Some(Grade::Good));
        assert_eq!(verdict.line, Some(Grade::Bad));
        assert_eq!(verdict.incidents.line.incidents, 4);
        assert_eq!(verdict.incidents.server, Tally::default());
    }

    #[test]
    fn hiccups_only_the_server_saw_are_placed_on_the_server() {
        let router = steady_router();
        let mut server = steady_remote(24.0);
        for start in [2_000, 6_000, 11_000, 17_000] {
            disturb(&mut server, start, start + 500, Some(160.0));
        }
        let router = Measured::router(router);
        let server = Measured::remote(server);
        let witness = Measured::remote(steady_remote(31.0));
        let verdict = diagnose(
            Some(router.path()),
            Some(server.path()),
            Some(witness.path()),
            DURATION_MS,
        );
        assert_eq!(verdict.cause, "server");
        assert_eq!(verdict.server, Some(Grade::Bad));
        assert_eq!(verdict.line, Some(Grade::Good));
        assert_eq!(verdict.incidents.server.incidents, 4);
    }

    #[test]
    fn a_silent_router_leaves_the_home_and_the_line_undecided() {
        let mut server = steady_remote(24.0);
        let mut witness = steady_remote(31.0);
        for start in [2_000, 6_000, 11_000, 17_000] {
            disturb(&mut server, start, start + 500, None);
            disturb(&mut witness, start, start + 500, None);
        }
        let server = Measured::remote(server);
        let witness = Measured::remote(witness);
        let verdict = diagnose(None, Some(server.path()), Some(witness.path()), DURATION_MS);
        assert_eq!(verdict.cause, "home_or_line");
        assert_eq!(verdict.home, None);
    }

    #[test]
    fn a_missing_witness_leaves_the_line_and_the_server_undecided() {
        let mut server = steady_remote(24.0);
        for start in [2_000, 6_000, 11_000, 17_000] {
            disturb(&mut server, start, start + 500, Some(190.0));
        }
        let router = Measured::router(steady_router());
        let server = Measured::remote(server);
        let verdict = diagnose(Some(router.path()), Some(server.path()), None, DURATION_MS);
        assert_eq!(verdict.cause, "line_or_server");
        assert_eq!(verdict.line, None, "the line has no grade of its own");
        assert_eq!(verdict.home, Some(Grade::Good));

        // With neither the router nor a witness, nothing can be placed.
        let verdict = diagnose(None, Some(server.path()), None, DURATION_MS);
        assert_eq!(verdict.cause, "unknown");
        assert_eq!(verdict.grade, Grade::Bad, "the hiccups are still reported");
        assert_eq!(verdict.home, None);
    }

    #[test]
    fn without_a_server_only_the_home_is_judged() {
        let router = Measured::router(steady_router());
        let verdict = diagnose(Some(router.path()), None, None, DURATION_MS);
        assert_eq!(verdict.cause, "none");
        assert_eq!(verdict.home, Some(Grade::Good));
        assert_eq!(verdict.line, None);
        assert_eq!(verdict.server, None);
        assert_eq!(verdict.latency, None);

        let mut unsteady = steady_router();
        disturb(&mut unsteady, 1_000, 3_000, None);
        let router = Measured::router(unsteady);
        assert_eq!(
            diagnose(Some(router.path()), None, None, DURATION_MS).cause,
            "home"
        );
        assert_eq!(diagnose(None, None, None, DURATION_MS).cause, "unknown");
    }

    #[test]
    fn one_late_answer_does_not_change_the_grade() {
        let mut server = steady_remote(24.0);
        server[40].rtt_ms = Some(140.0);
        let summary = summarize(&server, DURATION_MS, REMOTE).unwrap();
        assert_eq!(summary.spikes, 1);
        assert_eq!(summary.grade, Grade::Good);

        server[60].rtt_ms = Some(140.0);
        let summary = summarize(&server, DURATION_MS, REMOTE).unwrap();
        assert_eq!(summary.spikes, 2);
        assert_eq!(summary.grade, Grade::Fair);
    }

    #[test]
    fn lost_answers_are_counted_and_graded() {
        let mut router = steady_router();
        disturb(&mut router, 5_000, 5_400, None);
        let summary = summarize(&router, DURATION_MS, ROUTER).unwrap();
        assert_eq!(summary.sent, 200);
        assert_eq!(summary.received, 196);
        assert!((summary.loss_percent - 2.0).abs() < 0.01);
        assert_eq!(summary.grade, Grade::Bad);
        assert_eq!(summary.median_ms, 2.0);
    }

    #[test]
    fn a_target_that_never_answers_has_no_summary() {
        let mut router = steady_router();
        disturb(&mut router, 0, DURATION_MS, None);
        assert_eq!(summarize(&router, DURATION_MS, ROUTER), None);
        assert_eq!(summarize(&[], DURATION_MS, ROUTER), None);
    }

    #[test]
    fn steadiness_is_measured_within_a_lane() {
        // Two lanes that each answer steadily, one 6 ms slower than the other,
        // are two connections with different routes, not an unsteady target.
        let samples: Vec<Sample> = (0..80)
            .map(|index| Sample {
                at_ms: index * 250,
                rtt_ms: Some(if index % 2 == 0 { 20.0 } else { 26.0 }),
                lane: (index % 2) as u8,
            })
            .collect();
        let summary = summarize(&samples, DURATION_MS, REMOTE).unwrap();
        assert_eq!(summary.jitter_ms, 0.0);
        assert_eq!(summary.grade, Grade::Good);

        // The same swing on one lane is real unsteadiness.
        let one_lane: Vec<Sample> = samples
            .iter()
            .map(|sample| Sample { lane: 0, ..*sample })
            .collect();
        let summary = summarize(&one_lane, DURATION_MS, REMOTE).unwrap();
        assert_eq!(summary.jitter_ms, 6.0);
    }

    #[test]
    fn constant_unsteadiness_is_charged_to_the_part_that_adds_it() {
        fn swinging(every_ms: u32, low: f32, high: f32) -> Vec<Sample> {
            (0..DURATION_MS / every_ms)
                .map(|index| Sample {
                    at_ms: index * every_ms,
                    rtt_ms: Some(if index % 2 == 0 { low } else { high }),
                    lane: 0,
                })
                .collect()
        }
        // The router swings by 20 ms and so does everything behind it.
        let router = Measured::router(swinging(100, 2.0, 22.0));
        let server = Measured::remote(swinging(250, 24.0, 44.0));
        let witness = Measured::remote(swinging(250, 31.0, 51.0));
        let verdict = diagnose(
            Some(router.path()),
            Some(server.path()),
            Some(witness.path()),
            DURATION_MS,
        );
        assert_eq!(verdict.cause, "home");
        assert_eq!(verdict.home, Some(Grade::Bad));
        assert_eq!(verdict.line, Some(Grade::Good));
        assert_eq!(verdict.server, Some(Grade::Good));

        // A steady router with both servers swinging: the line adds it.
        let router = Measured::router(steady_router());
        let verdict = diagnose(
            Some(router.path()),
            Some(server.path()),
            Some(witness.path()),
            DURATION_MS,
        );
        assert_eq!(verdict.cause, "line");
        assert_eq!(verdict.line, Some(Grade::Bad));

        // Only the server swings: the server adds it.
        let witness = Measured::remote(steady_remote(31.0));
        let verdict = diagnose(
            Some(router.path()),
            Some(server.path()),
            Some(witness.path()),
            DURATION_MS,
        );
        assert_eq!(verdict.cause, "server");
        assert_eq!(verdict.server, Some(Grade::Bad));
    }

    #[test]
    fn distance_is_graded_apart_from_steadiness() {
        for (rtt_ms, expected) in [
            (24.0, Grade::Good),
            (40.0, Grade::Good),
            (55.0, Grade::Fair),
            (80.0, Grade::Fair),
            (120.0, Grade::Bad),
        ] {
            let server = Measured::remote(steady_remote(rtt_ms));
            let verdict = diagnose(None, Some(server.path()), None, DURATION_MS);
            assert_eq!(verdict.latency, Some(expected), "{rtt_ms} ms");
            assert_eq!(verdict.cause, "none", "a far but steady server is steady");
        }
    }

    #[test]
    fn late_answers_close_together_are_one_incident() {
        let mut server = steady_remote(24.0);
        disturb(&mut server, 4_000, 4_750, Some(300.0));
        disturb(&mut server, 12_000, 12_250, None);
        let server = Measured::remote(server);
        assert_eq!(
            incidents(server.path()),
            vec![
                Incident {
                    start_ms: 4_000,
                    end_ms: 4_800,
                    samples: 3
                },
                Incident {
                    start_ms: 12_000,
                    end_ms: 14_000,
                    samples: 1
                },
            ]
        );
    }

    #[test]
    fn percentiles_use_the_nearest_rank() {
        let values: Vec<f32> = (1..=100).map(|value| value as f32).collect();
        assert_eq!(percentile(&values, 50.0), 50.0);
        assert_eq!(percentile(&values, 95.0), 95.0);
        assert_eq!(percentile(&[7.0], 95.0), 7.0);
        assert_eq!(percentile(&[], 50.0), 0.0);
    }
}
