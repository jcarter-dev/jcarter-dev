# Studio 2089 — Verification

## Automated

34 Node tests passed locally on December 22, 2026: room vertex data, projected geometry and camera axes, deterministic skyline, route allowlist, safe simulated terminal, original AUREL geometry, ORBITAL logic, SYNTH logic and simulated audio graph/lifecycle, Greg functions and mounted fake-DOM interactions, and valid/invalid/scoped Afterglow import logic.

```sh
node --test studio.test.cjs orbital/orbital.test.cjs extra/*.test.cjs synth/tests/synth.test.cjs
```

## December 25 — seasonal exhibits

The release candidate adds three original, standalone seasonal interaction studies and their entry objects to the room and static fallback. The constellation is decorative; no competition entry source is deployed. Node checks passed (60 tests), including physical anchors, three interactive object buttons and direct routes, geometry and audio state; seasonal source checks passed (53) and 37 simulated interaction assertions passed. The prior integrated review used actual Chromium for desktop and narrow browser layouts, all object launches, globe shake, window reveal, puzzle completion and Projects navigation. The route-only publication refinements were checked using the same automated suites; native-device sensor and audio validation remain outstanding.

## December 23 — 0.5.0 visitor guide

49 Node tests passed, including three new guide-state checks for first-visit preference, skip/reopen, bounded navigation, direct and manual object visits, and recovery from a temporarily hidden guide. Real Chromium on desktop followed all five guide stops into the actual CRT, SYNTH, Greg, hologram controls and ORBITAL; the final button opened Projects. Dismissal survived a reload, and Guide reopened the introduction. At 412 × 760 embedded viewport, the introductory card left the CRT and boot control visible, the CRT booted, the labeled Return to room button returned to the next stop, and opening Guide over Room settings closed settings and resumed the tour. Screenshots are actual browser captures. This is a viewport test, not native phone touch or an independent visitor usability study.

## December 23 — 0.4.0 clarity pass

46 Node tests pass. New tests cover bounded resolution on high-density phones/desktops, still-to-drag resolution changes, optional derivative filtering, mipmapped textures, and a geometry budget below 100,000 vertices. Actual static room mesh: 72,438 vertices. Chrome rendered Cinematic still mode at 1869 × 1283 on a 1363 × 936 viewport (1.88× the viewport pixel count), and Auto switched between 1363 × 936 animated and 1703 × 1170 still. At an embedded 412 × 760 viewport, actual still buffers were 515 × 950 Auto and 597 × 1102 Cinematic. The model predicts 576 × 1218 Auto and 824 × 1740 Cinematic still for 412 × 870 at DPR 2.625 before adaptation; not a physical-device measurement.

Verified mode changes, instrument view and the relocated SYNTH hotspot on phone-sized Chromium, opening the instrument and returning to the room. No page errors observed in the final browser pass. A screenshot exposed unstable facade variation from interpolated colors; quantizing the building palette before computing its variation removed that defect. Removed the film-grain overlay, reduced high-frequency sparkle, added distance-sensitive window filtering, refined rounded housings, and applied atlas mipmaps. The cinematic pass remains heavier than Auto, especially in software rendering.

## December 23 — 0.3.1 cinematic and Greg update

43 Node tests pass, including render-target bounds, reflection-plane math, light-space depth ordering, shader injection, and two additional Greg tests (division and power/score interactions). Chromium on desktop (1363 × 936) rendered the optional cinematic mode, switched to Auto and back to Cinematic, and opened the relocated and visually restored Greg. At 412 × 760, Cinematic rendered and the original-style calculator's whole keypad and question screen fit within the CRT. Greg's OFF/ON, division prompt, correct answer and MB score were exercised in the desktop browser; no personal data was collected. The slower cloud renderer motivated a capped animation cadence, adaptive pixel cap and cached reflection pass; no measured native FPS or battery/thermal claim.

A follow-up removes the disconnected diagonal window brace and uses an inline vector power symbol, independent of installed fonts.

The cinematic pipeline uses actual scene depth for a static directional shadow map, mirrored geometry for the desk reflection, and local glow compositing. Its reflection is planar and approximate (not a ray-traced or HDR renderer), dynamic objects do not cast changing shadows, and the reflection refreshes periodically in motion. Auto remains the default and does not use multipass rendering.

## December 23 — 0.2.0 scene update

