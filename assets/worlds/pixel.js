/* pixel.js - heyrav.in, made in the Pixel world (with pixel.css).
   Registered by assets/looks.js through heyravWorlds.skin('pixel', ...): it mounts after the
   design system's Pixel module and is torn down with it (ctx.cleanup). Everything here is the
   module's own, placed through its hooks, nothing new is drawn:
   - a bonus block between two bricks floats over the home title, and stands by a case study's;
   - coins hide under the section titles and the case titles for anyone who lingers;
   - the word that converts is hit like a block: it bumps up a step and pays out a coin;
   - Juni's hints are about this site;
   - each project picture is a little world of the world's sprites, telling that case;
   - the closing grid fits each picture to its own shape, so each can wear the world's frame. */
(() => {
  window.HR_SKINS = window.HR_SKINS || {};
  window.HR_SKINS.pixel = (ctx, world) => {
    const doc = document;
    const own = el => { ctx.cleanup(() => el.remove()); return el; };

    /* the bar's height, so the panel drawn behind the home title starts just under it */
    const nav = doc.querySelector('body > nav'), navH = () => nav && doc.documentElement.style.setProperty('--px-nav', nav.offsetHeight + 'px');
    navH(); ctx.on(window, 'resize', navH); ctx.cleanup(() => doc.documentElement.style.removeProperty('--px-nav'));

    /* ---------- blocks: over the home title, by a case study's ---------- */
    if (world && world.blocks) {
      const homeH1 = doc.querySelector('.hero h1'), caseHead = doc.querySelector('body > header');
      const at = homeH1 || (caseHead && caseHead.querySelector('h1') && caseHead);
      if (at) {
        const row = own(doc.createElement('div')); row.className = 'px-row';
        if (homeH1) homeH1.before(row); else at.prepend(row);
        world.blocks(row);
      }
    }

    /* ---------- coins under the titles ---------- */
    if (world && world.coinsUnder) world.coinsUnder(doc.querySelectorAll('.sec-head h2, .case h3, .magic-line, body > main section h2, .entry-head h2'));

    /* ---------- Juni's hints ---------- */
    if (world && world.lines) world.lines([
      'The block in the sky has coins in it.',
      'Linger on a heading. Sometimes there is a coin under it.',
      doc.querySelector('.hero .convert') ? 'Hit the word that converts.' : 'Every case here started as a number that needed moving.',
      'The cat likes to be petted. Try it.',
      'The R key opens another world.',
      'Up, up, down, down, left, right, left, right, B, A.',
    ]);

    /* ---------- the word that converts: hit like a block ---------- */
    const word = doc.querySelector('.hero .convert');
    if (word) ctx.on(word, 'click', () => {
      word.classList.remove('px-hit'); void word.offsetWidth; word.classList.add('px-hit');
      if (world && world.celebrate) world.celebrate(word);
    });
    ctx.cleanup(() => word && word.classList.remove('px-hit'));

    /* ---------- the closing grid: pictures printed in the world's ink on its cream ----------
       a smooth navy-to-cream duotone, so they sit calmly on the sky; a lit tile shows its true colour */
    const NS = 'http://www.w3.org/2000/svg', svg = own(doc.createElementNS(NS, 'svg'));
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
    svg.innerHTML = '<filter id="px-print" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>' +
      '<feFuncR type="table" tableValues=".078 1"/><feFuncG type="table" tableValues=".094 .969"/><feFuncB type="table" tableValues=".239 .882"/></feComponentTransfer></filter>';
    doc.body.append(svg);

    /* ---------- the closing grid: each picture fitted to its own shape ---------- */
    const fitted = new Set();
    function fit(img) {
      if (!img.naturalWidth) return;
      const box = img.parentElement.getBoundingClientRect(), cs = getComputedStyle(img.parentElement);
      const pw = box.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 8, ph = box.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 8;
      if (pw < 4 || ph < 4) return;
      const s = Math.min(pw / img.naturalWidth, ph / img.naturalHeight), w = Math.floor(img.naturalWidth * s), h = Math.floor(img.naturalHeight * s);
      Object.assign(img.style, { width: w + 'px', height: h + 'px', margin: `${Math.floor((ph - h) / 2)}px ${Math.floor((pw - w) / 2)}px` });
      img.classList.add('px-fit'); fitted.add(img);
    }
    const fitAll = () => doc.querySelectorAll('.gridsec .tile img').forEach(img => img.complete ? fit(img) : img.addEventListener('load', () => fit(img), { once: true }));
    fitAll(); ctx.later(fitAll, 600);
    let ft = 0; ctx.on(window, 'resize', () => { clearTimeout(ft); ft = setTimeout(fitAll, 150); });
    ctx.cleanup(() => fitted.forEach(img => { img.classList.remove('px-fit'); img.style.width = img.style.height = img.style.margin = ''; }));

    /* ---------- the project pictures: a little world for each case ----------
       built from the world's sprites at the world's own pixel size, each telling its case:
       ViewRyt   two stalls, the same bottle under the same sign: the plain one sells nothing, the
                 made-over one draws a crowd - 3x;
       Dentomate a reminder flies out of the clinic's mailbox and the patient walks back in;
       IRBS      the petition is crossed out; three steps, a phone, and a free room is booked;
       Ad Studio one brief goes in, ads in four looks come out along a belt, to every market. */
    const SP = window.PixelSprites, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SCENES = SP && (() => {
      const sz = (n, f = 0) => SP.size(n, f), lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
      const land = (g, W, H, t, sunLeft) => {
        g.fillStyle = SP.PAL.s; g.fillRect(0, 0, W, H);
        const gy = H - 10, sx = sunLeft ? 14 : W - 14, sy = 11;
        g.fillStyle = '#ffd23f'; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.fillRect(Math.round(sx + Math.cos(a) * 8), Math.round(sy + Math.sin(a) * 8), 2, 2); }
        g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(sx, sy, 5, 0, Math.PI * 2); g.fill();
        const cz = sz('cloudSmall'); SP.draw(g, 'cloudSmall', 0, Math.round(((t * .4 + W * .3) % (W + cz.w)) - cz.w), 8, 1, { outline: '#9fcbee' });
        /* the world's own land in little: snow-capped mountains, a blue range, green hills with trees */
        const ridge = (base, amp, f1, f2, ph, col, cap) => { for (let x = 0; x < W; x++) { const y = Math.round(base - amp * (.55 * Math.abs(Math.sin(x * f1 + ph)) + .45 * Math.abs(Math.sin(x * f2 + ph * 2)))); g.fillStyle = col; g.fillRect(x, y, 1, gy - y); if (cap && y < base - amp * .8) { g.fillStyle = cap; g.fillRect(x, y, 1, Math.max(1, Math.round(base - amp * .8 - y))); } } };
        ridge(gy - 14, 26, .045, .11, 1.3, '#c3e0f7', '#ffffff'); ridge(gy - 8, 16, .07, .16, 2.2, '#9fcbee');
        const hill = x => Math.round(gy - 4 - 3 * Math.sin(x * .06 + .5) - 2 * Math.sin(x * .15));
        for (let x = 0; x < W; x++) { const y = hill(x); g.fillStyle = '#7ed37f'; g.fillRect(x, y, 1, gy - y); g.fillStyle = '#a8e69a'; g.fillRect(x, y, 1, 1); }
        for (let x = 5, i = 0; x < W - 14; x += 23 + (i * 13) % 17, i++) { const n = i % 3 === 1 ? 'tree' : 'pine', z = sz(n); SP.draw(g, n, 0, x, hill(x + z.w / 2) - z.h + 5, 1); }
        for (let x = -1; x < W; x += 16) SP.draw(g, 'ground', 0, x, gy - 1, 1, { outline: false });
        const d = (n, f, x, y, o) => SP.draw(g, n, f, Math.round(x), Math.round(y), 1, o || {});
        return { gy, d, at: (n, f, x, o) => d(n, f, x, gy - sz(n, f).h + 2, o) };
      };
      return {
        eye(g, W, H, t) {
          const { gy, d, at } = land(g, W, H, t), cx = W / 2, sh = sz('stall').h, sy = gy - sh + 2, x0 = Math.round(cx - 51), x1 = Math.round(cx + 19);
          d('folk', 9, x0 + 17, sy + 9); d('folk', t % 8 < 4 ? 2 : 0, x1 + 17, sy + 9);
          d('stall', 0, x0, sy); d('stall', 1, x1, sy);
          [x0, x1].forEach(x => d('bottle', 0, x + 6, sy + 19 - 12));
          [[1, 0], [10, 1], [19, 4]].forEach(([dx, p], i) => at('folk', p * 3 + ((t + i * 3) % 8 < 4 ? 2 : 0), x1 + dx));
          [0, 1].forEach(i => { const k = (t + i * 5) % 10, y = sy - 9 - Math.round(Math.sin(k / 10 * Math.PI) * 9); if (k < 8) d('coin', (t + i) % 3, x1 + 9 + i * 10, y); });
          const bx = Math.round(cx - 8), by = gy - 24;
          g.fillStyle = SP.PAL.n; g.fillRect(bx + 7, by + 9, 2, gy - by - 8);
          g.fillStyle = SP.PAL.K; g.fillRect(bx, by, 16, 10); g.fillStyle = SP.PAL.w; g.fillRect(bx + 1, by + 1, 14, 8);
          d('digit', 3, bx + 4, by + 2, { outline: false }); d('digit', 10, bx + 9, by + 2, { outline: false });
        },
        tooth(g, W, H, t) {
          const { gy, d, at } = land(g, W, H, t), cx0 = 4, cz = sz('clinic'), L = 64, k = t % L;
          at('bush', 0, W - 30); at('clinic', 0, cx0); d('tooth', 0, cx0 + 16, gy - cz.h + 3); at('daisy', 0, cx0 + 4); at('tuft', 0, cx0 + 30); at('mailbox', 0, cx0 + cz.w + 2);
          const far = W - 18, door = cx0 + 16, mx = cx0 + cz.w + 5, my = gy - 14;
          const px = k < 22 ? far : k < 56 ? lerp(far, door, (k - 22) / 34) : door;
          if (k < 16) { const q = k / 15; d('envelope', 0, lerp(mx, far, q), lerp(my, gy - 18, q) - Math.sin(q * Math.PI) * 16); }
          if (k < 61) at('folk', 3 * 3 + (k >= 16 && k < 22 ? 2 : k >= 22 && k < 56 ? k % 2 : 0), px);
          if (k >= 52) d('heart', 0, door + 1, gy - 26 - (k % 2));
        },
        rooms(g, W, H, t) {
          const { gy, d, at } = land(g, W, H, t, true), hz = sz('hall'), hx = W - hz.w - 2, hy = gy - hz.h + 2, L = 64, k = t % L, booked = k >= 46;
          at('scroll', 0, 2); d('cross', 0, 5, gy - 15);
          at('hall', 0, hx);
          [11, 24].forEach(y => [6, 22, 38].forEach(x => d(x === 38 && y === 11 && !booked ? 'roomFree' : 'roomBusy', 0, hx + 1 + x, hy + 1 + y, { outline: false })));
          const doorX = hx + 24, stones = [0, 1, 2].map(i => Math.round(lerp(20, doorX - 14, i / 2)));
          stones.forEach((x, i) => { g.fillStyle = SP.PAL.K; g.fillRect(x, gy - 6, 7, 7); g.fillStyle = k >= i * 20 ? SP.PAL.u : SP.PAL.w; g.fillRect(x + 1, gy - 5, 5, 6); d('digit', i + 1, x + 2, gy - 5, { outline: false }); });
          const px = k < 40 ? lerp(14, doorX, k / 40) : doorX;
          if (k < 54) at('folk', 3 + (k < 40 ? k % 2 : k >= 46 && k < 52 ? 2 : 0), px);
          if (k >= 40 && k < 54) { d('phone', 0, px + 1, gy - 32); }
          if (booked && k < 52) d('star', 0, hx + 1 + 38 + 3, hy + 3 - (k % 2));
        },
        ads(g, W, H, t) {
          const { gy, d, at } = land(g, W, H, t), c0 = Math.round(W * .3), c1 = Math.round(W * .74), by = gy - 7;
          at('scroll', 0, c0 - 34); at('robot', t % 14 === 0 ? 1 : 0, c0 - 16);
          g.fillStyle = SP.PAL.K; g.fillRect(c0 - 1, by - 1, c1 - c0 + 2, 6); g.fillStyle = SP.PAL.X; g.fillRect(c0, by, c1 - c0, 4);
          g.fillStyle = SP.PAL.j; for (let x = c0 + 2 + (t % 6); x < c1 - 1; x += 6) g.fillRect(x, by + 1, 2, 2);
          g.fillStyle = SP.PAL.K; for (let x = c0 + 3; x < c1; x += 14) g.fillRect(x, by + 5, 2, gy - by - 4);
          const az = sz('adcard'), span = c1 - c0 - az.w;
          for (let i = 0; i < 5; i++) { const x = c0 + ((t + i * span / 5) % span); d('adcard', i % 4, x, by - az.h + 1); }
          const gz = sz('globe'), gx = c1 + 4; at('globe', 0, gx);
          [-10, gz.w + 2].forEach((dx, i) => at('pennant', i * 2, gx + dx));
          [gz.w + 10, -18].forEach((dx, i) => gx + dx > 0 && gx + dx < W - 8 && at('pennant', 1 + i * 2, gx + dx));
        },
      };
    })();
    if (SCENES) {
      const live = [];
      doc.querySelectorAll('.case-visual canvas.fx').forEach(fx => {
        const draw = SCENES[fx.dataset.fx]; if (!draw || fx.dataset.mode === 'bg' || fx.dataset.img) return;
        const cv = own(doc.createElement('canvas')); cv.className = 'px-scene'; cv.setAttribute('aria-hidden', 'true');
        fx.after(cv); fx.setAttribute('data-px-drawn', ''); ctx.cleanup(() => fx.removeAttribute('data-px-drawn'));
        const s = { cv, g: cv.getContext('2d'), draw, t: 0, on: false };
        s.size = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; const px = Math.max(2, Math.round(Math.min(r.width / 104, r.height / 70))); cv.width = Math.ceil(r.width / px); cv.height = Math.ceil(r.height / px); s.paint(); };
        s.paint = () => { s.g.imageSmoothingEnabled = false; s.g.clearRect(0, 0, cv.width, cv.height); s.draw(s.g, cv.width, cv.height, still ? 58 : s.t); };
        live.push(s);
      });
      const ro = new ResizeObserver(es => es.forEach(e => { const s = live.find(k => k.cv === e.target); s && s.size(); }));
      const io = new IntersectionObserver(es => es.forEach(e => { const s = live.find(k => k.cv === e.target); if (s) s.on = e.isIntersecting; }));
      live.forEach(s => { ro.observe(s.cv); io.observe(s.cv); s.size(); });
      let raf = 0, last = 0;
      const tick = now => { raf = requestAnimationFrame(tick); if (now - last < 125) return; last = now; live.forEach(s => { if (s.on) { s.t++; s.paint(); } }); };
      if (!still && live.length) raf = requestAnimationFrame(tick);
      ctx.cleanup(() => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); });
    }

    /* the closing asks pay out too */
    if (world && world.celebrate) ctx.on(doc, 'click', e => {
      const a = e.target.closest && e.target.closest('.contact-actions a, .contact-actions button');
      if (a) world.celebrate(a);
    });

    return {};
  };
})();
