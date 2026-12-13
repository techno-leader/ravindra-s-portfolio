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
  // the layers, back to front: id, depth (0 the far wall, 1 the glass), box on a 1200 square
  const SIZE = 1200, LAYERS = [
    ['bg', 0, 0, 0, 1200, 1200], ['slab0', .35, 577, 56, 96, 192], ['slab1', .47, 941, 537, 117, 157],
    ['slab2', .59, 681, 1094, 297, 106], ['me', .7, 0, 0, 721, 1200], ['slab3', .71, 384, 986, 183, 190],
    ['slab4', .83, 755, 868, 154, 289], ['slab5', .95, 754, 244, 292, 317],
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
  const load = () => loaded || (loaded = Promise.all(LAYERS.map(([id, d, x, y, w, h]) => {
    const im = new Image(); im.decoding = 'async'; im.alt = ''; im.draggable = false;
    im.src = HERE + 'about/me/' + id + '.webp' + V;
    Object.assign(im.style, { left: x / SIZE * 100 + '%', top: y / SIZE * 100 + '%', width: w / SIZE * 100 + '%', height: h / SIZE * 100 + '%' });
    photo.append(im); els.push({ im, d });
    return im.decode ? im.decode().catch(() => {}) : new Promise(r => { im.onload = im.onerror = r; });
  })));
  new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { load(); io.disconnect(); } }, { rootMargin: '600px' }).observe(fig);

  /* ---- fit the stage to the picture inside its border; size the tiles ---- */
  let W = 0, H = 0, dpr = 1, N = 16, tiles = [];
  function fit() {
    const cs = getComputedStyle(img), bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0;
    const br = parseFloat(cs.borderRightWidth) || 0, bb = parseFloat(cs.borderBottomWidth) || 0;
    Object.assign(stage.style, { left: img.offsetLeft + bl + 'px', top: img.offsetTop + bt + 'px', width: img.clientWidth + 'px', height: img.clientHeight + 'px',
      borderRadius: `max(0px, calc(${cs.borderTopLeftRadius} - ${bl}px))` });
    W = img.clientWidth; H = img.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    N = Math.max(10, Math.min(22, Math.round(W / 26)));   // a tile about 26px across, whatever the width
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
    parallax();
    stage.classList.toggle('shown', any || open);
    const rest = !moving && !hover && !falling && Math.abs(px - tx) < .001 && Math.abs(py - ty) < .001 && Math.abs(play - want) < .002 && (fine.matches || !open);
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
    up.sort((a, b) => a.l - b.l);
    for (const T of up) {
      const l = T.l, s = 1 + .38 * l, lift = l * th * .9;
      const w = tw * s, h = th * s, x = T.i * tw + tw / 2 - w / 2, y = T.j * th + th / 2 - h / 2 - lift;
      const a = 1 - l;                                          // higher on the curve, fainter
      g.globalAlpha = a * .35; g.fillStyle = '#000'; g.fillRect(x + l * 2, y + lift + l * 3, w, h);  // its shadow on the photo
      g.globalAlpha = a; g.drawImage(img, T.i * sw, T.j * sh, sw, sh, x, y, w, h);
    }
    g.globalAlpha = 1;
  }

  function parallax() {
    const dx = px - .5, dy = py - .5, A = .07 * W;
    // in the live photo the camera eases back as it plays; at rest it holds a touch close
    const zoom = 1.09 + (1 - play) * .05;
    photo.style.transform = `scale(${zoom.toFixed(4)})`;
    for (const e of els) {
      const m = e.d - .3;                                      // the far wall drifts against the pointer, the near slabs with it
      const z = 1 + e.d * .03 * (1 - play);
      e.im.style.transform = `translate3d(${(-dx * m * A).toFixed(2)}px,${(-dy * m * A).toFixed(2)}px,0) scale(${z.toFixed(4)})`;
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
})();
