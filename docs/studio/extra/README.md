# JXSH Studio extras

## Greg the Oracle: Studio Archives

Open `index.html` in a browser or embed `extra/index.html` in Studio.
This is a new, self-contained arithmetic practice tribute inspired by the
historical Dataman project. The tribute recreates its charcoal shell, teal keypad, yellow circular/hexagonal/rectangular controls and green-on-black display from the original interface preview. It is **not** a port of its backend or original
source. The historical project links are visible in the archive panel. The
original public GitHub repository's README was checked; it identifies Dataman
and a Flask startup procedure. No files or artwork from that repository are
redistributed here.

* Touch or click digits, choose a practice mode, and check your answer.
* Choose a mode with the hexagonal operator keys or ???; CHECK / = checks your answer, and CHECK changes to NEXT afterward. GO or the lightning key advances. The MB key displays the current session score, and OFF / ON-clear controls power and clearing. Division uses exact integer answers.
* Keyboard digits and Backspace also work when not editing a form field.
  Enter checks when not focused on another button; standard button keyboard
  focus and activation remain intact.
* All logic and CSS are local. Nothing is sent or saved.

## Import an Afterglow palette

Afterglow's `Saved palettes / Download backup` exports a version-1 JSON shelf
with `{version:1,palettes:[{name,theme}]}`. The theme is a canonical
`#theme=1` or `#theme=2` fragment.

Load `palette.js` as a normal script before Studio's launcher code:

```javascript
const palettes = StudioPalette.parse(await file.text());
// Use textContent / new Option for palette names; do not insert as HTML.
const result = StudioPalette.apply(document.querySelector(".desktop"), palettes[0]);
console.log(result.adjustments); // low-contrast text repaired for Studio
StudioPalette.apply(document.querySelector(".desktop"), null); // reset
```

The importer checks file size (16 KB), shelf count (32), exact fields,
canonical fragments, color/effect ranges, names, and version. It writes only
the following allowlisted CSS custom properties onto the specified element:

* `--studio-palette-bg`, `--studio-palette-panel`, `--studio-palette-accent`
* `--studio-palette-ink`, `--studio-palette-panel-ink`,
  `--studio-palette-accent-ink`, `--studio-palette-border`
* `--studio-palette-gradient-end`, `--studio-palette-glow`,
  `--studio-palette-scan-alpha`

The original colors are preserved. Explicit text colors that fail WCAG's
4.5:1 normal-text contrast are replaced with higher-contrast black/white;
the returned adjustment names identify any replacements. Gradient endpoints
are restricted to preserve text contrast. The importer does not alter
Afterglow or any saved shelf; it does not load anything from browser storage
or send data through the network.

## Logic tests

```sh
node --test extra/*.test.cjs
```

All twelve tests passed: malformed/oversized import rejection, canonical
v1/v2, scoped CSS, reset, low contrast, forged data, arithmetic bounds and
answer validation, and mounted interaction handlers using a fake DOM. Real-device/browser verification is separate.
