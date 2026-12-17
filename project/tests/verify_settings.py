"""Isolated E2E for Afterglow, plus optional generated Swing compile/paint."""
import argparse, functools, http.server, os, pathlib, re, shutil, subprocess, threading, time
from playwright.sync_api import sync_playwright, expect

HERE = pathlib.Path(__file__).resolve().parent
PRESETS = ["Vaporwave", "Royale Noir", "Retro terminal", "Light teal"]
WIDTHS = [1440, 768, 390, 320]

def contrast(text, bg):
    def light(channels):
        return sum(w * (c/255/12.92 if c <= 10 else ((c/255+.055)/1.055)**2.4)
                   for c,w in zip(channels,[.2126,.7152,.0722]))
    pair=sorted(light(list(map(int,re.findall(r"\d+",v)[:3])))+.05 for v in [text,bg])
    return pair[1]/pair[0]

def run(out, executable, jdk, legacy):
    out.mkdir(parents=True,exist_ok=True)
    handler = functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(HERE.parents[1] / "docs"))
    with http.server.ThreadingHTTPServer(("127.0.0.1",0),handler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/index.html"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=executable, args=["--no-zygote"])
            for preset in PRESETS:
                page=browser.new_page(viewport={"width":1440,"height":1000},accept_downloads=True)
                errors=[]; page.on("pageerror",lambda err:errors.append(str(err)))
                page.goto(url)
                page.get_by_role("button",name=preset,exact=True).click()
                expect(page.get_by_role("button", name="Download runnable demo", exact=True)).to_be_enabled()
                expect(page.get_by_role("button", name="Copy demo code", exact=True)).to_be_hidden()
                page.get_by_text("View or copy demo code", exact=True).click()
                expect(page.get_by_role("button", name="Copy demo code", exact=True)).to_be_visible()
                expect(page.locator("#code")).to_contain_text("public class ThemePreview")
                page.get_by_text("View or copy demo code", exact=True).click()
                expect(page.locator("#download-palette")).to_be_hidden()
                general=page.get_by_role("tab",name="General"); appearance=page.get_by_role("tab",name="Appearance")
                general.focus(); page.keyboard.press("ArrowRight")
                expect(appearance).to_be_focused()
                expect(appearance).to_have_attribute("aria-selected","true")
                expect(page.get_by_label("Window label")).to_be_visible()
                expect(page.get_by_label("Profile name")).to_be_hidden()
                assert appearance.evaluate("e=>getComputedStyle(e).outlineStyle") != "none"
                expect(page.get_by_label("Follow system theme (unavailable)")).to_be_disabled()
                page.get_by_label("Show status bar").uncheck()
                expect(page.get_by_label("Show status bar")).not_to_be_checked()
                page.get_by_role("button",name="Apply",exact=True).click()
                expect(page.locator("#settings-status")).to_have_text("Preview applied (not saved).")
                expect(page.get_by_role("button",name="Reset (unavailable)")).to_be_disabled()
                page.get_by_label("Window label").fill("Fixture preferences")
                expect(page.get_by_label("Window label")).to_have_value("Fixture preferences")
                general.click(); expect(page.get_by_label("Profile name")).to_have_value("Local profile")
                assert contrast(*page.locator("#settings-profile").evaluate("e=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor]}")) >= 4.5
                assert contrast(*page.locator("#settings-apply").evaluate("e=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor]}")) >= 4.5
                colors=[page.locator("#hex-"+k).input_value() for k in ["bg","panel","accent"]]
                effects=[page.locator("#"+k).is_checked() for k in ["gradient","neon","crt"]]
                page.locator("#share").click()
                link=page.locator("#theme-link").input_value()
                restored=browser.new_page(); restored.goto(link)
                assert [restored.locator("#hex-"+k).input_value() for k in ["bg","panel","accent"]] == colors
                assert [restored.locator("#"+k).is_checked() for k in ["gradient","neon","crt"]] == effects
                restored.close()
                slug=preset.lower().replace(" ","-"); folder=out/slug; folder.mkdir(exist_ok=True)
                with page.expect_download() as event: page.locator("#download").click()
                assert event.value.suggested_filename == "ThemePreview.java"
                expect(page.locator("#export-status")).to_have_text("Ready to save ThemePreview.java.")
                source=folder/"ThemePreview.java"; event.value.save_as(source)
                code=source.read_text()
                for c in colors: assert c[1:].upper() in code
                for k,v in zip(["GRADIENT","NEON","CRT"],effects): assert f"{k} = {str(v).lower()};" in code
                for width in WIDTHS:
                    page.set_viewport_size({"width":width,"height":950})
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (preset,width)
                    if width in (1440,390) and preset=="Vaporwave":
                        page.locator("#preview").screenshot(path=out/f"afterglow-{width}.png")
                assert not errors, errors
                print(f"PASS Chromium: {preset}, keyboard and contrast, 320–1440px, real share/reopen and download",flush=True)
                if jdk:
                    subprocess.run([str(jdk/"javac"),"--release","11",source.name],cwd=folder,check=True)
                    subprocess.run([str(jdk/"java"),"-Djava.awt.headless=true","ThemePreview","--check"],cwd=folder,check=True)
                    print(f"PASS Swing Java: {preset}, controls, Apply and paint both tabs",flush=True)
                page.get_by_text("Use in an existing Swing app", exact=True).focus()
                page.keyboard.press("Enter")
                expect(page.locator("#download-palette")).to_be_visible()
                start = time.monotonic()
                with page.expect_download() as event: page.locator("#download-palette").click()
                assert event.value.suggested_filename == "AfterglowPalette.java"
                expect(page.locator("#export-status")).to_have_text("Ready to save AfterglowPalette.java.")
                helper=folder/"AfterglowPalette.java"; event.value.save_as(helper)
                helper_text=helper.read_text()
                assert "public final class AfterglowPalette" in helper_text
                for c in colors: assert c[1:].upper() in helper_text
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), ("expanded helper", preset)
                page.get_by_text("View or copy demo code", exact=True).click()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), ("expanded source", preset)
                page.get_by_text("View or copy demo code", exact=True).click()
                assert "@@" not in helper_text and "GradientPaint" not in helper_text
                if jdk:
                    shutil.copyfile(HERE/"PaletteFixture.java",folder/"PaletteFixture.java")
                    subprocess.run([str(jdk/"javac"),"--release","11","PaletteFixture.java",helper.name],cwd=folder,check=True)
                    subprocess.run([str(jdk/"java"),"-Djava.awt.headless=true","PaletteFixture",*colors],cwd=folder,check=True)
                    print(f"PASS drop-in {preset}: unchanged fixture source, {time.monotonic()-start:.1f}s download-to-check (automated)",flush=True)
                page.locator("#prompt").fill("draft awaiting generate")
                expect(page.locator("#download-palette")).to_be_disabled()
                page.close()
            page=browser.new_page(); page.goto(url)
            for key,value in {"bg":"#112233","panel":"#ddeeff","accent":"#ff2277"}.items():
                field=page.locator("#hex-"+key);field.fill(value);field.press("Enter")
            page.locator("#crt").check()
            page.locator("#share").click()
            page.goto(page.locator("#theme-link").input_value())
            assert [page.locator("#hex-"+k).input_value() for k in ["bg","panel","accent"]] == ["#112233","#ddeeff","#ff2277"]
            assert page.locator("#crt").is_checked()
            print("PASS exact colors and edited effects from a reopened share link",flush=True)
            if legacy:
                old = browser.new_page()
                old.goto(legacy.resolve().as_uri())
                old.get_by_role("button", name="Retro terminal", exact=True).click()
                old.locator("#share").click()
                old_link = old.locator("#theme-link").input_value()
                assert "#theme=1." in old_link
                page.goto(url + "#" + old_link.split("#", 1)[1])
                page.reload()
                for key in ("bg", "panel", "accent"):
                    assert page.locator("#hex-"+key).input_value() == old.locator("#hex-"+key).input_value()
                for effect in ("gradient", "neon", "crt"):
                    assert page.locator("#"+effect).is_checked() == old.locator("#"+effect).is_checked()
                old.close()
                print("PASS original 1.0 release share URL restores its colors and effects", flush=True)
            hosted = browser.new_page(accept_downloads=True)
            website = "https://jcarter-dev.github.io/jcarter-dev/"
            app_file = HERE.parents[1] / "docs/index.html"
            hosted.route(website + "**", lambda route: route.fulfill(path=app_file, content_type="text/html"))
            response = hosted.goto(website)
            save = hosted.get_by_role("link", name="Save Afterglow itself for offline use (.html)")
            expect(save).to_be_visible()
            expect(save).to_have_attribute("href", "index.html")
            expect(save).to_have_attribute("download", "afterglow.html")
            downloaded = out / "afterglow.html"
            downloaded.write_bytes(response.body())
            assert downloaded.read_bytes() == app_file.read_bytes()
            hosted.close()
            offline = browser.new_context(offline=True, viewport={"width":390, "height":950}, accept_downloads=True)
            file_page = offline.new_page()
            file_page.goto(downloaded.as_uri())
            expect(file_page.locator("#offline-download")).to_have_count(0)
            file_page.get_by_role("button", name="Vaporwave", exact=True).click()
            file_page.locator("#share").click()
            assert file_page.locator("#theme-link").input_value().startswith(website + "#theme=1.")
            expect(file_page.locator("#download-palette")).to_be_hidden()
            file_page.get_by_text("Use in an existing Swing app", exact=True).click()
            with file_page.expect_download() as event:
                file_page.locator("#download-palette").click()
            assert event.value.suggested_filename == "AfterglowPalette.java"
            offline.close()
            print("PASS hosted-only save link, saved HTML has no duplicate link, share link and Java export while offline", flush=True)
            cfg_screenshots = out / "studio"
            cfg_screenshots.mkdir(exist_ok=True)
            page.goto(url)
            page.get_by_role("button", name="Vaporwave", exact=True).click()
            page.set_viewport_size({"width":1120,"height":900})
            page.locator("body").screenshot(path=cfg_screenshots/"desktop.png")
            page.set_viewport_size({"width":390,"height":900})
            page.get_by_role("tab", name="Appearance").click()
            page.locator("body").screenshot(path=cfg_screenshots/"mobile.png")
            browser.close()

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--browser",default=os.environ.get("ATHENA_TEST_BROWSER"))
    parser.add_argument("--jdk-bin",type=pathlib.Path)
    parser.add_argument("--output",type=pathlib.Path,default=pathlib.Path("test-output"))
    parser.add_argument("--legacy", type=pathlib.Path, help="optional tagged 1.0 docs/index.html")
    cfg=parser.parse_args()
    run(cfg.output.resolve(),cfg.browser,cfg.jdk_bin,cfg.legacy)
