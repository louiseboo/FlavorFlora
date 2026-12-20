<a href="https://louiseboo.github.io/FlavorFlora/"><img src="docs/cover.png" width="100%" alt="FlavorFlora. Sicilian lemons on the branch, on the cover of a food atlas for children and adults."></a>

<p align="center"><a href="https://louiseboo.github.io/FlavorFlora/"><strong>Open atlas</strong></a> · <a href="https://louiseboo.github.io/FlavorFlora/#balance">Seed scale</a> · <a href="https://github.com/louiseboo/FlavorFlora/releases/latest/download/FlavorFlora.html">Offline</a> · <a href="README.md">中文</a></p>

# One plant, two very different scents

Chop fresh cilantro and you get a sharp green smell. Crush a few coriander seeds and you might think of orange peel. The two come from the [same plant](https://louiseboo.github.io/FlavorFlora/#food/1). The little round “seed” in the spice jar is actually a fruit.

I work in food R&D. Questions like this are my favorite part of the job. I built **FlavorFlora** for children and grown-ups who want to get to know what's on their plates. I think learning to taste is a way of developing an eye for beauty, too. Try naming the one small difference that makes you prefer one bowl of soup over another.

The atlas is in **Simplified Chinese**. You can search by an English name or a scientific name, such as *Coriandrum sativum*.

## How many sesame seeds weigh as much as one soybean?

<a href="https://louiseboo.github.io/FlavorFlora/#balance"><img width="100%" src="docs/balance.gif" alt="A balance reaches its closest match at 79 sesame seeds to one soybean, using this pair of sample measurements."></a>

[Move the slider](https://louiseboo.github.io/FlavorFlora/#balance) to find out. These estimates use measured seed weights. Results vary across samples.

- [Specimen table](https://louiseboo.github.io/FlavorFlora/#board) · Hide the names and compare two leaves, fruits, seeds or spices side by side.
- [Flavor wheel](https://louiseboo.github.io/FlavorFlora/#wheel) · Start with a scent and follow it to an unfamiliar ingredient.
- [Aroma molecules](https://louiseboo.github.io/FlavorFlora/#molecules) · Explore 45 compounds, their structures and selected food associations.
- [Browse seven food topics](https://louiseboo.github.io/FlavorFlora/#pantry) · Follow a spice from its everyday name to the species, or compare protein per 100 g across composition samples.
- [Global index](https://louiseboo.github.io/FlavorFlora/#atlas) · Explore 71,848 records in 14 overlapping catalogs, including 409 kitchen notes. The collection is growing. Records can describe a species, a product, a sample or a regulatory entry.
- [China’s national food–medicine list](https://louiseboo.github.io/FlavorFlora/#atlas/med) · View all 106 entries from four official documents, with source links and use restrictions. [Download the Chinese CSV](https://louiseboo.github.io/FlavorFlora/data/food-medicine-cn.csv).

The illustrated collection contains 96 ingredient profiles, 365 credited photographs and plates, 142 short tasting notes and six specimen sets. The index includes a further 2,326 credited thumbnails. Cover photograph by [Laila Pozzo](https://commons.wikimedia.org/wiki/File:Limone_di_Siracusa_IGP_3.jpg), cropped and resized under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Open each profile for its photo credits. The specimen table uses AI-generated leaf illustrations. This educational collection is unsuitable for wild food identification, medical advice or regulatory decisions.

## Take it offline

[Download FlavorFlora.html](https://github.com/louiseboo/FlavorFlora/releases/latest/download/FlavorFlora.html) (about 86 MiB) and open the file in a modern browser. Images, data, games and fonts are bundled. External references need a connection. Favorites and scores stay in the current browser, with separate storage for the website and local file.

## Run from source

Use Node.js 22 and npm. The repository includes the data and images.

```sh
git clone https://github.com/louiseboo/FlavorFlora.git
cd FlavorFlora
npm ci
npm run dev
```

Install a browser with `npx playwright install chromium` if Chrome is unavailable. Run `npm test`, `npm run build`, `npm run verify` and `npm run verify:a11y` in order. The build produces `dist/` and the self-contained `食趣园.html`.

[Source code under MIT](LICENSE) · [Credits and separate data licenses](SOURCES.md) · [Contributing](CONTRIBUTING.md)

Have a local name for an ingredient, a source to share or a correction? [Open an issue](https://github.com/louiseboo/FlavorFlora/issues/new/choose). If the atlas made you look at dinner a little differently, a star helps other curious eaters find it.
