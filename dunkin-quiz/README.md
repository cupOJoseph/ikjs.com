# Which Dunkin' drink are you?

An independent, static personality quiz. It has 26 questions across four chapters, 104 possible drink orders across eight personality families, local progress saving, a four-part personality blend, and result links.

Open this directory through any static server. For example, from the repository root:

```sh
python3 -m http.server 8765
```

Then open `http://localhost:8765/dunkin-quiz/`. Run the scoring checks with `node --test dunkin-quiz/quiz-data.test.mjs`.

GitHub Pages serves this directory at `https://ikjs.com/dunkin-quiz/` when the branch is merged into `main`. The page is absent from the portfolio navigation and has `noindex, nofollow` metadata so it stays unlisted. Anyone with the URL can still visit or share it.

When editing the JavaScript or CSS, bump the version query on the asset URLs in `index.html` and the data import in `app.js` so returning visitors do not mix cached files from different versions.

Drink bases and customization choices were checked against [Dunkin's menu](https://www.dunkindonuts.com/menu/), its [flavor shot and swirl guide](https://news.dunkindonuts.com/blog/dunkin-flavor-shot-flavor-swirl), its [Refresher customization announcement](https://news.dunkindonuts.com/news/new-menu-april-2026), and its [December 2026 holiday menu](https://news.dunkindonuts.com/news/dunkin-new-holiday-menu-and-play-doh-collection-december-2026/). Peppermint Mocha Swirl and some Refresher flavors are seasonal; availability varies by location. Dunkin describes orange and pink as its familiar brand colors in its [brand announcement](https://news.dunkindonuts.com/news/releases-20180925). This is a fan project; it does not use the official logo or claim affiliation.
