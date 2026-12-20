# 资料、署名与许可 · Sources and credits

[MIT](LICENSE) 适用于本项目原创的应用代码、构建脚本与开发文档。数据、食材文稿、图片、品牌图形、字体及第三方素材不随代码改授 MIT 许可。复制单项素材前，请按下表核对出处和许可。网页及离线版页脚的「资料来源」也提供原始链接。

The MIT license covers original software and developer documentation. Data, editorial content, artwork, photographs, fonts and third-party assets are separate. Keep the original credits and applicable licenses when redistributing materials. A work with a ShareAlike license retains its individual license here.

## 图片与说明

- 首页、仓库封面与链接预览使用 Laila Pozzo 拍摄的西西里柠檬。`public/journal/` 下的 [枝头的柠檬](https://commons.wikimedia.org/wiki/File:Limone_di_Siracusa_IGP_3.jpg)、[采摘篮](https://commons.wikimedia.org/wiki/File:Limone_di_Siracusa_IGP_4.jpg)、[果园](https://commons.wikimedia.org/wiki/File:Limone_di_Siracusa_IGP_8.png) 均为 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。网页图像缩放并转为 WebP，版面按需裁切。仓库封面和链接预览另有文字排版，导出为 PNG。特写《柠檬皮》的横切面摄影见详卡图源 `37-g3`。
- [图鉴封面索引](src/portraits.js) 从每种食材原有的相册中选取一张照片。详情默认展示同一张照片和出处。

- [详卡图片索引](src/photos.json) 对应 `public/photos/<编号>.webp`。365 张照片与图版来自 Wikimedia Commons。每行依次为用途、文件名、作者、许可名称、许可链接、原文件页面。
- [名录图片索引](public/data/credits.json) 对应 `public/botany/<编号>.webp`。共 2,326 张缩略图。每行依次为标题、作者、许可名称、许可链接、原始页面。来自 Wikimedia Commons 及 [GBIF 收录的 iNaturalist 研究级观测](https://doi.org/10.15468/ab3s5x)。观察资料按学名关联，未逐一鉴定。
- 上述文件按比例缩小并转换为 WebP。各自适用索引中的许可版本，包括 CC BY、CC BY-SA、CC0 及公有领域标注。CC BY-SA 图片的转换版沿用各自的相同许可。
- `public/art/` 的食材与叶片观察示意图由 AI 生成。中文详卡和观察笔记由 AI 辅助编写，感官词、风味联想和搭配属于定性描述。图片间没有统一比例，不能用于鉴定。
- [风味分子](src/molecule.js) 的化合物标识、分子式和结构信息取自 [PubChem](https://pubchem.ncbi.nlm.nih.gov/)，按 CID 链接原条目。二维图由 [RDKit](https://www.rdkit.org/) 绘制。关联举例不代表实测浓度。

## 八个名录

八个索引合计 62,552 条记录。原始资料的分类口径与覆盖范围不同，学名、俗名和食用形式存在交叉。地区名和部分字段经简体中文整理。

| 名录 | 记录 | 来源与整理方式 |
| --- | ---: | --- |
| 作物 | 2,813 | Davy 等的 [SAGHAS](https://doi.org/10.23708/LK5VUI) 与 van Zonneveld 等的 [Global Vegetable Species](https://doi.org/10.6084/m9.figshare.30556073.v1)，均为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。按学名合并，整理用途与分类。 |
| 食用植物 | 26,622 | Diazgranados 等，[World Checklist of Food Plants 2026 v3](https://doi.org/10.6084/m9.figshare.31441615.v3)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。提取分类、生活型、用途、分布与食用记录文献。 |
| 中文成分 | 2,213 | 台湾卫生福利部食品药物管理署[食品营养成分资料集](https://data.gov.tw/dataset/8543)，按样品编号整理俗名和营养字段并转为简体。[政府资料开放授权条款第 1 版](https://data.gov.tw/license) |
| 美国成分 | 7,793 | [USDA FoodData Central](https://fdc.nal.usda.gov/)，SR Legacy 2018。取每 100 克可食部分的记录与营养字段。 |
| 水产 | 2,129 | [FDA Seafood List](https://hfpappexternal.fda.gov/scripts/fdcc/index.cfm?set=SeafoodList)。保留英文名称和原有限制标记，按学名匹配中文检索名。 |
| 食物分类 | 20,149 | [FoodOn](https://foodon.org/) 的食物材料分支，2026-09-20，CC BY 4.0。取名称、标识和显式分类关系。 |
| 辅料 | 727 | [Open Food Facts](https://static.openfoodfacts.org/data/taxonomies/additives.json) 的 E 编码、类别、名称与功能，部分名称取自 Wikidata。[下载单独的改编数据库](public/data/additives.json)，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 继续提供。 |
| 中国食药物质 | 106 | 按[原文件索引](src/data.js)中的 2002、2019、2023、2024 年四份公告及附件整理。2002 年条目只录名称，后续部分条目有基原和部位说明。 |

[Wikidata 标签](https://www.wikidata.org/wiki/Wikidata:Licensing) 为 CC0。[iNaturalist 俗名索引](https://www.inaturalist.org/taxa/inaturalist-taxonomy.dwca.zip) 用于辅助检索。保留各来源的分类差异。

## 种子、植物性状与分布

- Roeland Kindt（2025）整理的 [Seed Information Database 名录](https://doi.org/10.5281/zenodo.15055069)，CC BY 4.0。按唯一同名记录建立 9,956 条链接。
- SER、INSR 与英国皇家植物园邱园的 [Seed Information Database](https://ser-sid.org/about)，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。141 份种子资料快照，按[称量对象](https://ser-sid.org/definitions/seed-weights)整理可用的中位数、范围、记录数和贮藏信息。天平用样本数据换算，果皮、种子、批次与含水量都会影响结果。
- 896 种植物的观测性状来自 SAGHAS 转录的 [Joswig 等（2022）](https://doi.org/10.1038/s41559-021-01616-8)生态区观测汇总，未采用估算补值。
- [Flora Codex, LLC](https://github.com/floracodex/wgsrpd-geojson/releases/tag/v1.0.0) 的植物地理区边界，CC BY 4.0，基于 [TDWG WGSRPD](https://www.tdwg.org/standards/wgsrpd/) 与 [Natural Earth](https://www.naturalearthdata.com/)。项目对边界做了简化、投影和小岛标点，以 367 个区码关联分布。地理分布、驯化地点与当代产区分别解读。

## 字体和图标

中文标题与特写正文使用 [Noto Serif SC](public/licenses/NotoSerifSC.txt)。刊名、英文题签与图版编号使用 [Fraunces](public/licenses/Fraunces.txt)。[子集脚本](scripts/typography.py) 提取字形并为子集重新命名，中文保留 420 至 680 的可变字重。两套字体均随网站和离线文件提供。界面和资料表格优先使用系统字体。

早期版面使用的[霞鹜文楷](public/licenses/LXGWWenKai.txt)、[Cormorant Garamond](public/licenses/Cormorant.txt)、[Noto Sans SC](public/licenses/NotoSansSC.txt) 与 [Fredoka](public/licenses/Fredoka.txt) 仍保留在仓库中。各字体遵循 SIL Open Font License 1.1。界面图标使用 [Lucide](public/licenses/Lucide.txt)。

## 如何纠错

发现记录、署名或许可有误，请[提交来源与具体条目](https://github.com/louiseboo/FlavorFlora/issues/new/choose)。食物名称、历史记录和图片本身不足以判断能否食用，更不能替代医学、野外采食或法规判断。
