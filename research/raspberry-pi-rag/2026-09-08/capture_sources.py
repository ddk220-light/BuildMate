"""Capture the explicitly researched source list for this revision, without a site crawl."""
import argparse
import hashlib
import json
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
OLD = ROOT.parent / '2026-09-07'

def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8-sig'))

def write(path, value):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

def normalized_url(url):
    return url.split('#')[0].rstrip('/')

class Sections(HTMLParser):
    def __init__(self, markup):
        super().__init__(convert_charrefs=True)
        self.target = 'content-section' if re.search(r'<section[^>]+(?:id="content"|role="main")', markup, re.I) else 'main' if re.search(r'<main[\s>]', markup, re.I) else 'article' if re.search(r'<article[\s>]', markup, re.I) else 'body'
        self.depth = None
        self.done = False
        if re.search(r"id=['\"]post_1['\"]", markup):
            self.target = 'faq-first-post'
        self.stack, self.parts, self.sections = [], [], []
        self.headings, self.anchor = [], ''
        self.heading_level = None
        self.pending_anchor = ''

    def active(self):
        return self.depth is not None and len(self.stack) >= self.depth and not any(tag in self.stack for tag in ['script', 'style', 'nav', 'footer', 'header', 'noscript', 'svg'])

    def flush(self):
        text = ' '.join(''.join(self.parts).split())
        self.parts = []
        if text and text not in ['Edit this on GitHub', 'Edit this on Github']:
            self.sections.append({'heading': ' / '.join(self.headings) or 'Page body', 'anchor': self.anchor, 'text': text})

    def handle_starttag(self, tag, attrs):
        if self.active() and tag in ['p', 'li', 'tr', 'pre', 'h1', 'h2', 'h3', 'h4', 'h5']:
            self.flush()
        if tag not in ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']:
            self.stack.append(tag)
        attributes = dict(attrs)
        if not self.done and self.depth is None and (tag == self.target or self.target == 'content-section' and tag == 'section' and (attributes.get('id') == 'content' or attributes.get('role') == 'main') or self.target == 'faq-first-post' and tag == 'div' and attributes.get('itemprop') == 'text'):
            self.depth = len(self.stack)
        if self.active() and re.fullmatch('h[1-5]', tag):
            self.heading_level = int(tag[1])
            self.pending_anchor = dict(attrs).get('id', '')
        if self.active() and tag in ['br', 'td', 'th']:
            self.parts.append(' ')

    def handle_endtag(self, tag):
        if self.active() and re.fullmatch('h[1-5]', tag) and self.heading_level:
            heading = ' '.join(''.join(self.parts).split())
            self.parts = []
            self.headings = self.headings[:self.heading_level - 1] + [heading]
            self.anchor = self.pending_anchor
            self.heading_level = None
        elif self.active() and tag in ['p', 'li', 'tr', 'pre', 'main', 'article', 'body', 'section']:
            self.flush()
        if tag in self.stack:
            self.stack = self.stack[:len(self.stack) - 1 - self.stack[::-1].index(tag)]
        if self.depth is not None and len(self.stack) < self.depth:
            self.flush()
            self.depth = None
            self.done = True

    def handle_data(self, data):
        if self.active():
            self.parts.append(data)

def plaintext_sections(text):
    result, heading = [], 'Document text'
    for paragraph in re.split(r'\n\s*\n', text):
        if not paragraph.strip():
            continue
        lines = paragraph.splitlines()
        if re.match(r'^(#{1,6}|={1,6})\s+', lines[0]):
            heading = re.sub(r'^(#{1,6}|={1,6})\s+', '', lines[0]).strip()
        result.append({'heading': heading, 'anchor': '', 'text': paragraph.strip()})
    return result

def old_capture(url):
    for item in read(OLD / 'sources.json')['sources']:
        if normalized_url(item['url']) != normalized_url(url):
            continue
        meta = read(OLD / item['snapshot_metadata'])
        for field in ['snapshot_text', 'web_evidence']:
            path = OLD / item.get(field, '__missing__')
            if path.exists():
                text = path.read_text(encoding='utf-8')
                return text, meta, field == 'web_evidence', str(path)
    return None

def extract(markup, kind):
    if 'html' in kind or '<html' in markup[:1000].lower():
        parser = Sections(markup)
        parser.feed(markup)
        parser.flush()
        return parser.sections, f'HTML {parser.target} text with heading paths; navigation/scripts/footer excluded. Text capture, not a rendered archive.'
    return plaintext_sections(markup), 'Text/Markdown source file; includes only this document, not linked includes.'


def pdf_sections(body):
    from io import BytesIO
    from pypdf import PdfReader
    reader = PdfReader(BytesIO(body))
    return [{'heading': f'PDF page {i + 1}', 'anchor': f'page={i + 1}', 'text': page.extract_text()} for i, page in enumerate(reader.pages) if page.extract_text().strip()]


