# 一起修订食趣园

本版以香草、香辛料和蔬菜为主。补充记录时请同时核对名称、物种、食用部位、原表配料和附图，排除动物来源食材和对应的混合样本。保留植物成分表中的蛋白质数值。法规原始快照用于核对，站内选录与 CSV 共用 `src/medicine-csv.js` 的筛选规则。

欢迎从一条小改动开始。你可以帮忙补一个家乡叫法，核对一张图，或修复一个手机上的排版问题。

## 不写代码也能参与

到 [Issues](https://github.com/louiseboo/FlavorFlora/issues/new/choose) 留下食材名、具体位置和建议。如果是纠错，最好附上原始论文、数据库记录、机构公告或照片的原始文件页。食材详卡右上角可以复制直达链接。

- 俗名请写明地区、语言和对应部位，同名不同物种时尤其有用。
- 图片请提供可公开复用的来源、作者和具体许可，注明是否裁切或调整过。无需上传未经授权的图片或私人素材。
- 食用历史、药用记载、获准使用和现代食用安全是不同的问题。请避免把它们混写成建议。

## 参与开发

用 Node.js 22 运行 `npm ci` 和 `npm run dev`。数据已经随仓库提供，普通开发不需要运行联网采集脚本。请在分支上提交小而完整的修改，在 PR 里写明读者会看到的变化、验证结果和适用的数据出处。

| 位置 | 内容 |
| --- | --- |
| `src/entries.txt`、`scripts/taxa.txt`、`src/data.js` | 食材、学名和字段解析。已有编号同时用于收藏与分享链接，请保持稳定。 |
| `src/content.js`、`src/atlas.js` | 详卡、资料说明和名录视图 |
| `src/folios.js`、`src/reader.js`、`src/folios.css` | 跨库图文主题、图版与成分样本 |
| [主题数据说明](scripts/folios/README.md) | 主题编号、图片署名、校验与覆盖统计 |
| [名录图像与证据](scripts/fieldguide/README.md) | 标本、份量、地区名、风味分子与样本核对 |
| `src/biology.js`、`src/balance.js`、`src/molecule.js` | 种子、天平和分子 |
| `src/app.js`、`src/edition.js`、`src/ui.js` | 路由、分享、卷首语与交互 |
| `src/style.css`、`src/edition.css` | 界面和印刷风格 |
| `src/photos.json`、`public/data/credits.json` | 图片来源、作者和许可 |
| `public/data/`、`scripts/` | 分开发布的数据、可选整理工具及构建脚本 |

## 如何验证

本机没有 Chrome 时，先执行 `npx playwright install chromium`。

```sh
npm test
npm run build
npm run verify
npm run verify:a11y
```

- 内容校验遍历全球名录的各个资料库，包括食药物质与香辛料的覆盖、图像包校验和、样本编号、署名、结构图及题库。
- 构建输出静态目录与独立 HTML。通过 `npm run preview` 预览，另外断网打开 `食趣园.html` 检查图片和字体。
- 交互测试覆盖桌面和手机，含收藏、检索、直达链接、剪贴板不可用的情况和小游戏。WebKit 触控复核可用 `npx playwright install webkit` 后运行 `ENGINE=webkit npm run verify`。
- 无障碍测试用 axe 扫描桌面和手机的常用界面。修改布局时也请检查键盘焦点、放大显示和窄屏换行。

改动图鉴名称、部位、风味或检索词后，请运行 `node scripts/kitchen-index.mjs` 更新[四语表](docs/ingredients.csv)。用 `node scripts/kitchen-index.mjs --check` 比对，保留 CSV 开头的 UTF-8 BOM。

`npm run cover` 重绘经典书封、香菜生长图和标本桌图版。`node scripts/reader-plates.mjs` 用本地图版、结构式和 CT 切片排印仓库的窄屏和宽屏插图、静态版及 A4 练习页。可在命令末尾选填一个或多个项目，例如 `pepper`（花椒、黑胡椒和柠檬）、`taste`（风味轮动图与静帧）、`apple`（苹果断层）、`aroma`、`cover`、`quiz`、`scan`、`print`。发布前核对 [SOURCES.md](SOURCES.md) 的署名。导读中的插图、CSV 和 PDF 直链固定在提供文件的提交上，更新时先发布素材，再同步修改各语言导读中的链接。日常构建无需更新字体。修改子集时请阅读 [scripts/typography.py](scripts/typography.py) 中的来源、版本摘要与 [SOURCES.md](SOURCES.md) 中的许可。

## Contributions in English

Issues in English are welcome. Include the ingredient, the relevant link or screenshot, what you observed and a source for factual changes. Keep existing food IDs stable. Please run the four checks above before submitting code and document image provenance and licenses separately.

After changing names, parts, tags or aliases, regenerate the [four-language CSV](docs/ingredients.csv) with `node scripts/kitchen-index.mjs` and verify it with `node scripts/kitchen-index.mjs --check`. Run `node scripts/reader-plates.mjs` for the repository plates and printable quiz. Cite the original assets, publish them first and pin the links in all reading guides to that commit.
