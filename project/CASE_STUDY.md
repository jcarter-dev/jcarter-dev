# Afterglow: from a color prompt to a working Java demo

[Try Afterglow](https://jcarter-dev.github.io/jcarter-dev/) · [Source](../docs/index.html) · [Run and test it](README.md)

## What wasn’t working

In the original class prototype, some palette values changed without the matching preview blocks updating. The Java output was a snippet, and its formatting needed work. That made it hard to know whether the code would reproduce the colors on screen.

## What I did

I wrote one requirements brief and tested prototypes from ChatGPT and Gemini against it in my browser. Gemini’s code was easier to read, but I chose the ChatGPT prototype as the base because its layout and preview were easier to use. I kept both copies so the tradeoff is visible in the [original comparison](../docs/PROTOTYPE_TESTING.md).

When I revisited the project, I worked with ATHENA on the implementation. I wanted the colors people entered to be the colors they actually got, and the export to run on its own. ATHENA helped implement the exact color controls, the shared palette used by both the preview and Java export, and the automated checks. The app itself doesn’t call a model or server.

## How I know it works

Try `background #192a56, panel #273c75, accent #fbc531`. Those three values should appear in the preview and in the exported Java source. Select effects or use the color pickers, then reopen the theme link to recover the same palette and effects. The link doesn’t include the original prompt.

The [1.0 release](https://github.com/jcarter-dev/jcarter-dev/releases/tag/afterglow-v1.0.0) passed 11 automated checks. For the 1.0 live demo, Chrome checks verified exact colors and that a shared link reopened with the same palette and effects. The offline release archive was verified separately. Three exported themes compiled and painted real Swing components in a headless Java check. That last test confirms that Java can render the theme; it doesn’t establish identical native window chrome across operating systems.
