<a href="https://louiseboo.github.io/FlavorFlora/"><img src="docs/cover.png" width="100%" alt="FlavorFlora. Sicilian lemons on the branch, on the cover of a food atlas for children and adults."></a>

<p align="center"><a href="https://louiseboo.github.io/FlavorFlora/"><strong>Open atlas</strong></a> · <a href="https://louiseboo.github.io/FlavorFlora/#balance">Seed scale</a> · <a href="https://github.com/louiseboo/FlavorFlora/releases/latest/download/FlavorFlora.html">Offline</a> · <a href="README.md">中文</a></p>

# One plant, two very different scents

Chop fresh cilantro and you get a sharp green smell. Crush a few coriander seeds and you might think of orange peel. The two come from the [same plant](https://louiseboo.github.io/FlavorFlora/#food/1). The little round “seed” in the spice jar is actually a fruit.

I work in food R&D. Questions like this are my favorite part of the job. I built **FlavorFlora** for children and grown-ups who want to get to know what's on their plates. I think learning to taste is a way of developing an eye for beauty, too. Try naming the one small difference that makes you prefer one bowl of soup over another.

The atlas is in **Simplified Chinese**. You can search by an English name or a scientific name, such as *Coriandrum sativum*.

## How much water is in 100 grams of coriander?

[Fresh leaves](https://louiseboo.github.io/FlavorFlora/#folio/C79/food/169997) contain 92.2 grams of water per 100 grams. [Dried leaves](https://louiseboo.github.io/FlavorFlora/#folio/C79/food/170921) contain 7.30 grams. Try comparing both with [coriander fruits](https://louiseboo.github.io/FlavorFlora/#folio/C79/food/170922) in the same table.

## Could you tell cilantro and parsley apart without the labels?

[Hide the names](https://louiseboo.github.io/FlavorFlora/#board) and pick two leaves. Look at the edges first, then follow the veins back to the stalk.

<a href="https://louiseboo.github.io/FlavorFlora/#board"><img src="docs/leaves.png" width="100%" alt="Twelve leaves on the specimen table"></a>

## How many sesame seeds weigh as much as a soybean?

Try [the balance](https://louiseboo.github.io/FlavorFlora/#balance). For the samples shown, the closest whole number is **79**. Change the samples to see how the answer changes.

<a href="https://louiseboo.github.io/FlavorFlora/#balance"><img src="docs/balance.gif" width="100%" alt="Adding sesame seeds to balance a soybean"></a>

## Inside the atlas

Start with [herbs and spices](https://louiseboo.github.io/FlavorFlora/#pantry/spice) or [vegetables](https://louiseboo.github.io/FlavorFlora/#pantry/vegetable). Examine [the ingredients in a spice blend](https://louiseboo.github.io/FlavorFlora/#folio/G73?blend=1), compare two [mint fruits](https://louiseboo.github.io/FlavorFlora/#folio/M82?nutlets=92~106) on a millimetre scale, or [compare regional names](https://louiseboo.github.io/FlavorFlora/#regions/names).

The [1,861 illustrated topics](docs/folios.tsv) include 577 tagged as herbs or spices. The [13 catalogues](https://louiseboo.github.io/FlavorFlora/#atlas) contain 47,055 records, including 5,408 food composition samples. A plant may have multiple entries by region, part and processing method. All three coriander samples keep their original names, IDs and measurements.

This edition focuses on plant foods, fungi, algae and kitchen ingredients. It excludes animal-derived ingredients. The [Chinese food and medicine selection](https://louiseboo.github.io/FlavorFlora/#atlas/med) shows 100 of the 106 official entries. Consult the [original sources](SOURCES.md) for names and restrictions. Use product labels for dietary and allergen decisions.

## Take it offline

[Download FlavorFlora.html](https://github.com/louiseboo/FlavorFlora/releases/latest/download/FlavorFlora.html) and open the file in a modern browser. Images, data, games and fonts are bundled. External references need a connection. Favorites and scores stay in the current browser, with separate storage for the website and local file.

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
