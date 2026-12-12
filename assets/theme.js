/* theme.js - light and dark after the first paint.

   The head of each page has already set data-theme on <html> (system setting,
   unless localStorage hr-theme says light or dark). This keeps it right after that:
   - the nav's button flips between light and dark. Picking the theme the system is
     already in goes back to following the system, so a visitor never gets stuck;
   - while following the system, a change of system setting changes the page;
   - another tab's choice is taken up here too;
   - the browser's bar (theme-color) takes the page's paper.
   hr-theme holds "light", "dark" or "system", the same values the design system's
   docs use, so a choice made on one site holds on the other. */
(() => {
  const root = document.documentElement, KEY = 'hr-theme';
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const put = v => { try { localStorage.setItem(KEY, v); } catch {} };
  const sys = () => (mq.matches ? 'dark' : 'light');
  const wanted = () => { const m = get(); return m === 'light' || m === 'dark' ? m : sys(); };
  const meta = document.querySelector('meta[name="theme-color"]');

  function paint() {
    const dark = root.dataset.theme === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(b => {
      b.setAttribute('aria-pressed', String(dark));
      const tip = document.getElementById(b.getAttribute('aria-describedby'));
      if (tip) tip.textContent = dark ? 'Switch to light' : 'Switch to dark';
    });
    if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim() || (dark ? '#121212' : '#ffffff'));
  }

  /* the new theme spreads from the button as a circle; without view transitions,
     or with reduced motion, it simply changes */
  function apply(theme, from) {
    if (root.dataset.theme === theme) return paint();
    const go = () => { root.dataset.theme = theme; paint(); };
    if (!from || !document.startViewTransition || reduce.matches) return go();
    const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    root.style.setProperty('--thx', x + 'px'); root.style.setProperty('--thy', y + 'px');
    root.style.setProperty('--thr', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
    root.classList.add('th-switching');
    const t = document.startViewTransition(go);
    t.finished.finally(() => root.classList.remove('th-switching'));
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-theme-toggle]'); if (!b) return;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    put(next === sys() ? 'system' : next);
    apply(next, b);
  });
  mq.addEventListener('change', () => apply(wanted()));
  addEventListener('storage', e => { if (e.key === KEY) apply(wanted()); });
  /* a world swaps --paper: the browser's bar follows it */
  new MutationObserver(() => requestAnimationFrame(paint)).observe(root, { attributes: true, attributeFilter: ['data-world'] });
  root.dataset.theme = wanted();
  paint();
})();
