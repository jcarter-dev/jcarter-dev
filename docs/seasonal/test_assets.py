#!/usr/bin/env python3
"""Standard-library checks for the standalone portfolio demo package."""
from pathlib import Path
from html.parser import HTMLParser
import base64
import hashlib
import re
import subprocess
import tempfile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
EXPECTED_AUDIO = {
 "globe": [],
 "index": [],
 "window": ["e108ef88dfaeb71292c482d584208e63b3e116c535cbdce9276a15a2cee0b16e"],
 "firehouse": [
 "a8e1de4b5b56cd33af691ed6b2afee6fb3eb1f7711391870de78698700140613",
 "dfa2b8fc56a01512e2fb196c6bf80e9b33487048ed7dc9b21ca4e6e8f1cdc425",
 "48172be01c7ebb79a7761fd6b017d327e80b8bdc9d854ffe8c429a18038d7d30",
 "af2247946f69607ba69d4bf5d5a6d908e80d76dca5f381fc4a9d5fc7f55a8f74",
 ],
}
class Parser(HTMLParser):
 def __init__(self):
  super().__init__()
  self.ids = []; self.refs = []
 def handle_starttag(self, tag, attrs):
  attrs = dict(attrs)
  if "id" in attrs:
   self.ids.append(attrs["id"])
  if tag in ("img", "a", "script", "audio", "iframe", "link"):
   for key in ("src", "href"):
    if key in attrs:
     self.refs.append((tag, key, attrs[key], attrs.get("class", "").split()))

checks = 0
for name, audio in EXPECTED_AUDIO.items():
 s = (ROOT / (name + ".html")).read_text()
 p = Parser(); p.feed(s)
 assert len(p.ids) == len(set(p.ids)), (name, "duplicate DOM IDs")
 checks += 1
 assert "prefers-reduced-motion" in s, (name, "missing reduced motion")
 checks += 1
 assert not re.search(r"data:image/[^;,]+;base64", s), (name, "embedded raster")
 assert "CARD_CONFIG" not in s and "safeLocal" not in s, (name, "old personalization config")
 checks += 2
 for tag, key, u, classes in p.refs:
  # The deliberate portfolio-home anchor is navigation, never a remote asset.
  if tag == "a" and key == "href" and "jxsh-link" in classes:
   assert u == "https://jcarter-dev.github.io/jcarter-dev/portfolio/", (name, "wrong JXSH home")
   checks += 1
   continue
  if u.startswith("data:audio/"):
   continue
  assert not re.match(r"^(https?:|//|javascript:)", u), (name, u)
  target = (ROOT / u.split("#",1)[0]).resolve()
  if target.is_dir(): target = target / "index.html"
  assert target.is_file(), (name, u)
  checks += 2
 payloads = re.findall(r"data:audio/mpeg;base64,([a-zA-Z0-9+/=]+)", s)
 hashes = [hashlib.sha256(base64.b64decode(x, validate=True)).hexdigest() for x in payloads]
 assert hashes == audio, (name, "unexpected embedded audio")
 checks += 1
 for script in re.findall(r"<script>(.*?)</script>", s, re.S):
  with tempfile.NamedTemporaryFile(mode="w", suffix=".js", encoding="utf-8") as f:
   f.write(script); f.flush()
   subprocess.run(["node", "--check", f.name], check=True)
  checks += 1
for path in ROOT.glob("*-art.svg"):
 el = ET.parse(path).getroot()
 assert el.tag.endswith("svg"), path
 assert "viewBox" in el.attrib, path
 assert "data:image" not in path.read_text(), path
 checks += 3
print(f"PASS: {checks} packaging, syntax, privacy and asset checks.")
