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
import re

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(argv[1]) if len(argv) > 1 else ROOT / ".cache/fonts"
FONTS = ROOT / "public/fonts"
G = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
C = G + "cormorantgaramond/CormorantGaramond"
SONG = (G+"notoserifsc/NotoSerifSC%5Bwght%5D.ttf", "050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9")
SOURCES = [
    ("press", G+"fraunces/Fraunces%5BSOFT%2CWONK%2Copsz%2Cwght%5D.ttf", "177ff6c0f14e5550a3c624247cd1189611d4eb65d000b14944c63d967958abbb", {"wght":535,"SOFT":15,"WONK":0,"opsz":82}),
    ("book", *SONG, {"wght":(420,680)}),
    ("serif", *SONG, 645),
    ("ink", "https://raw.githubusercontent.com/lxgw/LxgwWenKai/main/fonts/TTF/LXGWWenKai-Medium.ttf", "f4b8a34d1f838fe411540cb7c97b1c384ac9738a876c4104500bc42508b2312a", 500),
    ("corm", C+"%5Bwght%5D.ttf", "b20b7d9626dd956b2c5e558692ad328b1f19e3275e2782db4fa07670d83f35e0", 600),
    ("italic", C+"-Italic%5Bwght%5D.ttf", "0f48ea6abb2084537854f7174c470991a463b13036309e3b50a81511611c530d", 600)
]
# Limit the CJK set to the masthead, chapter headings and short editorial notes.
titles = """食趣园食物的前世今生探索食材写给爱问为什么的大人和孩子认识餐桌上每一口
懂得吃是一种高级审美全球名录风味实验室种子天平标本桌我的收藏猜猜我是谁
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


def generate(key, url, digest, weight):
    # The previous static and new variable Song subsets use the same source.
    origin = CACHE / ("serif.ttf" if url == SONG[0] else key + ".ttf")
    if not origin.exists():
        with urlopen(url, timeout=90) as response:
            origin.write_bytes(response.read())
    if sha256(origin.read_bytes()).hexdigest() != digest:
        raise ValueError("Upstream font changed. Check the version and license: "+origin.name)
    font = TTFont(origin, recalcTimestamp=False)
    opt = subset.Options()
    opt.layout_features = ["kern","liga","clig","locl","mark","mkmk"]
    opt.name_IDs = [0,1,2,3,4,5,6,13,14,16,17]
    opt.hinting = False
    sub = subset.Subsetter(options=opt)
    characters = {"book": book, "serif": zh, "ink": zh}.get(key, latin)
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
