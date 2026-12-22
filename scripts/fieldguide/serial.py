"""Rebuild the selected botanical Y sections from Zenodo 15684909 (CC BY 4.0).

Extract the listed archives to one directory, retaining the subdirectories.
Then run python scripts/fieldguide/serial.py DIRECTORY [R113 ...]. The original
file names (including spelling variations) and hashes are in ct-slices.json.
These are selected, unevenly spaced frames, not 3D reconstructions.
"""
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

import numpy as np
from PIL import Image
from sections import ROOT, frame, write


def convert(source, spec):
    low, high = spec["window"]
    assert high > low and len(spec["files"]) > 1
    positions = []
    images = []
    shape = None
    for name, digest in spec["files"]:
        f = source / name
        assert sha256(f.read_bytes()).hexdigest() == digest, name
        n = int(re.search(r"(\d+)\.tif$", name, flags=re.I)[1])
        assert not positions or positions[-1] < n
        with Image.open(f) as im:
            pixels = np.array(im, dtype=np.float32)
        shape = shape or pixels.shape
        assert pixels.ndim == 2 and shape == pixels.shape
        # One linear window across a specimen. Do not adjust the contrast
        # frame-by-frame, mask objects or fill in missing file numbers.
        raster = np.uint8(np.clip(np.rint((pixels - low) * (255 / (high - low))), 0, 255))
        positions.append(n)
        images.append(frame(raster))
    return dict(
        id=spec["sample"], doi="10.5281/zenodo.15684909",
        credit="Dan Chitwood, Michelle Quigley, Margaret Frank",
        title="X-ray CT Botanical Images - Set 1", license="CC BY 4.0",
        shape=[len(positions), *shape], focus=positions.index(spec["start"]),
        axes=[dict(positions=positions, images=images)]
    )


if __name__ == "__main__":
    base = Path(sys.argv[1])
    database = json.loads((ROOT / "scripts/folios/ct-slices.json").read_text())
    for key in sys.argv[2:] or database:
        write(key, convert(base, database[key]))
