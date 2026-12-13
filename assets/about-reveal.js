/* about-reveal.js - the photo under the framed mark.

   The About picture is the mark, framed on a wall. Under it is a photo, kept in
   layers: the sketched room, five slabs floating in it at their own depths, and
   the person. Hovering lifts the frame's pixels near the pointer: a parabola of
   tiles that rise and fade with their height, so the photo shows through where
   the pointer is. A press lifts them all, in a wave from where it landed, and
   the photo plays like a live photo: it settles in, then each layer follows the
   pointer by its depth, the nearest slabs most. A second press lays the frame
   back.

   The frame stays an <img>, so each world's styling of it holds; the tiles and
   the photo sit inside its border while they are needed and are gone at rest.
   Keyboard: the picture is a button (Enter or Space). Touch: a tap. Reduced
   motion: the photo simply appears, still. */
(() => {
  const fig = document.querySelector('.about-frame'); if (!fig) return;
  const img = fig.querySelector('img'); if (!img) return;
  const HERE = document.currentScript ? new URL('.', document.currentScript.src).href : 'assets/';
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
  // the layers, back to front, each its own piece with its own way of moving:
  // id, box on a 1200 square, depth (how far it follows the pointer; 0 the far wall),
  // its lean (x and y weights on that follow), how it floats (amplitude in widths, seconds, phase),
  // where it drifts in from as the photo plays (in widths), and how much it turns with the pointer (degrees)
  const SIZE = 1200, LAYERS = [
    { id: 'bg',    box: [0, 0, 1200, 1200],     d: 0,    lean: [1, 1],     float: [0, 1, 0],       from: [0, 0],      turn: 0 },
    { id: 'slab0', box: [577, 56, 96, 192],     d: .55,  lean: [1.3, .7],  float: [.026, 4.1, .2], from: [-.05, -.08], turn: 5 },
    { id: 'slab1', box: [941, 537, 117, 157],   d: .8,   lean: [.7, 1.3],  float: [.03, 4.9, 1.9], from: [.09, .02],  turn: -6 },
    { id: 'slab2', box: [681, 1094, 297, 106],  d: .9,   lean: [1.2, .5],  float: [.012, 6.2, 3.1], from: [.02, .07],  turn: 2 },
    { id: 'me',    box: [0, 0, 721, 1200],      d: .5,   lean: [1, 1],     float: [.006, 7.5, 0],  from: [-.03, 0],   turn: 0 },
    { id: 'slab3', box: [384, 986, 183, 190],   d: 1.15, lean: [.8, 1.2],  float: [.03, 3.7, 4.4], from: [-.06, .09], turn: -5 },
    { id: 'slab4', box: [755, 868, 154, 289],   d: 1.35, lean: [1.25, .8], float: [.028, 4.4, 2.6], from: [.08, .07],  turn: 6 },
    { id: 'slab5', box: [754, 244, 292, 317],   d: 1.6,  lean: [.9, 1.15], float: [.024, 5.2, 5.2], from: [.1, -.07],  turn: -4 },
  ];
  const V = '?v=7438ecad55';   // sha1 of the layers, in name order

  fig.setAttribute('role', 'button'); fig.tabIndex = 0; fig.setAttribute('aria-pressed', 'false');
  fig.setAttribute('aria-label', 'The mark in its frame, with a photo of Ravindra underneath. Press to show the photo.');

  /* ---- the stage: photo, then the tiles over it, inside the frame's border ---- */
  const stage = document.createElement('div'); stage.className = 'af-stage'; stage.setAttribute('aria-hidden', 'true');
  const photo = document.createElement('div'); photo.className = 'af-photo';
  const cv = document.createElement('canvas'); cv.className = 'af-tiles';
  stage.append(photo, cv); fig.append(stage);
  const g = cv.getContext('2d');
  const els = [];
  let loaded = null;
  const load = () => loaded || (loaded = Promise.all(LAYERS.map(L => {
    const { id } = L, [x, y, w, h] = L.box;
    const im = new Image(); im.decoding = 'async'; im.alt = ''; im.draggable = false;
    im.src = HERE + 'about/me/' + id + '.webp' + V;
    Object.assign(im.style, { left: x / SIZE * 100 + '%', top: y / SIZE * 100 + '%', width: w / SIZE * 100 + '%', height: h / SIZE * 100 + '%' });
    im.className = id === 'me' ? 'af-me' : 'af-inv';   // the room and the slabs are a sketch: pencil on paper by day, light on dark by night
    photo.append(im); els.push(Object.assign({ im }, L));
    return im.decode ? im.decode().catch(() => {}) : new Promise(r => { im.onload = im.onerror = r; });
  })));
  new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { load(); io.disconnect(); } }, { rootMargin: '600px' }).observe(fig);
  let inView = false;
  new IntersectionObserver(es => { inView = es.some(e => e.isIntersecting); if (inView && open && !calm.matches) wake(); }).observe(fig);

  /* ---- fit the stage to the picture inside its border; size the tiles ---- */
  let W = 0, H = 0, dpr = 1, N = 16, tiles = [];
  function fit() {
    const cs = getComputedStyle(img), bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0;
    const br = parseFloat(cs.borderRightWidth) || 0, bb = parseFloat(cs.borderBottomWidth) || 0;
    Object.assign(stage.style, { left: img.offsetLeft + bl + 'px', top: img.offsetTop + bt + 'px', width: img.clientWidth + 'px', height: img.clientHeight + 'px',
      borderRadius: `max(0px, calc(${cs.borderTopLeftRadius} - ${bl}px))` });
    W = img.clientWidth; H = img.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    N = Math.max(20, Math.min(44, Math.round(W / 13)));   // a tile about 13px across, whatever the width
    const old = tiles; tiles = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = old[j * N + i]; tiles.push({ i, j, l: o ? o.l : 0 }); }
  }

  /* ---- state ---- */
  let hover = false, open = false, t0 = 0, ox = .5, oy = .5;   // where the last press landed, 0..1
  let px = .5, py = .5, tx = .5, ty = .5;                      // the pointer over the picture, eased
  let play = 0, raf = 0, last = 0, active = false, falling = false;
  const R = .3;                                                // the lift's reach, in widths

  function wake() {
    if (!active) { active = true; fit(); stage.classList.add('on'); }
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }
  function sleep() { active = false; stage.classList.remove('on', 'shown'); g.clearRect(0, 0, cv.width, cv.height); }

  function frame(t) {
    const dt = Math.min(.05, (t - (last || t)) / 1000) || .016; last = t;
    const k = 1 - Math.exp(-dt / .085);
    // the pointer: on a touch screen, a slow drift stands in for it while the photo is out
    if (open && !hover && !fine.matches) { const s = t / 1000; tx = .5 + Math.sin(s * .55) * .32; ty = .5 + Math.cos(s * .41) * .26; }
    else if (!hover) { tx = .5; ty = .5; }
    px += (tx - px) * (1 - Math.exp(-dt / .12)); py += (ty - py) * (1 - Math.exp(-dt / .12));
    // the tiles
    const since = (t - t0) / 1000; if (falling && since > 2) falling = false;
    const cx = px * N, cy = py * N, ax = ox * N, ay = oy * N;
    let any = false, moving = false;
    for (const T of tiles) {
      const mx = T.i + .5, my = T.j + .5;
      let aim;
      const wave = since * 2.2 - Math.hypot(mx - ax, my - ay) / N * 1.6 > 0;   // the press's ring has reached this tile
      if (open && wave) aim = 1;
      else if (!open && falling && !wave) aim = 1;                               // still up, until the ring comes back for it
      else if (hover) { const d = Math.hypot(mx - cx, my - cy) / N / R; aim = Math.max(0, 1 - d * d); }      // the parabola
      else aim = 0;
      const nl = T.l + (aim - T.l) * k; if (Math.abs(nl - T.l) > .0008) moving = true;
      T.l = Math.abs(nl - aim) < .001 ? aim : nl; if (T.l > .001) any = true;
    }
    draw();
    // the photo: settles in as it opens, then each layer follows the pointer by its depth
    const want = open ? 1 : 0; play += (want - play) * (1 - Math.exp(-dt / (open ? .5 : .3)));
    parallax(t);
    stage.classList.toggle('shown', any || open);
    const rest = !moving && !hover && !falling && Math.abs(px - tx) < .001 && Math.abs(py - ty) < .001 && Math.abs(play - want) < .002 && !(open && inView);   // open and on screen, the pieces keep floating
    if (!any && !open && !moving && !hover && !falling) { raf = 0; sleep(); return; }
    raf = rest ? 0 : requestAnimationFrame(frame);
  }

  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (!img.complete || !img.naturalWidth) return;
    const sw = img.naturalWidth / N, sh = img.naturalHeight / N, tw = W / N, th = H / N;
    // the frame at rest, tile by tile, then the lifted ones on top, highest last
    const up = [];
    for (const T of tiles) {
      if (T.l <= .001) g.drawImage(img, T.i * sw, T.j * sh, sw, sh, T.i * tw, T.j * th, tw + .5, th + .5);
      else if (T.l < .999) up.push(T);
    }
    // each lifted tile is a facet of the dome: it tilts to face the peak, so it narrows along the line
    // to the peak, hinged on its edge nearest it, and never leaves its own cell. Steepest halfway up.
    const wave = open || falling, PX = (wave ? ox : px) * W, PY = (wave ? oy : py) * H;
    for (const T of up) {
      const l = T.l, cx = (T.i + .5) * tw, cy = (T.j + .5) * th;
      let ux = PX - cx, uy = PY - cy; const dd = Math.hypot(ux, uy); if (dd > .5) { ux /= dd; uy /= dd; } else { ux = 0; uy = 0; }
      const tilt = 4 * l * (1 - l) * 1.2, c = Math.cos(tilt), f = Math.atan2(uy, ux);
      const hx = ux * (1 - c) * tw / 2, hy = uy * (1 - c) * th / 2;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.translate(cx + hx, cy + hy); g.rotate(f); g.scale(c, 1); g.rotate(-f);
      const a = 1 - l;                                          // higher on the curve, fainter
      g.globalAlpha = a; g.drawImage(img, T.i * sw, T.j * sh, sw, sh, -tw / 2, -th / 2, tw + .5, th + .5);
      g.globalAlpha = a * .45 * Math.sin(tilt); g.fillStyle = '#000'; g.fillRect(-tw / 2, -th / 2, tw + .5, th + .5);   // the turned face is in shade
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalAlpha = 1;
  }

  function parallax(t) {
    const dx = px - .5, dy = py - .5, A = .15 * W, sec = (t || performance.now()) / 1000, q = 1 - play;
    // in the live photo the camera eases back as it plays; at rest it holds a touch close
    const zoom = 1.16 + q * .05;   // room for the pieces to move without baring an edge
    photo.style.transform = `scale(${zoom.toFixed(4)})`;
    for (const e of els) {
      const m = e.d - .3;                                      // the far wall drifts against the pointer, the near pieces with it
      const ph = sec * 2 * Math.PI / e.float[1] + e.float[2], fl = e.float[0] * W;   // the pieces float on their own, whenever the photo shows
      const x = -dx * m * A * e.lean[0] + e.from[0] * W * q + Math.sin(ph) * fl;
      const y = -dy * m * A * e.lean[1] + e.from[1] * W * q + Math.cos(ph * .83) * fl;
      const z = 1 + e.d * .025 * q, r = dx * e.turn + Math.sin(ph * .7) * e.turn * .6;
      e.im.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(3)}deg) scale(${z.toFixed(4)})`;
    }
  }

  /* ---- hands ---- */
  const at = e => { const r = img.getBoundingClientRect(); return [(e.clientX - r.left) / (r.width || 1), (e.clientY - r.top) / (r.height || 1)]; };
  fig.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || calm.matches) return; load(); hover = true; [tx, ty] = at(e); if (!active) { px = tx; py = ty; } wake(); });
  fig.addEventListener('pointermove', e => { if (!hover) return; [tx, ty] = at(e); wake(); });
  fig.addEventListener('pointerleave', () => { if (!hover) return; hover = false; wake(); });
  function toggle(x, y) {
    load().then(() => {
      open = !open; fig.setAttribute('aria-pressed', String(open));
      fig.setAttribute('aria-label', open ? 'A photo of Ravindra, under the framed mark. Press to lay the frame back.' : 'The mark in its frame, with a photo of Ravindra underneath. Press to show the photo.');
      if (calm.matches) { fit(); stage.classList.toggle('on', open); stage.classList.toggle('shown', open); stage.classList.add('still'); g.clearRect(0, 0, cv.width, cv.height); play = 1; parallax(); return; }
      ox = x; oy = y; t0 = performance.now();
      falling = !open;
      wake();
    });
  }
  fig.addEventListener('click', e => { const [x, y] = e.detail ? at(e) : [.5, .5]; toggle(x, y); });
  fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(.5, .5); } });
  addEventListener('resize', () => { if (active) { fit(); draw(); } }, { passive: true });

  /* ---- day and night: the frame's room by moonlight in the dark theme (the photo's layers turn in css) ---- */
  const root = document.documentElement, DAY = img.getAttribute('src'), NIGHT = HERE + 'about/frame-dark.webp?v=da9821d4af';
  const dress = () => { const want = root.dataset.theme === 'dark' ? NIGHT : DAY; if (img.getAttribute('src') !== want) { img.src = want; if (active) img.decode().then(draw, () => {}); } };
  dress();
  new MutationObserver(dress).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  // the other one is fetched while the page is idle, so a switch never shows an empty frame
  (window.requestIdleCallback || setTimeout)(() => { const o = new Image(); o.src = root.dataset.theme === 'dark' ? DAY : NIGHT; }, { timeout: 4000 });
})();
