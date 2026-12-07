"""Read the supplied originals; preserve byte-identical copies and extraction provenance."""
from pathlib import Path
import argparse, hashlib, json, shutil, datetime, sys
sys.stdout.reconfigure(encoding='utf-8')
from docx import Document
from openpyxl import load_workbook

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', type=Path, help='Local folder containing the three original DOCX/XLSX files (never uploaded to Git).')
source = parser.parse_args().source.resolve(strict=True)
archive = root / 'content-inbox/source-archive'
out = root / 'work/library-inputs'
archive.mkdir(parents=True, exist_ok=True)
out.mkdir(parents=True, exist_ok=True)
manifest = []
for name in ['К_Короткі відео.docx', 'Короткі відео_ тексти.docx', 'Статистика.xlsx']:
    path = source / name
    data = path.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    target = archive / name
    if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() != digest:
        raise RuntimeError('Original changed; preserve it as a new version: ' + name)
    if not target.exists(): shutil.copy2(path, target)
    manifest.append({'name':name, 'originalPath':str(path), 'archivePath':str(target), 'sha256':digest, 'bytes':len(data)})
    if path.suffix == '.docx':
        doc = Document(path)
        paragraphs = [{'index':i, 'style':p.style.name, 'text':p.text, 'boldRatio':sum(len(r.text) for r in p.runs if r.bold)/max(1,len(p.text))} for i,p in enumerate(doc.paragraphs) if p.text.strip()]
        tables = [[ [cell.text for cell in row.cells] for row in table.rows] for table in doc.tables]
        result = {'source':name, 'paragraphs':paragraphs, 'tables':tables}
        (out / (name + '.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
        print(json.dumps({'file':name,'paragraphs':len(paragraphs),'tables':len(tables),'bold':sum(p['boldRatio']>.8 for p in paragraphs)},ensure_ascii=False))
    else:
        workbook = load_workbook(path,read_only=True,data_only=False)
        sheets=[]
        for sheet in workbook:
            rows=[]
            for index,row in enumerate(sheet.iter_rows(values_only=True),1):
                if any(value is not None for value in row):
                    rows.append({'row':index,'values':[value.isoformat() if isinstance(value,(datetime.datetime,datetime.date)) else value for value in row]})
            sheets.append({'name':sheet.title,'rows':rows})
            print(json.dumps({'sheet':sheet.title,'nonemptyRows':len(rows)},ensure_ascii=False,default=str))
        (out / 'statistics.json').write_text(json.dumps(sheets,ensure_ascii=False,indent=2,default=str),encoding='utf-8')
(out / 'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
