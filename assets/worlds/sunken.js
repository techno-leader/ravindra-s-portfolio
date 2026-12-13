/* sunken.js - heyrav.in, made in the Sunken world (with sunken.css).
   Registered by assets/looks.js through heyravWorlds.skin('sunken', ...): it mounts after the
   design system's Sunken module and is torn down with it (ctx.cleanup).
   - hands the module the site's panes of water and its section titles, so the sea bends at the
     panes' edges and every title is marked with its depth and surfaces word by word;
   - the water filter (#sk-water) every picture is seen through: red light is absorbed first,
     then everything fades into the haze; both grow with depth;
   - fits each picture of the closing grid to its own shape, so it can have a rim like glass;
   - the word that converts answers in bubbles, and so do the closing asks. */
(() => {
  const SELF = (document.currentScript && document.currentScript.src) || '/assets/worlds/sunken.js';   // read now: by mount time another script is current
  window.HR_SKINS = window.HR_SKINS || {};
  window.HR_SKINS.sunken = (ctx, world) => {
    const doc = document, root = doc.documentElement, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const mark = (sel, attr) => doc.querySelectorAll(sel).forEach(el => { if (el.hasAttribute(attr)) return; el.setAttribute(attr, ''); ctx.cleanup(() => el.removeAttribute(attr)); });

    /* ---------- the module's anchors on this site ---------- */
    mark('.case-info, .about-grid > div:first-child, [data-sk-pane]', 'data-w-glass');
    mark('.sec-head h2, main .sec-title, main .sec-label', 'data-w-h');
    world && world.refresh && world.refresh();

    /* ---------- seen through water ---------- */
    const NS = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
    svg.innerHTML = '<filter id="sk-water" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"/></filter>';
    doc.body.append(svg); ctx.cleanup(() => svg.remove());
    const fm = svg.querySelector('feColorMatrix');
    const rgb = c => { const x = doc.createElement('canvas').getContext('2d'); x.fillStyle = '#000'; x.fillStyle = c; const m = x.fillStyle.match(/^#(..)(..)(..)$/); return m ? [1, 2, 3].map(i => parseInt(m[i], 16) / 255) : (x.fillStyle.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(v => +v / 255); };
    let lastKey = '';
    function water() {
      const m = world && world.depth ? world.depth() : 0, k = clamp(Math.log10(1 + m) / 3.3);     // 0 at the surface, 1 near 2,000 m
      const W = rgb(getComputedStyle(root).getPropertyValue('--paper').trim() || '#dcf5f0');
      const key = Math.round(k * 60) + W.map(v => Math.round(v * 40)).join(); if (key === lastKey) return; lastKey = key;
      // red goes first, then orange; blue-green carries; haze is the water's own colour
      const r = 1 - .55 * k - .12, g = 1 - .18 * k, b = 1 - .06 * k, h = .14 + .42 * k, keep = 1 - h, lift = .06 * (1 - k);
      const M = [
        r * keep + lift, .06 * keep, .02 * keep, 0, h * W[0],
        .04 * keep, g * keep + lift, .06 * keep, 0, h * W[1],
        .02 * keep, .1 * keep, b * keep + lift, 0, h * W[2],
        0, 0, 0, 1, 0];
      fm.setAttribute('values', M.map(v => v.toFixed(3)).join(' '));
    }
    water();
    const wi = setInterval(water, 400); ctx.cleanup(() => clearInterval(wi));

    /* ---------- the closing grid: each picture fitted to its own shape ---------- */
    const fitted = new Set();
    function fit(img) {
      if (!img.naturalWidth || doc.documentElement.dataset.world !== 'sunken') return; // a lazy image can finish loading after the world has gone
      const box = img.parentElement.getBoundingClientRect(), cs = getComputedStyle(img.parentElement);
      const pw = box.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ph = box.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (pw < 4 || ph < 4) return;
      const s = Math.min(pw / img.naturalWidth, ph / img.naturalHeight), w = Math.floor(img.naturalWidth * s), h = Math.floor(img.naturalHeight * s);
      Object.assign(img.style, { width: w + 'px', height: h + 'px', margin: `${Math.floor((ph - h) / 2)}px ${Math.floor((pw - w) / 2)}px` });
      img.classList.add('sk-fit'); fitted.add(img);
    }
    const fitAll = () => doc.querySelectorAll('.gridsec .tile img').forEach(img => img.complete ? fit(img) : img.addEventListener('load', () => fit(img), { once: true }));
    fitAll(); ctx.later(fitAll, 600);
    let rt = 0; ctx.on(window, 'resize', () => { clearTimeout(rt); rt = setTimeout(fitAll, 150); });
    ctx.cleanup(() => fitted.forEach(img => { img.classList.remove('sk-fit'); img.style.width = img.style.height = img.style.margin = ''; }));

    /* ---------- the case cards, found by sonar ----------
       Each project's mark is read as a sea floor (seachart.js) and shown on a sonar scope: a ping
       goes out every few seconds, lights the mark's contours as it passes, and they fade to a faint
       memory until the next one. Pointing at a card sends pings from the pointer, a press sends one
       at once. Behind a case page's title the same mark is see-through: only its lines and pings,
       in sea ink near the surface and in light once the page goes deep. One WebGL renderer serves
       every card; only cards on screen are drawn. The particle field (case-fx.js) is set aside
       while the world is on and comes back with Studio. */
    const MARK = { eye: 'eye', tooth: 'molar', rooms: 'plan', ads: 'fan' };
    const fxs = [...doc.querySelectorAll('canvas.fx')].filter(c => MARK[c.dataset.fx] && !c.dataset.img);
    if (fxs.length) {
      let alive = true; ctx.cleanup(() => { alive = false; });
      const load = window.SeaChart ? Promise.resolve() : new Promise((res, rej) => {
        const s = Object.assign(doc.createElement('script'), { src: new URL('seachart.js?v=881dc8df5c', new URL(SELF, location.href)).href, onload: res, onerror: rej }); doc.head.append(s);
      });
      load.then(() => { if (alive) sonar(); }).catch(() => {});
      function sonar() {
        const R = window.__hrSeaChart || (window.__hrSeaChart = window.SeaChart && window.SeaChart.create());
        if (!R) return;                                               // no WebGL2: the particle field stays
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const O = { motion: 1, zoom: .92, style: 'sonar', levels: 24, index: 5, soft: .55, swell: .45, flow: 0, line: 1.1, exag: 1, rows: 36, lanes: 5, survey: 5,
          caustic: 0, snow: .7, shore: .5, land: false, pingSpeed: .38, light: [-.57, .82], palette: window.SeaChart.WATERS.deep };
        const EVERY = 3.2, t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
        const cards = fxs.map(fx => {
          const cv = doc.createElement('canvas'); cv.className = 'fx sk-chart'; cv.setAttribute('aria-hidden', 'true');
          fx.after(cv); fx.setAttribute('data-sk-charted', '');
          const box = cv.closest('.vid'); if (box && !box.classList.contains('fx-live')) { box.classList.add('fx-live'); ctx.cleanup(() => box.classList.remove('fx-live')); }
          const bg = fx.dataset.mode === 'bg';
          const c = { fx, cv, bg, x: cv.getContext('2d'), subject: MARK[fx.dataset.fx], on: false, pings: [], last: -99, ptr: -99 };
          if (bg) return c;                                           // behind a title: no pointer
          // the pointer sends pings from where it is: one on a press, and one now and then while it moves
          const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height }; };
          const host = cv.closest('.fx-wrap, .vid') || cv;
          ctx.on(host, 'pointerdown', e => { const p = at(e); c.pings.push({ x: p.x, y: p.y, t: now() }); });
          ctx.on(host, 'pointermove', e => { const t = now(); if (t - c.ptr < .9) return; c.ptr = t; const p = at(e); c.pings.push({ x: p.x, y: p.y, t }); });
          return c;
        });
        const io = new IntersectionObserver(es => es.forEach(e => { const c = cards.find(k => k.cv === e.target); if (c) c.on = e.isIntersecting; }), { rootMargin: '80px' });
        cards.forEach(c => io.observe(c.cv));
        ctx.cleanup(() => { io.disconnect(); cards.forEach(c => { c.cv.remove(); c.fx.removeAttribute('data-sk-charted'); }); });

        function draw(c, t) {
          const r = c.cv.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height); if (W < 8 || H < 8) return;
          const d = Math.min(devicePixelRatio || 1, 2), pw = Math.round(W * d), ph = Math.round(H * d);
          if (c.cv.width !== pw || c.cv.height !== ph) { c.cv.width = pw; c.cv.height = ph; }
          if (t - c.last > (c.bg ? 4.2 : EVERY)) { c.last = t; c.pings.push({ x: .5, y: .5, t }); }
          c.pings = c.pings.filter(p => t - p.t < 9).slice(-4);
          c.x.setTransform(d, 0, 0, d, 0, 0);
          const o = Object.assign({}, O, { subject: c.subject, pings: c.pings.map(p => ({ x: p.x, y: p.y, age: t - p.t })) });
          if (c.bg) {                                                 // see-through, in the ink of the water it is in
            const deep = root.hasAttribute('data-sk-deep') || root.dataset.theme === 'dark';
            Object.assign(o, { clear: true, snow: .35, palette: deep ? window.SeaChart.WATERS.deep : Object.assign({}, window.SeaChart.WATERS.sunlight, { glow: '#0b343e' }) });
          }
          R.render(c.x, W, H, t, o);
        }
        if (still) {                                                  // one held frame: the mark, just found
          const frame = () => cards.forEach(c => { c.pings = [{ x: .5, y: .5, t: 0 }]; c.last = 1e9; draw(c, 1.4); });
          frame(); let rt2 = 0; ctx.on(window, 'resize', () => { clearTimeout(rt2); rt2 = setTimeout(frame, 150); });
          return;
        }
        let raf = 0, prev = 0;
        const loop = ms => {
          raf = requestAnimationFrame(loop);
          if (doc.hidden || ms - prev < 33) return; prev = ms;          // 30 frames a second is plenty for sonar
          const t = now(); cards.forEach(c => c.on && draw(c, t));
        };
        raf = requestAnimationFrame(loop); ctx.cleanup(() => cancelAnimationFrame(raf));
      }
    }

    /* ---------- the headline goes under as the work comes up ---------- */
    const hero = doc.getElementById('hero');
    if (hero) {
      let q = 0; const fade = () => { q = 0; hero.style.setProperty('--sk-hero', clamp(1 - scrollY / (innerHeight * .55)).toFixed(3)); };
      fade(); ctx.on(window, 'scroll', () => { if (!q) q = requestAnimationFrame(fade); }, { passive: true });
      ctx.cleanup(() => hero.style.removeProperty('--sk-hero'));
    }

    /* ---------- the word that converts ---------- */
    const trigger = doc.getElementById('trigger');
    if (trigger && world) {
      let asked = false;
      ctx.on(trigger, 'click', () => { asked = true; world.celebrate && world.celebrate(trigger); });
      // until it has been pressed, a few bubbles now and then say it can be
      const hint = () => { if (!asked && !doc.hidden && scrollY < innerHeight * .5) world.nudge && world.nudge(trigger); };
      ctx.later(hint, 2200); const hi = setInterval(hint, 6500); ctx.cleanup(() => clearInterval(hi));
    }

    /* ---------- the closing asks answer a press in bubbles ---------- */
    if (world && world.nudge) ctx.on(doc, 'click', e => {
      const a = e.target.closest && e.target.closest('.contact-actions a, .contact-actions button, .back');
      if (a) world.nudge(a);
    });

    return {};
  };
})();
