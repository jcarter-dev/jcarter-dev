# JXSH — Seasonal Experiments

**Status:** public portfolio edition.

A collection of three original winter interaction studies. The working demos are independent static HTML pages bundled here, not links to personalized cards. Every page runs without external network assets, accounts, analytics or libraries. Open `index.html` in any modern browser, or serve this directory through a local static server.

[Desktop screenshot](screenshots/jxsh-expanded-seasonal-desktop.jpg) · [Mobile screenshot](screenshots/jxsh-expanded-seasonal-mobile.jpg)

## Experiments

| Demo | Technical focus | Interaction |
| --- | --- | --- |
| The Enchanted Snow Globe | Original layered SVG and Canvas 2D particle system; responsive canvas; motion sensors with permission; visibility and reduced-motion controls. | Tap Shake globe, drag/tap the globe, press Enter/Space, or explicitly enable supported device motion. The How it works dialog describes the implementation. |
| Through the Winter Glass | Canvas compositing, normalized paths and coverage grid, original illustrated cottage, recorded sound coupled to gesture and idle state. | Tap to begin, then wipe frost with mouse or touch until the scene is revealed. Direct reveal and reset provide non-drag alternatives. Sound is independently toggleable. |
| Christmas at the Firehouse | Original SVG illustration, ordered puzzle state, scene lighting, repeatable field-recorded effects, hints and explicit reset. | Discover the lantern, then bell, then hidden golden star. Use touch, mouse or keyboard scene controls. Tap the fire truck for a brief, repeatable lights and siren effect, independent of quest progression. Completion explains the mechanics. |

## Public-safe adaptation

The source collection was intentionally separated from the gift experience: generic demonstration copy replaces personal letters and configuration, and the window now reveals an original vector landscape instead of the earlier personalized raster image. The firehouse's final clue and badge were replaced by an original star, without licensed game audio or game branding. Seasonal music is omitted entirely. The switch, bell, wind chimes and wipe are nonmusical field recordings retained from the earlier card implementation with documented reuse permission. No personal payload, metadata or remote gift URL is required.

The gallery uses static SVG thumbnails extracted only from the sanitized demos, so it does not instantiate multiple animated apps. The gallery and standalone pages preserve each experiment's art direction while adding consistent JXSH navigation and technical framing. The frosted-window stroke store now deduplicates samples into a bounded 120×120 spatial grid (at most 14,400 saved samples); incidental second pointers cannot replace the active wipe gesture.

## Credits and asset provenance

Original frontend and illustration assets were developed with ATHENA assistance under JXSH's creative direction. No source-code license is asserted here. No proprietary game imagery/audio, externally hosted fonts or music are included.

- Switch: [Dipswitch on off](https://commons.wikimedia.org/wiki/File:Dipswitch_on_off.ogg) — Stephan / PDSounds, public domain; excerpt trimmed and level-adjusted.
- Bell: [Striking a bell 15cm large](https://commons.wikimedia.org/wiki/File:Striking_a_bell_15cm_large.ogg) — Stephan / PDSounds, public domain; excerpt trimmed and level-adjusted.
- Treasure chime: [Windchimes](https://commons.wikimedia.org/wiki/File:Windchimes.ogg) — Esc861, public domain; excerpt trimmed and level-adjusted.
- Siren: [Whelen.ogg](https://commons.wikimedia.org/wiki/File:Whelen.ogg) — Heggyhomolit, CC0; 3.2-second excerpt, attenuated for the demo.
- Wipe: [WindowWipe.wav](https://freesound.org/people/mitchanary/sounds/505171/) — mitchanary, CC0; preview excerpt trimmed, filtered and level-adjusted.
- All three artwork previews are vector artwork derived from the demo itself. No raster personal imagery is embedded or bundled.

## Verification

`python test_assets.py` verifies relative file links, no embedded raster payloads, removal of the previous configurable content, unique IDs, reduced-motion declarations, known hashes of the licensed effect clips, SVG validity and actual JavaScript syntax. It assumes Python 3 and Node are installed; the demos themselves use neither runtime.

`node test_interactions.cjs` runs all three actual inline scripts using controlled DOM/canvas test doubles. It checks globe keyboard, button and drag events plus motion fallback and dialog; frost audio priming, wipe accumulation, secondary-pointer refusal, deduplicated replay trace, reveal/reset and mute; firehouse incorrect sequence, hints, ordered puzzle progression, repeatable effects, completion/reopen/reset and mute; truck toggle, timeout, sound cancellation and unchanged quest progression.

The three extracted vector scenes were rasterized offline and visually inspected independently of the demos. The encoded effect assets were also decoded and probed to verify valid MP3 data and metadata limited to an encoder tag. **Limitations:** this cloud shell has the Chromium wrapper but no browser engine binary. These mock and rasterization checks do not establish real-browser rendering, physical phone sensors, audio playback or accessibility with screen readers. Integrated Chrome checks were completed during the review; physical-device testing is still outstanding.

