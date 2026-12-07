// Research page. The HTML for papers and talks is built here from
// Scripts/publicationsData.js and Scripts/talksData.js. tools/build.js uses the
// same functions to write a static copy into research.html, so the page also
// works without JavaScript and search engines see the full list.
const ResearchView = (() => {
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const esc = (text) => String(text == null ? '' : text).trim()
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // ── Papers ─────────────────────────────────────────────────

  const paperUrl = (pub) => (pub.doi ? `https://doi.org/${pub.doi}` : pub.link);

  const highlightMe = (authors) =>
    esc(authors).replace(/V\. Guida/g, '<strong>$&</strong>');

  function bibtex(pub) {
    const surname = pub.fullAuthors[0].split(',')[0].toLowerCase();
    const word = (pub.title.match(/[A-Za-z]{5,}/) || ['paper'])[0].toLowerCase();
    const fields = [
      ['title', `{${pub.title.trim()}}`],
      ['author', pub.fullAuthors.join(' and ')],
      ['journal', pub.journal],
      ['year', pub.year],
      ['volume', pub.volume],
      ['number', pub.number],
      ['pages', pub.pages && pub.pages.replace('-', '--')],
      ['doi', pub.doi],
      ['url', pub.doi ? null : pub.link]
    ].filter(([, value]) => value);
    const body = fields.map(([key, value]) => `  ${key} = {${value}}`).join(',\n');
    return `@article{${surname}${pub.year}${word},\n${body}\n}`;
  }

  function entry(pub) {
    const title = esc(pub.title);
    const url = paperUrl(pub);
    const external = 'target="_blank" rel="noopener noreferrer"';
    const actions = [];
    if (pub.doi) {
      actions.push(`<a class="action" href="${esc(url)}" ${external} aria-label="DOI: ${title}">DOI</a>`);
    } else if (url) {
      const label = /\.pdf(\?|#|$)/i.test(url) ? 'PDF' : 'Paper';
      actions.push(`<a class="action" href="${esc(url)}" ${external} aria-label="${label}: ${title}">${label}</a>`);
    }
    if (esc(pub.abstract)) {
      actions.push(`<button class="action js-only" type="button" aria-expanded="false" aria-controls="abstract-${pub.id}" aria-label="Abstract: ${title}">Abstract</button>`);
    }
    if (pub.fullAuthors) {
      actions.push(`<button class="action js-only" type="button" data-bibtex="${pub.id}" aria-label="Copy BibTeX: ${title}">Copy BibTeX</button>`);
    }

    return [
      `<li class="entry" id="${pub.id}" data-topics="${(pub.topics || []).join(' ')}">`,
      `<h3 class="entry-title">${url ? `<a href="${esc(url)}" ${external}>${title}</a>` : title}</h3>`,
      `<p class="entry-authors">${highlightMe(pub.authors)}</p>`,
      pub.type === 'Journal Article' ? `<p class="entry-venue">${esc(pub.journal)}</p>` : '',
      actions.length ? `<div class="entry-actions">${actions.join('')}</div>` : '',
      esc(pub.abstract) ? `<p class="abstract-text" id="abstract-${pub.id}" hidden>${esc(pub.abstract)}</p>` : '',
      '</li>'
    ].join('');
  }

  // Newest year first; within a year, the highest id first.
  const byYearThenId = (a, b) =>
    (b.year || 0) - (a.year || 0) || String(b.id).localeCompare(String(a.id));

  // [{ year, html }] → one block per year, in the order given.
  function groupByYear(items) {
    const groups = new Map();
    items.forEach(({ year, html }) => groups.set(year, (groups.get(year) || '') + html));
    return [...groups].map(([year, html]) =>
      `<div class="year-group" data-year="${year}"><p class="year">${year}</p><ul class="entries">${html}</ul></div>`).join('\n');
  }

  function published(pubs) {
    return groupByYear(pubs.filter((p) => p.type === 'Journal Article').sort(byYearThenId)
      .map((pub) => ({ year: pub.year, html: entry(pub) })));
  }

  const list = (items) => `<ul class="entries">${items.map(entry).join('\n')}</ul>`;
  const working = (pubs) => list(pubs.filter((p) => p.type === 'Working Paper').sort(byYearThenId));
  const progress = (pubs) => list(pubs.filter((p) => p.type === 'Work in Progress'));

  // ── Talks ──────────────────────────────────────────────────

  // Accepts "2025-11-07" and "February 2026".
  function parseDate(value) {
    const iso = String(value).match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
    if (iso) return { year: Number(iso[1]), month: Number(iso[2]) - 1, day: Number(iso[3] || 0) };
    const [month, year] = String(value).trim().split(/\s+/);
    return { year: Number(year), month: MONTHS.indexOf(month), day: 0 };
  }

  const sortTalks = (talks) => talks
    .map((talk) => ({ talk, date: parseDate(talk.date) }))
    .sort((a, b) => b.date.year - a.date.year || b.date.month - a.date.month || b.date.day - a.date.day);

  // The three most recent talks marked `featured` get a photo.
  function talkPhotos(talks) {
    const photos = sortTalks(talks).filter(({ talk }) => talk.featured && talk.img).slice(0, 3);
    return photos.map(({ talk, date }) => {
      const position = talk.imgPos ? ` style="object-position:${esc(talk.imgPos)}"` : '';
      const place = esc(talk.location).split(',')[0];
      return `<figure class="talk-photo"><img src="${esc(talk.img)}" alt="Vittorio Guida presenting in ${place}" loading="lazy" decoding="async"${position}><figcaption>${place}, ${MONTHS[date.month]} ${date.year}</figcaption></figure>`;
    }).join('\n');
  }

  function talkList(talks) {
    return groupByYear(sortTalks(talks).map(({ talk, date }) => ({
      year: date.year,
      html: [
        '<li class="entry talk">',
        `<h3 class="entry-title">${esc(talk.title)}</h3>`,
        `<p class="entry-authors">${[talk.event, talk.venue].filter(Boolean).map(esc).join(', ')}</p>`,
        `<p class="talk-when">${MONTHS[date.month]} ${date.year}, ${esc(talk.location)}</p>`,
        '</li>'
      ].join('')
    })));
  }

  // Container id → HTML.
  const sections = (pubs, talks) => ({
    'published-list': published(pubs),
    'working-list': working(pubs),
    'progress-list': progress(pubs),
    'talk-photos': talkPhotos(talks),
    'talk-list': talkList(talks)
  });

  return { sections, bibtex, paperUrl };
})();

if (typeof module !== 'undefined') module.exports = ResearchView;

if (typeof document !== 'undefined') {
  Object.entries(ResearchView.sections(publications, window.TALKS)).forEach(([id, html]) => {
    document.getElementById(id).innerHTML = html;
  });

  const status = document.getElementById('research-status');
  const pageLinks = [...document.querySelectorAll('.page-nav a')];

  // ── Abstracts and BibTeX ───────────────────────────────────

  document.querySelector('.research-content').addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    const panelId = button.getAttribute('aria-controls');
    if (panelId) {
      const panel = document.getElementById(panelId);
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
    }

    if (button.dataset.bibtex) {
      const pub = publications.find((p) => p.id === button.dataset.bibtex);
      let message = 'Copied';
      try {
        await navigator.clipboard.writeText(ResearchView.bibtex(pub));
      } catch (e) {
        message = 'Copy failed';
      }
      button.textContent = message;
      status.textContent = message;
      setTimeout(() => { button.textContent = 'Copy BibTeX'; status.textContent = ''; }, 2000);
    }
  });

  // ── Filters: topic (also research.html?topic=ai) and year ──

  // The year applies to published work only. It opens on the latest year.
  const yearFilter = document.getElementById('year-filter');
  const yearGroups = [...document.querySelectorAll('#published-list .year-group')];
  const ALL = 'all';
  let chosenYear = null; // null: follow the latest year that has papers

  const hasPapers = (group) => Boolean(group.querySelector('[data-topics]:not([hidden])'));

  function applyYear() {
    const years = yearGroups.filter(hasPapers).map((group) => group.dataset.year);
    const year = chosenYear === ALL || years.includes(chosenYear) ? chosenYear : years[0];
    yearGroups.forEach((group) => {
      group.hidden = !hasPapers(group) || (year !== ALL && group.dataset.year !== year);
    });
    yearFilter.querySelectorAll('button').forEach((button) => {
      button.hidden = button.dataset.year !== ALL && !years.includes(button.dataset.year);
      button.setAttribute('aria-pressed', String(button.dataset.year === year));
    });
  }

  yearFilter.innerHTML = [...yearGroups.map((group) => group.dataset.year), ALL]
    .map((year) => `<button type="button" data-year="${year}">${year === ALL ? 'All years' : year}</button>`)
    .join('');

  const countShown = (selector) => [...document.querySelectorAll(selector)]
    .filter((item) => !item.closest('[hidden]')).length;

  function announce(selector) {
    const count = countShown(selector);
    status.textContent = `${count} ${count === 1 ? 'paper' : 'papers'} shown`;
  }

  yearFilter.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    chosenYear = button.dataset.year;
    applyYear();
    markCurrentSection();
    announce('#published-list [data-topics]');
  });

  const filters = [...document.querySelectorAll('[data-topic]')];

  function applyTopic(topic) {
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.topic === topic)));
    document.querySelectorAll('[data-topics]').forEach((item) => {
      item.hidden = Boolean(topic) && !item.dataset.topics.split(' ').includes(topic);
    });
    // Hide years and sections left with nothing to show.
    applyYear();
    document.querySelectorAll('.papers').forEach((section) => {
      section.hidden = !hasPapers(section);
    });
    document.querySelectorAll('.page-nav a').forEach((link) => {
      link.hidden = document.querySelector(link.hash).hidden;
    });
  }

  filters.forEach((button) => button.addEventListener('click', () => {
    const { topic } = button.dataset;
    applyTopic(topic);
    markCurrentSection();
    announce('[data-topics]');
    window.history.replaceState(null, '', topic ? `?topic=${topic}` : window.location.pathname);
  }));

  const requested = new URLSearchParams(window.location.search).get('topic');
  applyTopic(filters.some((b) => b.dataset.topic === requested) ? requested : '');

  // Links like research.html#pub2: show that paper's year, then scroll to it.
  function showLinkedPaper() {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    const group = target.closest('#published-list .year-group');
    if (group) {
      chosenYear = group.dataset.year;
      applyYear();
    }
    target.scrollIntoView();
  }

  window.addEventListener('hashchange', showLinkedPaper);
  showLinkedPaper();

  // ── Current section in the page navigation ─────────────────

  function markCurrentSection() {
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const visible = pageLinks.filter((link) => !link.hidden);
    const passed = visible.filter((link) =>
      document.querySelector(link.hash).getBoundingClientRect().top < window.innerHeight / 3);
    const current = atEnd ? visible[visible.length - 1] : passed[passed.length - 1] || visible[0];
    pageLinks.forEach((link) => {
      if (link === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener('scroll', markCurrentSection, { passive: true });
  markCurrentSection();
}