36 Node tests pass, including two new checks: the synthesizer footprint is wholly on the left wing of the desk and outside the PC seating bay, its target projects into the instrument view at desktop and phone aspect ratios, and the mechanical key legend UVs are contained inside their dedicated atlas quadrant.

Chromium rendered the upgraded scene on a 1363 × 936 desktop and a 412 × 870 phone-sized embedded viewport. Verified the live renderer, High quality, motion-off, Instrument view, keyboard-visible seating clearance, reset, and the relocated SYNTH hotspot opening the existing working instrument. SYNTH reported one active voice and sequence step 02/16, then Panic was clicked. No native-device frame-rate or audio listening claims. Actual screenshots are in the screenshots folder. The material, lighting and atmosphere changes are procedural approximations, not ray-traced reflections or photorealism.

## Browser observations

Chromium displayed the actual WebGL 2089 workstation with fullscreen HUD, curved screen, desk geometry, projected objects, skyline, rain and animated hologram. Desktop-width and 499-pixel phone-width screenshots were captured; a 412-pixel and a 320-pixel static fallback layout were also visually checked during development.

- Verified real menu/CRT boot, skip control, app switching and return controls during integration work; the redesigned CRT also booted in the phone-width view.
- Verified ORBITAL loaded in the CRT, Earth rendered and Saturn could be selected.
- Verified SYNTH loaded in the CRT, audio power toggled on, sequencer reported an active voice and step progression, and Panic/Stop was invoked. Audible listening and real-device latency were not measured.
- Verified Greg opened, a displayed arithmetic question accepted the correct input and returned the correct feedback.
- Verified the local terminal's help command and the existing live Afterglow page rendered inside the CRT. AUREL, Java Workflow Assistant and Linux Lab Tutor were subsequently loaded in their live embedded frames, and each actual application heading was verified. Full-page fallback links are available where embedding is restricted.
- Verified lamp state switching, quality selection, motion toggling, gallery form/material selection and the miniature changing to violet during integration; 2089 HUD and project drawer were inspected. Camera and static fallbacks remain accessible through the controls.
- Afterglow backup parsing, contrast corrections, CSS allowlisting and reset passed automated tests. The browser file chooser test was not completed because file-transfer approval was unavailable. No personal palette files were accessed.
- The first public 2089 scene rendered successfully but the browser control became slow. An adaptive render cap, lighter fragment paths and frame pacing were then implemented. Local Chromium verified the optimized scene, terminal boot via both the visible boot control and the modeled physical power button, and all four remaining embedded headings. Native performance and every control combination are not yet verified.

## Limitations and next checks

This is a procedural, cinematic stylized 3D prototype, not a photorealistic renderer. Base-mode material reflections, glass, fog and shadows are approximations; Cinematic adds real planar reflections and static mapped shadows; there is no ray tracing, real traffic simulation, native window manager or OS access. App frames load only on selection and are removed on close. Native physical-device browser, sound, sustained FPS and battery tests remain open; The embedded existing demos were verified in the local integration browser; real-device playback and native graphics performance remain open. No private ODYSSEUS functionality exists.

## Security and privacy

No account, tracking, backend, data upload, or API key is required. The room uses original generated geometry and artwork. Import is limited to a user-selected bounded Afterglow JSON backup, parsed against a strict schema; imported values are scoped to the desktop. The simulated terminal only runs predefined commands. Existing public portfolio demos are allowlisted.

## December 26 — palette replacement reliability

A failed or superseded Afterglow backup import no longer leaves a previous backup selectable or overwrites a newer file's results. The current applied desktop appearance remains unchanged until a valid palette is explicitly chosen. Empty and oversized backups produce clear status messages; oversized inputs are rejected before reading. Two failure cases were reproduced with the actual Studio entry point using disposable DOM and file doubles, then corrected. All 63 Studio, ORBITAL, SYNTH, Greg and palette tests passed, including three new import lifecycle tests. Live browser launch timed out in the cloud browser during this review; no physical-device or file-chooser verification is claimed.

## December 27 — palette picker accessibility

The existing file picker now has a purpose-specific accessible name (“Afterglow palette backup file”) and an association with the visible local-import instructions. Its type, acceptance filter, native keyboard focus behavior, status feedback, appearance and import behavior are unchanged by the markup. The new source regression fails on the original markup and passes on the corrected markup; all 64 Node tests pass, including the existing invalid/replaced-backup interaction tests. Native screen-reader and file-chooser behavior are not established by the source and simulated tests.
