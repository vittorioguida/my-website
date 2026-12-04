# Talks on the Research page

Talks are part of `research.html` (section `#talks`). The old `talks.html` is a
small redirect to `research.html#talks` so existing links keep working.

- Data: `Scripts/talksData.js` (`window.TALKS`). Each talk has `title`, `event`,
  `venue`, `date` (`"2025-11-07"` or `"February 2026"`), `location`, `img`
  and optionally `imgPos` (CSS `object-position`).
- Rendering: `Scripts/research.js` sorts talks newest first, groups them by
  year and builds a photo card for each. The `desc`, `long_desc` and
  `featured` fields are not displayed.
- Styling: the `.talk-*` rules in `Styles/style.css`, section 6.
- Without JavaScript the page shows a static copy inside `<noscript>`. That
  copy is generated from the data files, so regenerate it after adding a talk
  (or ask Claude to).
