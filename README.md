# AERONODE

AERONODE is a two-part disaster-management platform covering the full incident lifecycle: **early awareness before a disaster** and **rescue coordination after one**. Each application is self-contained, with its own dashboard, firmware, dependencies, setup guide, and tests.

> These are hackathon prototypes for situational awareness and demonstration. They are not certified life-safety systems and must not be used as official public-warning or emergency-dispatch infrastructure.

## Projects

| Project | Phase | Purpose | Hardware connection |
| --- | --- | --- | --- |
| [SENTINEL-MESH](pre-disaster-management/) | Pre-disaster | Continuous earthquake and flood sensing, explainable multi-sensor alerts, advisory ML predictions, live trends, and Supabase history | Two sensor ESP32 boards connected directly to two laptop USB ports |
| [Aero-Node Rescue Command](post-disaster-management/) | Post-disaster | Survivor check-ins, private and group communication, voice-note transfer, mapping, and experimental resilient radio networking | One ESP32 rescue gateway for the main demo; optional multi-node experiments |

## System architecture

![Separate paths for the public simulation, the USB sensor dashboard and the local phone rescue gateway](docs/images/architecture.svg)

The public simulation and the local operator application use the [same sensor generator](pre-disaster-management/src/lib/simulation.ts), [fusion rules](pre-disaster-management/src/lib/fusion.ts) and advisory model. They share code only. Each public tab creates its own readings and history in memory. It has no route to the hardware, databases or Rescue Command.

## What works today

| Scope | Implementation | Evidence and limits |
| --- | --- | --- |
| Public simulation | Two synthetic nodes, 45-second earthquake and flood scenarios, tier timeline, explanations and telemetry charts | [Browser tests](pre-disaster-management/tests/public-demo.test.mjs) check both scenarios, tab isolation, mobile width and asset requests. [Publishing guide](docs/simulation.md). |
| Local early warning | Two ESP32 sketches, direct Web Serial, input validation, two-second server updates, optional PostgreSQL history | [Operator smoke test](pre-disaster-management/tests/browser-smoke.mjs) covers software simulation and hardware-offline behavior. Physical sensor calibration and USB operation require the boards. |
| Local rescue | [Single-board gateway](post-disaster-management/firmware/aero_single_esp_voice_gateway/aero_single_esp_voice_gateway.ino), phone portal, check-ins, private and group threads, short MP3 transfer, optional map | [Tests](post-disaster-management/tests/rendered-html.test.mjs) check rendered HTML and protocol code. They do not measure radio range or demonstrate physical delivery. |
| Experimental radio | LoRa, ESP-NOW peers, relay and hybrid firmware sketches | Separate multi-board experiments. The standard rescue demo uses Wi-Fi and USB. Range, failover and multi-hop delivery remain unverified in the field. |

**Safety boundary.** Only publish the [static simulation](docs/simulation.md). Keep both operator dashboards local and use fictional identities and test data. The mock login, open phone access point and local chat routing do not protect real survivor information. No field deployment or emergency response capability is claimed.

## Dashboard screenshots

These are browser captures from the running applications. Select a screenshot for full resolution.

[![Synthetic earthquake at peak, with the three rule transitions and a normal flood node](docs/images/simulation.png)](docs/images/simulation.png)

| SENTINEL operator view · synthetic vibration trace | Rescue Command · offline with no check-ins |
| --- | --- |
| [![SENTINEL telemetry during an earthquake simulation](docs/images/sentinel-telemetry.png)](docs/images/sentinel-telemetry.png) | [![Rescue Command conversations with no hardware attached](docs/images/rescue-conversations.png)](docs/images/rescue-conversations.png) |

[Hardware evidence and individual contributions](docs/evidence.md) · [Automated checks](.github/workflows/checks.yml) · [Simulation release](.github/workflows/simulation.yml)

## 👥 Team & Contributions

| Team Member | Role | Contribution |
|---|---|---|
| **Shahvez** | Lead Software Developer | Core software architecture, development and system implementation |
| **Raunak** | Hardware Lead | Hardware design, assembly and presentation design |
| **Prince** | Software Support & Presenter | Feature development and project pitching |
| **Madhu** | Research Lead | Background research, problem analysis and feasibility studies |
| **Shreya** | Presentation & Support | Presentation design, testing and team coordination |
| **Tuba** | Integration & Support | Hardware-software integration, testing and logistics |

## Repository structure

```text
AERONODE/
├── pre-disaster-management/     # SENTINEL-MESH early-warning dashboard
│   ├── firmware/                # Earthquake and flood ESP32 sketches
│   ├── src/                     # Next.js application and prediction engine
│   ├── supabase/                # Telemetry/event database migration
│   └── README.md                # Complete setup and sensor protocol
└── post-disaster-management/    # Existing Aero-Node rescue application
    ├── app/                     # Command dashboard
    ├── firmware/                # Rescue gateway and network experiments
    ├── worker/                  # Hosted application runtime
    └── README.md                # Complete rescue-demo setup
```

## Pre-disaster system

The pre-disaster application reads two ESP32 boards through browser-approved serial ports at 115200 baud:

- **Node 01 — seismic:** MPU-6500, SW-420, LM393 sound comparator, and NEO-6M GPS.
- **Node 02 — flood:** soil-moisture probe, rain pad, float switch, and BMP280 environmental context.

The dashboard requires corroboration from independent physical signals before raising Warning or Critical. A trained temporal model runs beside the rules to classify patterns and forecast supported flood escalation, but it cannot modify an alert tier. Valid hardware packets are archived in Supabase; rule-tier changes are stored separately as explainable hazard events.

### Run the pre-disaster dashboard

```bash
cd pre-disaster-management
npm ci
npm run dev
```

Open `http://localhost:3000`, enter the dashboard, and use the two **Connect port** buttons on Overview. Use desktop Chrome or Edge, connect both ESP32 boards with data-capable USB cables, and close Arduino Serial Monitor before selecting the ports.

See the [SENTINEL-MESH setup guide](pre-disaster-management/README.md) for firmware libraries, wiring notes, Supabase configuration, packet validation, thresholds, model limitations, and tests.

## Post-disaster system

The post-disaster application is the original Aero-Node Rescue Command project. Its primary demonstration uses one USB-connected ESP32 that creates a local `AERO-NODE` phone access point and bridges survivor check-ins, private/group messages, and MP3 voice notes to the laptop dashboard. The folder also preserves the existing encrypted LoRa and ESP-NOW experiments.

### Run the post-disaster dashboard

```bash
cd post-disaster-management
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3001
```

This uses port 3001 so both dashboards can run at once. See the [Aero-Node Rescue Command guide](post-disaster-management/README.md) for the one-board demo, firmware, Google Maps configuration, encrypted networking experiments, and serial protocol.

## Development checks

Use Node.js 24. [Dashboard checks](.github/workflows/checks.yml) runs on pushes and pull requests. It runs the checks below, starts an isolated PostgreSQL service, verifies production access restrictions and exercises both dashboards’ software tests. Chromium runs the static demo tests and the local SENTINEL browser flow.

Run checks from the application you changed:

```bash
cd pre-disaster-management
npm run typecheck
npm test
npm run build
```

```bash
cd post-disaster-management
npm run lint
npm test  # includes the production build
```

Environment files, generated network secrets, build output, and dependencies are ignored repository-wide. Never commit database passwords, Google Maps keys, gateway tokens, or generated radio keys.
