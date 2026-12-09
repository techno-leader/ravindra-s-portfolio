/* kolam.js - heyrav.in, made in the Kolam world (with kolam.css).
   Registered by assets/looks.js through heyravWorlds.skin('kolam', ...): it mounts after the
   design system's Kolam module and is torn down with it (ctx.cleanup). Everything is drawn
   with the world's own engine (KolamArt, Kolam, Ants), nothing new:
   - the first screen is a courtyard: rings of kolam round the headline, made from the date,
     so the home page has a new one every morning; it draws itself the first time it is seen
     that day - dots, then one line round them - and ants come for it if a visitor stays;
   - each project's card is a floor with a named piece of the set drawn on it in flour and
     kaavi; behind a case page's title the same piece is drawn faintly on the page's own floor;
   - the picture on the about wall gets a flour border drawn round it, one line through a
     row of dots;
   - the closing grid fits each picture to its own shape, with no letterbox;
   - the word that converts, and the closing asks, answer a press with a small kolam. */
(() => {
  window.HR_SKINS = window.HR_SKINS || {};
  window.HR_SKINS.kolam = (ctx, world) => {
    const doc = document, A = window.KolamArt, K = window.Kolam;
    if (!A || !K) return {};
    const still = ctx.reduce();
    const ink = () => ctx.dark() ? A.INKS.flour : A.INKS.kaavi;
    const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
    const today = String(A.dayNo(new Date()));
    // the first time today a kolam is seen it is drawn by hand; after that it is simply there
    const fresh = key => { const k = 'kl-drawn:' + key, f = store.get(k) !== today; store.set(k, today); return f && !still; };
    const mark = (el, attr) => { el.setAttribute(attr, ''); ctx.cleanup(() => el.removeAttribute(attr)); };

    /* dots from the centre out, then the line at the pace of a hand (as the module draws its doors) */
    function handDraw(svg, cx, cy, ms) {
      const dots = [...svg.querySelectorAll('circle')], lines = [...svg.querySelectorAll('path')];
      const far = Math.max(1, ...dots.map(d => Math.hypot(+d.getAttribute('cx') - cx, +d.getAttribute('cy') - cy)));
      dots.forEach(d => {
        const r = Math.hypot(+d.getAttribute('cx') - cx, +d.getAttribute('cy') - cy) / far;
        d.style.transformBox = 'fill-box'; d.style.transformOrigin = 'center'; d.style.transform = 'scale(0)';
        d.style.transition = `transform 260ms cubic-bezier(.22,1,.36,1) ${Math.round(r * 700)}ms`;
      });
      const L = lines.map(l => l.getTotalLength()), total = L.reduce((a, b) => a + b, 0) || 1;
      let start = 820;
      lines.forEach((l, i) => {
        const t = Math.max(120, L[i] / total * ms);
        l.style.strokeDasharray = L[i]; l.style.strokeDashoffset = L[i]; l.style.transition = `stroke-dashoffset ${Math.round(t)}ms linear ${Math.round(start)}ms`; start += t * .82;
      });
      requestAnimationFrame(() => requestAnimationFrame(() => { dots.forEach(d => d.style.transform = 'scale(1)'); lines.forEach(l => l.style.strokeDashoffset = 0); }));
    }

    /* ---------- the courtyard: rings round the headline ---------- */
    const hero = doc.getElementById('hero'), h1 = hero && hero.querySelector('h1');
    let yard = null, food = [], eaten = null, geo = null;
    function courtyard(animate) {
      if (!hero || !h1) return;
      yard = yard || hero.insertBefore(Object.assign(doc.createElement('div'), { className: 'kl-yard' }), hero.firstChild);
      yard.setAttribute('aria-hidden', 'true');
      const hb = hero.getBoundingClientRect(), tb = h1.getBoundingClientRect(), W = Math.round(hb.width), H = Math.round(hb.height);
      if (W < 50 || H < 50) return;
      const cx = W / 2, cy = tb.top - hb.top + tb.height / 2;
      // the headline sits where the flower would: the first ring clears its widest line
      const R0 = Math.max(tb.height * .78, Math.min(tb.width * .56, W * .47)), rnd = K.rng(A.daySeed('heyrav.in', new Date()));
      const p = A.pen(), cell = Math.max(10, Math.min(15, R0 / 22)), lw = Math.max(1.3, cell * .13), dotR = Math.max(1, cell * .1);
      const rings = [[1, R0, R0 + cell * 1.5], [2, R0 + cell * 3.2, R0 + cell * 6.2], [2, R0 + cell * 8.2, R0 + cell * 11.4]];
      rings.forEach(([rows, a, b], i) => {
        const per = [2, 3, 4, 5, 6][Math.floor(rnd() * 5)], cols = Math.max(per * 4, Math.round(Math.PI * (a + b) / (cell * 2.1) / per) * per);
        A.band(p, rows, cols, per, (rnd() * 1e9) | 0, A.polar(cols, rows, a, b, cx, cy, rnd()), { density: .25 + rnd() * .4, color: 'currentColor', lw, dotR, food: true });
      });
      // a ring of single dots outside, as the courtyard kolams end
      const rr = R0 + cell * 13, n = Math.round(Math.PI * 2 * rr / (cell * 2.4));
      for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; p.dot(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr, dotR, 'currentColor'); }
      // buds at the four doors of the outer ring
      [0, 1, 2, 3].forEach(k => { const t = k * Math.PI / 2 - Math.PI / 2, r = R0 + cell * 7.2; A.motif.bud(p, cx + Math.cos(t) * r, cy + Math.sin(t) * r, cell * 2.2, t + Math.PI / 2, 'currentColor', lw); });
      food = p.food.slice(); eaten = new Float32Array(food.length); geo = { W, H };
      yard.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${p.svg(W, H, { inner: true })}</svg>`;
      if (animate) handDraw(yard.firstChild, cx, cy, 7000);
    }
    if (hero) {
      courtyard(fresh('home-yard'));
      let rt = 0; ctx.on(window, 'resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!colony) courtyard(false); }, 200); });
      ctx.cleanup(() => yard && yard.remove());
      ctx.onTheme(() => courtyard(false));
    }

    /* ---------- ants, if you stay on the first screen ---------- */
    const STAY = 45;
    let seen = 0, colony = null, cv = null, away = false, last = 0;
    if (yard && window.Ants && !still) ctx.loop((t, ms) => {
      const dt = Math.min(.05, (ms - (last || ms)) / 1000); last = ms;
      const inView = scrollY < innerHeight * .35;
      if (inView && !colony && !doc.hidden) seen += dt;
      if (!colony && seen > STAY && food.length) {
        cv = doc.createElement('canvas'); cv.className = 'kl-ants'; yard.append(cv);
        const D = Math.min(2, devicePixelRatio || 1); cv.width = geo.W * D; cv.height = geo.H * D;
        colony = Ants.create({ nest: [geo.W + 40, geo.H * .82], size: Math.max(7, Math.min(11, geo.W / 120)), count: 14, color: ctx.dark() ? '#9a3d1c' : '#1b120c', crumb: '#fbf6ea',
          food: { pts: food, take(i, d) { for (let j = -4; j <= 4; j++) { const q = i + j; if (q >= 0 && q < eaten.length) eaten[q] = Math.min(1, eaten[q] + d * .1); } } } });
        colony._D = D;
      }
      if (!colony) return;
      if (!inView && !away) { colony.dismiss(); away = true; }
      colony.update(dt);
      const x = cv.getContext('2d'), D = colony._D; x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, geo.W, geo.H);
      // the floor shows through where the flour has been eaten
      x.fillStyle = getComputedStyle(doc.documentElement).getPropertyValue('--paper').trim() || '#f1ebdf';
      for (let i = 0; i < eaten.length; i += 2) if (eaten[i] > .2) { const q = food[i]; x.globalAlpha = Math.min(1, eaten[i]); x.beginPath(); x.arc(q[0], q[1], 3.2, 0, Math.PI * 2); x.fill(); }
      x.globalAlpha = 1; colony.draw(x);
      if (away && !colony.stats().ants) { cv.remove(); cv = null; colony = null; away = false; seen = 0; }
    });
    ctx.cleanup(() => cv && cv.remove());

    /* ---------- the work: a named piece of the set on its own floor ---------- */
    const G = A.GROUNDS;
    const WORK = {
      eye:   { set: 'star', ground: G.indigo },          // a double-line star: an eye, lit at its centre
      tooth: { set: 'kaavi', ground: G.ochre },          // the kaavi frame of a house front
      rooms: { set: 'field', ground: G.stone },          // a stepped field of rooms, in kaavi
      ads:   { layout: 'knots', ground: G.oxide },       // one brief, knotted out to every side
    };
    const FILM = { layout: 'threshold', ground: G.maroon };  // a case page's film: a doorstep with its lamps lit
    const pieces = [];
    function drawPiece(c, animate) {
      const { fx, box, w } = c, r = box.getBoundingClientRect(), bg = fx.dataset.mode === 'bg';
      const W = bg ? 400 : Math.max(200, Math.round(r.width)), H = bg ? 300 : Math.max(150, Math.round(r.height));
      const p = A.pen(), col = bg ? 'currentColor' : undefined, GAP = '#010203';   // GAP: where a double line shows its floor
      const o = { seed: 7, flame: '#f0932b', ground: bg ? GAP : w.ground, ink: col, kaavi: bg ? 'currentColor' : undefined };
      if (w.layout) A.LAYOUTS[w.layout](p, W, H, K.rng(11), Object.assign({ ink: col || A.INKS.flour }, o));
      else A.SET[w.set].draw(p, W, H, o);
      // behind a title the piece is a drawing on the page's own floor: one ink, no ground
      let svg = p.svg(W, H, { inner: true });
      if (bg) svg = svg.replace(new RegExp(`stroke="${GAP}"`, 'g'), 'stroke="currentColor" class="kl-gap"').replace(/(fill|stroke)="(?!none)(?!currentColor)[^"]*"/g, '$1="currentColor"');
      box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid ${bg ? 'meet' : 'slice'}" aria-hidden="true">${svg}</svg>`;
      if (animate) handDraw(box.firstChild, W / 2, H / 2, bg ? 5200 : 4200);
    }
    doc.querySelectorAll('canvas.fx').forEach(fx => {
      const w = fx.dataset.img ? FILM : WORK[fx.dataset.fx]; if (!w) return;
      const bg = fx.dataset.mode === 'bg', box = doc.createElement('div');
      box.className = bg ? 'kl-mark' : 'kl-floor'; box.setAttribute('aria-hidden', 'true');
      if (!bg) box.style.setProperty('--kl-ground', w.ground);
      fx.after(box); mark(fx, 'data-kl-drawn');
      const c = { fx, box, w, key: 'work-' + fx.dataset.fx + (bg ? '-bg' : '') + (fx.dataset.img ? '-film' : '') };
      pieces.push(c); ctx.cleanup(() => box.remove());
    });
    // each is drawn when it first comes into view, by hand on the first visit of the day
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; const c = pieces.find(k => k.box === e.target); if (!c || c.done) return;
      c.done = true; io.unobserve(e.target); drawPiece(c, fresh(c.key));
    }), { rootMargin: '0px 0px -12% 0px' });
    pieces.forEach(c => io.observe(c.box)); ctx.cleanup(() => io.disconnect());
    let pr = 0; ctx.on(window, 'resize', () => { clearTimeout(pr); pr = setTimeout(() => pieces.forEach(c => c.done && drawPiece(c, false)), 200); });

    /* ---------- the picture on the about wall: a flour border round it ---------- */
    const frame = doc.querySelector('.about-frame'), fimg = frame && frame.querySelector('img');
    let border = null;
    function drawBorder() {
      if (!fimg || !fimg.offsetWidth) return;
      border = border || frame.appendChild(Object.assign(doc.createElement('div'), { className: 'kl-border' }));
      border.setAttribute('aria-hidden', 'true');
      const pad = 18, w = fimg.offsetWidth + pad * 2, h = fimg.offsetHeight + pad * 2, bw = 12;
      const rad = parseFloat(getComputedStyle(fimg).borderTopLeftRadius) + pad * .6 || 30;
      const per = 4, cols = Math.max(per * 8, Math.round(2 * (w + h) / (bw * 1.35) / per) * per);
      const p = A.pen();
      A.band(p, 1, cols, per, A.daySeed('about', new Date()) % 1e9, A.frameMap(cols, 1, A.rrect(bw / 2 + 1, bw / 2 + 1, w - bw - 2, h - bw - 2, rad), bw), { density: .5, color: 'currentColor', lw: 1.3, dotR: 1.05 });
      border.style.cssText = `left:${fimg.offsetLeft - pad}px;top:${fimg.offsetTop - pad}px;width:${w}px;height:${h}px`;
      border.innerHTML = `<svg viewBox="0 0 ${w} ${h}">${p.svg(w, h, { inner: true })}</svg>`;
    }
    if (fimg) {
      const go = () => drawBorder();
      fimg.complete ? go() : fimg.addEventListener('load', go, { once: true });
      ctx.later(go, 700);
      let br = 0; ctx.on(window, 'resize', () => { clearTimeout(br); br = setTimeout(go, 150); });
      ctx.cleanup(() => border && border.remove());
    }

    /* ---------- the closing grid: each picture fitted to its own shape ---------- */
    const fitted = new Set();
    function fit(img) {
      if (!img.naturalWidth) return;
      const box = img.parentElement.getBoundingClientRect(), cs = getComputedStyle(img.parentElement);
      const pw = box.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ph = box.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (pw < 4 || ph < 4) return;
      const s = Math.min(pw / img.naturalWidth, ph / img.naturalHeight), w = Math.floor(img.naturalWidth * s), h = Math.floor(img.naturalHeight * s);
      Object.assign(img.style, { width: w + 'px', height: h + 'px', margin: `${Math.floor((ph - h) / 2)}px ${Math.floor((pw - w) / 2)}px` });
      img.classList.add('kl-fit'); fitted.add(img);
    }
    const fitAll = () => doc.querySelectorAll('.tile img').forEach(img => img.complete ? fit(img) : img.addEventListener('load', () => fit(img), { once: true }));
    fitAll(); ctx.later(fitAll, 600);
    let ft = 0; ctx.on(window, 'resize', () => { clearTimeout(ft); ft = setTimeout(fitAll, 150); });
    ctx.cleanup(() => fitted.forEach(img => { img.classList.remove('kl-fit'); img.style.width = img.style.height = img.style.margin = ''; }));

    /* ---------- the word that converts, and the closing asks: a small kolam closes ---------- */
    const trigger = doc.getElementById('trigger');
    if (trigger && world && world.celebrate) {
      let asked = false;
      ctx.on(trigger, 'click', () => { asked = true; world.celebrate(trigger); });
      // until it has been pressed, four dots now and then say it can be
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
