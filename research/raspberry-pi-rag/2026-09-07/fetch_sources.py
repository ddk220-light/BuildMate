"""Fetch the fixed, reviewed source list once; retain page text and provenance."""
import hashlib
import json
import time
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent


class PageText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip += 1
        if tag in ("h1", "h2", "h3", "h4", "p", "li", "tr", "br"):
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip -= 1
        if tag in ("h1", "h2", "h3", "h4", "p", "li", "tr"):
            self.parts.append("\n")

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)

    def text(self):
        return "\n".join(line for raw in "".join(self.parts).splitlines() if (line := " ".join(raw.split()))) + "\n"


def main():
    registry = json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))
    (ROOT / "source-snapshots").mkdir(exist_ok=True)
    for source in registry["sources"]:
        meta_path = ROOT / source["snapshot_metadata"]
        if meta_path.exists():
            print("reused", source["id"], flush=True)
            continue
        req = Request(source["url"], headers={"User-Agent": "BuildMateResearchSpike/0.1 (local educational research)"})
        try:
            response = urlopen(req, timeout=30)
        except HTTPError as error:
            meta_path.write_text(json.dumps({"source_id": source["id"], "requested_url": source["url"],
                "http_status": error.code, "fetched_at": datetime.now(timezone.utc).isoformat(),
                "extraction": "Direct download failed; see separately saved web research evidence if present."}, indent=2) + "\n", encoding="utf-8")
            print("unavailable", source["id"], error.code, flush=True)
            continue
        with response:
            raw = response.read()
            html = raw.decode(response.headers.get_content_charset() or "utf-8", errors="replace")
            parser = PageText()
            parser.feed(html)
            text = parser.text()
            (ROOT / source["snapshot_text"]).write_text(text, encoding="utf-8")
            meta = {"source_id": source["id"], "requested_url": source["url"], "resolved_url": response.url,
                    "fetched_at": datetime.now(timezone.utc).isoformat(), "http_status": response.status,
                    "content_type": response.headers.get("Content-Type"), "last_modified": response.headers.get("Last-Modified"),
                    "response_sha256": hashlib.sha256(raw).hexdigest(), "text_sha256": hashlib.sha256(text.encode()).hexdigest(),
                    "text_characters": len(text), "extraction": "HTML text; scripts/styles removed; navigation may remain; only authored cards enter retrieval"}
            meta_path.write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
        print("saved", source["id"], len(text), flush=True)
        time.sleep(1)


if __name__ == "__main__":
    main()
