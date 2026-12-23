"""Reproduce the attributed qaTCM reference plates from local PDF files.

Install PyMuPDF and Pillow and run
  python3 scripts/folios/reference-pages.py directory-of-pdfs [output]

Read the agency's publication statement and the per-plate terms in SOURCES.md.
Use the file names in specimen-editions.json. The PDFs are not bundled.
Render the specified full pages, preserving captions, scale bars and watermarks.
Do not confuse herbal references with permitted food processing or identification.
"""
import argparse
import hashlib
import json
from pathlib import Path

import pymupdf
from PIL import Image


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('sources', type=Path)
    parser.add_argument('output', type=Path, nargs='?', default=ROOT / 'public/cabinet')
    args = parser.parse_args()
    editions = json.loads((HERE / 'specimen-editions.json').read_text('utf8'))
    args.output.mkdir(exist_ok=True, parents=True)
    seen = set()
    for code, edition in editions.items():
        pdf = args.sources / (code + '.pdf')
        if hashlib.sha256(pdf.read_bytes()).hexdigest() != edition['sha256']:
            raise ValueError(f'PDF changed, check figures against the cited edition: {pdf}')
        with pymupdf.open(pdf) as doc:
            for key, number in edition['plates'].items():
                if key in seen or not 1 <= number <= len(doc):
                    raise ValueError(f'Unexpected plate: {key} / {number}')
                page = doc[number - 1]
                if not page.get_images():
                    raise ValueError(f'No figure: {key}')
                bitmap = page.get_pixmap(dpi=176, colorspace=pymupdf.csRGB, alpha=False)
                img = Image.frombytes("RGB", (bitmap.width, bitmap.height), bitmap.samples)
                img.save(args.output / (key + '.webp'), quality=84, method=5)
                seen.add(key)
    print(f'{len(seen)} pages from {len(editions)} verified source files')


if __name__ == '__main__':
    main()
