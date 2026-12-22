# Studio 2089 — Verification

## Automated

34 Node tests passed locally on December 22, 2026: room vertex data, projected geometry and camera axes, deterministic skyline, route allowlist, safe simulated terminal, original AUREL geometry, ORBITAL logic, SYNTH logic and simulated audio graph/lifecycle, Greg functions and mounted fake-DOM interactions, and valid/invalid/scoped Afterglow import logic.

```sh
node --test studio.test.cjs orbital/orbital.test.cjs extra/*.test.cjs synth/tests/synth.test.cjs
```

## Browser observations

Chromium displayed the actual WebGL 2089 workstation with fullscreen HUD, curved screen, desk geometry, projected objects, skyline, rain and animated hologram. Desktop-width and 499-pixel phone-width screenshots were captured; a 412-pixel and a 320-pixel static fallback layout were also visually checked during development.

- Verified real menu/CRT boot, skip control, app switching and return controls during integration work; the redesigned CRT also booted in the phone-width view.
- Verified ORBITAL loaded in the CRT, Earth rendered and Saturn could be selected.
- Verified SYNTH loaded in the CRT, audio power toggled on, sequencer reported an active voice and step progression, and Panic/Stop was invoked. Audible listening and real-device latency were not measured.
- Verified Greg opened, a displayed arithmetic question accepted the correct input and returned the correct feedback.
- Verified the local terminal's help command and the existing live Afterglow page rendered inside the CRT. Existing AUREL/Java/Linux launch URLs are allowlisted; full-page fallback links are available where embedding is restricted.
- Verified lamp state switching, quality selection, motion toggling, gallery form/material selection and the miniature changing to violet during integration; 2089 HUD and project drawer were inspected. Camera and static fallbacks remain accessible through the controls.
- Afterglow backup parsing, contrast corrections, CSS allowlisting and reset passed automated tests. The browser file chooser test was not completed because file-transfer approval was unavailable. No personal palette files were accessed.
- The final 2089 visual layer was inspected after substantial changes. The browser tool became slow during additional embedded-app interaction, so not every possible combination was repeated.

## Limitations and next checks

This is a procedural, cinematic stylized 3D prototype, not a photorealistic renderer. Material reflections, glass, fog and shadows are approximations; there is no ray tracing, real traffic simulation, native window manager or OS access. App frames load only on selection and are removed on close. Native physical-device browser, sound, sustained FPS and battery tests remain open; Java/Linux/AUREL embed behavior should be rechecked on the live release. No private ODYSSEUS functionality exists.

## Security and privacy

No account, tracking, backend, data upload, or API key is required. The room uses original generated geometry and artwork. Import is limited to a user-selected bounded Afterglow JSON backup, parsed against a strict schema; imported values are scoped to the desktop. The simulated terminal only runs predefined commands. Existing public portfolio demos are allowlisted.
