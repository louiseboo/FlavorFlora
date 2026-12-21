"""Reproduce the two KoAGI specimen sets without contacting the network.

python3 -m pip install Pillow
python3 scripts/folios/seed-plates.py microscope.zip xray.zip [output]
Obtain the two official 2022-12-23 ZIPs from data.go.kr, files 15111059 and
15111051. Each ZIP has the Korean CSV and the corresponding photographs.
Only the reviewed frames in seed-mounts.json are used, with no cropping.
"""
import csv
import hashlib
import io
import json
import sys
from pathlib import Path
from zipfile import ZipFile

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = json.loads(Path(__file__).with_name("seed-mounts.json").read_text("utf-8"))


def read_archive(filename, collection):
    with ZipFile(filename) as archive:
        records = next(f for f in archive.namelist() if f.lower().endswith(".csv"))
        table = csv.reader(io.StringIO(archive.read(records).decode("cp949")))
        next(table)
        by_name = {row[-1]: row for row in table if row}
        files = {Path(f).name: f for f in archive.namelist()}
        for key, specimen in MANIFEST.items():
            if specimen["collection"] != collection:
                continue
            label = specimen["file"]
            row = by_name[label]
            source = archive.read(files[label])
            if (
                row[0] != specimen["accession"]
                or row[5].replace(" ", "") != specimen["name"].replace(" ", "")
                or hashlib.sha256(source).hexdigest() != specimen["sha256"]
            ):
                raise ValueError(f"Source changed for {key} ({label})")
            if "mm" in specimen and specimen["mm"] != list(map(float, row[7:9])):
                raise ValueError(f"Measurements changed for {key} ({label})")
            yield key, source


def main(microscope, xray, output=ROOT / "public" / "cabinet"):
    target = Path(output)
    target.mkdir(parents=True, exist_ok=True)
    files = {
        **dict(read_archive(microscope, "15111059")),
        **dict(read_archive(xray, "15111051")),
    }
    if files.keys() != MANIFEST.keys():
        raise ValueError("Missing frames")
    for key, source in files.items():
        with Image.open(io.BytesIO(source)) as img:
            view = ImageOps.exif_transpose(img).convert("RGB")
            view.thumbnail((920, 920), Image.Resampling.LANCZOS)
            view.save(target / (key + ".webp"), "WEBP", quality=89, method=6)
    print(f"Checked and converted {len(files)} specimens")


if __name__ == "__main__":
    main(*sys.argv[1:])
