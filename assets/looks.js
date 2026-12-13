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
  document.documentElement.dataset.sndDefault = 'on'; // sound and each world's music start on; a visitor's off is kept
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
    js(SYS + 'js/worlds-data.js' + V).then(() => js(SYS + 'js/worlds.js' + V)).then(() => js(HERE + 'r-fx.js?v=af67d9774e')), // r-fx draws the switch
    js(SYS + 'js/keycap.js' + V),
  ]).then(start));

  /* ---- interface sound: the design system's sound-ui, in each world's voice ----
     On by default: the speaker in the nav turns it off for the device (hr-sound '0'), and
     while it is off nothing past sound-ui.js loads. Browsers hold any sound until the first
     click or key, so the first press is what wakes it. Worlds with no voice of their own (Studio, Paper Pixel,
     the light looks) speak Core. The R switch and the theme are heard here, since the site's
     buttons are its own; everything else is heard through the events components already make. */
  const ROOT = document.documentElement;
  let sndP = null;
  const sound = () => sndP || (sndP = js(SYS + 'js/sound-ui.js' + V).catch(() => { sndP = null; }));
  idle(sound);
  // the speaker shows its state before sound-ui arrives
  const sndOn = () => { let v = null; try { v = localStorage.getItem('hr-sound'); } catch (e) {} return v !== '0'; };
  const sndPaint = () => document.querySelectorAll('[data-snd-toggle]').forEach(b => {
    b.setAttribute('aria-pressed', String(sndOn())); const tt = document.getElementById(b.getAttribute('aria-describedby') || ''); if (tt) tt.textContent = sndOn() ? 'Sound on' : 'Sound off'; });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', sndPaint) : sndPaint();
  let handled = 0, acted = -1e9;
  addEventListener('pointerdown', () => { acted = performance.now(); }, true);
  addEventListener('keydown', () => { acted = performance.now(); }, true);
  const byHand = () => performance.now() - acted < 2500;
  // a press on the speaker before sound-ui has arrived is held, then handed over
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-snd-toggle]');
    if (!b || window.HRSoundUI || handled) return;
    e.stopImmediatePropagation(); handled = 1;
    sound().then(() => { handled = 0; b.click(); });
  }, true);
  const cue = (id, o) => window.HRSoundUI && HRSoundUI.cue(id, o);
  addEventListener('lookchange', e => { if (byHand()) cue('world', { world: (e.detail && e.detail.world) || ROOT.dataset.world || 'studio' }); });
  // the theme changes inside a view transition, after the click: heard when it lands
  let theme = ROOT.dataset.theme;
  new MutationObserver(() => { const t = ROOT.dataset.theme; if (t !== theme) { theme = t; if (byHand()) cue(t === 'dark' ? 'dark' : 'light'); } }).observe(ROOT, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---- skins: the site's own sections made natively for a world ----
     assets/worlds/<id>.css + .js. The css is also linked from the head when a page opens
     already in that world, so nothing shows in Studio first; the js registers HR_SKINS[id].
     SKV is one stamp for every skin: sha1 of sunken.css, sunken.js, kolam.css, kolam.js, aurora.css, aurora.js, pixel.css, pixel.js, paper.css, paper.js in that order. */
  const SKINS = ['sunken', 'kolam', 'aurora', 'pixel', 'paper'];
  const SKV = V || '?v=7cd310acda';
  const skinLoad = id => () => Promise.all([css(HERE + 'worlds/' + id + '.css' + SKV, 'hr-skin-' + id), js(HERE + 'worlds/' + id + '.js' + SKV)]).then(() => (window.HR_SKINS || {})[id]);

  /* ---- the look you're in, and the way back ----
     Esc isn't there on a phone and isn't obvious on a laptop, so while a look is on, a small
     label in the corner names it and holds the way back. It follows the world's own tokens. */
  let tag = null;
  function lookTag(look) {
    const W = window.heyravWorlds; if (!W) return;
    const on = look && look !== 'studio';
    if (!on) { if (tag) { tag.classList.add('hr-tag-out'); const t = tag; tag = null; setTimeout(() => t.remove(), 320); } return; }
    const L = LIGHTS.find(l => 'light-' + l[0] === look), w = W.get ? W.get(look) : null;
    const name = L ? L[2] : (w && w.name) || look;
    if (!tag) {
      tag = document.createElement('div'); tag.className = 'hr-tag'; tag.setAttribute('role', 'status');
      tag.innerHTML = '<span class="hr-tag-k" aria-hidden="true">R</span><span class="hr-tag-n"></span><button type="button" class="hr-tag-b" aria-label="Back to the site as it ships"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L44.59,96H72a8,8,0,0,1,0,16H24a8,8,0,0,1-8-8V56a8,8,0,0,1,16,0V85.8L60.25,60A96,96,0,0,1,224,128Z"/></svg></button>';
      tag.querySelector('.hr-tag-b').addEventListener('click', () => { const W2 = window.heyravWorlds; if (W2 && !W2.back()) W2.look('studio'); });
      document.body.append(tag);
    }
    tag.querySelector('.hr-tag-n').textContent = name;
  }
  if (!document.getElementById('hr-tag-css')) {
    const st = document.createElement('style'); st.id = 'hr-tag-css';
    st.textContent = `.hr-tag{position:fixed;left:max(16px,env(safe-area-inset-left,0px));bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:59;display:flex;align-items:center;gap:10px;height:44px;padding:0 4px 0 7px;border-radius:999px;
      background:var(--panel,var(--paper));color:var(--ink);box-shadow:inset 0 0 0 1px var(--line),var(--lift,0 6px 18px -10px rgba(0,0,0,.35));font:500 11px/1 var(--label-font,var(--mono,ui-monospace,monospace));letter-spacing:.1em;text-transform:uppercase;
      animation:hr-tag-in .32s cubic-bezier(.22,1,.36,1) both;}
    .hr-tag.hr-tag-out{animation:hr-tag-in .28s ease reverse both;}
    .hr-tag-k{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 1px var(--line-2),inset 0 -2px 0 var(--line-2);font-weight:600;color:var(--ink-2);}
    .hr-tag-b{all:unset;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;cursor:pointer;color:var(--ink-2);}
    .hr-tag-b svg{width:16px;height:16px;fill:currentColor;}
    .hr-tag-b:focus-visible{box-shadow:0 0 0 2px var(--focus,var(--ink));}
    @media (hover:hover) and (pointer:fine){.hr-tag-b:hover{color:var(--ink);background:color-mix(in srgb,var(--ink) 8%,transparent);}}
    @keyframes hr-tag-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    @media (prefers-reduced-motion:reduce){.hr-tag,.hr-tag.hr-tag-out{animation:none;}}
    @media (max-width:640px){.hr-tag{gap:4px;}.hr-tag-n{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;}.hr-tag-b{width:44px;height:44px;}}
    /* the phone section capsule rides above the world's bottom row (this chip, the world's gauge), never on it */
    html[data-world] .snav{--sn-pbottom:calc(max(16px,env(safe-area-inset-bottom,0px)) + 54px)!important;}
    @media print{.hr-tag{display:none;}}`;
    document.head.append(st);
  }

  function start() {
    const W = window.heyravWorlds; if (!W) return;
    addEventListener('lookchange', e => lookTag(e.detail.look));
    lookTag(W.currentLook ? W.currentLook() : null);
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
