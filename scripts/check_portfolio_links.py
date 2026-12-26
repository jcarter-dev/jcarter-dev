"""Check this portfolio's inline Markdown paths and known live entry points."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.error import URLError
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen

INLINE_LINK = re.compile(r'!?\[[^\]\n]*\]\((<[^>\n]+>|[^)\s]+)(?:\s+"[^"\n]*")?\)')
FENCE = re.compile(r'\s*(\x60{3,}|~{3,})')
DEMOS = {
    "https://jcarter-dev.github.io/jcarter-dev/": "<h1>Afterglow</h1>",
    "https://jcarter-dev.github.io/jcarter-dev/portfolio/": "<title>JXSH | Creative Development</title>",
    "https://jcarter-dev.github.io/jcarter-dev/studio/": "<title>JXSH Studio | A room with a view</title>",
    "https://jcarter-dev.github.io/jcarter-dev/seasonal/": "<title>Seasonal Experiments / JXSH</title>",
    "https://jcarter-dev.github.io/jcarter-dev/seasonal/globe.html": "<title>The Enchanted Snow Globe</title>",
    "https://jcarter-dev.github.io/jcarter-dev/seasonal/window.html": "<title>Through the Winter Glass | JXSH</title>",
    "https://jcarter-dev.github.io/jcarter-dev/seasonal/firehouse.html": "<title>Christmas at the Firehouse</title>",
    "https://jcarter-dev.github.io/jcarter-dev/studio/extra/": "<title>Greg the Oracle | JXSH Studio</title>",
    "https://jcarter-dev.github.io/jcarter-dev/studio/orbital/": "<title>ORBITAL | JXSH planetarium</title>",
    "https://jcarter-dev.github.io/jcarter-dev/studio/synth/": "<title>SYNTH / 01 | JXSH sound instrument</title>",
    "https://jcarter-dev.github.io/aurel-3d/": "<title>AUREL — Form in Motion | JXSH</title>",
    "https://jcarter-dev.github.io/java-workflow-assistant/": "<h1>Java Workflow Assistant</h1>",
    "https://jcarter-dev.github.io/linux-lab-tutor/": "<h1>Linux Lab Tutor</h1>",
}


def check_local(root):
    root = root.resolve()
    errors, count = [], 0
    for source in sorted(root.rglob("*.md")):
        if any(part.startswith(".") for part in source.relative_to(root).parts):
            continue
        fence = None
        for number, line in enumerate(source.read_text(encoding="utf-8").splitlines(), 1):
            match = FENCE.match(line)
            if match:
                marker = match[1]
                if fence is None:
                    fence = marker
                elif marker.startswith(fence):
                    fence = None
                continue
            if fence:
                continue
            for link in INLINE_LINK.findall(line):
                link = link.removeprefix("<").removesuffix(">")
                parsed = urlsplit(link)
                if parsed.scheme or parsed.netloc or not parsed.path:
                    continue
                count += 1
                path = unquote(parsed.path)
                dest = (root / path.lstrip("/") if path.startswith("/") else source.parent / path).resolve()
                if not dest.is_relative_to(root) or not (dest.is_file() or dest.is_dir()):
                    errors.append(f"{source.relative_to(root)}:{number}: unresolved repository link: {link}")
    return count, errors


class PortfolioMarkup(HTMLParser):
    """Collect authored links, images and fragment targets in the portfolio page."""
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.references = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        for attr in ("href", "src"):
            if attrs.get(attr):
                self.references.append((self.getpos()[0], attrs[attr]))


def check_portfolio_page(root):
    """Validate local file paths and in-page navigation in the public hub."""
    root = root.resolve()
    source = root / "docs/portfolio/index.html"
    markup = PortfolioMarkup()
    markup.feed(source.read_text(encoding="utf-8"))
    errors, count = [], 0
    for number, link in markup.references:
        parsed = urlsplit(link)
        if parsed.scheme or parsed.netloc:
            continue
        count += 1
        if not parsed.path:
            if parsed.fragment and unquote(parsed.fragment) not in markup.ids:
                errors.append(f"{source.relative_to(root)}:{number}: missing fragment: {link}")
            continue
        dest = (root / "docs" / unquote(parsed.path).lstrip("/") if parsed.path.startswith("/") else source.parent / unquote(parsed.path)).resolve()
        if not dest.is_relative_to(root / "docs") or not (dest.is_file() or (dest / "index.html").is_file()):
            errors.append(f"{source.relative_to(root)}:{number}: unresolved page reference: {link}")
    return count, errors


def check_live():
    errors = []
    for url, expected in DEMOS.items():
        try:
            request = Request(url, headers={"User-Agent": "jcarter-dev-portfolio-check/1"})
            with urlopen(request, timeout=15) as response:
                content = response.read(262144).decode("utf-8", errors="replace")
                if response.geturl() != url or expected not in content:
                    raise ValueError("unexpected destination or page content")
            print(f"Live demo reachable: {url}")
        except (OSError, ValueError, URLError) as exc:
            errors.append(f"{url}: {exc}")
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", action="store_true", help="also check public portfolio and demo URLs")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    count, errors = check_local(root)
    print(f"Checked {count} repository-relative Markdown links.")
    page_count, page_errors = check_portfolio_page(root)
    errors.extend(page_errors)
    print(f"Checked {page_count} local portfolio page links and assets.")
    if args.live:
        errors.extend(check_live())
    for error in errors:
        print(error)
    return bool(errors)


if __name__ == "__main__":
    raise SystemExit(main())
