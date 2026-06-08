# ROG Linux Control Center

A modern GUI application for managing ASUS ROG laptop features on Linux (Bazzite/Fedora Kinoite) without depending on `asusctl`. Communicates directly with sysfs interfaces exposed by ASUS kernel drivers.

**Features:**
- Dashboard: Profile, thermal policy, fan RPM/temps at a glance
- Fan Curve Editor: Edit CPU/GPU curves (8-point graphs with live visualization)
- Presets: Silent, Balanced, Gaming, Extreme modes
- Backup/Restore: Export/import profiles as JSON, factory reset
- Steam Gaming Mode: Auto-apply gaming settings, launch Steam, auto-restore on exit
- Polkit Integration: Privileged operations via GUI password prompt (no `sudo` in terminal)
- Dynamic hwmon Discovery: Never hardcodes sysfs paths—auto-detects hardware

**Target Hardware:**
- ASUS ROG Strix G513RM (Ryzen 7 6800H, RTX 3060 Laptop GPU)
- Kernel modules: `asus_armoury`, `asus_nb_wmi`, `asus_wmi`

**Target OS:**
- Bazzite (Fedora Kinoite based)
- Wayland + KDE Plasma

---

## Quick Start

### Prerequisites

**System packages (Bazzite/Fedora):**
```bash
rpm-ostree install \
  nodejs npm \
  gtk3-devel webkit2gtk4.1-devel \
  libappindicator-gtk3-devel librsvg2-devel \
  dbus-devel pkgconf-pkg-config
# Reboot required after rpm-ostree changes
```

**Tools:**
- Node.js / npm (frontend)
- Rust / Cargo (backend)
- Tauri CLI

### Build from Source

```bash
# Clone or extract the project
cd "/path/to/rog-linux-control-center"

# Install frontend dependencies
npm install

# Run the application in development mode
npm run tauri:dev

# Build both Rust and frontend via Tauri
npm run build

# Main executable: src-tauri/target/release/rogcc-backend
# Helper executable: src-tauri/target/release/rogcc-sysfs-writer
# Installable bundles: src-tauri/target/release/bundle/
```

### Installation

**1. Install the generated RPM on Bazzite:**
```bash
rpm-ostree install \
  "src-tauri/target/release/bundle/rpm/ROG Linux Control Center-0.1.0-1.x86_64.rpm"
systemctl reboot
```

The RPM includes the app, privileged helper, desktop entry, and Polkit policy.

**2. Install systemd user service (optional auto-start):**
```bash
mkdir -p ~/.config/systemd/user
cp packaging/rog-control-center.service ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable rog-control-center.service
systemctl --user start rog-control-center.service
```

**3. (Optional) Install desktop entry:**
```bash
mkdir -p ~/.local/share/applications
cat > ~/.local/share/applications/rog-control-center.desktop << 'EOF'
[Desktop Entry]
Version=1.0
Type=Application
Name=ROG Linux Control Center
Exec=/path/to/rog-cc
Icon=application-x-executable
Categories=System;Settings;
EOF
update-desktop-database ~/.local/share/applications
```

---

## Usage

### Dashboard
- View current profile (Quiet/Balanced/Performance) and thermal policy
- Quick-select buttons to change profile
- Dropdown for thermal policy (0=Quiet, 1=Balanced, 2=Performance)

### Fan Curve Editor
1. Click "Fan Curves" from dashboard
2. Select CPU or GPU tab
3. Edit 8 temperature/PWM points in the table
4. View live graph update
5. Click "Save Curve"

**Constraints:**
- PWM: 0–255
- Temperature: 30–100°C
- Temperatures must be non-decreasing

### Presets
- **Silent**: Quiet profile + very low fan speeds
- **Balanced**: Balanced profile + default curves (ASUS defaults)
- **Gaming**: Performance profile + aggressive cooling
- **Extreme**: Performance profile + maximum fan speeds

### Backup & Restore
- **Export Profile**: Downloads current settings as JSON
- **Import Profile**: Load a previously exported profile
- **Restore Factory Defaults**: Resets to Balanced preset

### Steam Gaming Mode
1. Click "Gaming Mode" from dashboard
2. Saves your current settings
3. Applies Gaming preset (performance + aggressive fans)
4. Guides you to launch Steam manually
5. When done with Steam, click "Restore Settings"

---

## Technical Details

### Architecture

**Frontend (React + TypeScript)**
- Dashboard, Curves, Presets, Backup, Steam pages
- Real-time sysfs reading and writing via Tauri
- Modern gaming dashboard aesthetic (purple/ROG theme)

**Backend (Rust + Tauri)**
- `sysfs.rs`: Low-level sysfs read/write, dynamic path discovery
- `services.rs`: High-level API (profile, thermal policy, fan curves)
- `presets.rs`: Preset definitions and application logic
- `bin/sysfs_writer.rs`: Privileged helper (invoked via `pkexec`)

### Dynamic Path Discovery

Instead of hardcoding `/sys/devices/platform/asus-nb-wmi/hwmon/hwmon12/pwm1_input`, the app:
1. Discovers `asus-nb-wmi` base path
2. Enumerates hwmon subdirectories
3. Finds the correct one by checking for expected files
4. Dynamically resolves platform-profile path

This ensures compatibility across reboots and different hardware configurations.

### Polkit Integration

Privileged sysfs writes use a small helper binary invoked via `pkexec`:

```
User clicks "Save Curve"
  → Tauri command invokes pkexec /usr/lib/rog-cc/rogcc-sysfs-writer <path> <value>
  → User prompted for password (GUI, KDE-managed)
  → Helper writes to sysfs as root
  → Non-root app never runs as sudo
```

---

## Project Structure
```
.
├── src/                      # React frontend
│   ├── App.tsx              # Main router
│   ├── pages/               # Dashboard, Curves, Presets, Backup, Steam
│   ├── components/          # FanCurveEditor, FanCurveGraph
│   └── main.tsx
├── src-tauri/               # Rust backend
│   ├── src/
│   │   ├── main.rs          # Tauri command handlers
│   │   ├── sysfs.rs         # Low-level sysfs I/O
│   │   ├── services.rs      # High-level hardware APIs
│   │   ├── presets.rs       # Preset definitions
│   │   └── bin/
│   │       └── sysfs_writer.rs  # Privileged helper
│   ├── Cargo.toml
│   └── tauri.conf.json
├── packaging/               # Polkit, systemd, specs
├── docs/                    # Additional documentation
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Troubleshooting

### "sysfs writer helper not found"
- Ensure `rogcc-sysfs-writer` is installed to `/usr/lib/rog-cc/rogcc-sysfs-writer`

### Cargo build fails with dbus errors
- Install all packages listed under Prerequisites, then reboot into the new deployment.

### Fan curves not applying
- Verify kernel drivers: `lsmod | grep asus`
- Check sysfs: `ls /sys/devices/platform/asus-nb-wmi/hwmon/`

---

**Tested on:** ASUS ROG Strix G513RM, Bazzite (Fedora Kinoite base)
