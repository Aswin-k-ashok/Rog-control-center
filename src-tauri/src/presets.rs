use crate::services::{self, FanCurve};
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
pub struct Preset {
    pub name: String,
    pub profile: String,
    pub thermal_policy: String,
    pub cpu_curve: FanCurve,
    pub gpu_curve: FanCurve,
}

#[derive(Serialize, Deserialize)]
pub struct ProfileExport {
    pub profile: String,
    pub thermal_policy: String,
    pub cpu_curve: FanCurve,
    pub gpu_curve: FanCurve,
}

pub fn get_preset_silent() -> Preset {
    Preset {
        name: "Silent".to_string(),
        profile: "quiet".to_string(),
        thermal_policy: "0".to_string(),
        cpu_curve: FanCurve {
            points: vec![
                services::FanPoint { temp: 40, pwm: 2 },
                services::FanPoint { temp: 50, pwm: 8 },
                services::FanPoint { temp: 60, pwm: 16 },
                services::FanPoint { temp: 70, pwm: 24 },
                services::FanPoint { temp: 80, pwm: 40 },
                services::FanPoint { temp: 90, pwm: 60 },
                services::FanPoint { temp: 95, pwm: 80 },
                services::FanPoint {
                    temp: 100,
                    pwm: 100,
                },
            ],
        },
        gpu_curve: FanCurve {
            points: vec![
                services::FanPoint { temp: 40, pwm: 2 },
                services::FanPoint { temp: 50, pwm: 8 },
                services::FanPoint { temp: 60, pwm: 16 },
                services::FanPoint { temp: 70, pwm: 24 },
                services::FanPoint { temp: 80, pwm: 40 },
                services::FanPoint { temp: 90, pwm: 60 },
                services::FanPoint { temp: 95, pwm: 80 },
                services::FanPoint {
                    temp: 100,
                    pwm: 100,
                },
            ],
        },
    }
}

pub fn get_preset_balanced() -> Preset {
    Preset {
        name: "Balanced".to_string(),
        profile: "balanced".to_string(),
        thermal_policy: "1".to_string(),
        cpu_curve: FanCurve {
            points: vec![
                services::FanPoint { temp: 40, pwm: 10 },
                services::FanPoint { temp: 55, pwm: 33 },
                services::FanPoint { temp: 62, pwm: 45 },
                services::FanPoint { temp: 66, pwm: 61 },
                services::FanPoint { temp: 70, pwm: 81 },
                services::FanPoint { temp: 74, pwm: 104 },
                services::FanPoint { temp: 78, pwm: 132 },
                services::FanPoint { temp: 98, pwm: 147 },
            ],
        },
        gpu_curve: FanCurve {
            points: vec![
                services::FanPoint { temp: 40, pwm: 10 },
                services::FanPoint { temp: 55, pwm: 33 },
                services::FanPoint { temp: 62, pwm: 45 },
                services::FanPoint { temp: 66, pwm: 61 },
                services::FanPoint { temp: 70, pwm: 81 },
                services::FanPoint { temp: 74, pwm: 104 },
                services::FanPoint { temp: 78, pwm: 132 },
                services::FanPoint { temp: 98, pwm: 147 },
            ],
        },
    }
}

pub fn get_preset_gaming() -> Preset {
    Preset {
        name: "Gaming".to_string(),
        profile: "performance".to_string(),
        thermal_policy: "2".to_string(),
        cpu_curve: FanCurve {
            points: vec![
                services::FanPoint { temp: 40, pwm: 50 },
                services::FanPoint { temp: 55, pwm: 80 },
                services::FanPoint { temp: 62, pwm: 120 },
                services::FanPoint { temp: 66, pwm: 150 },
                services::FanPoint { temp: 70, pwm: 180 },
                services::FanPoint { temp: 75, pwm: 210 },
                services::FanPoint { temp: 80, pwm: 240 },
                services::FanPoint {
                    temp: 100,
                    pwm: 255,
                },
            ],
        },
        gpu_curve: FanCurve {
            points: vec![
                services::FanPoint { temp: 40, pwm: 50 },
                services::FanPoint { temp: 55, pwm: 80 },
                services::FanPoint { temp: 62, pwm: 120 },
                services::FanPoint { temp: 66, pwm: 150 },
                services::FanPoint { temp: 70, pwm: 180 },
                services::FanPoint { temp: 75, pwm: 210 },
                services::FanPoint { temp: 80, pwm: 240 },
                services::FanPoint {
                    temp: 100,
                    pwm: 255,
                },
            ],
        },
    }
}

pub fn get_preset_extreme() -> Preset {
    Preset {
        name: "Extreme".to_string(),
        profile: "performance".to_string(),
        thermal_policy: "2".to_string(),
        cpu_curve: FanCurve {
            points: vec![
                services::FanPoint { temp: 40, pwm: 200 },
                services::FanPoint { temp: 50, pwm: 220 },
                services::FanPoint { temp: 60, pwm: 235 },
                services::FanPoint { temp: 65, pwm: 245 },
                services::FanPoint { temp: 70, pwm: 250 },
                services::FanPoint { temp: 75, pwm: 253 },
                services::FanPoint { temp: 80, pwm: 254 },
                services::FanPoint {
                    temp: 100,
                    pwm: 255,
                },
            ],
        },
        gpu_curve: FanCurve {
            points: vec![
                services::FanPoint { temp: 40, pwm: 200 },
                services::FanPoint { temp: 50, pwm: 220 },
                services::FanPoint { temp: 60, pwm: 235 },
                services::FanPoint { temp: 65, pwm: 245 },
                services::FanPoint { temp: 70, pwm: 250 },
                services::FanPoint { temp: 75, pwm: 253 },
                services::FanPoint { temp: 80, pwm: 254 },
                services::FanPoint {
                    temp: 100,
                    pwm: 255,
                },
            ],
        },
    }
}

pub fn get_all_presets() -> Vec<Preset> {
    vec![
        get_preset_silent(),
        get_preset_balanced(),
        get_preset_gaming(),
        get_preset_extreme(),
    ]
}

pub fn apply_preset(preset: &Preset) -> anyhow::Result<()> {
    services::set_profile(&preset.profile)?;
    services::set_thermal_policy(&preset.thermal_policy)?;
    services::set_cpu_fan_curve(&preset.cpu_curve)?;
    services::set_gpu_fan_curve(&preset.gpu_curve)?;
    Ok(())
}
