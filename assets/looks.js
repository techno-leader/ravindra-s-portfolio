/* looks.js - the site in other looks.

   R, or the key in the section after About, turns the whole site into a random
   look: one of the design system's worlds, or the site as it ships with light
   falling across it (window-light.js). Every look comes round once before any
   repeats, and the first press is always the window - it is the lightest to
   load. The look stays for the visit: every page opens in it. A reload, or Esc,
   goes back to the site as it ships.

   The design system does the switching (worlds.js), draws the key (keycap.js)
   and holds the worlds (worlds.css + modules). This file adds the light looks,
   remembers the look for the visit and loads the system without slowing the
   page: at once when a look is already on, otherwise when the browser is idle.
   The head of each page has already set data-world and linked the tokens and
   the key's stylesheet (window.HR_SYS, window.HR_LOOK). */
(() => {
  const SYS = window.HR_SYS || 'https://system.heyrav.in/', V = window.HR_SYSV || '';
  const HERE = (document.currentScript && document.currentScript.src) ? new URL('.', document.currentScript.src).href : 'assets/';
  const saved = window.HR_LOOK || null;
  const idle = fn => (window.requestIdleCallback || (f => setTimeout(f, 300)))(fn, { timeout: 2500 });
  const css = (href, id) => new Promise(res => {
    if (document.getElementById(id)) return res();
    const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href, id, crossOrigin: 'anonymous' }); l.onload = l.onerror = res; document.head.append(l);
  });
  const scripts = {};
  const js = src => scripts[src] || (scripts[src] = new Promise((res, rej) => {
    const s = Object.assign(document.createElement('script'), { src, onload: res, onerror: rej }); document.head.append(s);
  }));

  /* ---- light across the page: window-light.js with its saved styles ---- */
  let lightP = null, light = null;
  const lightLoad = () => lightP || (lightP = js(HERE + 'window-light.js?v=b04b62deea').then(() => js(HERE + 'window-light-styles.js?v=f735e456b7')));
  const LIGHTS = [
    ['window', 'window-leaves', 'Window light', ['#ffd9a0', '#a3b0c8', '#ffffff']],
    ['canopy', 'mono-canopy', 'Canopy light', ['#fff6e8', '#9aa3ad', '#ffffff']],
    ['stained', 'stained-canopy', 'Stained glass light', ['#e8336f', '#ffd9a0', '#6ec6ff']],
    ['jharokha', 'hex-jharokha', 'Jharokha light', ['#ffcf8a', '#b58a5a', '#ffffff']],
  ];
  const lightLook = ([id, style, name, chips]) => ({
    id: 'light-' + id, world: 'studio', name, chips,
    warm: lightLoad,
    async on() {
      await lightLoad();
      if (light) light.destroy();
      const cfg = (window.WindowLightStyles && window.WindowLightStyles[style]) || {};
      light = window.WindowLight && window.WindowLight.mount(Object.assign({}, cfg));
      const cv = document.querySelector('canvas.window-light:last-of-type');
      if (cv && !matchMedia('(prefers-reduced-motion: reduce)').matches) { cv.style.opacity = '0'; cv.style.transition = 'opacity .5s ease'; requestAnimationFrame(() => requestAnimationFrame(() => { cv.style.opacity = '1'; })); }
    },
    off() { if (light) { light.destroy(); light = null; } },
  });

  /* ---- the design system: worlds, the switch and the key ---- */
  let sysP = null;
  const system = () => sysP || (sysP = Promise.all([
    css(SYS + 'worlds.css' + V, 'hr-worlds-css'),
    js(SYS + 'js/worlds-data.js' + V).then(() => js(SYS + 'js/worlds.js' + V)),
    js(SYS + 'js/keycap.js' + V),
  ]).then(start));

  /* ---- skins: the site's own sections made natively for a world ----
     assets/worlds/<id>.css + .js. The css is also linked from the head when a page opens
     already in that world, so nothing shows in Studio first; the js registers HR_SKINS[id]. */
  const SKINS = ['sunken'];
  const SKV = V || '?v=f13ae68e1e';
  const skinLoad = id => () => Promise.all([css(HERE + 'worlds/' + id + '.css' + SKV, 'hr-skin-' + id), js(HERE + 'worlds/' + id + '.js' + SKV)]).then(() => (window.HR_SKINS || {})[id]);

  function start() {
    const W = window.heyravWorlds; if (!W) return;
    if (W.skin) SKINS.forEach(id => W.skin(id, skinLoad(id)));
    LIGHTS.forEach(l => W.addLook(lightLook(l)));
    W.home('studio'); // Esc is always the site as it ships
    if (saved && saved.look && saved.look.startsWith('light-')) W.look(saved.look); // the light this visit had on
    else W.first('light-window');
    addEventListener('lookchange', e => {
      const { look, world } = e.detail;
      try { if (look === 'studio') sessionStorage.removeItem('hr-look'); else sessionStorage.setItem('hr-look', JSON.stringify({ look, world })); } catch {}
    });
  }

  /* ---- the work in a world's duotone ----
     Images that rest in grey on this site (the closing grid) rest in the world's
     own two tones instead: its darkest ink to its lightest paper, whichever way
     round the theme has them. #hr-duo is an SVG filter, redrawn on every change. */
  const rgb = c => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = '#000'; x.fillStyle = c; const m = x.fillStyle.match(/^#(..)(..)(..)$/); return m ? [1, 2, 3].map(i => parseInt(m[i], 16) / 255) : (x.fillStyle.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(v => +v / 255); };
  const lum = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  function duotone() {
    const cs = getComputedStyle(document.documentElement);
    let a = rgb(cs.getPropertyValue('--ink').trim() || '#161616'), b = rgb(cs.getPropertyValue('--paper').trim() || '#ffffff');
    if (lum(a) > lum(b)) [a, b] = [b, a];
    let svg = document.getElementById('hr-duo-svg');
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'hr-duo-svg'; svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
      svg.innerHTML = '<filter id="hr-duo" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table"/><feFuncG type="table"/><feFuncB type="table"/></feComponentTransfer></filter>';
      document.body.append(svg);
    }
    ['R', 'G', 'B'].forEach((k, i) => svg.querySelector('feFunc' + k).setAttribute('tableValues', a[i].toFixed(3) + ' ' + b[i].toFixed(3)));
  }
  const duoSoon = () => requestAnimationFrame(duotone);
  addEventListener('worldchange', duoSoon);
  new MutationObserver(duoSoon).observe(document.documentElement, { attributes: true, attributeFilter: ['data-world', 'data-theme'] });
  if (document.body) duotone(); else addEventListener('DOMContentLoaded', duotone, { once: true });

  /* a look already on loads the system at once; otherwise the page comes first */
  if (saved && saved.look && saved.look !== 'studio') system();
  else if (document.readyState === 'complete') idle(system);
  else addEventListener('load', () => idle(system), { once: true });
  /* R before the system has loaded still works: load it, then press */
  document.addEventListener('keydown', e => {
    if ((e.key !== 'r' && e.key !== 'R') || e.metaKey || e.ctrlKey || e.altKey || window.heyravWorlds) return;
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
    system().then(() => window.heyravWorlds && window.heyravWorlds.random());
  });
  document.addEventListener('click', e => {
    const k = e.target.closest && e.target.closest('[data-world-random]');
    if (k && !window.heyravWorlds) system().then(() => window.heyravWorlds && window.heyravWorlds.random(k));
  });
  window.HRLooks = { system };
})();
