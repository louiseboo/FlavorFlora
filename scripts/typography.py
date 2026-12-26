"""Regenerate the optional display-font subsets. Not required by npm run build.

Run python3 scripts/typography.py after installing fonttools[woff].
The original files are downloaded once, checked and cached. All browser assets
remain local. Do not use these subsets as the body font for arbitrary text.
"""
from pathlib import Path
from hashlib import sha256
from urllib.request import urlopen
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from sys import argv
from zipfile import ZipFile
from io import BytesIO
import json
import re

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(argv[1]) if len(argv) > 1 else ROOT / ".cache/fonts"
FONTS = ROOT / "public/fonts"
G = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
C = G + "cormorantgaramond/CormorantGaramond"
SONG = (G+"notoserifsc/NotoSerifSC%5Bwght%5D.ttf", "050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9")
SOURCES = [
    ("jpsans", G+"notosansjp/NotoSansJP%5Bwght%5D.ttf", "c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f", {"wght": (400, 680)}),
    ("jpbook", G+"notoserifjp/NotoSerifJP%5Bwght%5D.ttf", "2fd527ba12b6a44ec30d796d633360da0aeba6c5d4af1304ce12bb4dc15a7dfc", {"wght": (400, 680)}),
    ("krsans", G+"notosanskr/NotoSansKR%5Bwght%5D.ttf", "194018e6b2b293a7964f037b25c0249ce1418bc9ab3c971060a03aa57861e252", {"wght": (400, 680)}),
    ("krbook", G+"notoserifkr/NotoSerifKR%5Bwght%5D.ttf", "11f8d5de6f1b79195efba3828aaa2ec95c1178f5ae976fb23c8d53250a9938f3", {"wght": (400, 680)}),
    ("leaf", "https://github.com/TrionesType/zhuque/releases/download/v0.212/ZhuqueFangsong-v0.212.zip", "558c62730844fe54ba220146ed62f859d4e2880188d92d985f8921c6e3743bc4", 400),
    ("sans", G+"notosanssc/NotoSansSC%5Bwght%5D.ttf", "a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da", {"wght": (400, 700)}),
    ("press", G+"fraunces/Fraunces%5BSOFT%2CWONK%2Copsz%2Cwght%5D.ttf", "177ff6c0f14e5550a3c624247cd1189611d4eb65d000b14944c63d967958abbb", {"wght":535,"SOFT":15,"WONK":0,"opsz":82}),
    ("book", *SONG, {"wght":(420,680)}),
    ("serif", *SONG, 645),
    ("ink", "https://raw.githubusercontent.com/lxgw/LxgwWenKai/main/fonts/TTF/LXGWWenKai-Medium.ttf", "f4b8a34d1f838fe411540cb7c97b1c384ac9738a876c4104500bc42508b2312a", 500),
    ("corm", C+"%5Bwght%5D.ttf", "b20b7d9626dd956b2c5e558692ad328b1f19e3275e2782db4fa07670d83f35e0", 600),
    ("italic", C+"-Italic%5Bwght%5D.ttf", "0f48ea6abb2084537854f7174c470991a463b13036309e3b50a81511611c530d", 600)
]
# Limit the CJK set to the masthead, chapter headings and short editorial notes.
titles = """食趣园食物的前世今生探索食材写给爱问为什么的大人和孩子认识餐桌上每一口
懂得吃也是一种高级审美全球名录风味实验室种子天平标本桌我的收藏猜猜我是谁
今天想尝什么味道一封信卷首语资料与延伸阅读食用部位香气分子档案对比风味轮
从一粒种子开始到一张餐桌关于厨房里的问题一个人的小小博物馆看一看放大镜下
风味搭档种子与繁殖上菜了地里的颜色根茎果实图鉴试一试植物时间线
为什么香菜叶和芫荽籽闻起来不像同一株两种香气把好奇心带上餐桌
食物的味道是一门学问食品研发产品卡给大人，也给孩子的食物图鉴。？
食品与设计作品集可食用博物志菜单与配料拆解一杯咖啡的剖面
风味分子谁的种子更重让孩子问倒大人每一口都有来历从香菜开始
食材风味张详卡幅实拍图与图版组标本种一桌故事深夜厨房里
餐桌边的自然课风味实验室里的天平给好奇的你
，。！？「」『』《》、·（）—"""
for row in (ROOT/"src/entries.txt").read_text().splitlines():
    titles += row.split("|")[0]
latin = set(range(32, 384)) | set(map(ord, "–—·’‘”“×°→↗•№"))
zh = {ord(c) for c in titles if ord(c) > 255}

