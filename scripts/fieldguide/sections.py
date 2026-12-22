"""Derive a small set of navigable sections from a cited, isotropic CT stack.

Run with Python, Pillow and NumPy. Pass CS_12 from Zenodo 19205658,
or bin/recon from Versa seed 1000.zip (Zenodo 14993402).
See SOURCES.md and the JSON headers for the source-specific licences.
"""
from base64 import b64encode
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]


def frame(raster):
    stream = BytesIO()
    image = Image.fromarray(raster)
    if image.width > 750:
        image.thumbnail((520, 520), Image.Resampling.LANCZOS)
    image.save(stream, "WEBP", quality=76, method=5)
    return b64encode(stream.getvalue()).decode("ascii")


def sections(stack, stride, bounds):
    # Rows, columns in each frame follow the remaining two array dimensions.
    # Bounds are inclusive indices in the complete (Z,Y,X) array.
    for axis, (start, end) in enumerate(bounds):
        assert 0 <= start < end < stack.shape[axis]
        position = list(range(start, end + 1, stride))
        yield dict(positions=position,
                   images=[frame(stack[(slice(None),) * axis + (n,)]) for n in position])


def hemp(directory):
    paths = sorted(directory.glob("*.jpg"))
    assert [p.name for p in paths] == [
        f"cs2_rec_tra{i:08d}.jpg" for i in range(327, 895)
    ]
    checks = "".join(sha256(p.read_bytes()).hexdigest() for p in paths)
    assert sha256(checks.encode("ascii")).hexdigest() == (
        "64fe8463fcf5218c3fae3969ff95edb76d94c12654298c65f0cedfefb66ea5e4"
    )
    # One common, linear display window for all three planes, no interpolation.
    window = [max(0, min(255, round((i - 5) * 2.85))) for i in range(256)]
    data = np.empty((568, 682, 584), dtype=np.uint8)
    for z, path in enumerate(paths):
        with Image.open(path) as image:
            data[z] = np.asarray(image.convert("L").point(window))
    return dict(id="CS_12", doi="10.5281/zenodo.19205658",
                credit="Laura Gargiulo, Sabrina Maria Marsala, Giacomo Mele",
                title="X-ray micro-CT images of hemp seeds",
                license="CC BY-SA 4.0", stepMicrons=6.5, shape=data.shape,
                axes=list(sections(data, 16, [(28, 524), (37, 645), (36, 548)])))


def tomato(raw_layers, header):
    # Reconstructed 16-bit TIFFs from the binned 1000 px series, in file order.
    # Read the image pitch from this series, NOT the separate 2000 px scan.
    pitch = float(header.split("Pixel Size = ")[1].splitlines()[0])
    assert pitch == 2.545888
    table = np.uint8(np.clip(np.rint((np.arange(65536, dtype=float) - 8260) * .078), 0, 255))
    hashes = []
    data = np.empty((999, 1013, 990), dtype=np.uint8)
    for z, raw in enumerate(raw_layers):
        hashes.append(sha256(raw).hexdigest())
        with Image.open(BytesIO(raw)) as image:
            assert image.mode == "I;16" and image.size == (990, 1013)
            data[z] = table[np.asarray(image)]
    assert sha256("".join(hashes).encode("ascii")).hexdigest() == (
        "b4853fd0f38710476b72fd76ad2ec89234c5cb94e6b558bbf0ab09e00adfdbb6"
    )
    return dict(id="Versa 1000", doi="10.5281/zenodo.14993402",
                credit="Evelien Zwanenburg, Jason Warnett",
                title="XCT dataset of a seed for reconstruction",
                license="CC BY 4.0", stepMicrons=pitch, shape=data.shape,
                axes=list(sections(data, 24, [(216, 744), (72, 936), (72, 936)])))


def write(key, doc):
    target = ROOT / f"public/data/scan-{key}.json"
    target.write_text(json.dumps(doc, separators=(",", ":")) + "\n", encoding="ascii")
    print(target.name, [len(axis["positions"]) for axis in doc["axes"]], target.stat().st_size)


if __name__ == "__main__":
    source = Path(sys.argv[1])
    if source.name == "CS_12":
        write("M11", hemp(source))
    else:
        layers = ((source / f"{i:04d}.tiff").read_bytes() for i in range(1, 1000))
        write("K233", tomato(layers, (source / "Header.txt").read_text()))
