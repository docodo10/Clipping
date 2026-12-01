//! Affiche en direct tout ce qui se passe dans le jeu et sur Discord.
//!     cargo run --release --example listen
use brickops::Brickops;

fn main() -> Result<(), brickops::Error> {
    let bot = Brickops::from_env("listen-rs")?;
    println!("Listening… (Ctrl+C to stop)");
    for event in bot.events(&[]) {
        let e = event?;
        println!("{:<14} {}", e.kind, e.data);
    }
    Ok(())
}
