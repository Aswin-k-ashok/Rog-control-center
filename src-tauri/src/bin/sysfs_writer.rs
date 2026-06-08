use std::env;
use std::fs::OpenOptions;
use std::io::Write;

fn main() {
    let mut args = env::args();
    let _ = args.next();
    let path = match args.next() {
        Some(p) => p,
        None => {
            eprintln!("Missing path");
            std::process::exit(2);
        }
    };
    let value = match args.next() {
        Some(v) => v,
        None => {
            eprintln!("Missing value");
            std::process::exit(2);
        }
    };

    match OpenOptions::new().write(true).open(&path) {
        Ok(mut f) => {
            if let Err(e) = f.write_all(value.as_bytes()) {
                eprintln!("write failed: {}", e);
                std::process::exit(3);
            }
        }
        Err(e) => {
            eprintln!("open failed: {}", e);
            std::process::exit(3);
        }
    }
}
