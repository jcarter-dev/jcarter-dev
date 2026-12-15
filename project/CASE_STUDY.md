# Afterglow: from a color prompt to a working Java demo

[Try Afterglow](https://jcarter-dev.github.io/jcarter-dev/) · [Source](../docs/index.html) · [Run and test it](README.md)

## What wasn’t working

In the class version, I could change a color and still see the old one in parts of the preview. I also only had a Java snippet, so I couldn’t just open it and see the theme running.

## What I did

I wrote the requirements and tried two versions in my browser, one from ChatGPT and one from Gemini. Gemini’s code was easier to read, but I liked using the ChatGPT version more, especially the preview. I kept both in the [original comparison](../docs/PROTOTYPE_TESTING.md).

When I came back to it, I wanted two things: the colors should match, and the Java download should run on its own. I worked with ATHENA to add exact color controls, use the same palette for the preview and the Java export, and add tests. The finished app runs without a model or server.

## How I know it works

Try `background #192a56, panel #273c75, accent #fbc531`. Those three values should appear in the preview and in the exported Java source. Select effects or use the color pickers, then reopen the theme link to recover the same palette and effects. The link doesn’t include the original prompt.

The [1.0 release](https://github.com/jcarter-dev/jcarter-dev/releases/tag/afterglow-v1.0.0) passed 11 automated checks. For the 1.0 live demo, Chrome checks verified exact colors and that a shared link reopened with the same palette and effects. The offline release archive was verified separately. Three exported themes compiled and painted real Swing components in a headless Java check. The tests didn’t check how the window frame looks on every operating system.
