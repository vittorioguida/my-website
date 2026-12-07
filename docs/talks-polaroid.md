# Papers and talks on the Research page

`talks.html` is a small redirect to `research.html#talks`, so old links keep working.

- Papers: `Scripts/publicationsData.js`. Write authors as `V. Guida` (your name
  is put in bold). `topics` drives the filter: `ai`, `sustainability`,
  `organizations`. Published papers need `fullAuthors`, plus `doi`, `volume`,
  `number` and `pages` when they exist; "Copy BibTeX" is built from these.
- Talks: `Scripts/talksData.js` (`window.TALKS`). `date` is `"2025-11-07"` or
  `"February 2026"`. The three most recent talks with `featured: true` get a
  photo; `imgPos` sets its CSS `object-position`. `desc` and `long_desc` are
  not displayed.
- Rendering: `Scripts/research.js`. "Published work" opens on the latest year
  that has papers; the year buttons come from the data.
- After editing the data, run `node tools/build.js`. It refreshes the static
  copy and the search-engine data inside `research.html`. Visitors with
  JavaScript see the new data even if you forget.
- "Selected papers" and "Latest talk" on the home page are plain HTML in
  `index.html`.
- When you change a CSS or JS file, raise the `?v=` number in the HTML pages so
  browsers do not mix old and new files.
