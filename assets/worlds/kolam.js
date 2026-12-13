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
    const still = ctx.reduce(), TAU = Math.PI * 2;
    const ink = () => ctx.dark() ? A.INKS.flour : A.INKS.kaavi;
    const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
    const today = String(A.dayNo(new Date()));
    // the first time today a kolam is seen it is drawn by hand; after that it is simply there
    const fresh = key => { const k = 'kl-drawn:' + key, f = store.get(k) !== today; store.set(k, today); return f && !still; };
    const mark = (el, attr) => { el.setAttribute(attr, ''); ctx.cleanup(() => el.removeAttribute(attr)); };

    /* dots from the centre out, then the line at the pace of a hand (as the module draws its doors) */
    function handDraw(svg, cx, cy, ms) {
      const dots = [...svg.querySelectorAll('circle')], lines = [...svg.querySelectorAll('path:not(.kl-run)')];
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
      const p = A.pen(), cell = Math.max(10, Math.min(15, R0 / 22)), lw = Math.max(1.3, cell * .13), dotR = Math.max(1, cell * .1), M = A.motif, ink = 'currentColor';
      const at = (r, t) => [cx + Math.cos(t) * r, cy + Math.sin(t) * r], pick = a => a[Math.floor(rnd() * a.length)], off = rnd();
      const ring = (rows, a, b, per, density, rings) => { const cols = Math.max(per * 4, Math.round(Math.PI * (a + b) / (cell * 2.1) / per) * per);
        A.band(p, rows, cols, per, (rnd() * 1e9) | 0, A.polar(cols, rows, a, b, cx, cy, off), { density, rings, color: ink, lw, dotR, per: 8, food: true }); };
      // 1. close round the words: a sikku chain, two strands crossing between every pair of dots
      ring(1, R0, R0 + cell * 1.6, 2, 0, false);
      // 2. a garland: petals turned outward, a dot of kaavi between each
      const gR = R0 + cell * 2.9, gN = Math.round(TAU * gR / (cell * 2.4)), petal = pick(['drop', 'drop', 'lotus', 'bud']);
      for (let i = 0; i < gN; i++) { const t = (i + off) / gN * TAU, q = at(gR, t), up = t + Math.PI / 2;
        if (petal === 'lotus' && i % 2 === 0) M.lotus(p, q[0], q[1], cell * .95, up, ink, lw * .85);
        else if (petal === 'bud' && i % 2 === 0) M.bud(p, q[0], q[1], cell * 1.3, up, ink, lw * .85);
        else M.drop(p, q[0], q[1], cell * 1.25, cell * .42, up, ink, lw * .85);
        const d = at(gR + cell * .35, (i + .5 + off) / gN * TAU); p.dot(d[0], d[1], dotR * 1.15, ink); }
      // 3. the woven ring: two rows of sikku with turns that part, a few dots circled
      ring(2, R0 + cell * 5.1, R0 + cell * 8.6, pick([3, 4, 5, 6]), .18 + rnd() * .22, true);
      // 4. lamps at the four doors, rays between them ending in drops
      const lR = R0 + cell * 10.6, rays = 4 * pick([5, 6, 7]);
      for (let i = 0; i < rays; i++) { if (i % (rays / 4) === 0) continue; const t = i / rays * TAU - Math.PI / 2, a0 = at(R0 + cell * 9.5, t), a1 = at(R0 + cell * 10.9, t);
        p.stroke(`M${a0[0].toFixed(1)} ${a0[1].toFixed(1)}L${a1[0].toFixed(1)} ${a1[1].toFixed(1)}`, lw * .85, ink); M.drop(p, a1[0], a1[1], cell * 1.5, cell * .55, t + Math.PI / 2, ink, lw * .85); }
      [0, 1, 2, 3].forEach(k => { const t = k * Math.PI / 2 - Math.PI / 2, q = at(lR, t);
        A.lampAt(p, 'small', q[0], q[1], cell * 5.2, { color: ink, lw: lw * .9, dotR, heart: '#e9b44d' }); });
      // 5. a last ring of single dots, as the courtyard kolams end
      const rr = R0 + cell * 13.4, n = Math.round(TAU * rr / (cell * 2.4));
      for (let i = 0; i < n; i++) { const q = at(rr, (i + off) / n * TAU); p.dot(q[0], q[1], dotR, ink); }
      // 6. where the screen is wide enough, small kolams in the corners of the courtyard, clear of the rings
      const sz = cell * 9.5, shape = pick(['diamond', 'plus', 'diamond', 'octagon']);
      [[sz * .75, H * .22], [W - sz * .75, H * .22], [sz * .75, H * .8], [W - sz * .75, H * .8]].forEach(([x, y], i) => {
        if (Math.hypot(x - cx, y - cy) < rr + sz * .75 || y - sz / 2 < 56) return;
        A.piece(p, A.gen({ shape, n: 5, sym: 'C4', density: .15 + rnd() * .2, seed: (rnd() * 1e9) | 0, rings: rnd() < .4 }), x, y, sz, { color: ink, lw, dotR, food: true });
      });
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
    const STAY = 18;   // seconds on the first screen before the scout comes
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

    /* ---------- the work: a kolam for each project, on its own floor ----------
       Each is drawn in the threshold's own hand: dot grids woven into one line, bands,
       double lines, drops, buds and vines. Laid out on a 640 x 420 floor, fitted to the box. */
    const G = A.GROUNDS, M = A.motif;
    const pt = q => q[0].toFixed(1) + ' ' + q[1].toFixed(1);
    const floor = (W, H) => { const Z = Math.min(W / 640, H / 420); return { Z, X: (x, y) => [W / 2 + (x - 320) * Z, H / 2 + (y - 210) * Z] }; };
    const woven = (rows, seed, o = {}) => A.gen({ ascii: rows, sym: o.sym || 'mirror', density: o.density ?? .3, seed, rings: o.rings ?? false });
    const grid = (cols, rows) => Array.from({ length: rows }, () => 'o'.repeat(cols));
    const bez = (a, b, c, d) => t => { const u = 1 - t; return [0, 1].map(m => u * u * u * a[m] + 3 * u * u * t * b[m] + 3 * u * t * t * c[m] + t * t * t * d[m]); };
    /* a part is a named run of marks, so a floor can move piece by piece; a run is a light that
       travels a path (drawn above, in turmeric) */
    const part = (p, name, fn, d = {}) => { const a = p.ops.length; fn(); (p.parts || (p.parts = [])).push({ name, a, b: p.ops.length, d }); };
    const run = (p, d, w) => (p.runs || (p.runs = [])).push({ d, w });
    const KOLAMS = {
      /* ViewRyt, an eye supplement that tripled conversion: an eye in a double line,
         lashes of drops, an iris of three woven rings, the pupil lit at its centre */
      eye(p, W, H, o) {
        const { Z, X } = floor(W, H), ink = o.ink || A.INKS.flour, C = X(320, 210), lw = 1.6 * Z;
        const up = [X(64, 210), X(190, 24), X(450, 24), X(576, 210)], dn = [X(576, 210), X(450, 396), X(190, 396), X(64, 210)];
        const lid = `M${pt(up[0])}C${pt(up[1])} ${pt(up[2])} ${pt(up[3])}C${pt(dn[1])} ${pt(dn[2])} ${pt(dn[3])}Z`;
        p.stroke(lid, 7 * Z, ink); p.stroke(lid, 2.6 * Z, o.ground);
        const U = bez(...up), D = bez(...dn), nrm = (f, t) => { const a = f(t - .01), b = f(t + .01), L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; };
        for (let i = 0; i < 11; i++) { const t = .2 + i * .06, q = U(t), n = nrm(U, t); part(p, 'lash', () => M.drop(p, q[0] + n[0] * 8 * Z, q[1] + n[1] * 8 * Z, (i % 2 ? 18 : 25) * Z, 6.5 * Z, Math.atan2(n[1], n[0]) + Math.PI / 2, ink, lw), { i }); }
        for (let i = 0; i < 15; i++) { const t = .16 + i * .0486, q = D(t), n = nrm(D, t); p.dot(q[0] + n[0] * 14 * Z, q[1] + n[1] * 14 * Z, 2 * Z, ink); }
        [[1, 16, 4, 36, 54], [1, 24, 4, 62, 84], [1, 32, 4, 92, 118]].forEach(([rows, cols, per, a, b], i) =>
          part(p, 'ring', () => A.band(p, rows, cols, per, 300 + i, A.polar(cols, rows, a * Z, b * Z, C[0], C[1]), { density: .15, rings: i === 0, color: ink, lw: 1.4 * Z, dotR: Z, per: 8, food: o.food }), { i, c: C }));
        A.piece(p, A.gen({ shape: 'diamond', n: 3, sym: 'C4', density: 0, seed: 3, rings: false }), C[0], C[1], 52 * Z, { tips: 'round', color: ink, lw: 1.4 * Z, dotR: Z, dots: false });
        part(p, 'pupil', () => { p.dot(C[0], C[1], 7 * Z, o.flame || ink); p.dot(C[0], C[1], 3.4 * Z, o.kaavi || '#8e1a14'); }, { c: C });
        M.bud(p, ...X(46, 210), 22 * Z, -Math.PI / 2, ink, lw); M.bud(p, ...X(594, 210), 22 * Z, Math.PI / 2, ink, lw);
      },
      /* Dentomate, so the patient comes back: a molar woven as one line, inside the ring
         of recall, with a bud for each of the six months to the next cleaning */
      tooth(p, W, H, o) {
        const { Z, X } = floor(W, H), ink = o.ink || A.INKS.flour, kv = o.kaavi || A.INKS.kaavi, C = X(320, 210);
        const molar = ['.ooo...ooo.', 'ooooo.ooooo', 'ooooooooooo', 'ooooooooooo', 'ooooooooooo', '.ooooooooo.', '..ooooooo..', '..ooo.ooo..', '..oo...oo..', '..oo...oo..', '...o...o...'];
        A.piece(p, woven(molar, 52, { density: .34 }), C[0], C[1] + 4 * Z, 252 * Z, { color: ink, lw: 1.8 * Z, dotR: 1.4 * Z, food: o.food });
        part(p, 'ring', () => A.band(p, 1, 60, 4, 61, A.polar(60, 1, 156 * Z, 174 * Z, C[0], C[1]), { density: .2, color: ink, lw: 1.4 * Z, dotR: Z, per: 8, food: o.food }), { i: 1, c: C });
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2, b = a + Math.PI / 6, q = [C[0] + Math.cos(a) * 184 * Z, C[1] + Math.sin(a) * 184 * Z];
          part(p, 'month', () => { M.bud(p, q[0], q[1], 20 * Z, a + Math.PI / 2, ink, 1.4 * Z); p.dot(C[0] + Math.cos(b) * 186 * Z, C[1] + Math.sin(b) * 186 * Z, 3.2 * Z, kv); }, { i, c: q }); }
      },
      /* IRBS, four kinds of rooms and one queue: three small club rooms, a board room and a
         common room, each walled in kaavi with its door to the corridor; the clubs with no
         room are a kolam with no walls; the queue is one chain along the foot */
      rooms(p, W, H, o) {
        const { Z, X } = floor(W, H), ink = o.ink || A.INKS.flour, kv = o.kaavi || A.INKS.kaavi, u = 24;
        // a room is booked when its kolam is drawn; while it is, a lamp burns at its door
        let rn = 0;
        const room = (x, y, cols, rows, seed, door) => {
          const q = X(x, y), sym = cols === rows ? 'C4' : 'D2', i = rn++;
          part(p, 'room', () => A.piece(p, A.gen({ ascii: grid(cols, rows), sym, density: .3, seed, rings: cols * rows > 12 }), q[0], q[1], u * (Math.max(cols, rows) + .6) * Z, { tips: 'round', color: ink, lw: 1.5 * Z, dotR: 1.1 * Z, food: o.food }), { i, c: q });
          const hw = cols * u / 2 + 5, hh = rows * u / 2 + 5, d = u * 1.1, L = (...ps) => 'M' + ps.map(v => pt(X(x + v[0], y + v[1]))).join('L');
          p.stroke(door === 'down' ? L([-d, hh], [-hw, hh], [-hw, -hh], [hw, -hh], [hw, hh], [d, hh]) : L([d, -hh], [hw, -hh], [hw, hh], [-hw, hh], [-hw, -hh], [-d, -hh]), 3.4 * Z, kv, { cap: 'square', join: 'miter' });
          const dq = X(x, y + (door === 'down' ? hh : -hh)); part(p, 'lamp', () => { p.dot(dq[0], dq[1], 5 * Z, o.flame || '#f0932b'); p.dot(dq[0], dq[1], 2.2 * Z, '#fde08a'); }, { i, c: dq });
        };
        [155, 245, 335].forEach((x, i) => room(x, 105, 3, 3, 81 + i * 7, 'down'));
        room(461, 105, 5, 4, 95, 'down');
        room(245, 255, 9, 4, 103, 'up');
        const q = X(443, 255); A.piece(p, A.gen({ shape: 'plus', n: 5, sym: 'C4', density: .25, seed: 111, rings: false }), q[0], q[1], 118 * Z, { color: ink, lw: 1.5 * Z, dotR: 1.1 * Z, food: o.food });
        const r = X(320, 366); A.piece(p, A.gen({ ascii: ['ooooooooooooooooooo'], sym: 'mirror', density: 0, seed: 120, rings: false }), r[0], r[1], 19.6 * u * Z, { color: ink, lw: 1.5 * Z, dotR: 1.1 * Z, food: o.food });
      },
      /* TAE Ad Studio, one brief to every market: a wide film, so the brief is the play
         button itself inside a ring of feedback; vines carry it out both ways to six
         variants, each a different shape, hung above and below the road */
      ads(p, W, H, o) {
        const Z = Math.min(W / 960, H / 320), X = (x, y) => [W / 2 + (x - 480) * Z, H / 2 + (y - 160) * Z], ink = o.ink || A.INKS.flour, C = X(480, 160);
        // the play button is 88px with a halo whatever the card's size: the ring clears it
        const r0 = Math.max(62, 56 / Z), r1 = r0 + Math.max(16, 8 / Z), half = W / Z / 2, near = r1 + 60, far = half - 56;
        part(p, 'ring', () => A.band(p, 1, 32, 4, 137, A.polar(32, 1, r0 * Z, r1 * Z, C[0], C[1]), { density: .15, color: ink, lw: 1.5 * Z, dotR: 1.1 * Z, per: 8, food: o.food }), { i: 0, c: C });
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16; p.dot(C[0] + Math.cos(a) * (r1 + 10) * Z, C[1] + Math.sin(a) * (r1 + 10) * Z, 2.4 * Z, ink); }
        [-1, 1].forEach(sd => {
          const a = X(480 + sd * (r1 + 18), 160), b = X(480 + sd * (far - 10), 160); M.grain(p, a[0], a[1], b[0], b[1], 12, ink, 1.4 * Z);
          run(p, `M${pt(a)}L${pt(b)}`, 3.2 * Z);   // the brief travels out along the vine to every market
          [70, 250, 70].forEach((y, k) => {
            const q = X(480 + sd * (near + (far - near) * k / 2), y), shape = (sd < 0 ? ['diamond', 'plus', 'octagon'] : ['star', 'stepped', 'cross'])[k];
            part(p, 'variant', () => A.piece(p, A.gen({ shape, n: shape === 'star' || shape === 'stepped' ? 7 : 5, sym: 'C4', density: .3, seed: 141 + k + (sd > 0 ? 3 : 0), rings: false }), q[0], q[1], 96 * Z, { color: ink, lw: 1.5 * Z, dotR: 1.1 * Z, food: o.food }), { i: k, c: q });
          });
        });
      },
    };
    const WORK = {
      eye:   { draw: KOLAMS.eye,   ground: G.indigo },
      tooth: { draw: KOLAMS.tooth, ground: G.ochre },
      rooms: { draw: KOLAMS.rooms, ground: G.stone },
      ads:   { draw: KOLAMS.ads,   ground: G.oxide },
    };
    const FILM = { layout: 'threshold', ground: G.maroon };  // a case page's film: a doorstep with its lamps lit
    /* the pen's marks as SVG, each part in its own group (with its centre and order for CSS),
       the runs above; the marks in flour */
    function grouped(p, W, H, flour) {
      const sub = (a, b) => { const q = A.pen(); q.ops.push(...p.ops.slice(a, b)); return q.svg(W, H, { inner: true }); };
      let out = '', at = 0;
      for (const P of (p.parts || []).sort((x, y) => x.a - y.a)) {
        out += sub(at, P.a); const c = P.d.c || [W / 2, H / 2];
        out += `<g class="kl-p kl-p-${P.name}" style="--i:${P.d.i || 0};--cx:${c[0].toFixed(1)}px;--cy:${c[1].toFixed(1)}px">${sub(P.a, P.b)}</g>`; at = P.b;
      }
      out += sub(at, p.ops.length);
      if (flour) { const f = A.pen().svg(W, H, { inner: true, flour }), id = f.match(/filter id="([^"]+)"/)[1]; out = f.replace(/<g filter[^>]*><\/g>$/, '') + `<g filter="url(#${id})">${out}</g>`; }
      return out + (p.runs || []).map(r => `<path class="kl-run" d="${r.d}" stroke-width="${r.w.toFixed(1)}"/>`).join('');
    }
    const pieces = [];
    function drawPiece(c, animate) {
      const { fx, box, w } = c, r = box.getBoundingClientRect(), bg = fx.dataset.mode === 'bg';
      const W = bg ? 400 : Math.max(200, Math.round(r.width)), H = bg ? 300 : Math.max(150, Math.round(r.height));
      const p = A.pen(), col = bg ? 'currentColor' : undefined, GAP = '#010203';   // GAP: where a double line shows its floor
      const o = { seed: 7, flame: '#f0932b', ground: bg ? GAP : w.ground, ink: col, kaavi: bg ? 'currentColor' : undefined };
      if (w.draw) w.draw(p, W, H, o);
      else if (w.layout) A.LAYOUTS[w.layout](p, W, H, K.rng(11), Object.assign({ ink: col || A.INKS.flour }, o));
      else A.SET[w.set].draw(p, W, H, o);
      // behind a title the piece is a drawing on the page's own floor: one ink, no ground
      let svg = grouped(p, W, H, 0);
      if (bg) svg = svg.replace(new RegExp(`stroke="${GAP}"`, 'g'), 'stroke="currentColor" class="kl-gap"').replace(/(fill|stroke)="(?!none)(?!currentColor)[^"]*"/g, '$1="currentColor"');
      box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid ${bg ? 'meet' : 'slice'}" aria-hidden="true">${svg}</svg>`;
      box.querySelectorAll('.kl-run').forEach(r => r.style.setProperty('--L', r.getTotalLength().toFixed(0)));
      if (!bg) box.querySelectorAll('.kl-p-room path').forEach(l => l.setAttribute('pathLength', '1'));   // so a room's line can be drawn and wiped whatever its length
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
    // a floor moves only while it is on screen
    const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('kl-live', e.isIntersecting && !still)), { rootMargin: '40px' });
    pieces.forEach(c => c.box.classList.contains('kl-floor') && live.observe(c.box)); ctx.cleanup(() => live.disconnect());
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
      A.band(p, 1, cols, per, A.daySeed('about', new Date()) % 1e9, A.frameMap(cols, 1, A.rrect(bw / 2 + 1, bw / 2 + 1, w - bw - 2, h - bw - 2, rad), bw), { density: .2, color: 'currentColor', lw: 1.3, dotR: 1.05 });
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
      if (!img.naturalWidth || doc.documentElement.dataset.world !== 'kolam') return; // a lazy image can finish loading after the world has gone
      const box = img.parentElement.getBoundingClientRect(), cs = getComputedStyle(img.parentElement);
      const pw = box.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ph = box.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (pw < 4 || ph < 4) return;
      const s = Math.min(pw / img.naturalWidth, ph / img.naturalHeight), w = Math.floor(img.naturalWidth * s), h = Math.floor(img.naturalHeight * s);
      Object.assign(img.style, { width: w + 'px', height: h + 'px', margin: `${Math.floor((ph - h) / 2)}px ${Math.floor((pw - w) / 2)}px` });
      img.classList.add('kl-fit'); fitted.add(img);
    }
    const fitAll = () => doc.querySelectorAll('.gridsec .tile img').forEach(img => img.complete ? fit(img) : img.addEventListener('load', () => fit(img), { once: true }));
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
