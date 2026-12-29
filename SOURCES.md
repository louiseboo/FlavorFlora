# 资料、署名与许可 · Sources and credits

[MIT](LICENSE) 适用于本项目原创的应用代码、构建脚本与开发文档。数据、食材文稿、图片、品牌图形、字体及第三方素材不随代码改授 MIT 许可。复制单项素材前，请按下表核对出处和许可。网页及离线版页脚的「资料来源」也提供原始链接。

The MIT license covers original software and developer documentation. Data, editorial content, artwork, photographs, fonts and third-party assets are separate. Keep the original credits and applicable licenses when redistributing materials. A work with a ShareAlike license retains its individual license here.

本版从香草、香辛料和蔬菜出发，另收水果、谷豆、菌藻和厨房辅料。下表数量均为本版选录记录数。排除动物来源条目及含相关配料的混合样本，保留植物样本的蛋白质等营养数据。图鉴按来源记录整理，不能用于判定商品是否纯素或排除过敏原。

## 跨地区名称与样本

[四语食材表](docs/ingredients.csv)由[导出脚本](scripts/kitchen-index.mjs)按[图鉴主题](src/folios/index.json)和[四语名称](src/i18n/plants.txt)编排。[检索词](src/i18n/search.json)还包含部位、加工品、商品名和其他写法，不能互作译名或用作鉴定依据。多原料制品可能没有对应的单一学名。部位、形态及关键词供查阅，包含研究与风险提示。使用条件以各来源说明为准。

[辨名实例](src/folios/species-cases.json)以 USDA 食物编号指向原表，依次比对原名、学名、取材部位和加工状态。同一物种的叶、种子或汁液可在一页并读，能量等成分值随所选样本切换。地域俗名不足以认定物种。来源间有矛盾时保留原记录和辨识说明。旧版样本链接按[原主题、资料库与编号](src/folios/previous.json)查找新页。

[各地对照入口](src/folios/case-links.json)用一组美国样本中的第一个 FDC 编号定位实例，再按地区表和样本编号打开原记录。大陆的链接指向中国疾控中心原页，需要联网。对照组也会收入名称相似但物种或配方不同的例子，不能把同组视作成分相同。

[局部对照](src/folios/closeups.json)在同一幅资料图上记录两处矩形范围。原图保留比例尺和字母标记。两处可以有不同的放大倍数，不能用显示尺寸推断实物大小。

## 图版中的细节与食材的形态

