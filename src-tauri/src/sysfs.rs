use anyhow::{Context, Result};
use std::fs::{self, File};
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::Command;

#[cfg(test)]
use std::io::Write;

pub fn read_to_string(path: &str) -> Result<String> {
    let mut s = String::new();
    let mut f = File::open(path).with_context(|| format!("opening {}", path))?;
    f.read_to_string(&mut s)?;
    Ok(s.trim().to_string())
}

/// Use pkexec to write privileged sysfs files via helper binary included with the package.
pub fn write_privileged(path: &str, value: &str) -> Result<()> {
    let sibling_helper = || {
        std::env::current_exe()
            .ok()
            .and_then(|path| path.parent().map(|dir| dir.join("rogcc-sysfs-writer")))
            .filter(|path| path.exists())
    };

    let helper = [
        "/usr/bin/rogcc-sysfs-writer",
        "/usr/lib/rog-cc/rogcc-sysfs-writer",
        "./src-tauri/target/release/rogcc-sysfs-writer",
        "./src-tauri/target/debug/rogcc-sysfs-writer",
    ]
    .iter()
    .map(PathBuf::from)
    .find(|path| path.exists())
    .or_else(sibling_helper)
        .ok_or_else(|| {
            anyhow::anyhow!("sysfs writer helper not found; build or install rogcc-sysfs-writer")
        })?;

    let status = Command::new("pkexec")
        .arg(&helper)
        .arg(path)
        .arg(value)
        .status()
        .with_context(|| "failed to spawn pkexec helper")?;

    if status.success() {
        Ok(())
    } else {
        Err(anyhow::anyhow!("pkexec helper failed"))
    }
}

pub fn read_to_string_path(p: &Path) -> Result<String> {
    read_to_string(p.to_str().unwrap())
}

pub fn write_privileged_path(p: &Path, value: &str) -> Result<()> {
    write_privileged(p.to_str().unwrap(), value)
}

pub fn find_asus_nb_wmi_base() -> Result<PathBuf> {
    let base = PathBuf::from("/sys/devices/platform/asus-nb-wmi");
    if base.exists() {
        Ok(base)
    } else {
        Err(anyhow::anyhow!("asus-nb-wmi platform path not found"))
    }
}

pub fn find_platform_profile_path() -> Result<PathBuf> {
    let base = find_asus_nb_wmi_base()?;
    let pp_root = base.join("platform-profile");
    if pp_root.exists() {
        for entry in fs::read_dir(&pp_root).with_context(|| "reading platform-profile directory")? {
            let e = entry?;
            let p = e.path();
            let candidate = p.join("profile");
            if candidate.exists() {
                return Ok(candidate);
            }
        }
    }
    Err(anyhow::anyhow!("platform profile file not found"))
}

pub fn find_hwmon_dirs() -> Result<Vec<PathBuf>> {
    let base = find_asus_nb_wmi_base()?;
    let hwmon_root = base.join("hwmon");
    let mut res = Vec::new();
    if hwmon_root.exists() {
        for entry in fs::read_dir(&hwmon_root).with_context(|| "reading hwmon directory")? {
            let e = entry?;
            let p = e.path();
            if p.is_dir() {
                res.push(p);
            }
        }
    }
    if res.is_empty() {
        Err(anyhow::anyhow!("no hwmon dirs found under asus-nb-wmi"))
    } else {
        Ok(res)
    }
}

pub fn find_hwmon_with_pattern(filename: &str) -> Result<PathBuf> {
    for dir in find_hwmon_dirs()? {
        let candidate = dir.join(filename);
        if candidate.exists() {
            return Ok(dir);
        }
    }
    Err(anyhow::anyhow!("no hwmon dir contains {}", filename))
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::NamedTempFile;

    #[test]
    fn test_read_to_string() {
        let mut f = NamedTempFile::new().unwrap();
        write!(f, "hello\n").unwrap();
        let p = f.path().to_str().unwrap();
        let s = read_to_string(p).unwrap();
        assert_eq!(s, "hello");
    }
}
