# Installation

1. Build the application and privileged helper:

```bash
cd "$(dirname "$0")/.."
npm install
npm run build
```

2. On Bazzite, install the generated RPM into a new deployment:

```bash
rpm-ostree install \
  "src-tauri/target/release/bundle/rpm/ROG Linux Control Center-0.1.0-1.x86_64.rpm"
systemctl reboot
```

The RPM includes the desktop application, privileged helper, desktop entry, and
Polkit policy.

For development, run `src-tauri/target/release/rogcc-backend` directly. It finds
the helper executable beside itself in `src-tauri/target/release/`.
