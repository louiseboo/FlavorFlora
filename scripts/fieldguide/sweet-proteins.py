"""Rebuild the atlas's five backbone sketches from openly available structures.

python3 scripts/fieldguide/sweet-proteins.py /path/to/structure-cache [--fetch]
Only C-alpha positions are included. Distances in the output use 0.1 angstrom.
The experimental records are CC0 from www.wwpdb.org. AF-P13087-F1 v6
is a predicted model from AlphaFold DB, CC BY 4.0. Attribution in the
reading pane and SOURCES.md must accompany the derived coordinates.
"""
import argparse
import hashlib
import json
from math import dist
from pathlib import Path
from urllib.request import urlopen

destination = Path(__file__).resolve().parents[2] / "src/folios/proteins.json"
# Model 1 for NMR. A+B = first author-assigned assembly for both heterodimers.
experimental = {"C158": ("2D04", (111, 111)), "B108": ("3AOK", (207,)),
                "B109": ("4MON", (44, 50)), "B110": ("1BRZ", (53,))}
model = "AF-P13087-F1-model_v6.cif"
checksums = {
    "2D04.pdb": "f002f2c0d346fdcff4f6cbfa40c89281910521b8e7e38060199c1c716a7ee5f6",
    "3AOK.pdb": "e0595f325b97fc2f580ea86e7653f91f07ed2526c6a933fe36ecffec926b6532",
    "4MON.pdb": "ef6c11c06f2e228c68f3cdf3b1966918f58bd7eec8a89943b58581ab5520b8c2",
    "1BRZ.pdb": "f7eee432ba74536e13237d907f8e8f317deccf6143854c1694dd10041ca1b71e",
    "AF-P13087-F1-model_v6.cif": "6b79685dca8c3bfc1f35bd355d3e9da374b749ac59962fe69ae25391ce580481",
}


def source(filename, base, args):
    target = args.cache / filename
    if not target.is_file() and args.fetch:
        with urlopen(base + filename, timeout=60) as response:
            payload = response.read()
        if hashlib.sha256(payload).hexdigest() != checksums[filename]:
            raise ValueError("Check the archive version and attribution for " + filename)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(payload)
    if hashlib.sha256(target.read_bytes()).hexdigest() != checksums[filename]:
        raise ValueError("Structure file changed: " + filename)
    return target.read_text(encoding="ascii")


def simplify(chains, lengths):
    if tuple(map(len, chains)) != lengths:
        raise ValueError("Recheck the selected chains and missing residues")
    for chain in chains:
        for first, second in zip(chain, chain[1:]):
            if not 2.6 < dist(first, second) < 4.3:
                raise ValueError("Do not connect a break in a chain")
    return [[round(10 * v) for point in chain for v in point] for chain in chains]


def pdb_chains(pdb, lengths):
    chains = [[] for _ in lengths]
    selected = "AB"[:len(chains)]
    sites = {}
    links = []
    for row in pdb.splitlines():
        if row.startswith("ENDMDL"):
            break
        if row.startswith("SSBOND") and row[15] in selected and row[29] in selected:
            links.append([row[15] + row[17:22], row[29] + row[31:36]])
        if not (row.startswith("ATOM  ") and row[12:16].strip() == "CA"
                and row[16] in " A" and row[21] in selected):
            continue
        i = selected.index(row[21])
        if row[17:20] == "CYS":
            sites[row[21:27]] = sum(lengths[:i]) + len(chains[i])
        chains[i].append([float(row[j:j + 8]) for j in (30, 38, 46)])
    return {"chains": simplify(chains, lengths),
            "bridges": [[sites[a], sites[b]] for a, b in links]}


def mature_chain(cif):
    # The pinned mmCIF uses whitespace-separated _atom_site records.
    # Map the mature chain to UniProt P13087 residues 30–220, not the signal peptide.
    points = []
    for line in cif.splitlines():
        if not line.startswith("ATOM "):
            continue
        row = line.split()
        if row[3] == "CA" and row[6] == "A" and 30 <= int(row[8]) <= 220:
            if row[21] != "P13087" or int(row[8]) != 30 + len(points):
                raise ValueError("Check the UniProt mapping")
            points.append([float(v) for v in row[10:13]])
    return simplify([points], (191,))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    parser.add_argument("--fetch", action="store_true")
    args = parser.parse_args()
    out = {}
    for key, (code, lengths) in experimental.items():
        raw = source(code + ".pdb", "https://files.rcsb.org/download/", args)
        out[key] = pdb_chains(raw, lengths)
    raw = source(model, "https://alphafold.ebi.ac.uk/files/", args)
    out["K356"] = {"chains": mature_chain(raw), "bridges": []}
    destination.write_text(json.dumps(out, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
