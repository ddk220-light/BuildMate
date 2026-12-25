import csv
import json
import re
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

SRC = Path(r"D:\AI\BuildMate\research\zocivoci-owner-docs\Zoci Voci Chat Bot")
OUT = Path(r"D:\AI\BuildMate\research\zocivoci-owner-docs\extracted")
OUT.mkdir(parents=True, exist_ok=True)

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
S = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def docx_text(path: Path) -> str:
    with zipfile.ZipFile(path) as z:
        xml = z.read("word/document.xml")
    root = ET.fromstring(xml)
    lines = []
    body = root.find(f"{W}body")
    for el in body.iter():
        if el.tag == f"{W}p":
            txt = "".join(t.text or "" for t in el.iter(f"{W}t"))
            # detect list / heading style
            style = el.find(f"{W}pPr/{W}pStyle")
            sval = style.get(f"{W}val") if style is not None else ""
            num = el.find(f"{W}pPr/{W}numPr")
            if txt.strip():
                if sval and sval.lower().startswith("heading"):
                    lines.append(f"\n## {txt.strip()}")
                elif num is not None:
                    lines.append(f"- {txt.strip()}")
                else:
                    lines.append(txt.strip())
    # dedupe consecutive duplicates caused by nested table paragraphs
    out = []
    for l in lines:
        if not out or out[-1] != l:
            out.append(l)
    return "\n".join(out)


def xlsx_rows(path: Path):
    with zipfile.ZipFile(path) as z:
        names = z.namelist()
        shared = []
        if "xl/sharedStrings.xml" in names:
            sroot = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in sroot.iter(f"{S}si"):
                shared.append("".join(t.text or "" for t in si.iter(f"{S}t")))
        wb = ET.fromstring(z.read("xl/workbook.xml"))
        sheet_names = [s.get("name") for s in wb.iter(f"{S}sheet")]
        sheets = sorted([n for n in names if re.match(r"xl/worksheets/sheet\d+\.xml", n)], key=lambda x: int(re.findall(r"\d+", x)[-1]))
        result = {}
        for idx, sp in enumerate(sheets):
            root = ET.fromstring(z.read(sp))
            rows = []
            for r in root.iter(f"{S}row"):
                cells = {}
                for c in r.iter(f"{S}c"):
                    ref = c.get("r")
                    col = re.match(r"[A-Z]+", ref).group(0)
                    t = c.get("t")
                    v = c.find(f"{S}v")
                    isv = c.find(f"{S}is")
                    val = ""
                    if t == "s" and v is not None:
                        val = shared[int(v.text)]
                    elif t == "inlineStr" and isv is not None:
                        val = "".join(x.text or "" for x in isv.iter(f"{S}t"))
                    elif v is not None:
                        val = v.text or ""
                    cells[col] = val
                if cells:
                    maxcol = max(cells.keys(), key=lambda k: (len(k), k))
                    # build ordered list A..maxcol
                    def colnum(k):
                        n = 0
                        for ch in k:
                            n = n * 26 + (ord(ch) - 64)
                        return n
                    width = colnum(maxcol)
                    row = []
                    for i in range(1, width + 1):
                        k = ""
                        n = i
                        while n:
                            n, rem = divmod(n - 1, 26)
                            k = chr(65 + rem) + k
                        row.append(cells.get(k, ""))
                    rows.append(row)
            name = sheet_names[idx] if idx < len(sheet_names) else f"sheet{idx+1}"
            result[name] = rows
        return result


summary = {}
for f in sorted(SRC.iterdir()):
    if f.suffix.lower() == ".docx":
        txt = docx_text(f)
        (OUT / (f.stem + ".md")).write_text(txt, encoding="utf-8")
        summary[f.name] = {"kind": "docx", "chars": len(txt)}
    elif f.suffix.lower() == ".xlsx":
        sheets = xlsx_rows(f)
        (OUT / (f.stem + ".json")).write_text(json.dumps(sheets, ensure_ascii=False, indent=1), encoding="utf-8")
        summary[f.name] = {"kind": "xlsx", "sheets": {k: len(v) for k, v in sheets.items()}}
    elif f.suffix.lower() == ".csv":
        with open(f, encoding="utf-8-sig", newline="") as fh:
            rdr = csv.reader(fh)
            rows = list(rdr)
        summary[f.name] = {"kind": "csv", "rows": len(rows), "header": rows[0][:60] if rows else []}
        if len(rows) > 1:
            summary[f.name]["sample"] = rows[1][:60]

print(json.dumps(summary, ensure_ascii=False, indent=1))
