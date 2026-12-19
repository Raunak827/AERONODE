# Hardware evidence and individual contributions

## What the screenshots demonstrate

The [dashboard gallery](../README.md#dashboard-screenshots) shows real UI captures with synthetic pre-disaster readings and an empty rescue inbox. It does not demonstrate a physical board, a delivered rescue message or radio coverage.

## Hardware photographs still needed

Photograph the actual assembled boards in good light. Use a wide shot to show how they connect, then a close-up for each. Add the images under `docs/images/` and link them from the gallery with captions describing the visible parts.

| Suggested filename | What the photograph should show |
| --- | --- |
| `sensor-pair.jpg` | Two independent ESP32 boards connected to the laptop with two USB data cables |
| `seismic.jpg` | Node 01 with MPU-6500, SW-420, LM393 and any installed GPS module |
| `flood.jpg` | Node 02 with soil probe, rain pad, float switch and BMP280 |
| `gateway.jpg` | Single rescue ESP32 on USB with a phone connected to the AERO-NODE portal |

Only describe parts actually fitted. Hide personal details, credentials, device IDs and precise locations. Keep electronics dry and use a safe bench setup.

## Suggested 75-second recording

| Time | Action and evidence |
| --- | --- |
| 0–15 s | Show both physical sensor boards and their USB paths to the same laptop. Select the two ports and show **Hardware mode**. |
| 15–35 s | Gently move the seismic board, then lift the float switch. Keep each action and the corresponding changing sensor reading in the same shot. A single signal may only reach Watch. |
| 35–45 s | Disconnect one board and show its offline status after the 12-second timeout. |
| 45–65 s | Switch to the rescue gateway. Show **GROUP + MP3 READY**, then a fictional phone check-in and the matching conversation. |
| 65–75 s | Send a reply back to the phone or play a short consented test MP3. State which link was used. |

Use only test aliases, no identifiable voices or personal locations, and no credentials on screen. Upload the reviewed clip to an accessible location, check playback while signed out and add the link and a short transcript to the README. Label any separately filmed LoRa or ESP-NOW experiment with its actual board count and observed results.

## Individual contribution

Git records these examples of authored work. It cannot establish who assembled the boards, ran bench tests or prepared the presentation.

| Recorded author | Verifiable work | Evidence |
| --- | --- | --- |
| shahvezkhan9221-prog | Live telemetry dashboard, single-board voice gateway and shared group chat | [30b2e33](https://github.com/Raunak827/AERONODE/commit/30b2e33), [e24ac20](https://github.com/Raunak827/AERONODE/commit/e24ac20), [32b1fbc](https://github.com/Raunak827/AERONODE/commit/32b1fbc) |
| Codex | Initial rescue dashboard and traffic interface | [ad2b512](https://github.com/Raunak827/AERONODE/commit/ad2b512), [0180272](https://github.com/Raunak827/AERONODE/commit/0180272) |

For a personal statement, add your name, the component you personally designed or tested, a decision you made, and a result someone can verify. Link your commit, lab notes, photograph or video timestamp. Distinguish your work from collaborators’ and tool-assisted changes.
