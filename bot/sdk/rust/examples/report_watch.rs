//! Surveille les signalements : au 3e signalement du même joueur en une heure, le staff est prévenu dans game-ops
//! avec un résumé de sa fiche (signalements reçus, ban en cours). Le bot ne bannit rien tout seul : un humain décide.
//!     cargo run --release --example report_watch
use brickops::Brickops;
use std::collections::HashMap;

const THRESHOLD: usize = 3;
const WINDOW_MS: u64 = 3_600_000;

fn main() -> Result<(), brickops::Error> {
    let bot = Brickops::from_env("report-watch")?;
    let mut seen: HashMap<String, Vec<u64>> = HashMap::new();
    println!("Watching reports…");
    for event in bot.events(&["report.new", "report.repeat"]) {
        let e = event?;
        let name = e.data["reportedName"].as_str().unwrap_or("?").to_string();
        let times = seen.entry(name.clone()).or_default();
        times.retain(|t| e.at - *t < WINDOW_MS);
        times.push(e.at);
        if times.len() == THRESHOLD {
            let reports = bot.player(&name).map(|p| p["reports"].clone()).unwrap_or_default();
            let text = format!("**{name}** was reported {THRESHOLD} times in the last hour ({reports} reports in total). Worth a look in #reports.");
            if let Err(err) = bot.message(&text, "ops") {
                eprintln!("message not sent: {err}");
            }
        }
    }
    Ok(())
}
