mod presets;
mod services;
mod sysfs;

type CommandResult<T> = Result<T, String>;

#[tauri::command]
fn get_profile() -> CommandResult<String> {
    services::get_profile().map_err(|e| e.to_string())
}

#[tauri::command]
fn set_profile(value: String) -> CommandResult<()> {
    services::set_profile(&value).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_thermal_policy() -> CommandResult<String> {
    services::get_thermal_policy().map_err(|e| e.to_string())
}

#[tauri::command]
fn set_thermal_policy(value: String) -> CommandResult<()> {
    services::set_thermal_policy(&value).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_cpu_fan_curve() -> CommandResult<services::FanCurve> {
    services::get_cpu_fan_curve().map_err(|e| e.to_string())
}

#[tauri::command]
fn get_gpu_fan_curve() -> CommandResult<services::FanCurve> {
    services::get_gpu_fan_curve().map_err(|e| e.to_string())
}

#[tauri::command]
fn set_cpu_fan_curve(curve: services::FanCurve) -> CommandResult<()> {
    services::set_cpu_fan_curve(&curve).map_err(|e| e.to_string())
}

#[tauri::command]
fn set_gpu_fan_curve(curve: services::FanCurve) -> CommandResult<()> {
    services::set_gpu_fan_curve(&curve).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_fan_rpm() -> CommandResult<std::collections::HashMap<String, u32>> {
    services::get_fan_rpm().map_err(|e| e.to_string())
}

#[tauri::command]
fn get_temperatures() -> CommandResult<std::collections::HashMap<String, f32>> {
    services::get_temperatures().map_err(|e| e.to_string())
}

#[tauri::command]
fn get_presets() -> CommandResult<Vec<presets::Preset>> {
    Ok(presets::get_all_presets())
}

#[tauri::command]
fn apply_preset(preset: presets::Preset) -> CommandResult<()> {
    presets::apply_preset(&preset).map_err(|e| e.to_string())
}

#[tauri::command]
fn export_profile() -> CommandResult<String> {
    let profile = services::get_profile().map_err(|e| e.to_string())?;
    let thermal_policy = services::get_thermal_policy().map_err(|e| e.to_string())?;
    let cpu_curve = services::get_cpu_fan_curve().map_err(|e| e.to_string())?;
    let gpu_curve = services::get_gpu_fan_curve().map_err(|e| e.to_string())?;

    let export = presets::ProfileExport {
        profile,
        thermal_policy,
        cpu_curve,
        gpu_curve,
    };

    serde_json::to_string_pretty(&export).map_err(|e| e.to_string())
}

#[tauri::command]
fn import_profile(json: String) -> CommandResult<()> {
    let import: presets::ProfileExport = serde_json::from_str(&json).map_err(|e| e.to_string())?;
    services::set_profile(&import.profile).map_err(|e| e.to_string())?;
    services::set_thermal_policy(&import.thermal_policy).map_err(|e| e.to_string())?;
    services::set_cpu_fan_curve(&import.cpu_curve).map_err(|e| e.to_string())?;
    services::set_gpu_fan_curve(&import.gpu_curve).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn restore_defaults() -> CommandResult<()> {
    let balanced = presets::get_preset_balanced();
    presets::apply_preset(&balanced).map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_profile,
            set_profile,
            get_thermal_policy,
            set_thermal_policy,
            get_cpu_fan_curve,
            get_gpu_fan_curve,
            set_cpu_fan_curve,
            set_gpu_fan_curve,
            get_fan_rpm,
            get_temperatures,
            get_presets,
            apply_preset,
            export_profile,
            import_profile,
            restore_defaults,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
