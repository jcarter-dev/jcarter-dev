# SYNTH / 01

An original, retro hardware-inspired **JXSH Studio** browser instrument. All audio is synthesized locally with Web Audio; no samples, network APIs, dependencies, accounts, external fonts or licensed audio assets are required.

## Use

- Open `index.html` in a modern browser or visit the SYNTH route from Studio.
- Choose **Power on** to enable sound. Start at a comfortable device volume.
- Play the two-octave keybed (one octave at a time on narrow screens for larger touch targets) using mouse, multi-touch, tab/Space/Enter, or computer keyboard (A W S E D F T G Y H U J K O L P ;).
- Oscillators A and B have independent wave shape; B mix and tuning give layered voices. Use the low-pass filter, attack/decay/sustain/release, echo mix and master volume sliders to shape the sound. Visual dials follow the corresponding, keyboard-accessible sliders. Wave shape, tuning and envelope settings apply to new notes; cutoff, resonance and master effects also update ongoing notes.
- A sixteen-step sequencer includes editable pitch for every step and an initially blank pattern. Play/Stop, tempo, Clear and Reset pitches work locally.
- **Panic / stop** immediately silences voices and stops the transport. Navigating away or hiding the page also stops playback. Power off closes the audio context.
- Reduced-motion mode renders a static oscilloscope. Browsers without Web Audio allow silent pattern editing.

## Design

Pure HTML/CSS/JS with original controls, system fonts, retro metallic panels, an amber/green phosphor palette and a responsive grid. The keybed uses individual accessible buttons with an explicit octave control. Audio starts only after a user gesture. Polyphony is bounded to 18 active/releasing voices; voice gains, oscillator mixing and delay feedback are limited, and the final graph uses a dynamics compressor. This is a hobby instrument, not a guarantee of safe acoustic sound pressure. Keep the device volume reasonable.

The audio graph is separated from deterministic logic and DOM wiring. The sequencer schedules an 85 ms rolling window and drops missed notes rather than creating a burst when a timer stalls.

## Embedding

Use the self-contained route `synth/` (from Studio) or the entire `synth/index.html` page in a same-origin frame. No iframe access or parent-window messages are required. The visible **Studio** link returns to the parent Studio route when opened directly; it is hidden when framed. If embedding, the host should expose its own close/full-page controls and remove the frame on close to ensure audio stops. Audio is not started in an embedded page until the visitor powers it on.

## Verification

`node --test tests/synth.test.cjs` checks deterministic intervals, note labels, patterns and control bounds, and instrument graph construction/lifecycle against a small recording Web Audio mock. These tests do not establish audible quality or physical hardware performance. Browser, touch-device and audio playback behavior require separate verification. The implementation was generated and reviewed with AI assistance.

No public release or external transmission is required to test this module.

Private portfolio expansion: default and reset patterns are blank. The editor and transport accept only pitches and enabled steps selected by the user; there is no included melody or automatic pattern generation.
