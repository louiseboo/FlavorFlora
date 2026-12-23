"""Build credited KoAGI plates from local data.go.kr ZIP files.

python3 -m pip install Pillow
python3 scripts/folios/seed-plates.py microscope.zip xray.zip [output] \
    --single single.zip --sprouts sprouts.zip --tz stains.zip --herbarium vouchers.zip

In that order, input datasets are 15111059, 15111051, 15111063, 15111052,
15111031 and 15160463. Omit optional datasets to reproduce just the earlier
collections. The voucher ZIP has no CSV. Its sheet labels were transcribed
from the images. No crop is applied when exporting any specimen.
"""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
from zipfile import ZipFile

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = json.loads(Path(__file__).with_name("seed-mounts.json").read_text("utf-8"))


def read_archive(filename, collection):
    with ZipFile(filename) as archive:
        by_name = {}
        if collection != "15160463":
            records = next(f for f in archive.namelist() if f.lower().endswith(".csv"))
            table = csv.reader(io.StringIO(archive.read(records).decode("cp949")))
            next(table)
            by_name = {row[-1]: row for row in table if row}
        files = {Path(f).name: f for f in archive.namelist()}
        for key, specimen in MANIFEST.items():
            if specimen["collection"] != collection:
                continue
            label = specimen["file"]
            if collection == "15160463":
                row = [label.split("_")[0]] + [""] * 4 + [specimen["name"]]
            else:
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


# Export settings are per medium. The single-grain set includes alpha.
def render(key, source, target):
    with Image.open(io.BytesIO(source)) as img:
        kind = key[:2]
        if kind == "ks":
            img.save(target, "WEBP", quality=92, method=6)
        elif kind in ("kg", "kt"):
            img.thumbnail((1680, 1400))
            img.save(target, "WEBP", quality=86, method=4)
        elif kind == "kp":
            img.thumbnail((1690, 2440))
            img.save(target, "WEBP", quality=90, method=4)
        else:
            view = ImageOps.exif_transpose(img).convert("RGB")
            view.thumbnail((920, 920), Image.Resampling.LANCZOS)
            view.save(target, "WEBP", quality=89, method=6)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("microscope", help="15111059")
    parser.add_argument("xray", help="15111051")
    parser.add_argument("output", type=Path, nargs="?", default=ROOT / "public" / "cabinet")
    parser.add_argument("--single", help="15111063")
    parser.add_argument("--sprouts", help="15111052")
    parser.add_argument("--tz", help="15111031")
    parser.add_argument("--herbarium", help="15160463")
    args = parser.parse_args()
    archives = {
        "15111059": args.microscope,
        "15111051": args.xray,
        "15111063": args.single,
        "15111052": args.sprouts,
        "15111031": args.tz,
        "15160463": args.herbarium,
    }
    unknown = {v["collection"] for v in MANIFEST.values()} - archives.keys()
    if unknown:
        raise ValueError(f"Unknown collections: {sorted(unknown)}")
    files = {}
    for collection, filename in archives.items():
        if filename:
            files.update(read_archive(filename, collection))
    expected = {k for k, v in MANIFEST.items() if archives[v["collection"]]}
    if files.keys() != expected:
        raise ValueError(f"Missing frames: {sorted(expected - files.keys())}")
    args.output.mkdir(exist_ok=True, parents=True)
    for key, source in files.items():
        render(key, source, args.output / (key + ".webp"))
    print(f"Checked and converted {len(files)} specimens")


if __name__ == "__main__":
    main()
