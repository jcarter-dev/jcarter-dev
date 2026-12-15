const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const out = process.argv[2];
if (!out) throw new Error("Usage: node project/export-swing-smoke.cjs OUTPUT_DIRECTORY");
const html = fs.readFileSync(path.join(__dirname, "../docs/index.html"), "utf8");
const script = html.match(/<script id="engine">([\s\S]*?)<\/script>/)?.[1];
if (!script) throw new Error("Swing generator engine script was not found.");
const cases = [
  ["vaporwave-crt", 'java(themeFrom("background #190d32, panel #39205c, accent #ff67d4"), {gradient:true, neon:true, crt:true})'],
  ["flat-light", 'java(themeFrom("light theme with teal accents"))'],
  ["midtone", 'java(themeFrom("background #777777, panel #ffffff, button #000"), {gradient:true, crt:true})']
];
for (const [name, expression] of cases) {
  const code = vm.runInNewContext(script + "\n" + expression);
  const dir = path.join(out, name);
  fs.mkdirSync(dir, {recursive:true});
  fs.writeFileSync(path.join(dir, "ThemePreview.java"), code, "utf8");
}
