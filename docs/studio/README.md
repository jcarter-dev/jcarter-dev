# JXSH Studio / 01 — 2089

[Enter the studio](https://jcarter-dev.github.io/jcarter-dev/studio/) · [Conventional portfolio](https://jcarter-dev.github.io/jcarter-dev/portfolio/)

![Live-rendered Studio 2089 desktop scene](screenshots/studio-2089-desktop.webp)

A retro-futurist developer workstation above a rainy fictional metropolis. SYNTH sits on an inward-facing left side workstation, leaving the seated position and PC keyboard unobstructed. This expansion builds on Version 0.5.0 and its optional guided tour for first-time visitors and retains an optional cinematic renderer, cleaner high-density rendering and a visually faithful Greg the Oracle tribute. Explore from a seated viewpoint, interact with the objects, or boot the CRT into a browser-based project launcher.

## Explore

- First time here? Start the **Guide** for five interactive stops: the CRT, SYNTH, Greg the Oracle, AUREL miniature and ORBITAL, ending with the complete project drawer and a note about the three new interactive objects. Each stop highlights its visible object and provides a shortcut; return to the room to continue. Skip any stop or end the tour at any time. The browser remembers whether the introduction was accepted or dismissed; Guide reopens it. No visitor data is sent. [Desktop guide](screenshots/studio-2089-guide-desktop.webp) · [Mobile guide](screenshots/studio-2089-guide-mobile.webp).
- Drag to look around, or focus the canvas and use the arrow keys. Plus/minus zoom; Home resets the camera. Tap an object, enable Object hints under Room, or use the Projects menu.
- **Boot terminal** opens the CRT desktop. The boot can be skipped. Access the existing Afterglow, AUREL, Java and Linux demos, or the local experiments. The CRT is a browser interface, not a native operating system or shell.
- **ORBITAL** is a procedural solar-system explorer with eight selectable planets, approximate astronomical facts, controls for orbital motion and artistic atmosphere appearance, and a compact screensaver mode.
- **SYNTH** is a real Web Audio instrument with oscillator blending, polyphony, envelope, filter, echo, keyboard, and 16-step sequencer. Sound is opt-in. Stop/Panic silences playback.
- **Greg the Oracle** is an independent math-practice tribute that restores the original charcoal case, teal keypad, green display, yellow circles, hexagonal operators and rectangular number buttons of the original collaborative project with Max. The original repository is linked; the original backend is not hosted or copied.
- **AUREL miniature** reuses the original procedural geometry and supports three forms and four materials.
- Use **Room** for lighting, camera, quality and motion. Choose **Instrument view** to turn toward the side workstation; Reset camera returns to the seated view. The radio cabinet is a silent visual exhibit in this release. SYNTH remains a real manually operated instrument; its editable sequencer starts blank and only plays user-chosen notes.
- Three small, real WebGL exhibits connect to portfolio-safe demos: brass/glass snow globe on the right desk, handheld firehouse game in front of Greg, and an icy patch in the left window. A fictional constellation beyond the skyline remains decorative. Select an object to open its functional interactive experience in the existing CRT; **Open full page** permits larger-screen or sensor use. The desk exhibits themselves are modeled entry points, not in-scene full simulations.
- **Projects** now preserves the existing CRT buttons and adds a direct Open link on every project. The three seasonal experiences remain distinct and are not the personal greeting cards.
- Open desktop **Appearance** to adjust CRT scanlines, glow and corner curvature, or import a local Afterglow shelf backup. Contrast corrections are applied to the Studio's imported palette only.
- The fictional ODYSSEUS device is a visual Easter egg marked under development. It does not connect to any private code, agent, service or infrastructure.

## Run and develop

No build step, account, external runtime library, or paid API is required. Serve the docs directory (sibling studio/, seasonal/, and portfolio/ folders) and run a static HTTP server at its root:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/studio/`. The room and the existing and new local applications run offline; opening the existing separately hosted portfolio apps or external source links requires the network. `?static=1` intentionally disables WebGL and preserves the launcher and local applications. Use the conventional GitHub profile if preferred.

```text
index.html          Accessible navigation, object interaction, CRT interface
scene.js            WebGL room, curved screen, geometry, lighting and camera
cinematic.js        Optional shadow, planar reflection and composite passes
city.js             Deterministic procedural city geometry
aurel-geometry.js   Reused original AUREL mesh generator
style.css           Core application and desktop styling
immersive.css       Full-viewport 2089 presentation layer
app.js              Desktop state, allowlisted app launcher, and input
guide.js            Optional first-visit tour and local dismissal preference
orbital/            Standalone solar system and screensaver
synth/              Standalone instrument and sequencer
extra/              Greg tribute and safe palette import
studio.test.cjs     Room and application-state tests
```

### Cinematic mode (optional)

Select Room → Quality → Cinematic, or open the [cinematic preview](https://jcarter-dev.github.io/jcarter-dev/studio/?quality=cinematic). It uses a static, filtered shadow map built from actual room geometry, a reduced-resolution planar reflection rendered from mirrored scene geometry, GGX microfacet specular highlights, a procedural animated sky, wet facade approximations, and a reduced-resolution glow/edge-smoothing composite. The reflection refreshes when the camera or relevant object state changes, and periodically during motion. The color buffer is RGBA8; this is not HDR path tracing, a full PBR asset pipeline or a simulation of light transport.

Cinematic is opt-in and more expensive. Auto now favors a sharper render buffer and slows animation cadence before heavily reducing resolution. Motion off raises the bounded render resolution for clean still views; dragging temporarily returns to the moving budget and releasing restores clarity. Eco, Auto and High retain the single-pass renderer. Film-grain overlay is disabled during live 3D, and filtered procedural materials, mipmapped CRT/key textures and rounded equipment geometry reduce shimmer and aliasing. CRT scanlines are separate from the room textures. If the necessary shader precision or render targets cannot be initialized, Auto is restored. `?quality=cinematic&motion=off` starts a still cinematic scene. Native hardware performance and thermal behavior have not been measured; the scene remains stylized real-time 3D, not a photographic or path-traced environment.

![Cinematic mode desktop](screenshots/studio-2089-cinematic.webp)

[Phone-sized cinematic screenshot](screenshots/studio-2089-cinematic-mobile.webp)

![Greg the Oracle original-style tribute](screenshots/studio-2089-greg.webp)

The city, CRT and desk are WebGL geometry with procedural facade shading, transparent rain, approximated atmospheric fog, material highlights, separate procedural desk contact shadows and animated vehicle meshes. The improved city facade shader gives individual windows warm/cool interiors, mullions, blinds and varying light levels; metal surfaces use anisotropic brushed streaks and environment-light approximations. The modeled keycaps include texture-mapped legends, and the instrument view turns toward the relocated synthesizer. The base mode uses artistically approximated lighting and reflections; Cinematic includes the geometry-based passes above. Neither mode is ray-traced or fully photorealistic. The renderer adapts pixel density downward when frame delivery is slow, uses paced animation, supports reduced motion, pauses when hidden, and falls back to an original illustration if WebGL fails.

Original code and geometry were created under my project direction through AI-assisted development with ATHENA. The AUREL miniature uses code from my separate [AUREL project](https://github.com/jcarter-dev/aurel-3d). Greg's collaborative history credits Max and [the original project](https://github.com/MaxCaytonFTCC/Dataman). No third-party artwork, commercial recordings, external fonts, analytics or remote model calls are bundled by Studio itself. Separate sibling demonstrations have their own asset/license notes. Approximate ORBITAL facts cite NASA; its scale and atmosphere controls are illustrative.

## Verification

See [testing notes](TESTING.md), the [mobile screenshot](screenshots/studio-2089-mobile.webp), [instrument view](screenshots/studio-2089-side.webp), [CRT desktop screenshot](screenshots/studio-2089-crt.webp), [SYNTH documentation](synth/README.md) and [extra modules](extra/README.md).

```sh
node --test studio.test.cjs orbital/orbital.test.cjs extra/*.test.cjs synth/tests/synth.test.cjs
```

Node.js 18+ is needed for tests only. Native Android/iPhone audio quality, touch behavior and graphics performance require physical-device validation. The visual preview is a first working release, with room for further art and performance refinement.
