"""Rebuild optional external voucher links. DATA.GOV.HK records only, no photos."""
import sys, json, urllib.request
from pathlib import Path

URL = "https://www.cmherbarium.gov.hk/api/public/file/downloadByMimeType?mimeType=chs.json"
cards = json.loads(Path("src/folios/index.json").read_text())
source = json.load(open(sys.argv[1]) if len(sys.argv) == 2 else urllib.request.urlopen(URL, timeout=60))
assert source["count"] == len(source["data"])
# A herbarium name can differ from the current accepted name. Retain its spelling
# and original organ. Never match material by a common name or a genus alone.
also = {
    # Local herbarium usage for Rougui follows the Flora of China treatment.
    # Do not transfer this local equivalence to taxonomic or scientific search.
    "C76": "Cinnamomum cassia", "G61": "Alpinia katsumadai",
    "M5": "Dioscorea opposita", "M55": "Platycodon grandiflorum",
    "M63": "Chrysanthemum morifolium", "M90": "Amomum tsao-ko",
    "C62": "Amomum villosum", "C312": "Amomum compactum",
    "C303": "Aucklandia lappa", "C206": "Panax quinquefolium",
    "M105": "Citrus grandis", "M72": "Sophora japonica", "M73": "Sophora japonica"
}
# A material code is allowed only for the same part. For other organs just
# list a plant sheet, not a specimen of a different medicinal preparation.
materials = """C205=10 M102=13 M99=17 M103=196 M94=217 R218=283 M54=322
M14=367 M97=369,601 M95=385 X236=392,393 M87=401 M61=545 M41=546
C226=595 C225=597 M100=613 M93=631 C280=650 C176=674 M66=675 C80=682
C162=691 R44=694 M51=704 M24=707 C106=708 M4=724 M44=733 M15=735,769
C218=737 M104=738 M39=744 M81=748 C91=749 C99=750 C328=755 X160=784
C82=3433 C254=3479 M77=3491 C238=3561,3562 N3=3565 M56=3587 M85=3601
M98=4208 M13=6702 C206=177 M105=303 M90=326 C312=335 M55=396 C303=400
M5=729 M63=736 C62=753 C76=3449 G61=3591 B25=687,688 B476=717"""
allowed = {k: list(map(int, values.split(","))) for k, values in (item.split("=") for item in materials.split())}
output = {}
for k, label, en, sci, *others in cards:
    if not sci:
        continue
    for row in source["data"]:
        code = row["gcmtiCode"]
        botany = code.startswith("GB")
        name = "%s %s" % (row["scientificNameGenus"], row["specificEpithet"])
        if name not in (sci, also.get(k)):
            continue
        if not botany and int(code[2:9]) not in allowed.get(k, []):
            continue
        vernacular = row["chineseName"].strip()
        locality = row["origin"].strip()
        if not (vernacular and locality):
            continue
        output.setdefault(k, []).append([code, vernacular, row["medicinalPart"] if not botany else "",
                                          name, row.get("infraspeciesEpithet", ""), locality])
for k, codes in allowed.items():
    assert sorted(int(v[0][2:9]) for v in output[k] if v[0].startswith("GA")) == codes, k
Path("src/folios/vouchers.json").write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":"))+"\n")
print(len(output), "topics,", len({s[0] for rows in output.values() for s in rows}), "specimens")
