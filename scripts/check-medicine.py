"""Recheck the pinned national food-medicine sources. Requires requests, bs4 and pymupdf.

Run from the project root. A successful run checks this snapshot, not future
announcements. New notices and amendments always require editorial review.
"""
import argparse
import json
import re
from pathlib import Path

import pymupdf
import requests
from bs4 import BeautifulSoup

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--cache", type=Path, help="use a local folder of previously fetched public documents")
opts = parser.parse_args()
snapshot = json.loads(Path("src/regulations.json").read_text(encoding="utf8"))


def require(condition, why):
    if not condition:
        raise ValueError(why)


def read(name, url):
    file = opts.cache / name if opts.cache else None
    if file and file.exists():
        content = file.read_bytes()
        require((opts.cache / (name + ".url")).read_text().strip() == url.split("#")[0], name)
    else:
        response = requests.get(url.split("#")[0], timeout=45, headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0 Safari/537.36"})
        response.raise_for_status()
        content = response.content
    if content.startswith(b"%PDF"):
        with pymupdf.open(stream=content, filetype="pdf") as doc:
            text = "".join(page.get_text() for page in doc)
    else:
        text = BeautifulSoup(content.decode("utf8"), "html.parser").get_text()
    return re.sub(r"\s+", "", text)


summary = read("samr", snapshot["countSource"])
management = read("m2021", snapshot["management"])
require("对目录实施动态管理" in management and "不得声称具有保健功能" in management, "management")
total = len(snapshot["entries"])
require(f"将目录拓展至{total}种物质" in summary, "SAMR count")
for source in snapshot["documents"]:
    year = source["year"]
    group = [r for r in snapshot["entries"] if r["year"] == year]
    doc = read("m" + year[2:], source["link"])
    notice = doc if source["announcement"] == source["link"] else read("ind" + year, source["announcement"])
    names = "、".join(r["name"] for r in group)
    if year == "2002":
        original = re.search(r"附件1既是食品又是药品的物品名单（按笔划顺序排列）(.*?)。附件2", doc)
        require(original and original[1] == names, "attachment 1 only")
        require(all("part" not in r for r in group), "do not impute official parts")
    else:
        require("现将" + names + "等" + str(len(group)) + "种物质纳入" in notice, year + " list")
        if year == "2019":
            require(doc.count("仅作为香辛料和调味品") >= 7, "spice-only restriction")
        # Verify field values against the correct row, never the PDF as a whole.
        positions = []
        for r in group:
            pattern = r["name"] + r["from"].split("、")[0] + r["latin"].split(" ")[0]
            start = doc.find(pattern, positions[-1] + 1 if positions else 0)
            require(start >= 0, pattern)
            positions.append(start)
        for i, r in enumerate(group):
            start = positions[i]
            row = doc[start:positions[i+1] if i+1 < len(group) else None]
            require(r["family"] + r["part"] in row, r["name"] + " family, part")
            for v in r["from"].split("、"):
                require(v in row, v)
            for v in r["latin"].split("、"):
                require(all(t in row for t in v.split()), v)
            if year in ("2023", "2024"):
                limits = re.findall(r"(Pb|Cd|As|Hg|SO2)）≤([.\d]+)", row)
                require([p for p, _ in limits] == ["Pb", "Cd", "As", "Hg", "SO2"][:len(limits)]
                        and len(limits) in (4, 5), r["name"])
                require([v for _, v in limits] == r["limits"], r["name"] + " dry limits")
    print(year, "verified", len(group))
print(f"{total} entries checked against the four source documents and the SAMR response.")