# Journal headings and articles share a single, locally served range of Song weights.
copy = "".join(p.read_text() for p in sorted((ROOT/"src").glob("*.js")))
copy += (ROOT/"src/entries.txt").read_text() + (ROOT/"src/molecules.json").read_text()
copy += (ROOT/"scripts/cover.mjs").read_text()
copy += (ROOT/"public/data/guide.json").read_text() + (ROOT/"src/regulations.json").read_text()
book = zh | {ord(c) for c in re.findall(r"[、-〿一-鿿！-～]", copy)}


# Include every folio name. UI text and titles must share CJK punctuation,
# accented Latin and lining figures even in a file opened without the network.
index = json.loads((ROOT/"src/folios/index.json").read_text())
typecopy = copy + "".join("".join(row[1:5])+"".join(row[8]+row[11]+row[12]) for row in index)
for file in ("src/folios/kinship.txt","src/folios/names.txt","public/data/dossiers.json"):
    typecopy += (ROOT/file).read_text()
alphabets = book | latin | set(range(384, 591)) | set(map(ord, "→↘↗–—°·±×μ²³%①②③④⑤⑥﹔“”‘’℃₀₁₂₃₄₅₆₇₈₉"))
alphabets |= {ord(c) for c in set(typecopy) if 0x2000 <= ord(c) < 0xA000 or 0xFF00 <= ord(c) < 0xFFF0}
# The language editions use the same Latin faces and numerals. Limit the
# regional Noto faces to scripts and punctuation in the actual translations.
def edition_chars(column):
    letters = set("日本語한국어、。〈〉「」『』【】・（）！？：〜々ー")
    for file in (ROOT / "src/i18n").glob("*.txt"):
        for row in file.read_text().splitlines():
            if row and not row.startswith("# "):
                letters.update(row.split("|")[column])
    for file in (ROOT / "src/i18n").glob("*.js"):
        letters.update(file.read_text())
    return {ord(c) for c in letters if 0x3000 <= ord(c) <= 0x30ff
            or 0xff01 <= ord(c) <= 0xffef
            or (column == 3 and 0x3400 <= ord(c) <= 0x9fff)
            or (column == 2 and 0xac00 <= ord(c) <= 0xd7af)}

def generate(key, url, digest, weight):
    # The previous static and new variable Song subsets use the same source.
    origin = CACHE / ("serif.ttf" if url == SONG[0] else key + ".ttf")
    if not origin.exists():
        with urlopen(url, timeout=90) as response:
            content = response.read()
            if key == "leaf":
                content = ZipFile(BytesIO(content)).read("ZhuqueFangsong-Regular.ttf")
            origin.write_bytes(content)
    if sha256(origin.read_bytes()).hexdigest() != digest:
        raise ValueError("Upstream font changed. Check the version and license: "+origin.name)
    font = TTFont(origin, recalcTimestamp=False)
    opt = subset.Options()
    opt.layout_features = ["kern","liga","clig","locl","mark","mkmk"]
    opt.name_IDs = [0,1,2,3,4,5,6,13,14,16,17]
    if key in ("leaf", "sans"):
        opt.layout_features += ["tnum","lnum","pnum","onum","case","ccmp"]
    opt.hinting = False
    sub = subset.Subsetter(options=opt)
    characters = {"leaf": alphabets, "sans": alphabets, "book": book, "serif": zh, "ink": zh}.get(key, latin)
    if key[:2] in ("jp", "kr"):
        characters = edition_chars(3 if key[:2] == "jp" else 2)
    sub.populate(unicodes=characters)
    sub.subset(font)
    if "fvar" in font:
        instantiateVariableFont(font, weight if isinstance(weight, dict) else {"wght":weight}, inplace=True)
    # Create independent names for the modified versions; keep copyright & OFL.
    family = "FlavorFlora "+key.capitalize()
    for record in font["name"].names:
        value = {1:family,2:"Regular",3:family+" Web Subset",4:family,
                 6:family.replace(" ","-"),16:family,17:"Regular"}.get(record.nameID)
        if value:
            record.string = value.encode(record.getEncoding())
    font.flavor = "woff2"
    out = FONTS / (key + ".woff2")
    font.save(out)
    print(out.name, len(font.getBestCmap()), "characters,", out.stat().st_size, "bytes")

if __name__ == "__main__":
    CACHE.mkdir(parents=True, exist_ok=True)
    for src in SOURCES:
        if len(argv) < 3 or src[0] in argv[2:]:
            generate(*src)
