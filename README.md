# FIT Viewer

A browser-based `.fit` file analyzer for cycling/indoor trainer activities (MyWhoosh, Zwift, Garmin, etc.).
Built with React + Vite + TypeScript + Recharts + Tailwind CSS.

## Features

- Drag-and-drop `.fit` file parsing (client-side, no upload)
- Interactive time-series chart with zoom/pan (brush) and selectable X axis (Time or Distance)
- Chart metrics (toggle each on/off individually):
  - Power (smoothed or raw), Heart Rate, Cadence
  - Speed (km/h), Temperature (°C), Elevation (m)
- Training zone bands overlay (power or HR zones)
- Paired Power vs HR time-in-zone comparison bars
- Normalized Power, TSS, Intensity Factor calculations
- Configurable FTP and HRmax (saved in browser localStorage)
- Dark theme, desktop-focused

## Quick Start (Dev)

```bash
cd ~/Phyton_scripts/fit-viewer
npm install
npm run dev
# Opens at http://localhost:5173
```

## Production Build

```bash
npm run build
# Output in dist/
```

## Serve Built App (no Node required)

```bash
cd ~/Phyton_scripts/fit-viewer/dist
python3 -m http.server 5173
# Then open http://localhost:5173
```

## macOS Launchpad App

An `.app` launcher is included at `~/Applications/FIT Viewer.app`.
It starts the dev server and opens the browser automatically.

To re-install the launcher after a system rebuild:
```bash
cd ~/Phyton_scripts/fit-viewer
bash install-app.sh
```

## After System Rebuild — Full Reinstall

```bash
# 1. Install Homebrew
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 2. Install Node.js
brew install node

# 3. Clone repo
git clone https://github.com/$(git config user.name)/fit-viewer ~/Phyton_scripts/fit-viewer

# 4. Install dependencies
cd ~/Phyton_scripts/fit-viewer && npm install

# 5. Install macOS launcher
bash install-app.sh
```

## Tech Stack

| Package | Purpose |
|---|---|
| vite | Build tool & dev server |
| react + typescript | UI framework |
| recharts | Charts (time-series, donut) |
| fit-file-parser | FIT binary file parsing |
| tailwindcss | Utility-first CSS |

## Zone Definitions

**Power Zones** (% of FTP):
| Zone | Name | Range |
|---|---|---|
| Z1 | Active Recovery | 0–55% |
| Z2 | Endurance | 56–75% |
| Z3 | Tempo | 76–90% |
| Z4 | Threshold | 91–105% |
| Z5 | VO2max | 106–120% |
| Z6 | Anaerobic | >120% |

**HR Zones** (% of HRmax):
| Zone | Name | Range |
|---|---|---|
| Z1 | Active Recovery | 50–60% |
| Z2 | Endurance | 60–70% |
| Z3 | Tempo | 70–80% |
| Z4 | Threshold | 80–90% |
| Z5 | VO2max | 90–100% |
