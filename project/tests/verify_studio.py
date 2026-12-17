"""Browser regression for advanced options, comparison, and offline palette backups."""
import argparse
import functools
import http.server
import json
import pathlib
import re
import shutil
import subprocess
import threading
from playwright.sync_api import sync_playwright, expect

HERE = pathlib.Path(__file__).resolve().parent


def test_studio_skin(browser, url, output):
    page = browser.new_page(viewport={"width": 320, "height": 900}, accept_downloads=True)
    page.goto(url)
    toggle = page.get_by_label("Theme the whole studio")
    expect(toggle).not_to_be_checked()
    original_background = page.locator("body").evaluate("e=>getComputedStyle(e).backgroundImage")

    def export():
        result = []
        for selector in ("#download", "#download-palette"):
            with page.expect_download() as download:
                page.locator(selector).click()
            result.append(pathlib.Path(download.value.path()).read_bytes())
        return result

    page.get_by_role("button", name="Retro terminal", exact=True).click()
    page.locator("#existing-app > summary").click()
    before = export()
    page.locator("#share").click()
    link = page.locator("#theme-link").input_value()
    toggle.focus()
    page.keyboard.press("Space")
    expect(toggle).to_be_checked()
    expect(page.locator("body")).to_have_css("background-color", "rgb(0, 0, 0)")
    expect(page.locator(".panel").first).to_have_css("background-color", "rgb(38, 43, 51)")
    expect(page.locator("#download")).to_have_css("background-color", "rgb(163, 230, 53)")
    assert export() == before
    page.locator("#share").click()
    assert page.locator("#theme-link").input_value() == link
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    page.set_viewport_size({"width": 1120, "height": 900})
    page.locator("#existing-app > summary").click()
    page.get_by_role("button", name="Retro terminal", exact=True).click()
    output.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=output/"retro-studio.png", full_page=True)
    page.get_by_role("button", name="Light teal", exact=True).click()
    color = page.locator("#hex-bg").input_value()
    rgb = "rgb(" + ", ".join(str(int(color[i:i+2],16)) for i in (1,3,5)) + ")"
    expect(page.locator("body")).to_have_css("background-color", rgb)

    def ratio(text, background):
        def lum(channels):
            return sum(w*(c/255/12.92 if c<=10 else ((c/255+.055)/1.055)**2.4)
                       for c,w in zip(channels, [.2126,.7152,.0722]))
        levels = sorted(lum(list(map(int, re.findall(r"\d+",v)[:3]))) + .05 for v in (text,background))
        return levels[1]/levels[0]

    for width in (320,390,1440):
        page.set_viewport_size({"width":width,"height":900})
        for el in (page.locator("body"), page.locator(".panel").first, page.locator("#download"), page.locator("#prompt")):
            assert ratio(*el.evaluate("e=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor]}"))>=4.5
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    toggle.uncheck()
    assert page.locator("body").evaluate("e=>getComputedStyle(e).backgroundImage") == original_background
    page.goto(link)
    expect(toggle).not_to_be_checked()
    page.close()
    print("PASS whole-studio palette, return to original, 320–1440px, readable text, identical Java files and share link", flush=True)


