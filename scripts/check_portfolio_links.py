"""Check this portfolio's inline Markdown paths and known live entry points."""
import argparse
from pathlib import Path
import re
from urllib.error import URLError
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen

INLINE_LINK = re.compile(r'!?\[[^\]\n]*\]\((<[^>\n]+>|[^)\s]+)(?:\s+"[^"\n]*")?\)')
FENCE = re.compile(r'\s*(\x60{3,}|~{3,})')
DEMOS = {
    "https://jcarter-dev.github.io/jcarter-dev/": "<h1>Afterglow</h1>",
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
    parser.add_argument("--live", action="store_true", help="also fetch the three public demo URLs")
    args = parser.parse_args()
    count, errors = check_local(Path(__file__).resolve().parents[1])
    print(f"Checked {count} repository-relative Markdown links.")
    if args.live:
        errors.extend(check_live())
    for error in errors:
        print(error)
    return bool(errors)


if __name__ == "__main__":
    raise SystemExit(main())
