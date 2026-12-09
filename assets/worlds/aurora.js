/* aurora.js - heyrav.in, made in the Aurora world (with aurora.css).
   Registered by assets/looks.js through heyravWorlds.skin('aurora', ...): it mounts after the
   design system's Aurora module and is torn down with it (ctx.cleanup). Everything is drawn
   by the world's own sky engine (AuroraSky), nothing new:
   - the site has no night of its own, so it asks the module for nightfall: the top of a page is
     the blue hour, the night comes over the first screen of scroll, and the page turns to the
     world's night palette once the sky is too dark for the day's ink;
   - each project's card is a window onto its own night, live while it is on screen, under the
     sky's own name for it: ViewRyt a corona overhead, the sky's eye; Dentomate pulsating
     patches that keep coming back; IRBS one quiet arc in order; Ad Studio the breakup, one arc
     spreading across the whole sky. A pointer over a card leans its curtain, and coming in
     sets off a small substorm;
   - behind a case page's title there is nothing to add: the sky is already there;
   - the closing grid fits each picture to its own shape, seen by the light of the night;
   - the word that converts, and the closing asks, answer a press with a flare. */
(() => {
  window.HR_SKINS = window.HR_SKINS || {};
  window.HR_SKINS.aurora = (ctx, world) => {
    const doc = document, S = window.AuroraSky;
    const still = ctx.reduce();
    const mark = (el, attr) => { el.setAttribute(attr, ''); ctx.cleanup(() => el.removeAttribute(attr)); };
    if (world && world.nightfall) world.nightfall(true);

    /* ---------- the work: each project under its own night ---------- */
    const NIGHTS = {
      eye:   { phase: .65, kp: 7, seed: 11 },     // Corona: the curtains meet overhead in rays, like an iris
      tooth: { phase: .8, kp: 5.2, seed: 5 },     // Pulsating: patches that go out and always come back
      rooms: { phase: .27, kp: 3.6, seed: 8 },    // Quiet arc: one calm band across the sky, everything in its place
      ads:   { phase: .52, kp: 7.6, seed: 13 },   // Breakup: one arc spreading into curtains across the whole sky
    };
    const FILM = { phase: .4, kp: 5.4, seed: 21 }; // a case page's film: Growth
    const me = doc.querySelector('script[src*="js/worlds/aurora.js"]'), trees = me ? new URL('../../assets/aurora-treeline.webp', me.src).href : null;
    const T0 = performance.now(), now = () => (performance.now() - T0) / 1000;
    const wins = [];
    if (S) doc.querySelectorAll('canvas.fx').forEach(fx => {
      if (fx.dataset.mode === 'bg') { mark(fx, 'data-au-drawn'); return; }       // the sky is behind the title already
      const n = fx.dataset.img ? FILM : NIGHTS[fx.dataset.fx]; if (!n) return;
      const cv = doc.createElement('canvas'); cv.className = 'au-night'; cv.setAttribute('aria-hidden', 'true');
      const chip = doc.createElement('span'); chip.className = 'au-chip'; chip.setAttribute('aria-hidden', 'true');
      chip.innerHTML = `<i></i>${S.name(n.phase)}<b>${S.clock(n.phase)}</b>`;
      fx.after(cv, chip); mark(fx, 'data-au-drawn');
      const w = { fx, cv, chip, n, eng: null, on: false, ptr: [-1, -1, 0], pk: 0, burst: [0, 0, -99], t: 0, drawn: false };
      wins.push(w); ctx.cleanup(() => { cv.remove(); chip.remove(); w.eng && w.eng.dispose(); });
      const host = fx.closest('.fx-wrap,.vid') || cv.parentElement;
      ctx.on(host, 'pointermove', e => { const r = cv.getBoundingClientRect(); w.ptr = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 1]; w.pk = 1; }, { passive: true });
      ctx.on(host, 'pointerenter', e => { const r = cv.getBoundingClientRect(); w.burst = [(e.clientX - r.left) / r.width, Math.min(.5, (e.clientY - r.top) / r.height), w.t]; });
    });
    function paint(w, t) {
      const r = w.cv.getBoundingClientRect(); if (r.width < 4) return;
      if (!w.eng) { w.eng = S.create(w.cv, { scale: innerWidth < 760 ? .6 : .75, trees, bakeAll: true }); if (!w.eng) return; }
      w.pk *= .97; w.t = t;
      w.eng.frame(Object.assign({ day: 0 }, w.n, { ptr: [w.ptr[0], w.ptr[1], w.pk], burst: w.burst }), t, r.width, r.height);
      w.drawn = true;
    }
    const io = new IntersectionObserver(es => es.forEach(e => { const w = wins.find(k => k.cv === e.target); if (w) w.on = e.isIntersecting; }), { rootMargin: '120px 0px' });
    wins.forEach(w => io.observe(w.cv)); ctx.cleanup(() => io.disconnect());
    let last = 0;
    ctx.loop((t, ms) => {
      if (ms - last < 40) return; last = ms;
      const s = now();
      wins.forEach(w => { if (w.on && !(still && w.drawn)) paint(w, still ? 4 : s + w.n.seed); });
    });
    let rz = 0; ctx.on(window, 'resize', () => { clearTimeout(rz); rz = setTimeout(() => wins.forEach(w => { if (w.on) paint(w, still ? 4 : now() + w.n.seed); }), 150); });

    /* ---------- the closing grid: each picture fitted to its own shape ---------- */
    const fitted = new Set();
    function fit(img) {
      if (!img.naturalWidth) return;
      const box = img.parentElement.getBoundingClientRect(), cs = getComputedStyle(img.parentElement);
      const pw = box.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ph = box.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (pw < 4 || ph < 4) return;
      const s = Math.min(pw / img.naturalWidth, ph / img.naturalHeight), w = Math.floor(img.naturalWidth * s), h = Math.floor(img.naturalHeight * s);
      Object.assign(img.style, { width: w + 'px', height: h + 'px', margin: `${Math.floor((ph - h) / 2)}px ${Math.floor((pw - w) / 2)}px` });
      img.classList.add('au-fit'); fitted.add(img);
    }
    const fitAll = () => doc.querySelectorAll('.tile img').forEach(img => img.complete ? fit(img) : img.addEventListener('load', () => fit(img), { once: true }));
    fitAll(); ctx.later(fitAll, 600);
    let ft = 0; ctx.on(window, 'resize', () => { clearTimeout(ft); ft = setTimeout(fitAll, 150); });
    ctx.cleanup(() => fitted.forEach(img => { img.classList.remove('au-fit'); img.style.width = img.style.height = img.style.margin = ''; }));

    /* ---------- the word that converts, and the closing asks: a flare ---------- */
    const trigger = doc.getElementById('trigger');
    if (trigger && world && world.celebrate) {
      let asked = false;
      ctx.on(trigger, 'click', () => { asked = true; world.celebrate(trigger); });
      const hint = () => { if (!asked && !doc.hidden && scrollY < innerHeight * .5 && world.nudge) world.nudge(trigger); };
      ctx.later(hint, 2600); const hi = setInterval(hint, 7000); ctx.cleanup(() => clearInterval(hi));
    }
    if (world && world.celebrate) ctx.on(doc, 'click', e => {
      const a = e.target.closest && e.target.closest('.contact-actions a, .contact-actions button, .back');
      if (a) world.celebrate(a);
    });

    return {};
  };
})();
