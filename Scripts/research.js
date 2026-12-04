// Research page: builds publications (Scripts/publicationsData.js) and
// talks (Scripts/talksData.js) from data. Without JavaScript the page shows
// the static <noscript> copies instead.
document.addEventListener('DOMContentLoaded', () => {
  const pubs = typeof publications !== 'undefined' ? [...publications] : [];
  const talks = Array.isArray(window.TALKS) ? [...window.TALKS] : [];

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // ── Publications ───────────────────────────────────────────

  function externalLink(href, label, title) {
    const link = el('a', 'chip', label);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `${label}: ${title}`);
    link.append(' ');
    const arrow = el('span', null, '↗');
    arrow.setAttribute('aria-hidden', 'true');
    link.append(arrow);
    return link;
  }

  function abstractToggle(pub, title) {
    const id = `abstract-${pub.id}`;
    const button = el('button', 'chip', 'Abstract');
    button.type = 'button';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', id);
    button.setAttribute('aria-label', `Abstract: ${title}`);

    const panel = el('p', 'abstract-text', pub.abstract.trim());
    panel.id = id;
    panel.hidden = true;

    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
    });
    return { button, panel };
  }

  function createEntry(pub, published) {
    const title = pub.title.trim();
    const item = el('li', 'entry');
    if (pub.id) item.id = pub.id;

    item.append(el('p', 'entry-title', title));
    if (published && pub.journal) item.append(el('p', 'entry-venue', pub.journal));
    if (pub.authors) item.append(el('p', 'entry-authors', pub.authors));

    const actions = el('div', 'entry-actions');
    let panel = null;
    if (published && pub.link) {
      const label = /\.pdf(\?|#|$)/i.test(pub.link) ? 'PDF' : 'Paper';
      actions.append(externalLink(pub.link, label, title));
    }
    if (pub.abstract && pub.abstract.trim()) {
      const toggle = abstractToggle(pub, title);
      actions.append(toggle.button);
      panel = toggle.panel;
    }
    if (actions.children.length) item.append(actions);
    if (panel) item.append(panel);
    return item;
  }

  function renderPublishedByYear(container, items) {
    let currentYear;
    let list;
    items.forEach((pub) => {
      const year = pub.year ? String(pub.year) : 'Undated';
      if (year !== currentYear) {
        currentYear = year;
        container.append(el('h3', 'year', year));
        list = el('ul', 'entries');
        container.append(list);
      }
      list.append(createEntry(pub, true));
    });
  }

  function renderList(container, items) {
    items.forEach((pub) => container.append(createEntry(pub, false)));
  }

  const byYearThenId = (a, b) => {
    const diff = (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0);
    return diff !== 0 ? diff : String(b.id || '').localeCompare(String(a.id || ''));
  };
  const sorted = [...pubs].sort(byYearThenId);

  const published = document.getElementById('journal-articles-container');
  if (published) renderPublishedByYear(published, sorted.filter((p) => p.type === 'Journal Article'));

  const working = document.getElementById('working-papers-container');
  if (working) renderList(working, sorted.filter((p) => p.type === 'Working Paper'));

  const progress = document.getElementById('work-in-progress-container');
  if (progress) renderList(progress, pubs.filter((p) => p.type === 'Work in Progress'));

  // ── Talks ──────────────────────────────────────────────────

  const MONTHS = Object.fromEntries(MONTH_NAMES.map((name, i) => [name.toLowerCase(), i]));

  function parseTalkDate(value) {
    if (!value) return 0;
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) return parsed;

    const text = String(value).trim().toLowerCase();
    const monthYear = text.match(/(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{4})/);
    if (monthYear) return new Date(Number(monthYear[2]), MONTHS[monthYear[1]], 1).getTime();

    const yearOnly = text.match(/(\d{4})/);
    return yearOnly ? new Date(Number(yearOnly[1]), 0, 1).getTime() : 0;
  }

  // "2025-11-07" reads badly in a caption; show "November 2025".
  // Values already written as "February 2026" pass through.
  function formatTalkDate(value) {
    if (!value) return '';
    const text = String(value).trim();
    const iso = text.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
    if (!iso) return text;
    const month = MONTH_NAMES[Number(iso[2]) - 1];
    return month ? `${month} ${iso[1]}` : iso[1];
  }

  function createTalk(talk) {
    const card = el('li', 'talk-card');

    const photo = el('figure', 'talk-photo');
    if (talk.img) {
      const img = document.createElement('img');
      img.src = talk.img;
      img.alt = talk.title || 'Talk photo';
      img.loading = 'lazy';
      img.decoding = 'async';
      if (talk.imgPos) img.style.objectPosition = talk.imgPos;
      photo.append(img);
    } else {
      photo.setAttribute('aria-hidden', 'true');
    }
    card.append(photo);

    if (talk.date) card.append(el('p', 'talk-date', formatTalkDate(talk.date)));
    card.append(el('h4', 'talk-title', talk.title || ''));

    const where = [talk.event, talk.venue].filter(Boolean).join(' · ');
    if (where) card.append(el('p', 'talk-event', where));
    if (talk.location) card.append(el('p', 'talk-place', talk.location));
    return card;
  }

  const talksContainer = document.getElementById('talks-container');
  if (talksContainer && talks.length) {
    const ordered = talks
      .map((talk) => ({ talk, time: parseTalkDate(talk.date) }))
      .sort((a, b) => b.time - a.time);

    let currentYear;
    let grid;
    ordered.forEach(({ talk, time }) => {
      const year = time ? String(new Date(time).getFullYear()) : 'Undated';
      if (year !== currentYear) {
        currentYear = year;
        talksContainer.append(el('h3', 'year', year));
        grid = el('ul', 'talk-grid');
        talksContainer.append(grid);
      }
      grid.append(createTalk(talk));
    });
  }

  // Links like research.html#pub3 or #talks: scroll once the content exists.
  if (window.location.hash) {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
  }

  // ── Side navigation active state ───────────────────────────

  const sideNavLinks = document.querySelectorAll('.side-nav-link');
  const sections = [
    { id: 'journal-articles', name: 'Published' },
    { id: 'working-papers', name: 'Working papers' },
    { id: 'work-in-progress', name: 'In progress' },
    { id: 'talks', name: 'Talks' }
  ];

  function updateActiveSideNav() {
    let activeSection = null;
    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight / 2) {
          activeSection = section.id;
        }
      }
    }

    sideNavLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${activeSection}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveSideNav);
  updateActiveSideNav();
});
