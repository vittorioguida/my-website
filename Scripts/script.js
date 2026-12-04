// Shared behaviour for every page: theme, footer year, email link, scroll hairline.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');

  function setTheme(theme) {
    const isLight = theme === 'light';
    root.classList.toggle('light-theme', isLight);
    if (themeToggle) {
      themeToggle.innerHTML = isLight
        ? '<span class="theme-dot theme-dot--dark"></span>Dark'
        : '<span class="theme-dot theme-dot--light"></span>Light';
      themeToggle.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} theme`);
    }
    try { localStorage.setItem('theme', theme); } catch (e) { /* storage unavailable */ }
  }

  let saved = 'dark';
  try { saved = localStorage.getItem('theme') || 'dark'; } catch (e) { /* storage unavailable */ }
  setTheme(saved);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      setTheme(root.classList.contains('light-theme') ? 'dark' : 'light');
    });
  }

  // Current year in the footer.
  document.querySelectorAll('#current-year').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  // The address is assembled here so it never sits in the HTML for scrapers.
  document.querySelectorAll('.js-email').forEach((link) => {
    const { emailUser, emailDomain } = link.dataset;
    if (emailUser && emailDomain) link.href = `mailto:${emailUser}@${emailDomain}`;
  });

  // Scroll-position hairline under the header. Written as a custom property
  // so the CSS stays declarative; throttled to one write per frame.
  const scroller = document.scrollingElement || root;
  let queued = false;

  function writeScrollProgress() {
    queued = false;
    const travel = scroller.scrollHeight - scroller.clientHeight;
    const progress = travel > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / travel)) : 0;
    root.style.setProperty('--scroll-progress', progress.toFixed(4));
  }

  function queueScrollProgress() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(writeScrollProgress);
  }

  writeScrollProgress();
  window.addEventListener('scroll', queueScrollProgress, { passive: true });
  window.addEventListener('resize', queueScrollProgress);

  // Fade sections in as they enter the viewport.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.05 });

    document.querySelectorAll('.research-section, .affiliations-group, .now-block').forEach((node) => {
      node.classList.add('reveal');
      observer.observe(node);
    });
  }
});