- [芦苇的籽实与绵毛](https://doi.org/10.1002/pei3.70091)和[蒙古黄芪粉的显微观察](https://pmc.ncbi.nlm.nih.gov/articles/PMC10140279/)保留了原图编号。局部放大与对照均指回同一份原图。黄芪样本的发酵条件随图说明。
- [金门野百合的种子与小鳞茎](https://hort.nchu.edu.tw/var/file/1/1001/img/30/777152093.pdf#page=90)见国立中兴大学存档的 PDF 第 90、91 页。馆藏页和外部图档只在点击时打开。
- [吉备团子](https://commons.wikimedia.org/wiki/File:Kibidango01.JPG)由 Setouchi 拍摄，[笹团子](https://commons.wikimedia.org/wiki/File:Sasadango2.jpg)由 Siriusplot 拍摄，均依 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 使用。各图的原始文件、署名与许可见[图像表](public/data/plateCredits.json)。另有八幅[点心结构示意](scripts/folios/pastry.mjs)由食趣园绘制，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
- [白萝卜泥的辛味实验](https://www.jstage.jst.go.jp/article/jhej1951/33/10/33_10_513/_article/-char/en)记录了研磨后生成的反式异硫氰酸酯。结构图采用 [PubChem CID 5368086](https://pubchem.ncbi.nlm.nih.gov/compound/5368086)。熟红豆的香气可查[日本农艺化学会志](https://www.jstage.jst.go.jp/article/nogeikagaku1924/62/1/62_1_17/_article/-char/en)。原料研究只用来解释气味线索，成品营养值仍按各自样本列出。

## 形态图册中的外部图版

- 逐页索引收录[香港中药材标准](src/folios/monographs.json)与[中药品质分析](src/folios/microscopy.json)。页码按 PDF 文件顺序，可用浏览器页码框跳转。原页可能同时包含多个物种、炮制品或对照样本。索引指向具体样品的外观、切面和粉末，页内其他材料的身份须另行核对。
- [武当百草园](src/folios/farm-garden.json)和[其他机构](src/folios/outside-plates.json)按植物、药材或饮片等分列。容易混淆的物种和部位见[图版阅读提示](src/folios/specimen-notes.json)。例如枳椇的果实和膨大果梗要分开观察。
- [南京中医药大学](src/folios/nanjing.json)按原植物、药材标本两类记录来源页。学校原图有时呈现的是干制标本，请结合档案中的食用部位和状态阅读。
- 部分原图来自熊本大学药用植物园、香港种子图像数据库和期刊论文。按图号区分同页的不同物种。海带的游孢子、山柰的根茎和白芷的播种材料在各自页面注明观察部位。
- 图版索引保存题名、说明和原始网址，读者点击后由来源机构提供网页或 PDF。外部图版未随站点打包，版权及使用条件以原机构为准。外部链接不计入站内图片数量，也不作为中国食品准入依据。

## 图片与说明

### 三样食材的亲缘关系

封面选用了花椒、黑胡椒和柠檬。这里的花椒指 *Zanthoxylum bungeanum*，各地叫作花椒的植物还有其他种。英国皇家植物园邱园的 Plants of the World Online 将花椒和柠檬归入芸香科，将黑胡椒归入胡椒科。[花椒](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:775625-1) · [柠檬](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:60454758-2) · [黑胡椒](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:682369-1)

[封面](docs/pepper.webp)与[风味轮动图](docs/taste.webp)由[图版脚本](scripts/reader-plates.mjs)排印。封面学名来自[图鉴索引](docs/folios.tsv)。动图复用[站内轮盘](src/wheel-dial.js)与[各组食材](src/wheel-guide.js)，取「柑橘」「木香」「坚果」三种选择，旁列该组的三种食材。风味词供描述和比较，扇形面积不表示浓度或强度。食材为本项目 `public/art/` 的 AI 示意图，未按统一比例绘制。

### 历版图绘与照片

[桌面封面](docs/jacket.webp)与[窄屏封面](docs/jacket-small.webp)将公有领域的历史图绘与本项目的食材示意图并排展示。原图经选区、缩放，叠印在浅色纸面上。

| 食材 | 原图 | 图绘者或图谱 |
| --- | --- | --- |
| [柠檬](public/photos/37-2.webp) | [原图与馆藏信息](https://commons.wikimedia.org/wiki/File:Citrus_x_limon_-_K%C3%B6hler%E2%80%93s_Medizinal-Pflanzen-041.jpg) | F. E. Köhler · Medizinal-Pflanzen |
| [肉桂](public/photos/11-3.webp) | [原图与馆藏信息](https://commons.wikimedia.org/wiki/File:K%C3%B6hler%27s_Medizinal-Pflanzen_in_naturgetreuen_Abbildungen_mit_kurz_erl%C3%A4uterndem_Texte_%28Plate_77%29_BHL303718.jpg) | W. Müller · F. E. Köhler · 图版 77 |
| [香荚兰](public/photos/53-2.webp) | [原图与馆藏信息](https://commons.wikimedia.org/wiki/File:K%C3%B6hler%27s_Medizinal-Pflanzen_in_naturgetreuen_Abbildungen_mit_kurz_erl%C3%A4uterndem_Texte_%28Plate_114%29_%288232785888%29.jpg) | F. E. Köhler · 图版 114 |
| [八角](public/photos/3-1.webp) | [原图与馆藏信息](https://commons.wikimedia.org/wiki/File:Illicium_verum00.jpg) | Pierre Jean François Turpin |
| [香菜](public/photos/1-3.webp) | [原图与馆藏信息](https://commons.wikimedia.org/wiki/File:K%C3%B6hler%27s_Medizinal-Pflanzen_in_naturgetreuen_Abbildungen_mit_kurz_erl%C3%A4uterndem_Texte_%28Plate_145%29_%288232800542%29.jpg) | F. E. Köhler · 图版 145 |

- 封面前景、[认叶子](docs/leaves-wide.webp)和[餐桌观察页](https://cdn.jsdelivr.net/gh/louiseboo/FlavorFlora@fad1029ce3ffcd13edef06fd919f188f069b0ccf/docs/table.pdf)使用本项目 `public/art` 下的 AI 示意图，均非等比例。[排版脚本](scripts/reader-plates.mjs)沿用图鉴中的编号和名称，PDF 答案页可点击进入详卡。
- [香芹酮对照图](docs/carvone-wide.webp)沿用 [RDKit 所绘的 R 型](public/structures/439570.svg)和 [S 型](public/structures/16724.svg)结构，依据 PubChem [439570](https://pubchem.ncbi.nlm.nih.gov/compound/439570) 和 [16724](https://pubchem.ncbi.nlm.nih.gov/compound/16724)。两种气味与原料的联系见[美国化学会 Carvone](https://www.acs.org/molecule-of-the-week/archive/c/carvone.html)。两侧的留兰香与葛缕子为食材示意图。实际食材的气味来自多种成分。
- [三组断层](docs/sections.webp)和[窄屏苹果切片](docs/sections-small.webp)取自 Dan Chitwood、Michelle Quigley 和 Margaret Frank 的 [X-ray CT Botanical Images - Set 1](https://doi.org/10.5281/zenodo.15684909)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。按各自的序列顺序选取朝鲜蓟、宜昌橙和苹果的切片，调整灰阶、缩放、并排标注并转为 WebP。指示线表示各组内的相对进度，不能换算为长度。单帧与完整数据见[断层影像](#种子与果实的断层影像)。
- [初版书封](docs/cover.png)与[分享图](public/social.png)采用 [F. E. Köhler《Medizinal-Pflanzen》第 145 图版](https://commons.wikimedia.org/wiki/File:K%C3%B6hler%27s_Medizinal-Pflanzen_in_naturgetreuen_Abbildungen_mit_kurz_erl%C3%A4uterndem_Texte_%28Plate_145%29_%288232800542%29.jpg)中的芫荽（*Coriandrum sativum*）。密苏里植物园与 Biodiversity Heritage Library 提供的公有领域扫描件。[本地图版](public/photos/1-3.webp)在书封中截取花序与果序，以双色印刷效果呈现。
- GitHub [香料](docs/spices.png)和[叶片](docs/leaf-table.png)由[图版脚本](scripts/gallery.mjs)排印，素材来自本项目 `public/art/` 的 AI 生成示意图。图版中不同食材没有统一比例。科普示意图与照片、历史插图、馆藏和断层数据分开标明。

[图片来源与光影对照](https://louiseboo.github.io/FlavorFlora/photographs.html)收录 37,222 条本地图像记录。同一张照片的不同版本、断层切片等分开计数。截至 2026 年 12 月 28 日，30,027 条匹配到原图、馆藏、论文、数据集或项目说明，7,195 条仅核对本地记录。核对范围逐条标明。原色大图保留收录时的颜色，5,844 条预览有柔光设置。各条记录的核对日期保留在导出表中。

[温室、工坊与厨房](docs/garden.md)是为首页创作的导览插画。园景使用图像生成工具，风车叶片、蝴蝶和炊烟用 SVG 绘制。食材图版与插图分别署名。[图版索引](docs/garden-audit.tsv)列出本次核对的原图、署名、许可和本地尺寸。

爱丁堡皇家植物园的 584 条馆藏图像收录时标为 CC BY-SA 2.5。[园方说明](https://www.rbge.org.uk/science-and-conservation/preserved-collections/herbarium/using-the-herbarium/digitisation/)与核对时的 GBIF 馆藏记录标为 CC0 1.0。索引同时列出收录时和本次核对的标注。转载时请以原图页的具体条款为准。

- [Dried Botanical ID](https://idtools.org/dried_botanical/) 由 A. O. Tucker、A. J. Redford、J. Scher 与 M. D. Trice 编制（2010，Delaware State University 和 USDA APHIS PPQ ITP，查阅于 2026 年 12 月）。按[使用说明](https://idtools.org/dried_botanical/index.cfm?pageID=1320)核对逐图署名。本地仅收录[美国农业部作者 Julia Scher](https://idtools.org/dried_botanical/index.cfm?pageID=1319)署名的照片。[逐图记录](scripts/folios/dried-botanicals.json)含物种页、图注、原图链接和转码前后校验值。另列原站链接的装饰用或染色材料只供形态对照。

- 首页的柠檬特写与网站链接预览使用 Laila Pozzo 拍摄的西西里柠檬。`public/journal/` 下的 [枝头的柠檬](https://commons.wikimedia.org/wiki/File:Limone_di_Siracusa_IGP_3.jpg)、[采摘篮](https://commons.wikimedia.org/wiki/File:Limone_di_Siracusa_IGP_4.jpg)、[果园](https://commons.wikimedia.org/wiki/File:Limone_di_Siracusa_IGP_8.png) 均为 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。网页图像缩放并转为 WebP，版面按需裁切。仓库封面和链接预览另有文字排版，导出为 PNG。特写《柠檬皮》的横切面摄影见详卡图源 `37-g3`。
- 首页轮换的十篇[食材特写](src/stories.js)按照片编号对应 [署名表](src/photos.json) 和[柠檬组照](src/journal.js)。首幅为同源大图，缩放、转为 WebP，随版面裁切。
- 新增[图文主题](public/data/dossiers.json)逐幅链接到[署名表](public/data/plateCredits.json)，含文件或材料名称、作者、许可、许可链接和原始页面。图中可包括同种其他品系、分类学对照或研究样本，见各幅图注。图像按原许可缩放、转为 WebP。研磨、种子和干燥状态分开标注。
- 原图来源包括 Wikimedia Commons、iNaturalist、各馆藏机构经 GBIF 分发的开放记录、[SeedImages](https://idtools.org/seedimages/index.cfm?pageID=3760)、开放许可论文附图、Mendeley Data 和 Zenodo。检索图源、论文与 DOI 时请按具体记录核对。对照用的[布斯塔曼特牛至示意图](scripts/folios/bustamante.svg)是本项目按文献描述绘制，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
- 韩国树木园庭园管理院 KoAGI 公开的[显微图](https://www.data.go.kr/data/15111059/fileData.do)、[X 光图](https://www.data.go.kr/data/15111051/fileData.do)、[单粒图](https://www.data.go.kr/data/15111063/fileData.do)、[萌发记录](https://www.data.go.kr/data/15111052/fileData.do)、[四唑染色](https://www.data.go.kr/data/15111031/fileData.do)及[凭证标本](https://www.data.go.kr/data/15160463/fileData.do)均标注「이용허락범위 제한 없음」。收录的 93 幅按[馆藏号、图档名和摘要值](scripts/folios/seed-mounts.json)核实，[导出工具](scripts/folios/seed-plates.py)保留全幅。凭证标本的学名从图内标签抄录。
- [36 批种实的平均长宽](src/folios/seed-size.json)取自各批原表，部分样品为小核或完整干果。刻度线以毫米为单位，照片各自缩放。[27 批的补充图](src/folios/seed-views.json)按馆藏号关联，不要求来自同一个体。染色切面的红色来自[四唑检验](https://seedlab.iastate.edu/project/tetrazolium-tz-test)。仅据单张照片不能计算发芽率。
- [尼日利亚食材照片 NIFID](https://zenodo.org/records/21312942)按市场原名核对。Okpa 的豆子和加工后也叫 okpa 的蒸糕分开。另有[杏、郁李与桃的种仁图像](https://zenodo.org/records/21537568)，保留研究者使用的学名和材料编号。署名及许可见逐图来源卡。
- [日式面包和糕点的皮馅比](src/portion-guide.js)采用[日本食品标准成分表的各食品说明](https://www.mext.go.jp/content/20201225-mxt_kagsei-mext_01110_011.pdf#page=303)所列成品重量份，按日本样品编号匹配。百分比为馅料重量份除以总份数，保留至多一位小数。相似名称的其他样品并不套用该比例。
- [姜黄样本](https://data.mendeley.com/datasets/cb5kbt7bgv/2)与[瓜希柳辣椒样本](https://data.mendeley.com/datasets/vrby4t2w57/1)来自 Mendeley Data。各份照片的标题、作者与许可见图下的来源。分开标明部位和处理状态，图像仅代表所摄材料。
- [药材图集 NB-TCM-CHM](https://data.mendeley.com/datasets/2kjmzjyrmd/3)、[BDMediHerb](https://data.mendeley.com/datasets/4jh27vjxjm/2)、[红辣椒粉](https://data.mendeley.com/datasets/mszn5hk9nv/1)、[肉桂粉对照试验](https://data.mendeley.com/datasets/rtbsf2r53x/1)取自 Mendeley Data。NB-TCM-CHM 使用 Dataset 2 的实拍样本，图注保留原文件名。图片均按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 缩放、转为 WebP。肉桂粉实验中的掺混样本专供观察，图像无法判定市售产品真伪。
- [菜叶与花薹](scripts/folios/greens.mjs)、[三宝柑](scripts/folios/citrus.mjs)、[豆腐竹轮](scripts/folios/chikuwa.mjs)是食趣园按详卡文献绘制的示意图，以 CC BY 4.0 发布。各幅与实拍资料分开标注。
- [形态示意图](src/specimen-drawing.js)由项目绘制，配套[逐图图注](src/folios/studies.txt)和[形态文献](src/folios/study-refs.json)。果实、种子、孢子、营养繁殖器官和商品加工状态按条目分别说明。示意图采用共同的画法表现同类器官，不对应特定实测样本，不能用来比较大小或鉴别物种。另有[复合调料和名称对照](src/folios/materials.txt)，这些链接供读者查看典型原料或比较异名，不代表特定品牌的配方。
- 馆藏包括 [Naturalis](https://bioportal.naturalis.nl/)、[爱丁堡皇家植物园](https://www.gbif.org/dataset/bf2a4bf0-5f31-11de-b67e-b8a03c50a862)、[纽约植物园](https://www.gbif.org/dataset/d415c253-4d61-4459-9d25-4015b9084fb0)等机构发表的标本图像。只采用媒体记录允许再利用的图版，逐图保留机构、许可和原始链接。馆藏用名可能是异名，采集地可能是栽培地。
- [香港数码中药标本馆](https://www.cmherbarium.gov.hk/)提供[药材和腊叶标本资料](https://www.cmherbarium.gov.hk/api/public/file/downloadByMimeType?mimeType=chs.json)。按[香港政府资料一线通使用条款](https://data.gov.hk/en/terms-and-conditions)整理。保留标本编号、原名、学名、记录部位和采集地，[学名匹配脚本](scripts/folios/hk-vouchers.py)导出[对照表](src/folios/vouchers.json)。144 份标本关联 85 个主题，有些标本同时对应不同部位。香港馆藏原图留在原站，点击编号联网查看。收录作形态参考，与内地食药物质目录的物质名称、限定部位及用途分开。部分记录仅列文字，木香编号 GB0000049a00 在核对时未显示原图。
- [立体标本索引](src/folios/model-viewers.json)按主题记录馆方模型编号和本书平面示例。点击「旋转看」在新窗口打开馆方查看器。模型没有随项目分发。站内示例与馆藏可以来自不同的采集批次，不能据此比较大小。
- [植物与繁殖体补图](public/data/fieldMedia.json)与原有名录按学名相连。种检材料有时是瘦果、分果、小坚果或小穗。实拍、标本和示意图均不作为物种鉴定、采食或剂量依据。
- [按部位列出的成分](public/data/phytochem.json)选自 USDA [Dr. Duke’s Phytochemical and Ethnobotanical Databases](https://catalog.data.gov/dataset/dr-dukes-phytochemical-and-ethnobotanical-databases)。保留原始成分名和可用的文献编号，另附中文译名。检出记录本身不能说明香气贡献或适用剂量。其他研究链接见各主题的文献栏。
- [初版图鉴封面索引](src/portraits.js) 从每种食材原有的相册中选取一张照片。详情默认展示同一张照片和出处。

- [详卡图片索引](src/photos.json) 对应 `public/photos/<编号>.webp`。354 张照片与图版来自 Wikimedia Commons。每行依次为用途、文件名、作者、许可名称、许可链接、原文件页面。
- [名录图片索引](public/data/credits.json) 对应 `public/botany/<编号>.webp`。共 2,326 张缩略图。每行依次为标题、作者、许可名称、许可链接、原始页面。来自 Wikimedia Commons 及 [GBIF 收录的 iNaturalist 研究级观测](https://doi.org/10.15468/ab3s5x)。观察资料按学名关联，未逐一鉴定。
- 上述文件按比例缩小并转换为 WebP。各自适用索引中的许可版本，包括 CC BY、CC BY-SA、CC0 及公有领域标注。CC BY-SA 图片的转换版沿用各自的相同许可。
- `public/art/` 的食材与叶片观察示意图由 AI 生成。中文详卡和观察笔记由 AI 辅助编写，感官词、风味联想和搭配属于定性描述。图片间没有统一比例，不能用于鉴定。
- [风味分子](src/molecule.js) 的化合物标识、分子式和结构信息取自 [PubChem](https://pubchem.ncbi.nlm.nih.gov/)，按 CID 链接原条目。二维图由 [RDKit](https://www.rdkit.org/) 绘制。关联举例不代表实测浓度。

## 同一份标本的局部与全图

[局部放大](src/folios/closeups.json)记录图像原有编号、像素尺寸、选区和观察提示。网页在同一张署名图上移动视野，保留原图与图注。选区不单列为照片。研究图如有几种植物同框，选区注明所对应的主题。显微图、干燥实验和原料对照须结合图中标尺和原文阅读。不同照片在屏幕上放到相同大小，不能据此比较标本尺寸。

[双图观察](src/folios/observations.json)和[其他对照组](src/folios/more-observations.json)引用相同的署名编号。杏、郁李和桃的种仁样本另见[原始数据与拍摄信息](https://doi.org/10.5281/zenodo.21537568)。原作者的许可与来源随图列出。同一品种的不同批次也会有色泽和外形差异。

## 地区异名和加工样本

- [辨名条目](src/folios/species-cases.json)逐行保留美国原名与 FDC 编号。[地区对照](src/folios/case-links.json)以原表编号连接大陆、台湾地区、日本和美国的相关记录。同一物种的不同部位、同一配方的干样与湿样各自保留。错置条目的[旧链接](src/folios/previous.json)仍指向原始测定记录。
- 美国 SR Legacy 的 Spices and Herbs 类共 63 行，42 行以 Spices 开头。原表学名与 [邱园的绿豆蔻](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A796556-1)和[肉桂](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A463288-1)对应。通名没有指定物种的产品在原来的通名页查阅。罂粟籽只作境外原始记录保留，遵循[原国家卫计委批复中对罂粟种子的排除](https://www.nhc.gov.cn/sps/c100087/201306/757c0cedc1504f4c924483368e3a1f0d.shtml)。
- 美国历史表 Baby Foods 类选录的 91 行按产品、原料与状态分别索引。strained 和 junior 的质地译名参考[国际食品法典 CXS 73](https://www.fao.org/input/download/standards/289/CXS_073e_u.pdf)。旧配方和品牌仅用于辨认历史数据，不能据此选择产品或调配。另见[美国疾控中心的婴幼儿饮食提示](https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/foods-and-drinks-to-avoid-or-limit.html)。
- [原料关系](src/folios/materials.txt)用于展开同类原料和制品的图版。原植物、果实、粉末、显微图等保留原图署名与图注。原料研究只提供风味线索，具体样本的成分表不据此填值。

### 同一行里，学名和食品名也可能不一致

- 日本文部科学省食品数据库的[榛子](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=5_05029_7)、[夏威夷果](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=5_05031_7)、[生松子](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=05_05032_6)的网页学名栏与品名有出入。以成分表食品编号和原始品名定位样本，参照同部公布的[原料物种对照表](https://www.mext.go.jp/b_menu/shingi/gijyutu/gijyutu3/008/shiryo/__icsFiles/afieldfile/2015/02/24/1355447_3.pdf)。纠正显示名时保留原文、形态、数值和原表标识。

### 部位、商品名和图像来源

- 圆苞车前子壳依据[2014 年第 10 号公告](https://zwfw.nhc.gov.cn/kzx/tzgg/xspylsp_225/201405/t20140530_1266.html)及[公告附件](https://www.nhc.gov.cn/bgt/2014dlq/201409/2f655512fe1a4b8f96322873c2f403fd/files/1745204497109_89643.pdf#page=4)单列新食品原料。该公告对应人工种植圆苞车前的种子外壳，使用范围不包括婴幼儿食品。此项不计入食药物质目录。
- 山药种子参见[加拿大食品检验局](https://inspection.canada.ca/en/plant-health/seeds/seed-testing-and-grading/seeds-identification/dioscorea-polystachya)。桑属种子图像包括[美国陆军工程兵团植物名录](https://wetland-plants.usace.army.mil/plant/MOAL/)收录的 USDA ARS 摄影及 USDA 林务局 2008 年《[Woody Plant Seed Manual](https://rngr.net/publications/wpsm/genera/m/at_download/file#page=41)》中的桑属图版。联邦作者作品的使用说明见[林务局作者指南](https://research.fs.usda.gov/sites/default/files/2024-04/srs-authorsguide-2024.pdf#page=5)。[香薷属原研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC9848970/)的扫描电镜图保留左右两列，右列为本条的石香薷，放大位置和说明另记。

## 一百克样品里的水

[水分原值](src/folios/water.json)以来源和样本编号共同定位。[提取脚本](scripts/pantry/water.py)逐条核对名称与单位，读取 USDA 营养项 1051、台湾地区「水分」和日本 WATER 栏。四份源文件的版本及校验值见脚本。5,408 份记录中，5,399 份保留水分值或微量标记。未列的 9 份不补零。日本成分表的括号表示推定，Tr 表示微量。不同资料库可能使用相同的样本编号，检索水分和成分记录时同时核对来源。

- [台湾地区食品营养成分资料集](https://data.gov.tw/dataset/8543)的 1,195 条、[日本文部科学省成分表](https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html)的 1,375 条及美国 Foundation Foods 的 294 条均已关联图文主题。美国 SR Legacy 的 2,544 条也已逐条关联。四表共 5,408 份样本，对应 969 个图文主题。此处计原表记录，不代表不同物种的总数。
- [中文辨名](src/folios/names.txt)和[地区样品对照](src/folios/species-cases.json)保留各地原名。[旧地址索引](src/folios/previous.json)将重新归类的样本带到对应的详卡。鲜、干、熟及冲调前后的样本分别标注。
- [六张样品图版](scripts/folios/assay-plates.mjs)按地方商品名和原始样品数据绘制，不推定物种。左侧一格一克水，右列为粗蛋白、膳食纤维和粗脂肪，各有独立量尺。[食物制品图解](scripts/folios/market.mjs)与[点心示意](scripts/folios/pastry.mjs)根据配料和形态绘制，不能据图推断精确比例。

## 本批标本与加工图

- A. Schneider，[Powdered Vegetable Drugs](https://archive.org/details/powderedvegetabl00schnrich)，1902 年公版书，引用 23 幅图版。保留当年的商品名与图号。历史粉末插图用于比较组织，不能用于单独鉴定物种或判断食用安全。
- [中医药司图鉴](https://dep.mohw.gov.tw/DOcMAP/cp-7592-87320-108.html)的 54 幅对照图，见[出处、页码和处理记录](scripts/folios/guide-photos.json)及[开放使用说明](https://www.mohw.gov.tw/www/cp-81-155-1.html)。图鉴中的药材部位用于比较形态，中国大陆食药物质范围另按国家部门公告核对。
- [日本农林水产省图像](scripts/folios/maff-images.json)按[使用条款](https://www.maff.go.jp/j/use/link.html)标注出处和变更。地方食谱的成品用于辨形，成分值仍归各自样本。[农业知识入口网](scripts/folios/moa-images.json)的图片按[网站许可](https://kmweb.moa.gov.tw/ws.php?id=260)处理。每张图各有署名与原始来源。

## 香辛料与复合调味

- [拆开香料包](src/folios/blends.json)逐条保留公开配料、厂商说明或食谱链接，每项只代表所列的例子。134 处原料指向 49 个主题中的 54 幅资料图，图中材料供辨形，不表示照片与厂商原料来自同一批。未列出的盐、油等配料及市场差异见各条说明和原始资料。营养样本与配方示例独立，不互相推算。
- [糖衣与软心配比](src/portion-guide.js)据[日本文部科学省编表说明第 312 页](https://www.mext.go.jp/content/20201225-mxt_kagsei-mext_01110_011.pdf#page=312)整理。投料重量和组装成品时的占比分开计算。
- [地区名称对照](src/folios/species-cases.json)与[其他地区编号码](src/folios/case-links.json)以来源和样品编号关联。鲜干状态、食用部位、强化、加盐和工艺上的区别保留在各自样本下。未核实的同名物不因译名相似自动合并。

## 成分表中的名称和原料

- [香辛料样品查找表](src/folios/spice-samples.json)由[原名和别名](scripts/folios/spice-queries.mjs)生成。英文长名、原表编号和指定中文别名可定位至特定样品。通用植物名仍打开整个主题。图鉴为实物形态举例，无法证明拍摄物与成分表送检批次相同。[补充图注](src/folios/sample-captions.json)说明工艺、配料或样品与照片的差异。

## 显微图与历史图绘

- 资料来源为台湾地区卫生福利部国家中医药研究所（National Research Institute of Chinese Medicine），[中药品质分析研究](https://www.nricm.edu.tw/p/16-1000-5566.php?Lang=zh-tw)及其[公开图版](https://qatcm.nricm.edu.tw/)。依[政府网站资料开放宣告](https://www.nricm.edu.tw/p/412-1000-340.php?Lang=zh-tw)和[政府资料开放授权条款第 1 版](https://data.gov.tw/license/)（OGDL-Taiwan-1.0）使用。该所没有参与或认可本应用。
- [原始文献及校验值](scripts/folios/specimen-editions.json)对应 76 份文献的 234 页。用[导出脚本](scripts/folios/reference-pages.py)按页转为 WebP，保留原版页眉、文字、照片和比例尺。[局部选区](src/folios/closeups.json)、[简体图例转写](src/folios/figure-keys.json)与观察问题由食趣园编排。154 页图例共 1,486 条标注。切面与粉末显微图用于观察材料结构，不能作为物种鉴定、用药或可食性依据。中国大陆食药物质的列名和限制以本页所列国家正式文件为准。

- [1904 年粉末图谱](https://archive.org/details/anatomicalatlaso00greeuoft)出自 Henry G. Greenish 与 Eugène Collin 合著的 *An Anatomical Atlas of Vegetable Powders*，伦敦 J. & A. Churchill 出版。多伦多大学 Gerstein Library 藏本，公有领域。选用 52 页历史图绘，原书印刷页码保存在逐图出处中。全页从扫描件等比例缩至 1600 像素宽，转为 WebP。页内不同物种各有入口。图绘不作实拍照片或食用许可的依据。
- Weiwei Wang (2026), [Micro-morphological reference study of modern spices in Southeast Asia](https://doi.org/10.3389/fearc.2026.1961486)，*Frontiers in Environmental Archaeology*，图 1、3 至 7，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。原图转存为 WebP，局部取景由网页完成，观察提示由图鉴编写。研究为每种香辛料选取一份商品样本。图 7 的混合粉盲测在七个有明确部位对应的主题中展示。同一张照片里的线索可比较，无法由此推定任意混合粉的配方或鉴别真伪。
- [显微图逐图出处](scripts/folios/microscopes-2026.json)列出论文、图号、原图地址、校验值与许可。共用一幅图时，各食材可以打开不同区域。图示材料包括分离的淀粉、整粒研粉与烹制后的组织，比较前先核对取样部位和处理方法。
- [封面图注](src/folios/cover-context.json)随图片编号显示原料、同类对照、食用场景或示意图等信息。图集中的照片用于辨认形态，除非图注特别说明，无法代表某条成分样品的原件。
- [显微图定位表](src/folios/micro-fields.json)按图源编号和食材编号指定初始视野。双图对照可以分别定位到两个来源图内部，切回单幅图版可看原图及其许可。不同视野的比例尺可能不同。

## 种子与果实的断层影像

以下资料按原许可署名。MIT 仅适用于本站代码。图册中的单帧、离线包和 `public/data/scan-*.json` 中的影像沿用各自许可。选帧、灰阶调整、重排、缩放和 WebP 压缩均由本站完成。切面与照片并列时可能来自不同样本。明暗不用于判断风味、营养、霉变或食用安全。

- [火麻籽 CS_12](https://doi.org/10.5281/zenodo.19205658)，Laura Gargiulo、Sabrina Maria Marsala、Giacomo Mele。取自 568 层，保留 104 幅三个方向的切片。衍生影像及该组数据按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 分享。
- [番茄籽 Versa 1000](https://doi.org/10.5281/zenodo.14993402)，Evelien Zwanenburg、Jason Warnett，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。取自 999 层重建图，保留 97 幅。标尺根据文件头的体素间距估算。两组三向切片的生成方法见 [sections.py](scripts/fieldguide/sections.py)。
- [X-ray CT Botanical Images - Set 1](https://doi.org/10.5281/zenodo.15684909)，Dan Chitwood、Michelle Quigley、Margaret Frank，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。其余 11 个主题取自 209 幅 Y 方向切片。文件名和散列见[选图清单](scripts/folios/ct-slices.json)，处理方法见 [serial.py](scripts/fieldguide/serial.py)。各组按固定窗口显示，层距不一，不插值，不附实物标尺。
- [茶籽与栗子数字 X 射线透照](https://doi.org/10.17632/d46fcs2787.2)，Menglong Ma，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。按研究样品标签选取 6 幅，转为 WebP。透照呈现投影，CT 呈现选定的切面。

[蔬菜种子](https://doi.org/10.17632/dtpzbwwpm7.1)、[西红花](https://doi.org/10.17632/hm6jfgvwsm.3)、[西爪哇茶叶](https://doi.org/10.17632/23tn65xm7f.1)、[芫荽粉](https://doi.org/10.17632/spv86p66vx.1)、[小茴香粉](https://doi.org/10.17632/23ck4m43wx.1)及 [NIKOM 根与根茎标本](https://doi.org/10.5281/zenodo.23913572)取自开放数据，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。缩放和转码后的逐幅图名、作者与许可见[图版署名表](public/data/plateCredits.json)。粉末照片选取研究中的未掺入对照样，不用颜色判断纯度。

## 标本、学名和地区名

- 从[凤丹果实发育](https://pmc.ncbi.nlm.nih.gov/articles/PMC8063412/figure/Fig1/)看到[种皮转色](https://pmc.ncbi.nlm.nih.gov/articles/PMC8684281/figure/Fig1/)，两篇文章各自记录取样日龄。[紫斑牡丹图](https://pmc.ncbi.nlm.nih.gov/articles/PMC5807371/figure/F2/)只取第一行，[种子对照](https://pmc.ncbi.nlm.nih.gov/articles/PMC7695507/figure/fig1/)中的杭芍仅作辨认。[油体乳液](https://pmc.ncbi.nlm.nih.gov/articles/PMC10453849/figure/foods-12-03017-f005/)是研究样品。
- 国家卫生健康委[2026 年第 5 号公告解读](https://zwfw.nhc.gov.cn/kzx/tzgg/sptjjxpzsp_224/202605/t20260528_3275.html)更新牡丹籽油基原名称，取消 2011 年公告中每天不超过 10 克的要求。使用范围不包括婴幼儿食品。[香玉牡丹花](https://www.nhc.gov.cn/sps/c100088/202602/e40bebee31094d12aaad02043bf849a5/files/1.%E6%A0%80%E5%AD%90%E6%B2%B9%E7%AD%895%E7%A7%8D%E6%96%B0%E9%A3%9F%E5%93%81%E5%8E%9F%E6%96%99.pdf#page=2)另见第 1 号公告附件。这里收录的两种新食品原料均不计入食药物质。
- [香港中药材标准第十一册](https://www.cmro.gov.hk/files/hkcmms/vol11/pdf_c/Lycii%20Fructus_v11_c.pdf)列宁夏枸杞的干燥成熟果实和种子图。[枸杞菜的嫩叶和嫩梢](https://prosea.prota4u.org/view.aspx?id=2181)另按 Lycium chinense 记录。

- 瑞士苏黎世联邦理工学院图书馆藏 [1845 年图谱第二卷](https://www.e-rara.ch/zut/content/titleinfo/3630818)的逐页来源、图版号与公有领域标记收在 [图版清单](scripts/folios/eichelberg-1845.json)。例如[荜茇原图](https://www.e-rara.ch/download/pdf/3852326.pdf#page=3)的 g 与 h 是种子与放大图。历史图版和馆藏干标本均保留身份说明。
- [美藤果从种子到油和饼粉](https://doi.org/10.3389/fnut.2025.1597300)与[种子发育分期](https://doi.org/10.3390/plants13162193)来自两项研究。中国原卫生部[2013 年第 1 号公告](https://www.nhc.gov.cn/bgt/s10914u/201311/975ccba2dbde4f70814657c98f429278/files/1745205162414_69565.pdf#page=4)对应美藤果油。[2023 年第 5 号公告的前两页](https://www.nhc.gov.cn/wjw/c100175/202308/929df974cf554b7da7d13430a3a61815/files/1734002769817_96850.pdf)分别列明文冠果种仁和文冠果叶的使用条件。这些新食品原料不计入食药物质 106 项。
- [旧作物表](https://ecocrop.apps.fao.org/ecocrop/srv/en/cropView?id=7435)曾把 *Lupinus tauris* 列作多变羽扇豆异名。[邱园现行记录](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A505172-1)接受这个独立种，因此保留两份记录和双向链接。

- [邱园的兵豆条目](https://powo.science.kew.org/taxon/30001819-2)把 *Lens culinaris* 列为 *Vicia lens* 的异名。保留原始学名和样品行，两种写法指向同一张小扁豆详卡。调味、干豆等作物用途来自原始名录，不能据此判断可食性。另见[泉州市市场监督管理局的蓖麻子警示](https://scjgj.quanzhou.gov.cn/xxgk/ztzl/xfts/scjggzxkt/202605/t20260509_3289949.htm)及[北卡州立大学的香豌豆资料](https://plants.ces.ncsu.edu/plants/lathyrus-odoratus/)。
- 非洲山药豆的[植株、块茎、干荚与种子](https://pmc.ncbi.nlm.nih.gov/articles/PMC8605586/)由 Ademola Aina 拍摄。[五种栽培豆的种皮](https://pmc.ncbi.nlm.nih.gov/articles/PMC9156806/)按原图 A 至 E 分别关联到五张详卡。[旱生菜豆与普通菜豆](https://pmc.ncbi.nlm.nih.gov/articles/PMC9773562/)只在各自的页面打开对应试验行，保留全图与图注供核对。

- [纽约植物园的花枝 NY 728224](https://www.gbif.org/occurrence/1931094560) 与[分存的果实 NY 728294](https://www.gbif.org/occurrence/1928290975) 都是 G. T. Prance 在哥伦比亚采集的 *Lecythis minor*，采集号 23155。另有[巴拿马采集的果盖和种子](https://www.gbif.org/occurrence/1927978108)。图像采用 CC BY 4.0，另列作者、出典和许可。辨识提示依据[小猴胡桃种子蛋白研究](https://pubmed.ncbi.nlm.nih.gov/25373701/)和[鹦鹉桐误食病例](https://pubmed.ncbi.nlm.nih.gov/9293118/)。名录用途按原始记录保存。
- [非洲胡桃藤的青果与种子](https://pmc.ncbi.nlm.nih.gov/articles/PMC5849894/figure/fsn3570-fig-0001/)由 Fabrice Tonfack Djikeng 等拍摄。洪平杏的果、叶和果核分别来自[论文图 1 的 PHP 材料](https://pmc.ncbi.nlm.nih.gov/articles/PMC11059793/)。图版以 CC BY 4.0 收录，保留[论文、图号与校验记录](scripts/folios/microscopes-2026.json)。

- 名录用邱园对读 [Alsophila leichhardtiana](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A17017450-1) 与 Sphaeropteris australis、[Diospyros austroafricana](https://powo.science.kew.org/taxon/322106-1) 与 Diospyros pubescens Pers.。

- [馆藏登记表](scripts/fieldguide/specimen-register.json)记录新核对的 GBIF 图版、原鉴定名和数据集 DOI。可在 `https://doi.org/` 后加 DOI 查阅数据集。照片许可逐图核对，详见对应图注与原记录。
- [图像索引](public/data/portraits.json)按学名指向一幅参考图，另列馆藏或文献入口。参考图可复用其他图册中的署名编号。`media` 每行依次为包名、偏移、字节数、来源类型、题名、作者或收藏机构、原许可、许可链接、原始记录。`record` 和 `existing` 表示名录配图，`synonym` 保留图源使用的不同学名，`group` 只展示该属的一个例种。杂交种缺图时列出已知亲本供对照。均不据此认定产地、可食部位或合法用途。
- 原始来源包括 [Wikimedia Commons](https://commons.wikimedia.org/)、[iNaturalist](https://www.inaturalist.org/)、[史密森尼开放馆藏](https://github.com/Smithsonian/OpenAccess)、[邱园](https://www.gbif.org/dataset/cd6e21c8-9e8a-493a-8a76-fbf7862069e5)、[梅瑟植物园](https://www.gbif.org/dataset/b740eaa0-0679-41dc-acb7-990d562dfa37)、[JACQ](https://jacq.org/imprint)、[Naturalis](https://bioportal.naturalis.nl/) 及 GBIF 记录中逐项注明的机构。原图按比例缩小并转换为 WebP，照片许可独立于观察记录许可。署名和相同方式共享等条件按每幅图列出的版本保留。整理和导出办法见[图像包说明](scripts/fieldguide/README.md)。
- 香辛料、种子、菜蔬和加工状态的摄影还包括 [Sethy](https://data.mendeley.com/datasets/6cd8ysg63c/1)、[Islam 等](https://data.mendeley.com/datasets/9xgk2vc3sv/2)、[Thite 等](https://data.mendeley.com/datasets/vg77y9rtjb/3)、[Rahman 等](https://data.mendeley.com/datasets/xpvm6d6k6h/1)、[Partho 等](https://data.mendeley.com/datasets/h9pphm522g/2)、[Chin 等](https://doi.org/10.5281/zenodo.21537568)和 [Begum 与 Rahman](https://doi.org/10.5281/zenodo.21417053) 的开放数据集，均为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。部分原数据使用分割背景，研究样本不能代表所有批次。作者全名及文件标识见图注。
- [植物名称与异名](public/data/nomenclature.json)来自 Govaerts R (ed.). 2026. [WCVP: World Checklist of Vascular Plants](https://doi.org/10.34885/egs6-cp24). Facilitated by the Royal Botanic Gardens, Kew. [2026 年 6 月版本](https://sftp.kew.org/pub/data-repositories/WCVP/wcvp.zip)，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。筛选种级、同科且编号无冲突的记录，保留原名、命名人、发表文献、分类状态和异名。雪莲果另查 [Polymnia sonchifolia](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A206580-2)，近似拼写另核 [Dystaenia](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A837779-1)。
- 名录中两个杂交名的亲本另查邱园 [Allium × cornutum](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A927863-1) 和 [Citrus × lumia](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A771964-1)。页内并列亲本照片时，仍把杂交名计入缺图。馆藏包括[柏林植物标本馆](https://doi.org/10.15468/dlwwhz)，逐图的许可和原编号见图片索引。
- 蕨类 [Onoclea pensylvanica 的异名](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A154738-2)与原照片名称对照。两种黄麻拼写沿用同一条发表记录，可对读 [GRIN](https://npgsweb.ars-grin.gov/gringlobal/taxon/taxonomydetail?id=508768) 与 [POWO](https://powo.science.kew.org/taxon/833539-1)。
- [地区名](public/data/otherNames.json)使用 [TaiCOL 臺灣物種名錄](https://taicol.tw/static/upload/TaiCOL_taxon_20261030.zip) 2026-10-30 版（[CC BY 4.0](https://taicol.tw/zh-hant/policy)）。原文用于核对，另以 OpenCC 转换简体检索词。

## 样本、份量和食物化学

- 「成分细读」沿用下表美国、日本、台湾地区的原始成分表与各自授权。美国以 [USDA 数据下载页](https://fdc.nal.usda.gov/download-datasets/)为入口。FDC 指向特定记录，[NDB 用于跨版本核对](https://fdc.nal.usda.gov/help/)。编号相同也保留新旧样本的数值、原名与推算标记。[字段说明](https://fdc.nal.usda.gov/docs/Download_Field_Descriptions_Oct2020.pdf#page=8)与 [Foundation Foods 文档](https://fdc.nal.usda.gov/Foundation_Foods_Documentation/)解释了采样、分析和派生数据的差异。牛肉切割名参阅 [USDA IMPS 100](https://www.ams.usda.gov/sites/default/files/media/IMPS_100_Fresh_Beef%5B1%5D.pdf)。中文短名、状态和辨名注由本项目整理，原始检索名保留。
- 补表来自[文部科学省](https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html)（日本食品標準成分表（八訂）増補2023年から引用）与[台湾食品营养成分资料集](https://data.gov.tw/dataset/8543)。四份成分资料中有 4,896 份记录提供至少一项所选成分，包含表中明列的 0、微量与估计值。详见[逐表重建说明](scripts/pantry/README.md#按样本重建成分细读)。[氨基酸数据口径](https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR27/sr27_doc.pdf#page=31)与[游离氨基酸的呈味](https://www.umamiinfo.com/images/publications/umami_leaflet_sample_201504.pdf#page=11)分开解释，未按总量计算鲜度。

- [中国疾病预防控制中心营养与健康所的食物营养成分查询平台](https://nlc.chinanutri.cn/fq/)提供大陆食物成分表的[样品入口](src/folios/mainland.json)。站内保留便于辨认的短名与链接标识，营养数据与图片留在原站。大陆的分类标准条目与成分表样本分别标注。
- [美国农业部 FoodData Central](https://fdc.nal.usda.gov/data-documentation.html) 的 SR Legacy 提供[每百克水分和家用量具的折算克数](public/data/measures.json)。同名的 SR Legacy 与 Foundation Foods 样本保留 FDC ID 和来源，缺项、微量与零分列。[样本对照索引](src/folios/matched.json)区分原名完全一致、大小写或标点差异。称量仅用于展示不同食物形态，不构成份量建议。
- [份量图索引](public/data/helpings.json)源于美国国家癌症研究所 [ASA24 Portion Size Images](https://epi.grants.cancer.gov/asa24/resources/portionsize.html)。Image credit: Children's Nutrition Research Center, Baylor College of Medicine, Westat, and the National Cancer Institute. 依美国农业部 [FNDDS](https://www.ars.usda.gov/northeast-area/beltsville-md-bhnrc/beltsville-human-nutrition-research-center/food-surveys-research-group/docs/fndds-download-databases) 各版单一原料的编号与 USDA 样本关联，保留原文件名、原始份量说明与调查版本。图像缩小并转换为 WebP。碗盘大小与样本检验量是两个概念。
- [蛋白质骨架](src/folios/proteins.json)由[生成脚本](scripts/fieldguide/sweet-proteins.py)提取 α 碳坐标，取整和缩放用于展示。wwPDB 公开结构[按 CC0 提供](https://www.rcsb.org/pages/usage-policy)，见 [2D04](https://www.rcsb.org/structure/2D04)、[3AOK](https://www.rcsb.org/structure/3AOK)、[4MON](https://www.rcsb.org/structure/4MON) 和 [1BRZ](https://www.rcsb.org/structure/1BRZ)。神秘果蛋白取 [AlphaFold Protein Structure Database · AF-P13087-F1 v6](https://alphafold.ebi.ac.uk/entry/P13087)（Google DeepMind、EMBL-EBI，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）第 30–220 位残基，保留一条链。预测和实验结构单独标明，缺失片段不做补绘。
- [天然成分](public/data/constituents.json)与[食品添加剂结构](public/data/substances.json)按 [PubChem](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest) 的 CID、分子式和结构式关联，使用 [RDKit](https://www.rdkit.org/) 绘图。食材关联见[按部位的记录](public/data/phytochem.json)及[详卡文献](public/data/dossiers.json)。观察到的成分可能与气味无关。食品用合成香料优先按 [FEMA 号](https://www.femaflavor.org/fema-flavor-ingredient-library)核对，另按 [FAO 与 WHO 的 JECFA](https://www.fao.org/food/food-safety-quality/scientific-advice/jecfa/jecfa-additives/en/) 的 INS 注释核对编号和英文名。不同编号体系保留各自原文。
- [天然香料观察笔记](scripts/fieldguide/natural.txt)据 GB 2760—2024 表 B.2 的编号逐条整理，引用[原料图](scripts/fieldguide/natural-photos.json)、上述各图册和[分子参考](scripts/fieldguide/natural-compounds.json)。原料实物、举例、辨名、结构和工艺示意分开标明。来源植物、萃取物和加工制品不能互代。以 N005 八角与 N229 大茴香油为例，须同时查原料学名和产品英文名。

## 十三个资料库

十三个资料库合计 47,055 条记录。食材总索引的六个主题是不同切面，主题之间可以重叠，不能相加。原始资料的分类口径与覆盖范围不同，学名、俗名和食用形式存在交叉。地区名和部分字段经简体中文整理。

| 名录 | 记录 | 来源与整理方式 |
| --- | ---: | --- |
| 作物 | 2,813 | Davy 等的 [SAGHAS](https://doi.org/10.23708/LK5VUI) 与 van Zonneveld 等的 [Global Vegetable Species](https://doi.org/10.6084/m9.figshare.30556073.v1)，均为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。按学名合并，整理用途与分类。 |
| 食用植物 | 26,622 | Diazgranados 等，[World Checklist of Food Plants 2026 v3](https://doi.org/10.6084/m9.figshare.31441615.v3)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。提取分类、生活型、用途、分布与食用记录文献。 |
| 中文成分 | 1,195 | 台湾卫生福利部食品药物管理署[食品营养成分资料集](https://data.gov.tw/dataset/8543)，按样品编号整理俗名和营养字段并转为简体。[政府资料开放授权条款第 1 版](https://data.gov.tw/license) |
| 美国成分 | 2,544 | [USDA FoodData Central](https://fdc.nal.usda.gov/)，SR Legacy 2018。取每 100 克可食部分的记录与营养字段。 |
| 食物分类 | 5,798 | [FoodOn](https://foodon.org/) 的食物材料分支，2026-09-20，CC BY 4.0。取名称、标识和显式分类关系。 |
| 辅料 | 716 | [Open Food Facts](https://static.openfoodfacts.org/data/taxonomies/additives.json) 的 E 编码、类别、名称与功能，部分名称取自 Wikidata。[下载单独的改编数据库](public/data/additives.json)，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 继续提供。 |
| 中国食药物质 | 100 | [国家正式文件与核对快照](src/regulations.json)。选录国家目录 106 项中的植物、菌藻及其制品。括号内名称不拆分，生物观察与法规列名分开存放。 |
| 厨房笔记 | 366 | [检索词、部位、物种举例与观察](public/data/guide.json)。AI 辅助整理。源于印度香料局 52 个编号的笔记有 54 则，另含各地调味、蔬果、菌藻、谷物和配料。 |
| 国内分类 | 439 | [GB 2763—2026](https://nyncw.sh.gov.cn/ncpaqnybz/20260814/4f267e467b904868a83fd68fe239f661.html) 食品举例 326 项、[GB 14880—2012](https://www.nhc.gov.cn/sps/c100088/201203/100839a08ca743c298c6fcf9c7373680/files/1732844486534_52257.pdf) 营养强化剂相关表 78 行、[2022 年第 4 号公告](https://zwfw.nhc.gov.cn/kzx/tzgg/sptjjxpzsp_224/202208/t20220829_2363.html) 附件 1 的 35 行食品菌种。 |
| 国际商品 | 1,980 | [Codex 农残数据库](https://codex.fao.org/codex-texts/codex-online-databases/pesticides-residues/commodity-categories)的 1,103 条记录，另按 [CXA 4-1989 分类文件](https://openknowledge.fao.org/handle/20.500.14283/cd9135en)增补 877 条名称与页码。 |
| 美日成分 | 1,669 | [USDA Foundation Foods](https://fdc.nal.usda.gov/download-datasets/) 2026 年 10 月版 294 项，CC0。[日本食品標準成分表（八訂）増補2023年から引用](https://www.mext.go.jp/a_menu/syokuhinseibun/mext_00001.html)，2026 年 3 月勘误版 1,375 项。保留样品编号和原文名称，节选 10 个字段，中文由本项目整理。 |
| 添加剂国标 | 2,333 | [GB 2760—2024](https://gdgrain.gd.gov.cn/attachment/0/561/561845/4506199.pdf) 的表 A.1、B.2、B.3、C.1、C.2、C.3。按品种组或表内序号索引，不含具体使用条件。 |
| 原料公告 | 480 | [20 份文件及附件](scripts/pantry/notices.json)，收录 147 条新食品原料和 333 条食品添加剂相关记录。以[2009—2021 年汇总](https://zwfw.nhc.gov.cn/kzx/tzgg/sptjjxpzsp_224/202305/t20230515_2517.html)为起点，另查 2022 年至 [2026 年第 7 号公告](https://zwfw.nhc.gov.cn/kzx/tzgg/sptjjxpzsp_224/202611/t20261127_3395.html)。同名调整分列，未纳入食品相关产品。 |

[国际分类增补索引](public/data/cxa.json)的原始文献为 FAO and WHO. 2026. *Classification of foods and animal feeds*. CXA 4-1989. Codex Alimentarius Commission, Rome. © FAO and WHO, 2026. [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)。本项目整理中文检索词、分组、编码与页码，按学名匹配物种，保留原许可。该索引为独立整理的检索辅助材料，未经两机构审定。食品分类包括有毒、受限或不能直接食用的品项。不能以分类或文献记录推定某种原料或其部位可食。

[日本文部科学省数据引用说明](https://www.mext.go.jp/a_menu/syokuhinseibun/)及[使用条款](https://www.mext.go.jp/b_menu/1351168.htm)。三类成分索引共有 5,408 条样本。原表计量方法和处理条件有差异，营养素缺失、推定值和微量标记分开处理。

### 中国食药物质与调味名称

- [卫法监发〔2002〕51 号附件 1](https://zwfw.nhc.gov.cn/kzx/zcfg/xspylsp_237/200202/t20020228_1316.html)的 87 项中选录 81 项，原文件只列名称。未把附件 2 的保健食品原料并入。
- [2019 年第 8 号](https://zwfw.nhc.gov.cn/kzx/tzgg/qt_235/202001/t20200106_1452.html)新增 6 项，均限香辛料和调味品用途。[2023 年第 9 号附件](https://www.nhc.gov.cn/sps/c100088/202311/5b062dd13fe646198b56c7d76a99aab4/files/1734002827682_24428.pdf) 9 项和[2024 年第 4 号附件](https://www.nhc.gov.cn/sps/c100088/202408/53150d0918ec40899b5293147ec0dd01/files/1743489816870_85520.pdf) 4 项均有按干品计的安全限量。人群说明另见 [2023 年官方说明](https://www.samr.gov.cn/xw/sj/art/2023/art_8d005589c2914083a4aa9442102babf8.html)和 [2024 年公告解读](https://wsjk.ln.gov.cn/wsjk/index/syxwxx/zcjd/2024082618294573714/index.shtml)。
- 新食品原料索引与食药物质名录分开。图鉴按公告条目标识关联原文，[2026 年第 5 号公告解读](https://zwfw.nhc.gov.cn/kzx/tzgg/sptjjxpzsp_224/202605/t20260528_3275.html)中的蛋白核小球藻名称沿用文件原文。历史公告单独保留，不把原料资格扩展至其他藻种。
- [市场监管总局公布的总数](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/tssps/art/2026/art_fcdb8ed8982e45ed8250cdb0adcdb586.html)与原始快照的 106 项一致。公开图鉴和 CSV 仅列其中 100 项。核对日期见快照。[目录管理规定](https://www.nhc.gov.cn/cms-search/downFiles/095988c378c549e28082c987d2ab0af2.pdf#page=10)明确动态管理。实际使用需继续查验现行文件。
- [厨房笔记的分项阅读资料](src/guide-sources.json)按稳定标识关联文章。参考了[美国 21 CFR § 182.10（2025 版）](https://www.govinfo.gov/content/pkg/CFR-2025-title21-vol3/xhtml/CFR-2025-title21-vol3-sec182-10.html)中的部分香草名、[农业部门的品种介绍](https://nyncw.cq.gov.cn/zwxx_161/mtbb/202209/t20220921_11127975.html)和 [Kew 的异名处理](https://powo.science.kew.org/)。美国文件仅供对读名称。普通食品另查各自依据，例如[五指毛桃复函](https://zwfw.nhc.gov.cn/kzx/tzgg/xspylsp_225/201403/t20140313_1277.html)。检索词覆盖亲缘植物、不同品种、加工品和易混名称，不能当作物种异名表或准入目录。
- [印度香料局编号](https://www.indianspices.com/sites/default/files/spices%20list%20under%20purview%20of%20spices%20board.pdf)与中国调味名称是两套参考。中国部分以 [GB/T 12729.1—2008](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=340A4AF12A860FB365729480933AFDC8)、[2026 版实施信息](https://std.samr.gov.cn/gb/search/gbDetailed?id=5CB12E0EFAA02034E06397BE0A0A34FB)和[食品伙伴网的整理](https://yanfa.foodmate.net/news/show-2571.html)为检索参考。2026 版定于 2027 年 4 月 1 日实施。罂粟种子另见[卫计生函〔2013〕113 号](https://www.nhc.gov.cn/sps/c100087/201306/757c0cedc1504f4c924483368e3a1f0d.shtml)。

新增资料的[复核与重建方法](scripts/pantry/README.md)独立于常规构建。网站与离线 CSV 使用同一份选录，检索时不改动正式列名。

[Wikidata 标签](https://www.wikidata.org/wiki/Wikidata:Licensing) 为 CC0。[iNaturalist 俗名索引](https://www.inaturalist.org/taxa/inaturalist-taxonomy.dwca.zip) 用于辅助检索。保留各来源的分类差异。

## 标本毫米尺

[薄荷和紫苏的小坚果](https://louiseboo.github.io/FlavorFlora/#folio/M82?nutlets=92~106)可以在相同比例下读数。两个放大图各自适配画面，不能靠放大后的面积判断实物大小。轮廓和纹样都是为阅读重绘的示意图。原始照片保留在各馆的网页，不随站点再分发。

- [唇形科的九条记录](src/folios/nutlets.json)来自韩国国立生物资源馆 2019 年种子图册第一卷。编号为跨页图版左页页码，长宽和误差依照[读图说明](https://www.nibr.go.kr/aiibook/access/ecatalogt.jsp?Dir=993&start=12)抄录。薄荷保留图册原学名，另附[邱园异名依据](https://powo.science.kew.org/taxon/77283045-1)。
- [其余 180 条测量记录](src/folios/measurements.json)按格罗宁根大学与德国考古研究院的 [Digital Plant Atlas](https://p-atlas.app.rug.nl/) 图版号和 MI 馆藏编号定位。保留原页拉丁名、器官名称和毫米数。读[荜茇的单果](https://p-atlas.app.rug.nl/item/Photo/84327)时可和[整个果穗](https://p-atlas.app.rug.nl/item/Photo/81405)对照。每个读数只描述相应材料，不作为整个物种、产区或市售商品的平均值。
- 样本描述与“种子”这一商品名分开。果皮包裹着种子时，按实际测量的果实、分果或果核标注。没有同时给出长和宽的图版只附参考链接。

## 种子、植物性状与分布

- Roeland Kindt（2025）整理的 [Seed Information Database 名录](https://doi.org/10.5281/zenodo.15055069)，CC BY 4.0。按唯一同名记录建立 9,956 条链接。
- SER、INSR 与英国皇家植物园邱园的 [Seed Information Database](https://ser-sid.org/about)，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。141 份种子资料快照，按[称量对象](https://ser-sid.org/definitions/seed-weights)整理可用的中位数、范围、记录数和贮藏信息。天平用样本数据换算，果皮、种子、批次与含水量都会影响结果。
- 896 种植物的观测性状来自 SAGHAS 转录的 [Joswig 等（2022）](https://doi.org/10.1038/s41559-021-01616-8)生态区观测汇总，未采用估算补值。
- [Flora Codex, LLC](https://github.com/floracodex/wgsrpd-geojson/releases/tag/v1.0.0) 的植物地理区边界，CC BY 4.0，基于 [TDWG WGSRPD](https://www.tdwg.org/standards/wgsrpd/) 与 [Natural Earth](https://www.naturalearthdata.com/)。项目对边界做了简化、投影和小岛标点，以 367 个区码关联分布。地理分布、驯化地点与当代产区分别解读。

### 香菜图版

README 中四张可点击的照片为下表第 1、2、4、5 项。各图分别居中取景、缩放，附中英文图签并转为 PNG。每张改编图沿用所对应原作的 CC BY-SA 许可。

- [芫荽籽](docs/coriander-seed.png) · Sanjay Acharya · CC BY-SA 4.0
- [鲜叶](docs/coriander-leaf.png) · Thamizhpparithi Maari · CC BY-SA 3.0
- [白花](docs/coriander-flower.png) · H. Zell · CC BY-SA 3.0
- [青果](docs/coriander-fruit.png) · Sapna Sony · CC BY-SA 4.0

[九幅图导读](https://louiseboo.github.io/FlavorFlora/#plant/C79/seed)与 [阅读页中的图鉴截图](docs/coriander.png)按下面的次序展示。图像缩放后转为 WebP。网页可以裁切预览，柔光模式对部分照片微调明暗、对比度和饱和度。放大时保留完整构图，不套用预览滤镜。各图分别遵循原许可。

| 原作 | 作者或机构 | 许可 |
| --- | --- | --- |
| [Coriander Seeds.jpg](https://commons.wikimedia.org/wiki/File:Coriander_Seeds.jpg) | Sanjay Acharya | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [A scene of Coriander leaves.JPG](https://commons.wikimedia.org/wiki/File:A_scene_of_Coriander_leaves.JPG) | Thamizhpparithi Maari | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [Coriandrum sativum (coriander), closer view of small white flower umbels (SaatPilot).jpg](https://commons.wikimedia.org/wiki/File:Coriandrum_sativum_%28coriander%29,_closer_view_of_small_white_flower_umbels_%28SaatPilot%29.jpg) | Steffen Bauer Saatpilot.de / Steffen Bauer SaatPilot | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| [Coriandrum sativum 003.JPG](https://commons.wikimedia.org/wiki/File:Coriandrum_sativum_003.JPG) | H. Zell | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| [Coriander Green Seeds (Coriandrum sativum) in Shimla.jpg](https://commons.wikimedia.org/wiki/File:Coriander_Green_Seeds_%28Coriandrum_sativum%29_in_Shimla.jpg) | Sapna Sony | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [Coriander Leaves - മല്ലിയില.jpg](https://commons.wikimedia.org/wiki/File:Coriander_Leaves_-_%E0%B4%AE%E0%B4%B2%E0%B5%8D%E0%B4%B2%E0%B4%BF%E0%B4%AF%E0%B4%BF%E0%B4%B2.jpg) | Shijan Kaakkara | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [Dried coriander in bamboo basket.jpg](https://commons.wikimedia.org/wiki/File:Dried_coriander_in_bamboo_basket.jpg) | Fumikas Sagisavas | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| [EdibleSeed · Root/Coriander/S20241130_0002.jpg](https://data.mendeley.com/datasets/9xgk2vc3sv/2/files/e197944a-fea6-43bb-81f6-6a258ce1b406) | Mohammad Manzurul Islam, Shairin Akter Hashi, Swarna Rani Dey, Maisha Rahman, Md Rakibul Hasan | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Echter Koriander (ganz und gemahlen).jpg](https://commons.wikimedia.org/wiki/File:Echter_Koriander_%28ganz_und_gemahlen%29.jpg) | Bangin | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) |

### 查阅和校验

页脚「资料来源」导出的 CSV 逐条列出主题图册、初版详卡照片及食材特写的出处与许可。表中同一图像可对应多个不同主题。名录照片、CT 切片和份量对照另随各自的条目注明。

`npm run verify:photos` 在本地检查图像能否解码、署名与许可字段、来源网址格式及预览设置，不向来源网站发起批量请求。少部分公有领域图像的原始元数据没有个人署名。新增照片时，可先用 `node tests/photos.mjs --measure .cache/measurements.json` 输出测量记录，再用 `node scripts/print-profiles.mjs .cache/measurements.json` 更新预览设置。图版顺序来自 [分步图注](src/seed-stories.js) 与原始图片标签。使用 `node scripts/plant-index.mjs` 更新索引。

## 字体和图标

中文标题与特写使用[朱雀仿宋 v0.212](https://github.com/TrionesType/zhuque/releases/tag/v0.212)（[许可](public/licenses/ZhuqueFangsong.txt)），缺字回退到 [Noto Serif SC](public/licenses/NotoSerifSC.txt) 与系统字体。正文、界面和数字使用 [Noto Sans SC](public/licenses/AtlasSans.txt)，学名斜体使用 [Cormorant Garamond](public/licenses/Cormorant.txt)，刊名使用 [Fraunces](public/licenses/Fraunces.txt)。[子集脚本](scripts/typography.py) 提取并重命名字形子集。网站与离线文件不依赖在线字体。

日文标题用 [Noto Serif JP](https://github.com/google/fonts/tree/main/ofl/notoserifjp)，正文用 [Noto Sans JP](https://github.com/google/fonts/tree/main/ofl/notosansjp)。韩文对应 [Noto Serif KR](https://github.com/google/fonts/tree/main/ofl/notoserifkr) 和 [Noto Sans KR](https://github.com/google/fonts/tree/main/ofl/notosanskr)。四种语言共用英文刊名、拉丁学名斜体和数字字形。区域字体按译文取字，仅在对应文字范围内加载，随在线与离线版一并提供。原始许可随仓库提供（[NotoSerifJP](public/licenses/NotoSerifJP.txt)、[NotoSansJP](public/licenses/NotoSansJP.txt)、[NotoSerifKR](public/licenses/NotoSerifKR.txt)、[NotoSansKR](public/licenses/NotoSansKR.txt)）。更新译文后可用 `python3 scripts/typography.py <缓存目录> jpsans jpbook krsans krbook` 重新生成字形子集。

早期版面使用的[霞鹜文楷](public/licenses/LXGWWenKai.txt)、[Noto Sans SC](public/licenses/NotoSansSC.txt) 与 [Fredoka](public/licenses/Fredoka.txt) 仍保留在仓库中。各字体遵循 SIL Open Font License 1.1。界面图标使用 [Lucide](public/licenses/Lucide.txt)。

## 如何纠错

发现记录、署名或许可有误，请[提交来源与具体条目](https://github.com/louiseboo/FlavorFlora/issues/new/choose)。食物名称、历史记录和图片本身不足以判断能否食用，更不能替代医学、野外采食或法规判断。