def capture(item, reextract=False):
    key = hashlib.sha256(normalized_url(item['url']).encode()).hexdigest()[:16]
    folder = ROOT / 'capture-cache' / key
    meta_path = folder / 'metadata.json'
    if meta_path.exists():
        meta = read(meta_path)
        if meta.get('text_characters', 0) > 0 and meta.get('requested_url') == (item.get('retrieval_url') or item['url']) and not (reextract and meta.get('fetch_error')):
            if reextract and 'pdf' in meta.get('content_type', ''):
                raw = folder / 'response.pdf'
                if not raw.exists():
                    raw.write_bytes((folder / 'response.txt').read_bytes())
                sections = pdf_sections(raw.read_bytes())
                text = '\n\n'.join(f"## {s['heading']}\n{s['text']}" for s in sections)
                (folder / 'body.txt').write_text(text, encoding='utf-8')
                write(folder / 'sections.json', sections)
                meta.update(extraction='PDF text extracted per page using pypdf; drawings require visual inspection.', words=sum(len(s['text'].split()) for s in sections), text_characters=len(text), text_sha256=hashlib.sha256(text.encode()).hexdigest())
                write(meta_path, meta)
            if reextract and (folder / 'response.html').exists():
                sections, description = extract((folder / 'response.html').read_text(encoding='utf-8'), 'text/html')
                text = '\n\n'.join(f"## {section['heading']}\n{section['text']}" for section in sections)
                (folder / 'body.txt').write_text(text, encoding='utf-8')
                write(folder / 'sections.json', sections)
                meta.update(extraction=description, text_characters=len(text), words=sum(len(s['text'].split()) for s in sections), text_sha256=hashlib.sha256(text.encode()).hexdigest())
                write(meta_path, meta)
            return key, meta
    folder.mkdir(parents=True, exist_ok=True)
    url = item.get('retrieval_url') or item['url']
    meta = {'source_url': item['url'], 'requested_url': url, 'captured_at': datetime.now(timezone.utc).isoformat(), 'license_note': item.get('license_note', 'Source-specific terms not assessed.'), 'partial': False}
    try:
        request = Request(url, headers={'User-Agent': 'BuildMate-local-research/0.2 (single-page source capture)', 'Accept': 'text/html,text/plain,text/markdown;q=0.9'})
        with urlopen(request, timeout=35) as response:
            body = response.read()
            kind = response.headers.get('Content-Type', '')
            markup = body.decode(response.headers.get_content_charset() or 'utf-8', errors='replace')
            meta.update(http_status=response.status, resolved_url=response.url, content_type=kind, response_sha256=hashlib.sha256(body).hexdigest())
        (folder / ('response.pdf' if 'pdf' in kind else 'response.html' if 'html' in kind else 'response.txt')).write_bytes(body)
        if 'pdf' in kind:
            sections = pdf_sections(body)
            meta['extraction'] = 'PDF text extracted per page using pypdf; drawings require visual inspection.'
        else:
            sections, meta['extraction'] = extract(markup, kind)
        if item.get('retrieval_url'):
            meta['partial'] = True
        text = '\n\n'.join(f"## {section['heading']}\n{section['text']}" for section in sections)
        if len(text) < 200:
            raise ValueError('Page had too little readable body text')
    except Exception as error:
        meta.update(fetch_error=str(error), http_status=getattr(error, 'code', meta.get('http_status')))
        saved = old_capture(item['url'])
        if saved:
            text, original_meta, partial, path = saved
            sections = plaintext_sections(text)
            meta.update(partial=partial, extraction='Reused previous local capture; refresh failed. ' + str(original_meta.get('extraction', '')), original_capture_path=path, captured_at=original_meta.get('fetched_at', '2026-09-07'), original_capture_metadata=original_meta)
        else:
            text, sections = '', []
            meta.update(partial=True, extraction='Capture pending; request failed. No content inferred from the URL.')
    (folder / 'body.txt').write_text(text, encoding='utf-8')
    write(folder / 'sections.json', sections)
    meta.update(text_characters=len(text), words=sum(len(s['text'].split()) for s in sections), text_sha256=hashlib.sha256(text.encode()).hexdigest(), cache_key=key)
    write(meta_path, meta)
    return key, meta

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('manifests', nargs='*')
    parser.add_argument('--reextract', action='store_true', help='Re-extract cached HTML without changing capture timestamps or requesting it again.')
    args = parser.parse_args()
    paths = [Path(p) for p in args.manifests] or sorted((ROOT / 'drafts').glob('*-sources.json'))
    items = {}
    for path in paths:
        document = read(path)
        for item in document['sources'] if isinstance(document, dict) else document:
            items.setdefault(normalized_url(item['url']), item)
    results = []
    with ThreadPoolExecutor(max_workers=3) as pool:
        for item, (key, meta) in zip(items.values(), pool.map(lambda item: capture(item, args.reextract), items.values())):
            results.append({'url': item['url'], 'cache_key': key, 'words': meta['words'], 'partial': meta['partial'], 'fetch_error': meta.get('fetch_error')})
            print(f"{meta['words']:6} words | {'partial' if meta['partial'] else 'body'} | {item['url']}", flush=True)
    write(ROOT / 'capture-inventory.json', results)
    print(json.dumps({'sources': len(results), 'words': sum(item['words'] for item in results), 'without_text': [item['url'] for item in results if not item['words']]}, indent=2))

if __name__ == '__main__':
    main()
