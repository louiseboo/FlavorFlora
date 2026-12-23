# 资料复核与重建

网站直接读取仓库中的数据。`npm test`、`npm run build` 和两项浏览器验收无需重新下载这里的资料。`src/pantry.js` 定义七个主题的筛选口径，`src/atlas.js` 在运行时将食品法典的两个文件合成一个可查的资料库。详情、收藏与离线版共用这些数据。

## 每次更新中国食药物质目录时

1. 从[国家卫生健康委食品司](https://www.nhc.gov.cn/sps/)和[市场监管总局](https://www.samr.gov.cn/)查找新的正式公告、附件、勘误及废止文件。核实生效时间，分开处理征求意见、试点、保健食品原料和新食品原料。
2. 从项目根目录执行 `python scripts/check-medicine.py`。它逐份下载[快照](../../src/regulations.json)所列的四批文件、附件、管理规定及总数答复，逐行核对名称、基原、学名、科、部位和干品限量。脚本只校验已知文件，发现新公告仍需主动查阅发布机关。中国目录采用原文列名，别名只用于检索。
3. 复核每批限制、解读与人群提示。生物举例在 `src/origins.txt`，与法规快照分开。调整快照和测试时一并更新来源、实际核对日及文件顺序，绝不补写原文未列的基原和部位。
4. `npm run build` 同时为静态站和离线文件生成 [CSV](https://louiseboo.github.io/FlavorFlora/data/food-medicine-cn.csv)。无论当前筛选条件如何，都导出整份国家目录。空项不能解释为无使用限制。网页的公告解读与官方附件字段分列。

## 其他索引

以下脚本以 Python 3.12 测试。使用独立环境安装 `requests beautifulsoup4 lxml pymupdf openpyxl`。从根目录运行，避免启用 Python 优化模式。将下列公开文件放入 `.cache/sources/`，按表中名称保存。下载校验不符时，先查原件版本和版面是否变化。

| 文件 | 依据 | 核对内容 |
| --- | --- | --- |
| `gb2760.pdf` | [GB 2760—2024](https://gdgrain.gd.gov.cn/attachment/0/561/561845/4506199.pdf) | 表 A.1 等按组或序号计。B.2 与 B.3 区分天然、合成食品用香料，C.1 至 C.3 是加工助剂等。 |
| `gb2763.pdf` | [三部门公告](https://nyncw.sh.gov.cn/ncpaqnybz/20260814/4f267e467b904868a83fd68fe239f661.html)及[表 A.1 中文副本](https://agendapesticidas.asoex.cl/archivos/ENLACES/GB2763-2026ckj.pdf) | 副本与[农业部门发布文件](http://www.aqsc.agri.cn/zlbz/bzgg/202602/P020260225608246362644.pdf)的第 413–416 页产生相同索引。只取食品举例，跳过药用植物组。 |
| `cnsrc0.pdf` | [GB 14880—2012](https://www.nhc.gov.cn/sps/c100088/201203/100839a08ca743c298c6fcf9c7373680/files/1732844486534_52257.pdf) | B.1、C.1、C.2 中的名称和化合物来源。特殊膳食用食品单独标注。 |
| `cnsrc1.pdf` | [2022 年第 4 号公告附件 1](https://www.nhc.gov.cn/sps/c100088/202208/4040243c8bb04d389bc7f9d51963a8c2/files/1734002774074_98813.pdf) | 菌种中英文名称变更索引。不推断特定菌株或婴幼儿食品适用性。 |
| `foundation.zip` | [USDA Foundation Foods](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_foundation_food_json_2026-10-29.zip) | 样本号、原名、10 个营养字段和能量计算口径。 |
| `mext.xlsx` | [日本文部科学省成分表](https://www.mext.go.jp/content/20260327-mxt_kagsei-mext-000029402_02.xlsx) | 日本食品標準成分表（八訂）増補2023年から引用。2026 年 3 月勘误版，保留微量、未测和推定标记。 |
| `CXA_004e.pdf` | [FAO / WHO 分类文件](https://codex.fao.org/restapi/searchstandard/CXA_004e.pdf?lang=en&id=39) | CXA 4-1989，2026 年出版。通过左侧编码、页码和分组定位。原文件为 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)。 |

```sh
python scripts/pantry/gb.py .cache/sources/gb2760.pdf
python scripts/pantry/china.py .cache/sources
python scripts/pantry/composition.py .cache/sources/foundation.zip .cache/sources/mext.xlsx
python scripts/pantry/notices.py .cache/sources
python scripts/pantry/check-codex.py
python scripts/pantry/cxa.py .cache/sources/CXA_004e.pdf
```

- `notices.py` 从 [20 份公告及附件的链接](notices.json)下载原料与添加剂的附件，核对名称和页码。`updates.txt` 保留后续公告逐批核查的名称。调整事项不与同名的早期公告合并。公告中的食品相关产品没有计入。
- `check-codex.py` 用官方商品目录核对在线库选录的 1,510 个来源标识、英文名、代码和组别。原始库里也有动物饲料、非食用副产物、海洋哺乳动物等，未全部选录。可传入保存的公开网页文件离线复核。
- `cxa.py` 将分类文件与在线库按代码交叉查找。第 7–126 页左栏的植物源初级商品条目含食用菌。去掉以 Group 或 Subgroup 开头的标题后，439 个位置的编码已能在在线索引中找到，补充 684 个位置。另选录 362 条动物来源及加工品记录。相同代码在不同页可指向不同条目，如 FC 2212。仅凭同码不能判断物种或食品等同。`cxa-names.txt` 里的中文检索词由本项目整理。`ref` 项仅供查名，不投放到主题列表。其余项目也不构成食用建议。
- `en.txt`、`ja.txt` 及两个 `-parts.txt` 文件提供检索提示。食物成分保留样品粒度。按蛋白质排序时，不将未知、未测或微量当作零。
- [厨房笔记](../../public/data/guide.json)每行按标识、分组、题名、检索词、关联学名、形态、观察排列。印度香料局和中国调味名称按各自来源索引。调味商品对照不改变中国食药物质名单。分项参考见 [guide-sources.json](../../src/guide-sources.json)，三列依次为以空格分隔的笔记标识、来源链接、阅读标题。未单列的沿用相应类别的主题阅读。

完整许可和来源见 [SOURCES.md](../../SOURCES.md)。每次变更后依次运行 `npm test`、`npm run build`、`npm run verify`、`npm run verify:a11y`。

## 按样本重建成分细读

把下面七个原始文件放入同一目录。从项目根目录运行 `python scripts/pantry/molecules.py .cache/sources/chemistry`，最后的参数按下载位置调整。需要 Python 3.12 和 openpyxl。脚本先校验 SHA-256，再与站内食品编号、原文品名逐项比对。遇到已更新的源文件要先核查版本、列名和单位，再更新散列与对应测试。

| 保存名 | 原件 |
| --- | --- |
| `sr_legacy_food_json_2018-04.zip` | [USDA SR Legacy 2018](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_json_2018-04.zip) |
| `foundation_food_json_2026-10-29.zip` | [USDA Foundation Foods 2026-10-29](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_foundation_food_json_2026-10-29.zip) |
| `tw.csv` | [食品營養成分資料集](https://data.gov.tw/dataset/8543)的原始 ZIP 文件，内部为 `20_2.csv`。沿用项目原有文件名，请勿先解压 |
| `04.xlsx` | [氨基酸成分表第 1 表](https://www.mext.go.jp/content/20260327-mxt_kagsei-mext-000029402_04.xlsx) |
| `09.xlsx` | [脂肪酸成分表第 1 表](https://www.mext.go.jp/content/20260327-mxt_kagsei-mext-000029402_09.xlsx) |
| `13.xlsx` | [碳水化合物成分表](https://www.mext.go.jp/content/20260327-mxt_kagsei-mext-000029402_13.xlsx) |
| `15.xlsx` | [有机酸成分表](https://www.mext.go.jp/content/20260327-mxt_kagsei-mext-000029402_15.xlsx) |

[日本食品標準成分表（八訂）増補2023年から引用](https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html)。氨基酸表中的 05038、05039、09048 不在主表中，不向近似食品移植数值。台湾地区资料按整合编号和原始样品名称核对。美方原始表的 FDC ID 指一份记录，NDB 指食品，历史库与基础库共 212 组同号记录。两份表的分析项、单位或采样方式可能有变化。详见 [USDA 说明](https://fdc.nal.usda.gov/help/)。

脚本更新 `public/data/chemistry-*.json`、`src/folios/chemistry-missing.json` 和 `src/folios/us-reference.json`。四份报告均以每 100 克为基准。美国旧库、美国基础库、台湾地区、日本分别有 7,363、280、2,208、2,260 个样本列出所选成分，共 332,503 个值。列定义含分组、名称、单位和原表字段。每个样本按“列号、数值原文、推算标记”连续存放。美国有些 0 值为假定值或推算值，保留方法说明。空项不补零，微量、括号估计值和实列的 0 分别显示。糖酸组成和氨基酸总量不作为感官打分。

`node scripts/folios/coverage.mjs` 同时生成 `public/data/foodLabels.json`。中文短名和状态取自已经核对的图文主题样本。尚未整理的行显示原表名称。使用 `npm test` 验证样本编号和图文关联，`npm run verify` 另测联网与离线版中的选择、原表检索及缺项表现。


## 样品水分

用 `python scripts/pantry/water.py DIR` 从同版数据重建 `src/folios/water.json`。DIR 内放 `sr_legacy_food_json_2018-04.zip`、`foundation_food_json_2026-10-29.zip`、`tw.csv`（保留下载的压缩文件）与 `mextJP.xlsx`（上文日本主表）。脚本核对四份原件的 SHA-256、来源、样品名称、单位及美国历史库的分量表。日本表保留推定值与微量。六个商品名的成分图可再用 `node scripts/folios/assay-plates.mjs` 绘制。
