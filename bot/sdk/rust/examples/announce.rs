//! Envoie une annonce à tous les joueurs depuis le terminal.
//!     cargo run --release --example announce -- "Double XP starts now!"
use brickops::Brickops;

fn main() {
    let text = std::env::args().skip(1).collect::<Vec<_>>().join(" ");
    if text.is_empty() {
        eprintln!("usage: announce <message>");
        std::process::exit(2);
    }
    let result = Brickops::from_env("announce-rs").and_then(|bot| bot.announce(&text));
    match result {
        Ok(shown) => println!("Sent: {}", shown.as_str().unwrap_or_default()),
        Err(err) => {
            eprintln!("Not sent: {err}");
            std::process::exit(1);
        }
    }
}
