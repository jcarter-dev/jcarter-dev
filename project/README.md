# Afterglow

A Java Swing theme generator.

[Back to the portfolio](../README.md) · [Live demo](https://jcarter-dev.github.io/jcarter-dev/) · [Offline download](https://github.com/jcarter-dev/jcarter-dev/releases/tag/afterglow-v1.0.0) · [Source](../docs/index.html)

1. Enter a description such as `navy background, amber buttons, slate panels`, or specify hex values: `background #14213d, panel #334155, accent #fca311`.
2. Choose **Generate theme**. The page shows the colors, a Swing-style preview, and the contrast for the automatically selected text.
3. Fine-tune the palette with the **Exact colors** controls and toggle any effects you want. Use **Copy theme link** to share only the three colors and effect settings, not your prompt.
4. Choose **Download ThemePreview.java**. With a Java 11+ JDK, run `java ThemePreview.java` from the download folder. To compile and check without opening a window, run `java ThemePreview.java --check`. **Copy Java** and **See Java source** are alternatives.

For offline use, download **Source code (zip)** from the release above, extract it, and open `docs/index.html`. There is no build step, package install, API, account, or external model. The browser recognizes a limited set of color names, three- or six-digit hex colors, and role labels. Unrecognized descriptions fall back to a base palette; this isn't a general natural-language design engine. The browser mockup is approximate: native Swing look-and-feel can render controls differently.

![Real Java Swing components rendered at twice scale in Vaporwave, with scanlines off](../assets/afterglow-vaporwave-2x.png)

*The exported Swing content, rendered by Java offscreen. Native window framing and platform look-and-feel can vary.*

## Development and checks

Run `node --test project/theme-generator.test.cjs` from the repository root with Node.js 20 or later. The tests exercise the actual script embedded in the live source using a simulated DOM. See the [verification notes](../docs/PROTOTYPE_TESTING.md) for what was checked in Chrome and Java.

The original student project used AI tools to explore designs, compare prototypes and revise them. The [original requirements](../docs/PRD.md) and [iteration log](../docs/ITERATION_LOG.md) are preserved as project history. The current app does not use AI at runtime.

## Effects

Mix **Gradient wash**, **Neon halo**, and **CRT scanlines**. Start with **Vaporwave**, **Royale Noir**, or **Retro terminal**, then add your own colors. The exported Java demo draws equivalent effects in its own window; native Swing controls may look different from the web preview.
