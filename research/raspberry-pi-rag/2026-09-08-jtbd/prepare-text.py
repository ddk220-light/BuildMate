"""Preserve model/column context from saved HTML tables before source-only indexing."""
import sys,re,json,hashlib,html
from html.parser import HTMLParser
from pathlib import Path
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/'2026-09-08'))
import capture_sources as old
old.ROOT=ROOT
class Table(HTMLParser):
    def __init__(self):super().__init__();self.rows=[];self.row=[];self.cell=None;self.head=False;self.header=False
    def handle_starttag(self,tag,attrs):
        if tag=='tr':self.row=[];self.header=False
        if tag in ('th','td'):self.cell=[];self.header|=tag=='th'
    def handle_data(self,data):
        if self.cell is not None:self.cell.append(data)
    def handle_endtag(self,tag):
        if tag in ('td','th') and self.cell is not None:
            self.row.append(re.sub(r'\s+',' ',' '.join(self.cell)).strip());self.cell=None
        if tag=='tr' and self.row:self.rows.append((self.header,self.row))
def table_text(match):
    parser=Table();parser.feed(match.group())
    if not parser.rows or not parser.rows[0][0]:return match.group()
    headers=parser.rows[0][1];parts=[]
    for _,row in parser.rows[1:]:
        text='; '.join(h+': '+v for h,v in zip(headers,row)) if len(row)==len(headers) else 'Columns: '+' | '.join(headers)+'. Row: '+' | '.join(row)
        parts.append('<p>'+html.escape(text)+'</p>')
    return '<div>'+''.join(parts)+'</div>'
registry=old.read(ROOT/'sources.json')
for s in registry['sources']:
    if s['capture_mode']!='full':continue
    path=(ROOT/s['snapshot_text']).parent
    markup=(path/'response.html').read_text(encoding='utf-8')
    updated,n=re.subn(r'<table\b.*?</table>',table_text,markup,flags=re.S)
    sections,description=old.extract(updated,'text/html')
    text='\n\n'.join('## '+x['heading']+'\n'+x['text'] for x in sections)
    (path/'body.txt').write_text(text,encoding='utf-8')
    old.write(path/'sections.json',sections)
    meta=old.read(path/'metadata.json')
    meta.update(words=sum(len(x['text'].split()) for x in sections),text_characters=len(text),
                text_sha256=hashlib.sha256(text.encode()).hexdigest(),
                extraction=description+' Re-extracted saved UTF-8 HTML; simple table rows retain column labels and model identity. Complex rows retain ordered columns.',
                table_count=n)
    old.write(path/'metadata.json',meta)
    s.update(words=meta['words'],capture_note=meta['extraction'])
    if s['id']=='J-S03':
        rows=[x['text'] for x in sections if 'Model: Raspberry Pi 3 Model B;' in x['text'] or 'Model: Raspberry Pi 3 Model A+;' in x['text']]
        assert len(rows)==2 and all('Memory:' in r and 'Connectivity:' in r for r in rows)
        old.write(ROOT/'table-extraction-check.json',{'check':'Model identity, memory and ports remain in the same passage.','rows':rows})
old.write(ROOT/'sources.json',registry)
print(json.dumps({'sources':len(registry['sources']),'capture_words':sum(s['words'] for s in registry['sources'])}))

