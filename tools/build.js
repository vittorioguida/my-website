// Writes the static copy of papers and talks, and the structured data for
// search engines, into research.html. Run after editing the data files:
//   node tools/build.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const publications = require('../Scripts/publicationsData.js');
const view = require('../Scripts/research.js');
global.window = {};
require('../Scripts/talksData.js');

const blocks = view.sections(publications, global.window.TALKS);

const articles = publications.filter((p) => p.type === 'Journal Article').map((pub) => ({
  '@type': 'ScholarlyArticle',
  headline: pub.title.trim(),
  author: pub.fullAuthors.map((name) => ({ '@type': 'Person', name: name.split(', ').reverse().join(' ') })),
  datePublished: String(pub.year),
  isPartOf: { '@type': 'Periodical', name: pub.journal },
  url: view.paperUrl(pub),
  ...(pub.doi && { identifier: `doi:${pub.doi}` })
}));
const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': articles }, null, 2).replace(/</g, '\\u003c');
blocks['structured-data'] = `<script type="application/ld+json">\n${json}\n</script>`;

const file = path.join(root, 'research.html');
let html = fs.readFileSync(file, 'utf8');
Object.entries(blocks).forEach(([name, content]) => {
  const marker = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
  if (!marker.test(html)) throw new Error(`Marker not found in research.html: ${name}`);
  html = html.replace(marker, (_, open, close) => `${open}\n${content}\n${close}`);
});
fs.writeFileSync(file, html);
console.log('research.html updated');
