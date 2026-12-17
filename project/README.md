# Afterglow

Design a Java Swing palette in the browser. Test it on a small Settings window, then download a runnable demo or apply the colors to an existing Swing app.

[Live demo](https://jcarter-dev.github.io/jcarter-dev/) · [Offline release](https://github.com/jcarter-dev/jcarter-dev/releases/tag/afterglow-v1.2.0) · [Case study](CASE_STUDY.md) · [Changelog](CHANGELOG.md)

## Quick start

1. Pick **Vaporwave**, **Royale Noir**, **Retro terminal**, or **Light teal**. Or enter `background #14213d, panel #334155, accent #fca311` and choose **Generate theme**.
2. Tune the **Exact colors** and choose gradient wash, neon halo, or CRT scanlines. Try both Settings tabs and use the keyboard to check focus, selections, and disabled controls. On a phone, **Jump to preview & export** skips the palette controls.
3. Choose **Copy theme link** to share the three colors and effect switches. Links also preserve custom text colors, effect intensities and density when changed. Older links still work with automatic text colors and default amounts. Links do not include your prompt, saved palette names, sample form values, or selected tab.
4. Choose **Download runnable demo** to get `ThemePreview.java`. With a Java 11+ JDK, open a terminal in the download folder and run `java ThemePreview.java`. Use `java ThemePreview.java --check` to exercise and paint both tabs without a window. Open **View or copy demo code** if you want the source on the page.

For the current studio offline, use **Save Afterglow itself for offline use (.html)** at the bottom of the live demo. Open the downloaded HTML in your browser. For a versioned offline copy, grab the ZIP on the 1.2.0 release page and open `afterglow.html`.

## Fine-tune and compare

- **Theme the whole studio** applies your colors to the page, with automatic editor text and focus colors. Turn it off to restore the original studio colors. It is off when you open the app, stays separate from share links and Java exports, and keeps glow and scanlines inside the sample window. [See the Retro terminal studio](../assets/afterglow-studio-retro.webp).

- **Advanced colors, effects & spacing**: Enter a custom window, panel, or accent text color; leave it blank for Auto. A plain-language warning flags combinations that may be hard to read without blocking exports. Open **Contrast details** if you want the exact ratios. Each effect keeps its own amount; the switches decide which effects are on. Density changes the preview and standalone Swing demo.
- **Compare button states**: See normal, hover, pressed, focused, and disabled examples together. These are browser simulations, not screenshots of native Swing.
- **Saved palettes & A/B compare**: Pin a version as A, edit B, then switch without losing either version. A/B is temporary. Give a palette a name to keep it in this browser. Export a JSON backup to move your names and theme settings; restore merges and skips identical entries. Browser storage may be unavailable in private browsing or for an offline HTML file.

## Use a palette in an existing app

Open **Use in an existing Swing app**, then choose **Download palette helper**. Add `AfterglowPalette.java` to the same package as the form, adding its package declaration if needed. With the form built, invoke the helper on the Swing event dispatch thread:

```java
// Inside the existing Swing GUI construction code on the EDT:
AfterglowPalette.apply(settingsPanel, applyButton);
```

Pass the actual root panel and a primary button inside it, or pass `null` for no primary action. The helper changes supported colors, including custom text, within that subtree. It does not apply the demo’s effects or layout density. It does not replace listeners, set a global look and feel, or add the demo's visual effects.

## Verification

See [release verification](VERIFICATION.md) for test commands, tested configurations, and the distinction between browser and headless Swing checks.

## Known limits

- The Settings controls are samples. **Apply** demonstrates feedback; it does not store preferences.
- Named-color parsing is deterministic and limited. Use hex values for exact colors.
- The web preview and Swing example share a palette and controls, not a renderer. Native focus, sizing, window chrome, and custom look-and-feel delegates can differ. The helper was tested with Swing’s built-in Metal look and feel; it does not force Metal or promise the same result with other look and feels. Older exports named `AfterglowMetalPalette.java` still work unchanged. Use the corresponding class name for whichever file you downloaded.

[Desktop screenshot](../assets/afterglow-interface-desktop.webp) · [Phone-width screenshot](../assets/afterglow-interface-mobile.webp)
