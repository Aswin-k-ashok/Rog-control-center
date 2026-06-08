use crate::sysfs;
use anyhow::{Context, Result};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Serialize, Deserialize)]
pub struct FanPoint {
    pub temp: u32,
    pub pwm: u32,
}

#[derive(Serialize, Deserialize)]
pub struct FanCurve {
    pub points: Vec<FanPoint>,
}

pub fn get_profile() -> Result<String> {
    let p = sysfs::find_platform_profile_path()?;
    let v = sysfs::read_to_string_path(&p)?;
    Ok(v)
}

pub fn set_profile(value: &str) -> Result<()> {
    let p = sysfs::find_platform_profile_path()?;
    sysfs::write_privileged_path(&p, value)
}

pub fn get_thermal_policy() -> Result<String> {
    let base = sysfs::find_asus_nb_wmi_base()?;
    let p = base.join("throttle_thermal_policy");
    sysfs::read_to_string_path(&p)
}

pub fn set_thermal_policy(value: &str) -> Result<()> {
    let base = sysfs::find_asus_nb_wmi_base()?;
    let p = base.join("throttle_thermal_policy");
    sysfs::write_privileged_path(&p, value)
}

fn read_curve(hwmon_dir: PathBuf, pwm_prefix: &str) -> Result<FanCurve> {
    let mut points = Vec::new();
    for i in 1..=8 {
        let pwm_file = hwmon_dir.join(format!("{}_auto_point{}_pwm", pwm_prefix, i));
        let temp_file = hwmon_dir.join(format!("{}_auto_point{}_temp", pwm_prefix, i));
        if pwm_file.exists() && temp_file.exists() {
            let pwm_s = sysfs::read_to_string_path(&pwm_file)?;
            let temp_s = sysfs::read_to_string_path(&temp_file)?;
            let pwm: u32 = pwm_s
                .parse()
                .with_context(|| format!("parsing pwm from {}", pwm_file.display()))?;
            let temp: u32 = temp_s
                .parse()
                .with_context(|| format!("parsing temp from {}", temp_file.display()))?;
            points.push(FanPoint { temp, pwm });
        } else {
            return Err(anyhow::anyhow!(
                "expected pwm/temp files not found: {} or {}",
                pwm_file.display(),
                temp_file.display()
            ));
        }
    }
    Ok(FanCurve { points })
}

fn write_curve(hwmon_dir: PathBuf, pwm_prefix: &str, curve: &FanCurve) -> Result<()> {
    if curve.points.len() != 8 {
        return Err(anyhow::anyhow!("fan curve must have 8 points"));
    }
    // Validate order and ranges
    let mut last_temp = 0u32;
    for p in &curve.points {
        if p.pwm > 255 {
            return Err(anyhow::anyhow!("pwm value out of range (0-255): {}", p.pwm));
        }
        if p.temp < 30 || p.temp > 100 {
            return Err(anyhow::anyhow!(
                "temp value out of range (30-100): {}",
                p.temp
            ));
        }
        if p.temp < last_temp {
            return Err(anyhow::anyhow!("temperatures must be non-decreasing"));
        }
        last_temp = p.temp;
    }

    for (i, pt) in curve.points.iter().enumerate() {
        let idx = i + 1;
        let pwm_file = hwmon_dir.join(format!("{}_auto_point{}_pwm", pwm_prefix, idx));
        let temp_file = hwmon_dir.join(format!("{}_auto_point{}_temp", pwm_prefix, idx));
        if !pwm_file.exists() || !temp_file.exists() {
            return Err(anyhow::anyhow!(
                "expected pwm/temp files not found: {} or {}",
                pwm_file.display(),
                temp_file.display()
            ));
        }
        sysfs::write_privileged_path(&pwm_file, &pt.pwm.to_string())?;
        sysfs::write_privileged_path(&temp_file, &pt.temp.to_string())?;
    }
    Ok(())
}

pub fn get_cpu_fan_curve() -> Result<FanCurve> {
    // cpu uses pwm1 prefix
    let hw = sysfs::find_hwmon_with_pattern("pwm1_auto_point1_pwm")?;
    read_curve(hw, "pwm1")
}

pub fn get_gpu_fan_curve() -> Result<FanCurve> {
    // gpu uses pwm2 prefix
    let hw = sysfs::find_hwmon_with_pattern("pwm2_auto_point1_pwm")?;
    read_curve(hw, "pwm2")
}

pub fn set_cpu_fan_curve(curve: &FanCurve) -> Result<()> {
    let hw = sysfs::find_hwmon_with_pattern("pwm1_auto_point1_pwm")?;
    write_curve(hw, "pwm1", curve)
}

pub fn set_gpu_fan_curve(curve: &FanCurve) -> Result<()> {
    let hw = sysfs::find_hwmon_with_pattern("pwm2_auto_point1_pwm")?;
    write_curve(hw, "pwm2", curve)
}

use std::collections::HashMap;

pub fn get_fan_rpm() -> Result<HashMap<String, u32>> {
    let mut out = HashMap::new();
    // Try to find fan inputs under any hwmon
    for dir in sysfs::find_hwmon_dirs()? {
        for i in 1..=4 {
            let f = dir.join(format!("fan{}_input", i));
            if f.exists() {
                if let Ok(s) = sysfs::read_to_string_path(&f) {
                    if let Ok(v) = s.parse::<u32>() {
                        out.insert(
                            format!("{}:fan{}", dir.file_name().unwrap().to_string_lossy(), i),
                            v,
                        );
                    }
                }
            }
        }
    }
    Ok(out)
}

pub fn get_temperatures() -> Result<HashMap<String, f32>> {
    let mut temps = HashMap::new();
    for dir in sysfs::find_hwmon_dirs()? {
        // look for tempN_input
        for i in 1..=8 {
            let f = dir.join(format!("temp{}_input", i));
            if f.exists() {
                if let Ok(s) = sysfs::read_to_string_path(&f) {
                    // many temp inputs are millidegrees
                    if let Ok(v) = s.parse::<i64>() {
                        let val = if v > 1000 {
                            v as f32 / 1000.0
                        } else {
                            v as f32
                        };
                        temps.insert(
                            format!("{}:temp{}", dir.file_name().unwrap().to_string_lossy(), i),
                            val,
                        );
                    }
                }
            }
        }
    }
    Ok(temps)
}
