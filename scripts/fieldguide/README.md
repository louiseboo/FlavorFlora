# 名录图、份量和样本对照

日常构建直接使用仓库中的数据。`npm ci` 后运行[四项检查](../../CONTRIBUTING.md#如何验证)，无需访问第三方资料库或安装 Python。数据来源、原作者和使用条款见 [SOURCES.md](../../SOURCES.md)。

## 拆出一幅图

图文主题的图册由 [folios](../folios/README.md) 管理。另有两组小图以原始 WebP 串接保存，存放在 `public/roll`。每包至多 160 KiB。`portraits` 的标识以 p 开头，`helpings` 的标识以 r 开头。标识的其余字符为对应图像字节的 SHA-256 前 18 位十六进制数，包名使用同一方法。在线打开某个条目时只需读取对应的包。离线版从 HTML 中按编号读取同一内容。

在项目根目录运行以下命令，把图片和保留署名的 JSON 索引导出到新目录。请保留每幅图的原始许可。

```sh
node scripts/fieldguide/plates.mjs extract .cache/portraits
node scripts/fieldguide/plates.mjs extract .cache/helpings helpings
```

`public/data/portraits.json` 中，`subjects` 以名录使用的学名为键，值依次为图号、所示学名和匹配方式。所示学名与原名相同时可省略。`parents` 列出杂交种可供比较的亲本，`citations` 记录可继续查阅的 GBIF 记录编号。复用的图号见 `plateCredits.json` 和 `credits.json`。份量图按原调查版次和食物编号关联，`helpings.json` 的 `media` 记录文件名、英文标注和份量文字。

[新增馆藏图登记表](specimen-register.json) 中，`records` 每行依次为图版所对的名录学名、GBIF 记录号、数据集编号、原鉴定名称、GBIF 物种名。保留原始异名、分类修订和馆藏编号。`datasets` 依次列收藏数据集、DOI 和数据许可。图片本身的署名与授权仍以 `portraits.json` 对应图号为准。未列摄影者的图标出提供馆藏的机构或数据集，不推定拍摄人。标本可能只展示局部、浸制物或骨骼。

更新前先核对分类地位、部位、照片和具体媒体许可。`media` 中每幅图只保留一次，以引用顺序存放。不要用相同学名推断某一加工部位有食用记录。改动后按下面的顺序重建，删除两份新索引都不再引用的旧包。`npm test` 会检查遗漏、冗余字节和图像边界。

```sh
node scripts/fieldguide/plates.mjs pack .cache/portraits
node scripts/fieldguide/plates.mjs pack .cache/helpings helpings r
python3 scripts/fieldguide/aromatics.py
node tests/fieldguide.mjs
```

## 学名和地区名

- `nomenclature.py wcvp.zip` 读取 2026 年 6 月 WCVP。核对科、种级名称以及可用编号，再将 WCVP 的接受名、异名与原学名并列。
- `vernacular.py DIRECTORY` 使用 OpenCC 的 `t2s`，输入为 TaiCOL_taxon_20261030.zip、WoRMS 的 `worms.json`（以学名为键的原始 AphiaRecord）、市场名称行数组 `tw-134250.json` 和 `tw-24403.json`。市场名称只用于显示与检索，分类地位另查原表。
- `references.py` 用已核对的标识维护食物分类与水产记录。`src/folios/kinship.txt` 每组列出可并读的主题和区分部位、加工状态的短文。海产商品名与市场俗名分开保留。

## 样本与份量

- `portions.py SR.zip` 使用 USDA 原始 SR Legacy JSON 压缩包，以 FDC ID 核对原名和每 100 g 水分，并提取原文单位、数量、克重。没有称量记录时不推算体积或件数。ASA24 图像以 FNDDS 对应版本的单一原料为线索，展示参考份量。图中食物与实验室检验批次分别标注。
- `samples.py` 对比 SR Legacy 和 Foundation Foods，分开标记英文名称完全相同及仅标点或大小写差异的记录。任一名称匹配都不替代 FDC ID。再以 [USDA 食品编号 NDB](../pantry/README.md#按样本重建成分细读) 比较，查出名称写法不同或改名的同号记录。同号样本在同一主题内可切换，仍分别显示两份结果。大陆原站样品链接见 `src/folios/mainland.json`。主题、监管分类与检验样品分开计数。
- 核对时可打开[干香菜叶](https://louiseboo.github.io/FlavorFlora/#folio/C79/food/170921)，按 100 克与鲜叶比较，再分别看一茶匙干叶和四分之一杯鲜叶的原表克重。[地区对照](https://louiseboo.github.io/FlavorFlora/#regions)能检索内地、台湾地区和美国的样本原名。

## 成分与结构

`duke.py` 使用 USDA Dr. Duke 植物化学原始资料和本目录的部位、化合物对照。只给有部位记录的条目标注检出成分。`associations.json` 是另行核对的主题文献关联。`structures.py` 使用 RDKit 和本地 PubChem 数据，核对 CID、分子式和结构。输入目录读取 `flavor-code.json`、`flavor-chem.json`、`ins-code.json` 和 `ins-chem.json`，分别取自 FEMA、INS 的 PUG View 标注及对应的 PUG REST 结构字段。新增主题成分应核对同分异构体和所研究的部位，避免由气味词倒推分子。

`natural.txt` 按 GB 2760 表 B.2 的代号选取原料参考图、结构式或工艺示意。照片用主题与图像标识定位，`aromatics.py` 校验原名和图号，并同步正向与反向链接。整理完毕须复核 [N005](https://louiseboo.github.io/FlavorFlora/#atlas/gb?q=N005) 和 [N229](https://louiseboo.github.io/FlavorFlora/#atlas/gb?q=N229) 仍指向不同原料。
