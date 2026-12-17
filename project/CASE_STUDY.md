# Afterglow: from a color prompt to a working Java demo

[Try Afterglow](https://jcarter-dev.github.io/jcarter-dev/) · [Source](../docs/index.html) · [Run and test it](README.md)

## Starting point

In the class version, I could change a color and still see the old one in parts of the preview. I also only had a Java snippet, so I couldn’t just open it and see the theme running.

## Development

I wrote the requirements and tried two versions in my browser, one from ChatGPT and one from Gemini. Gemini’s code was easier to read, but I liked using the ChatGPT version more, especially the preview. Both are preserved in the [original comparison](../docs/PROTOTYPE_TESTING.md).

When I came back to it, I wanted two things: the colors should match, and the Java download should run on its own. I worked with ATHENA to add exact color controls, use the same palette for the preview and the Java export, and add tests. The finished app runs without a model or server.

## From a color sampler to a Settings preview

A palette can look good on one button and still be hard to read in a form. I used a small Settings window to put the same colors on tabs, text fields, checkboxes, and disabled controls in both the browser and the Java export. The second export is a palette helper for applying the colors to an existing Swing form without replacing its behavior.

## Comparing and revisiting palettes

The next step was making it easier to judge a theme before exporting it. I added contrast warnings, button-state examples, A/B comparison, and a local palette shelf. The optional whole-studio view applies the palette to the editor without changing the exported Java files.

## Usage

The [quick start](README.md) covers exact colors, share links, the runnable example, and applying a palette in an existing app.

## Verification

The [1.0 release](https://github.com/jcarter-dev/jcarter-dev/releases/tag/afterglow-v1.0.0) passed 11 regression checks and three headless Java renders. The [1.2 release checks](VERIFICATION.md) cover keyboard navigation, old share links, both Java exports, palette backup and restore, and whether whole-studio styling leaves the exported files unchanged.

## Known limitations

The browser and Swing use different rendering engines. Headless rendering checks controls and layout code, not how a native window looks or receives keyboard focus on every OS. The Settings preview does not save demo form inputs. The helper applies colors, not gradient, glow, or scanline effects.