def test_studio(browser, url, output, jdk):
    page = browser.new_page(viewport={"width": 320, "height": 860}, accept_downloads=True)
    errors, requests = [], []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("request", lambda req: requests.append(req.url))
    page.goto(url)
    page.get_by_role("button", name="Vaporwave", exact=True).click()
    page.locator("#advanced-theme > summary").click()
    expect(page.locator("#contrast-check")).to_be_hidden()
    expect(page.locator("#status")).to_be_empty()
    page.locator(".contrast-details summary").click()
    expect(page.locator("#contrast-check")).to_contain_text("Window text")
    page.locator(".contrast-details summary").click()
    page.locator("#button-states summary").click()
    expect(page.locator("#button-states li")).to_have_count(5)
    expect(page.locator(".is-disabled")).to_have_css("border-top-style", "dashed")
    expect(page.locator(".is-focused")).to_have_css("outline-style", "solid")
    expect(page.locator(".state-chip").first).to_have_css("background-color", "rgb(255, 103, 212)")

    def hex_field(selector, value):
        field = page.locator(selector)
        field.fill(value)
        field.press("Enter")

    hex_field("#ink-window", "#e2f0aa")
    hex_field("#ink-panel", "#39205c")
    expect(page.locator("#status")).to_contain_text("Panel text may be hard to read")
    expect(page.locator("#contrast-check")).to_be_hidden()
    hex_field("#ink-panel", "oops")
    expect(page.locator("#ink-panel")).to_have_attribute("aria-invalid", "true")
    expect(page.locator("#status")).to_contain_text("Enter a hex color")
    expect(page.locator("#settings-profile")).to_have_css("color", "rgb(57, 32, 92)")
    hex_field("#ink-panel", "#bafafb")
    hex_field("#ink-accent", "#151515")
    page.locator("#theme-density").select_option("2")
    for role, value in (("gradient", 75), ("neon", 0), ("crt", 31)):
        slider = page.locator("#amount-" + role)
        slider.fill(str(value))
    page.locator("#crt").check()
    expect(page.locator("#settings-status")).to_have_css("color", "rgb(226, 240, 170)")
    expect(page.locator("#settings-profile")).to_have_css("color", "rgb(186, 250, 251)")
    expect(page.locator("#settings-apply")).to_have_css("color", "rgb(21, 21, 21)")
    expect(page.locator("#preview")).to_have_attribute("data-density", "2")
    expect(page.locator("#preview")).to_have_attribute("data-glow-off", "true")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    page.locator("#share").click()
    link = page.locator("#theme-link").input_value()
    assert link.endswith("#theme=2.190d32.39205c.ff67d4.111.e2f0aa.bafafb.151515.75.0.31.2")
    restored = browser.new_page()
    restored.goto(link)
    assert restored.locator("#ink-window").input_value() == "#e2f0aa"
    assert restored.locator("#ink-panel").input_value() == "#bafafb"
    assert restored.locator("#amount-crt").input_value() == "31"
    assert restored.locator("#theme-density").input_value() == "2"
    restored.close()

    output.mkdir(parents=True, exist_ok=True)
    for button, filename in (("#download", "ThemePreview.java"), ("#download-palette", "AfterglowPalette.java")):
        if button == "#download-palette":
            page.locator("#existing-app summary").click()
        with page.expect_download() as download:
            page.locator(button).click()
        assert download.value.suggested_filename == filename
        download.value.save_as(output / filename)
        source = (output / filename).read_text()
        for color in ("E2F0AA", "BAFAFB", "151515"):
            assert color in source
    demo = (output / "ThemePreview.java").read_text()
    assert "createEmptyBorder(19, 19, 19, 19)" in demo
    assert "new Color(shade, shade, shade, 16)" in demo
    assert "Math.round((115 - 11 * i) * 0)" in demo

    page.locator("#palette-shelf summary").click()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    pin = page.get_by_role("button", name="Pin current as A", exact=True)
    pin.click()
    page.get_by_role("button", name="Light teal", exact=True).click()
    hex_field("#ink-panel", "#001100")
    page.locator("#theme-density").select_option("0")
    page.get_by_role("button", name="Switch to A", exact=True).click()
    assert page.locator("#hex-accent").input_value() == "#ff67d4"
    assert page.locator("#theme-density").input_value() == "2"
    assert page.locator("#ink-panel").input_value() == "#bafafb"
    page.get_by_role("button", name="Switch to B", exact=True).click()
    assert page.locator("#theme-density").input_value() == "0"
    assert page.locator("#ink-panel").input_value() == "#001100"
    page.locator("#shelf-name").fill("Test palette")
    page.get_by_role("button", name="Save current palette").click()
    expect(page.locator("#shelf-status")).to_have_text("Palette saved in this browser.")
    page.locator("#prompt").fill("Keep this draft")
    page.get_by_role("button", name="Load selected").click()
    expect(page.locator("#shelf-status")).to_contain_text("Generate the draft first")
    expect(page.locator("#prompt")).to_have_value("Keep this draft")
    page.reload()
    page.locator("#palette-shelf summary").click()
    expect(page.locator("#shelf-items option")).to_contain_text("Test palette")
    page.get_by_role("button", name="Load selected").click()
    assert page.locator("#ink-panel").input_value() == "#001100"
    with page.expect_download() as backup:
        page.get_by_role("button", name="Download backup").click()
    data = json.loads(pathlib.Path(backup.value.path()).read_text())
    assert set(data) == {"version", "palettes"} and len(data["palettes"]) == 1
    assert set(data["palettes"][0]) == {"name", "theme"}
    assert "Keep this draft" not in json.dumps(data)
    page.get_by_role("button", name="Remove selected").click()
    expect(page.locator("#shelf-items")).to_be_disabled()

    def import_backup(value):
        page.locator("#shelf-import").set_input_files({
            "name": "backup.json", "mimeType": "application/json", "buffer": json.dumps(value).encode(),
        })

    import_backup({"version": 1, "palettes": [{"name": "Bad", "theme": "#theme=2.not-a-palette"}]})
    expect(page.locator("#shelf-status")).to_have_text("Not a valid Afterglow backup.")
    expect(page.locator("#shelf-items")).to_be_disabled()
    import_backup(data)
    expect(page.locator("#shelf-status")).to_have_text("Restored 1 palette.")
    import_backup(data)
    expect(page.locator("#shelf-status")).to_have_text("These palettes are already saved.")
    expect(page.locator("#shelf-items option")).to_have_count(1)
    page.locator("#advanced-theme > summary").click()
    page.locator("#reset-advanced").click()
    assert page.locator("#ink-panel").input_value() == ""
    assert page.locator("#amount-crt").input_value() == "60"
    assert page.locator("#theme-density").input_value() == "1"
    page.locator("#share").click()
    assert "#theme=1." in page.locator("#theme-link").input_value()
    assert not errors, errors
    assert all(x.startswith(url.split("/index.html")[0]+"/") for x in requests), requests
    print("PASS advanced controls, contrast, button states, A/B, persistence, backup/restore, v1/v2 links, and 320px layout")
    if jdk:
        shutil.copyfile(HERE/"PaletteFixture.java", output/"PaletteFixture.java")
        subprocess.run([str(jdk/"javac"), "--release", "11", "ThemePreview.java", "AfterglowPalette.java", "PaletteFixture.java"], cwd=output, check=True)
        subprocess.run([str(jdk/"java"), "-Djava.awt.headless=true", "ThemePreview", "--check"], cwd=output, check=True)
        subprocess.run([str(jdk/"java"), "-Djava.awt.headless=true", "PaletteFixture", "#190d32", "#39205c", "#ff67d4"], cwd=output, check=True)
        print("PASS compiled and ran advanced Java demo and helper on Java 21, targeting Java 11")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser")
    parser.add_argument("--jdk-bin", type=pathlib.Path)
    parser.add_argument("--output", type=pathlib.Path, required=True)
    args = parser.parse_args()
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(HERE.parents[1]/"docs"))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.browser, args=["--no-zygote"])
        url = f"http://127.0.0.1:{server.server_port}/index.html"
        test_studio_skin(browser, url, args.output.resolve())
        test_studio(browser, url, args.output.resolve(), args.jdk_bin)
        browser.close()
