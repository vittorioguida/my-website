// Shared behaviour for every page: theme button, footer year, email links.
(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  // Without a saved choice the page follows the device (see the script in <head>).
  const currentTheme = () => root.dataset.theme || (systemDark.matches ? 'dark' : 'light');

  function labelToggle() {
    toggle.setAttribute('aria-label', `Switch to ${currentTheme() === 'dark' ? 'light' : 'dark'} theme`);
  }

  toggle.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme-choice', next); } catch (e) { /* storage unavailable */ }
    labelToggle();
  });
  systemDark.addEventListener('change', labelToggle);
  labelToggle();

  document.getElementById('current-year').textContent = String(new Date().getFullYear());

  // The address is assembled here so it never sits in the HTML for scrapers.
  document.querySelectorAll('.js-email').forEach((link) => {
    const { emailUser, emailDomain } = link.dataset;
    link.href = `mailto:${emailUser}@${emailDomain}`;
  });
})();
