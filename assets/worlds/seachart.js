/* SeaChart - a project's mark, read as a sea floor and charted.
   The same engine as the Sea Chart tool (heyrav-tools/tools/seachart.js); keep the two in step.
   On this site, assets/worlds/sunken.js draws the case cards with it in sonar.

   Each subject is drawn as layered relief into a small height canvas: brighter
   is shallower, and later layers sit on earlier ones, the way a stacked depth
   chart is built. Subjects are chosen for their outline: each must read from
   its filled silhouette alone, at thumbnail size, in any style.

   One WebGL2 pass turns the height map into a chart: stepped depth tints,
   contours from fwidth, Tanaka's lit lines, stacked layers, a multibeam
   survey, echo profiles, shaded relief or a sonar scope, plus caustics,
   marine snow and pings. No per-pixel JavaScript.

   SeaChart.SUBJECTS                   -> { key: { project, label, draw(c, t, m) } }
   SeaChart.create()                    -> renderer
   renderer.render(ctx, W, H, t, o)     -> draws one frame into a 2D context  */
(function () {
  const lv = v => { const n = Math.max(0, Math.min(255, Math.round(v * 255))); return `rgb(${n},${n},${n})`; };
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const ease = x => x * x * (3 - 2 * x);
  const bez = (p0, p1, p2, p3, s) => { const u = 1 - s; return [u*u*u*p0[0] + 3*u*u*s*p1[0] + 3*u*s*s*p2[0] + s*s*s*p3[0], u*u*u*p0[1] + 3*u*u*s*p1[1] + 3*u*s*s*p2[1] + s*s*s*p3[1]]; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const radial = (c, x, y, r, inner, outer) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, lv(inner)); g.addColorStop(1, lv(outer)); return g; };
  const linear = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), lv(v))); return g; };
  const shuffled = (n, seed) => { const a = [...Array(n).keys()]; let s = seed; for (let i = n - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* a molar, crown up, two roots; reused small inside the chat bubble */
  function molarPath(c) {
    c.beginPath(); c.moveTo(56, 30);
    c.bezierCurveTo(55, 13, 68, 11, 72, 18); c.bezierCurveTo(76, 12, 84, 12, 88, 18); c.bezierCurveTo(92, 11, 105, 13, 104, 30);
    c.bezierCurveTo(105, 42, 102, 51, 100, 58); c.bezierCurveTo(100, 72, 98, 88, 93, 92); c.quadraticCurveTo(87, 95, 86, 86);
    c.bezierCurveTo(85, 76, 84, 68, 80, 66); c.bezierCurveTo(76, 68, 75, 76, 74, 86); c.quadraticCurveTo(73, 95, 67, 92);
    c.bezierCurveTo(62, 88, 60, 72, 60, 58); c.bezierCurveTo(58, 51, 55, 42, 56, 30); c.closePath();
  }
  function molar(c, base) {
    molarPath(c); c.fillStyle = radial(c, 76, 30, 62, base + .16, base); c.fill();
    c.save(); molarPath(c); c.clip();
    c.fillStyle = radial(c, 78, 26, 34, base + .26, base + .14); c.fillRect(50, 8, 60, 49);
    c.strokeStyle = lv(base + .08); c.lineWidth = 1.6; c.beginPath(); c.moveTo(58, 57); c.quadraticCurveTo(80, 61, 102, 57); c.stroke();
    c.strokeStyle = lv(base + .1); c.lineWidth = 1.1; c.beginPath(); c.moveTo(72, 19); c.quadraticCurveTo(73, 26, 76, 30); c.moveTo(88, 19); c.quadraticCurveTo(87, 26, 84, 30); c.stroke();
    c.restore();
  }
  function almond(c, x0, x1, cy, up, lo) {
    const w = x1 - x0; c.beginPath(); c.moveTo(x0, cy);
    c.bezierCurveTo(x0 + w * .23, up, x1 - w * .23, up, x1, cy); c.bezierCurveTo(x1 - w * .23, lo, x0 + w * .23, lo, x0, cy); c.closePath();
  }

  /* All subjects draw in a 160 × 100 box. m is the motion amount (0 = still). */
  const SUBJECTS = {
    /* ViewRyt - an eye supplement sold direct */
    eye: { project: 'viewryt', label: 'eye', draw(c, t, m) {
      const b = Math.pow(Math.abs(Math.sin(t * .55)), 40) * Math.min(1, m), gx = 9 * Math.sin(t * .37) * m, gy = 2.5 * Math.sin(t * .53) * m;
      const up = mix(13, 55, b), lo = mix(88, 60, b), dil = 1 + .14 * Math.sin(t * .8) * m;
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = lv(.5); c.lineWidth = 7; c.beginPath(); c.moveTo(30, 20 + b * 4); c.quadraticCurveTo(78, -2 + b * 6, 132, 17 + b * 4); c.stroke();
      almond(c, 24, 136, 53, up, lo); c.fillStyle = radial(c, 80, 52, 56, .5, .36); c.fill();
      c.save(); almond(c, 24, 136, 53, up, lo); c.clip();
      const ix = 80 + gx, iy = 52 + gy;
      c.fillStyle = radial(c, ix, iy, 19, .7, .58); c.beginPath(); c.arc(ix, iy, 19, 0, 7); c.fill();
      c.strokeStyle = lv(.78); c.lineWidth = .8; c.beginPath();
      for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2 + .1 * Math.sin(i * 3.7); c.moveTo(ix + Math.cos(a) * 8.5 * dil, iy + Math.sin(a) * 8.5 * dil); c.lineTo(ix + Math.cos(a) * 17, iy + Math.sin(a) * 17); }
      c.stroke();
      c.strokeStyle = lv(.4); c.lineWidth = 2.4; c.beginPath(); c.arc(ix, iy, 18.4, 0, 7); c.stroke();
      c.fillStyle = lv(.1); c.beginPath(); c.arc(ix, iy, 7 * dil, 0, 7); c.fill();
      c.fillStyle = lv(.96); c.beginPath(); c.arc(ix + 6, iy - 6, 2.8, 0, 7); c.fill();
      c.restore();
      c.strokeStyle = lv(.64); c.lineWidth = 3.8; almond(c, 24, 136, 53, up, lo); c.stroke();
      if (b < .85) { c.strokeStyle = lv(.52); c.lineWidth = 2; c.beginPath(); c.moveTo(30, 47); c.bezierCurveTo(52, up - 10, 108, up - 10, 130, 47); c.stroke(); }
      c.strokeStyle = lv(.62); c.lineWidth = 1.6; c.beginPath();
      const P0 = [24, 53], P1 = [24 + 112 * .23, up], P2 = [136 - 112 * .23, up], P3 = [136, 53];
      for (let i = 0; i <= 10; i++) { const s = .12 + i * .076, p = bez(P0, P1, P2, P3, s), q = bez(P0, P1, P2, P3, s + .01), nx = q[1] - p[1], ny = -(q[0] - p[0]), n = Math.hypot(nx, ny) || 1, k = 5.5 + 1.5 * Math.sin(i);
        c.moveTo(p[0], p[1]); c.lineTo(p[0] + nx / n * k + (i - 5) * .5, p[1] + ny / n * k); }
      c.stroke();
    } },
    bottle: { project: 'viewryt', label: 'bottle', draw(c, t, m) {
      const caps = [[28, 72, .5], [132, 56, -.4], [124, 84, .9]];
      caps.forEach(([x, y, r], i) => { c.save(); c.translate(x, y + 3 * Math.sin(t * .8 + i * 2) * m); c.rotate(r + .25 * Math.sin(t * .5 + i) * m);
        rr(c, -11, -5, 22, 10, 5); c.fillStyle = linear(c, 0, -5, 0, 5, [.5, .62, .5]); c.fill();
        c.strokeStyle = lv(.44); c.lineWidth = 1; c.beginPath(); c.moveTo(0, -5); c.lineTo(0, 5); c.stroke(); c.restore(); });
      rr(c, 55, 30, 50, 64, 10); c.fillStyle = linear(c, 55, 0, 105, 0, [.4, .52, .58, .5, .4]); c.fill();
      rr(c, 64, 22, 32, 12, 3); c.fillStyle = lv(.5); c.fill();
      rr(c, 60, 7, 40, 18, 3); c.fillStyle = lv(.66); c.fill();
      c.strokeStyle = lv(.74); c.lineWidth = 1.3; c.beginPath(); for (let x = 63.5; x < 98; x += 4) { c.moveTo(x, 9.5); c.lineTo(x, 22.5); } c.stroke();
      c.save(); rr(c, 55, 30, 50, 64, 10); c.clip(); c.fillStyle = lv(.64); c.fillRect(55, 47, 50, 32); c.restore();
      const b = Math.pow(Math.abs(Math.sin(t * .55)), 40) * Math.min(1, m);
      c.strokeStyle = lv(.82); c.lineWidth = 1.8; almond(c, 66, 94, 63, mix(53, 63, b), mix(73, 66, b)); c.stroke();
      if (b < .7) { c.fillStyle = lv(.86); c.beginPath(); c.arc(80, 63, 3.8, 0, 7); c.fill(); }
    } },
    letters: { project: 'viewryt', label: 'eye chart', draw(c, t, m) {
      rr(c, 42, 3, 76, 94, 4); c.fillStyle = lv(.3); c.fill();
      const rows = [['E', 26, 30], ['F P', 14, 50], ['T O Z', 9.5, 65], ['L P E D', 7, 77], ['P E C F D', 5.2, 88]];
      const ph = m ? (t * .45 + 3) % (rows.length + 3) : 99;
      c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      rows.forEach(([s, size, y], i) => { const a = clamp(ph - i); c.font = `900 ${size}px "Arial Black", "Helvetica Neue", Arial, sans-serif`; c.fillStyle = lv(.3 + .44 * ease(a));
        c.save(); c.translate(80, y); c.scale(1, 1); c.fillText(s.split(' ').join(' '), 0, 0); c.restore(); });
      c.strokeStyle = lv(.5); c.lineWidth = .9; c.beginPath(); c.moveTo(50, 80); c.lineTo(110, 80); c.stroke();
    } },

    /* Dentomate - a platform that keeps a dental clinic's patients coming back */
    molar: { project: 'dentomate', label: 'molar', draw(c, t, m) {
      c.save(); c.translate(80, 60); c.rotate(.045 * Math.sin(t * .5) * m); c.translate(-80, -60);
      molar(c, .5);
      c.save(); molarPath(c); c.clip(); c.globalCompositeOperation = 'lighter';
      const sx = ((t * .22 * Math.max(m, .001)) % 1.6) - .3, g = c.createLinearGradient(40 + sx * 90, 0, 60 + sx * 90, 40);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, lv(.045)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(40, 0, 80, 100); c.restore();
      c.restore();
      const sp = m ? Math.max(0, Math.sin(t * 1.3)) : .8, k = 4 + 4 * sp;
      c.fillStyle = lv(.6 + .3 * sp); c.beginPath(); c.moveTo(114, 14 - k); c.quadraticCurveTo(115, 13, 114 + k, 14); c.quadraticCurveTo(115, 15, 114, 14 + k); c.quadraticCurveTo(113, 15, 114 - k, 14); c.quadraticCurveTo(113, 13, 114, 14 - k); c.fill();
    } },
    bubble: { project: 'dentomate', label: 'chat', draw(c, t, m) {
      const ph = m ? (t * .3) % 1 : .8;
      c.beginPath(); c.roundRect(22, 10, 116, 66, 16); c.moveTo(40, 70); c.lineTo(30, 94); c.lineTo(62, 74); c.fillStyle = lv(.38); c.fill();
      c.strokeStyle = lv(.5); c.lineWidth = 2.6; c.beginPath(); c.roundRect(22, 10, 116, 66, 16); c.stroke();
      c.save(); c.translate(38, 16); c.scale(.56, .56); c.translate(-50, -6); molar(c, .54); c.restore();
      if (ph < .22) { for (let i = 0; i < 3; i++) { const a = Math.max(0, Math.sin(ph * 40 - i * 1.2)); c.fillStyle = lv(.48 + .3 * a); c.beginPath(); c.arc(90 + i * 10, 43, 3.4, 0, 7); c.fill(); } }
      else { const w1 = 46 * ease(clamp((ph - .22) * 4)), w2 = 32 * ease(clamp((ph - .4) * 4));
        c.fillStyle = lv(.6); rr(c, 80, 28, w1, 6, 3); c.fill(); rr(c, 80, 40, w2, 6, 3); c.fill();
        const k = clamp((ph - .62) * 6); if (k > 0) { c.strokeStyle = lv(.48 + .3 * k); c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round';
          c.beginPath(); c.moveTo(106, 60); c.lineTo(110, 64); c.lineTo(118, 55); c.moveTo(113, 63); c.lineTo(114, 64); c.lineTo(122, 55); c.stroke(); } }
    } },
    smile: { project: 'dentomate', label: 'smile', draw(c, t, m) {
      const open = 3 + 3 * (.5 + .5 * Math.sin(t * .6)) * m;
      const lips = () => { c.beginPath(); c.moveTo(18, 46); c.bezierCurveTo(44, 26, 64, 32, 80, 37); c.bezierCurveTo(96, 32, 116, 26, 142, 46); c.bezierCurveTo(120, 88 + open, 40, 88 + open, 18, 46); c.closePath(); };
      const mouth = () => { c.beginPath(); c.moveTo(28, 48); c.bezierCurveTo(56, 42, 104, 42, 132, 48); c.bezierCurveTo(110, 70 + open * 2, 50, 70 + open * 2, 28, 48); c.closePath(); };
      lips(); c.fillStyle = radial(c, 80, 56, 70, .5, .4); c.fill();
      mouth(); c.fillStyle = lv(.1); c.fill();
      c.save(); mouth(); c.clip();
      for (let i = -3; i < 3; i++) { const x = 80 + (i + .5) * 12.2, d = Math.abs(i + .5); rr(c, x - 5.6, 40 + d * .6, 11.2, 15 - d * 1.6, 3); c.fillStyle = linear(c, 0, 42, 0, 56, [.78, .66]); c.fill(); }
      for (let i = -2; i < 3; i++) { const x = 80 + i * 11.5; rr(c, x - 5, 58 + open * 1.2 + Math.abs(i) * 1.2, 10, 14, 3); c.fillStyle = lv(.58); c.fill(); }
      c.restore();
      c.strokeStyle = lv(.56); c.lineWidth = 2.4; lips(); c.stroke();
    } },

    /* IRBS - a three-step room-booking flow for a campus */
    plan: { project: 'irbs', label: 'floor plan', draw(c, t, m) {
      const order = shuffled(10, 7), cyc = m ? (t * .7) % 13 : 7, booked = Math.min(10, Math.floor(cyc)), fresh = cyc - Math.floor(cyc);
      c.fillStyle = lv(.2); c.fillRect(18, 12, 124, 76);
      for (let r = 0; r < 10; r++) { const top = r < 5, x = 18 + (r % 5) * 24.8, y = top ? 12 : 56, rank = order.indexOf(r);
        if (rank < booked) { const k = rank === booked - 1 ? ease(clamp(fresh * 3)) : 1; c.fillStyle = lv(.2 + .16 * k); c.fillRect(x, y, 24.8, 32); }
        rr(c, x + 13, top ? y + 5 : y + 13, 8, 14, 1.5); c.fillStyle = lv(rank < booked ? .5 : .34); c.fill();
        rr(c, x + 14, top ? y + 6 : y + 23, 6, 3, 1); c.fillStyle = lv(rank < booked ? .58 : .4); c.fill(); }
      c.strokeStyle = lv(.74); c.lineCap = 'square'; c.lineWidth = 3.2; c.strokeRect(18, 12, 124, 76);
      c.lineWidth = 2; c.beginPath();
      for (let i = 1; i < 5; i++) { const x = 18 + i * 24.8; c.moveTo(x, 12); c.lineTo(x, 44); c.moveTo(x, 56); c.lineTo(x, 88); }
      for (let i = 0; i < 5; i++) { const x = 18 + i * 24.8; c.moveTo(x, 44); c.lineTo(x + 2, 44); c.moveTo(x + 11, 44); c.lineTo(x + 24.8, 44); c.moveTo(x, 56); c.lineTo(x + 2, 56); c.moveTo(x + 11, 56); c.lineTo(x + 24.8, 56); }
      c.stroke();
      c.strokeStyle = lv(.56); c.lineWidth = .9; c.beginPath();
      for (let i = 0; i < 5; i++) { const x = 18 + i * 24.8 + 2; c.moveTo(x + 9, 44); c.arc(x, 44, 9, 0, -Math.PI / 2, true); c.moveTo(x, 44); c.lineTo(x, 35);
        c.moveTo(x + 9, 56); c.arc(x, 56, 9, 0, Math.PI / 2); c.moveTo(x, 56); c.lineTo(x, 65); }
      c.stroke();
    } },
    key: { project: 'irbs', label: 'room key', draw(c, t, m) {
      c.save(); c.translate(46, 50); c.rotate(.05 * Math.sin(t * .7) * m); c.translate(-46, -50);
      c.save(); c.translate(46, 66); c.rotate(.32 * Math.sin(t * 1.1) * m - .08);
      c.strokeStyle = lv(.6); c.lineWidth = 2.4; c.beginPath(); c.arc(0, 4, 4, 0, 7); c.stroke();
      rr(c, -14, 8, 28, 30, 5); c.fillStyle = radial(c, 0, 20, 26, .56, .46); c.fill();
      c.fillStyle = lv(.3); c.beginPath(); c.arc(0, 13, 2.2, 0, 7); c.fill();
      c.font = '900 10px "Arial Black", Arial, sans-serif'; c.textAlign = 'center'; c.fillStyle = lv(.32); c.fillText('204', 0, 31);
      c.restore();
      c.strokeStyle = lv(.66); c.lineWidth = 8; c.beginPath(); c.arc(46, 46, 16, 0, 7); c.stroke();
      c.strokeStyle = lv(.76); c.lineWidth = 2; c.beginPath(); c.arc(46, 46, 16, 0, 7); c.stroke();
      rr(c, 61, 42, 72, 8, 2); c.fillStyle = lv(.62); c.fill();
      c.fillStyle = lv(.62); c.fillRect(106, 49, 5, 9); c.fillRect(113, 49, 5, 6); c.fillRect(120, 49, 5, 11); c.fillRect(127, 49, 4, 7);
      c.strokeStyle = lv(.52); c.lineWidth = 1; c.beginPath(); c.moveTo(64, 46); c.lineTo(131, 46); c.stroke();
      c.restore();
    } },
    hall: { project: 'irbs', label: 'residence', draw(c, t, m) {
      const order = shuffled(24, 11), cyc = m ? (t * 1.6) % 30 : 15, lit = Math.min(24, Math.floor(cyc)), fresh = cyc - Math.floor(cyc);
      c.fillStyle = lv(.44); c.beginPath(); c.moveTo(26, 16); c.lineTo(80, 2); c.lineTo(134, 16); c.closePath(); c.fill();
      c.fillStyle = lv(.52); c.fillRect(26, 14, 108, 7);
      c.fillStyle = lv(.36); c.fillRect(32, 21, 96, 73);
      for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const i = r * 6 + k, x = 39 + k * 14.6, y = 26 + r * 14.5, rank = order.indexOf(i);
        if ((r === 3) && (k === 2 || k === 3)) continue;
        const on = rank < lit ? (rank === lit - 1 ? ease(clamp(fresh * 2.5)) : 1) : 0; rr(c, x, y, 9, 10, 1); c.fillStyle = lv(.18 + .52 * on); c.fill(); }
      c.beginPath(); c.moveTo(70, 94); c.lineTo(70, 76); c.arc(80, 76, 10, Math.PI, 0); c.lineTo(90, 94); c.closePath(); c.fillStyle = lv(.14); c.fill();
      c.fillStyle = lv(.5); c.fillRect(28, 92, 104, 4);
    } },

    /* TAE Ad Studio - one brief becomes on-brand ads for every market */
    fan: { project: 'ads', label: 'one to many', draw(c, t, m) {
      const n = 7, s = m ? 1 - ease(clamp((-Math.cos(t * .5) - .8) / .2)) : 1, idx = [0, 6, 1, 5, 2, 4, 3];
      idx.forEach(i => { const a = (i - (n - 1) / 2) * .2 * s; c.save(); c.translate(80, 108); c.rotate(a); c.translate(0, -62 - 6 * s * (1 - Math.abs(i - 3) / 3));
        rr(c, -16, -24, 32, 44, 3); c.fillStyle = lv(.42 + .03 * (3 - Math.abs(i - 3))); c.fill();
        c.strokeStyle = lv(.52); c.lineWidth = 1.2; c.stroke();
        rr(c, -10.5, -18.5, 21, 15, 1.5); c.fillStyle = lv(.62); c.fill();
        c.fillStyle = lv(.56); c.fillRect(-10.5, -0.5, 16, 3); c.fillRect(-10.5, 4.5, 11, 3);
        rr(c, -10.5, 10, 11, 4.5, 2.2); c.fillStyle = lv(.7); c.fill(); c.restore(); });
    } },
    megaphone: { project: 'ads', label: 'megaphone', draw(c, t, m) {
      c.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const r = 14 + ((t * 13 * Math.max(m, .001) + k * 15) % 45), f = 1 - r / 60; if (f <= 0) continue;
        c.strokeStyle = lv(.18 + .45 * f); c.lineWidth = 3.4; c.beginPath(); c.arc(104, 50, r, -.75, .75); c.stroke(); }
      c.beginPath(); c.moveTo(42, 41); c.lineTo(56, 41); c.lineTo(104, 18); c.lineTo(104, 82); c.lineTo(56, 59); c.lineTo(42, 59); c.closePath();
      c.fillStyle = linear(c, 0, 18, 0, 82, [.46, .6, .64, .58, .46]); c.fill();
      c.beginPath(); c.moveTo(60, 59); c.lineTo(69, 63); c.lineTo(66, 78); c.lineTo(58, 78); c.closePath(); c.fillStyle = lv(.5); c.fill();
      rr(c, 34, 39, 10, 22, 3); c.fillStyle = lv(.56); c.fill();
      c.strokeStyle = lv(.72); c.lineWidth = 3.4; c.beginPath(); c.ellipse(104, 50, 5, 32, 0, 0, 7); c.stroke();
    } },
    screens: { project: 'ads', label: 'feeds', draw(c, t, m) {
      const phones = [[40, 56, 28, 52, 0], [120, 56, 28, 52, 2], [80, 50, 36, 66, 1]];
      phones.forEach(([x, y, w, h, i]) => {
        rr(c, x - w / 2, y - h / 2, w, h, 6); c.fillStyle = lv(.5); c.fill();
        rr(c, x - w / 2 + 2.6, y - h / 2 + 5, w - 5.2, h - 10, 3); c.fillStyle = lv(.26); c.fill();
        const shape = Math.floor((m ? t * .45 : 0) + i) % 3, iw = w - 10, iy = y - h / 2 + 9, ih = h * .38;
        c.fillStyle = lv(.62);
        if (shape === 0) { rr(c, x - iw / 2, iy, iw, ih, 2); c.fill(); }
        else if (shape === 1) { c.beginPath(); c.arc(x, iy + ih / 2, ih / 2, 0, 7); c.fill(); }
        else { c.beginPath(); c.moveTo(x, iy); c.lineTo(x + ih * .6, iy + ih); c.lineTo(x - ih * .6, iy + ih); c.closePath(); c.fill(); }
        c.fillStyle = lv(.54); c.fillRect(x - iw / 2, iy + ih + 4, iw * .8, 3); c.fillRect(x - iw / 2, iy + ih + 9, iw * .55, 3);
        rr(c, x - iw / 2, y + h / 2 - 13, iw * .5, 5, 2.5); c.fillStyle = lv(.72); c.fill();
      });
    } },
  };

  /* ---------------- the chart pass ---------------- */
  const VS = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float;
  uniform sampler2D uH;
  uniform vec2 uRes, uL, uPan;
  uniform float uAsp, uZoom, uT, uDpr;
  uniform int uStyle;
  uniform float uClear, uLevels, uSoft, uSwell, uFlow, uLine, uExag, uRows, uLanes, uSurvey, uCaustic, uSnow, uShore, uLand, uPingSpeed, uIndex;
  uniform vec3 cPaper, cTA, cTB, cInk, cLit, cShade, cGlow, cLand;
  uniform vec4 uPing[4];
  out vec4 outC;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
  vec2 subj(vec2 uv){
    vec2 p = (uv - .5) * vec2(uAsp, 1.);
    float fit = min(uAsp / 1.6, 1.);
    p = p / (fit * uZoom) - uPan;
    return vec2(p.x / 1.6 + .5, p.y + .5);
  }
  float H(vec2 uv){
    vec2 q = subj(uv);
    float a = textureLod(uH, q, 1.).r, b = textureLod(uH, q, 2.6).r, c = textureLod(uH, q, 4.2).r;
    float h = mix(a, .45*b + .55*c, uSoft);
    vec2 w = uv * vec2(uAsp, 1.);
    return h + uSwell * .16 * (.65*vnoise(w*2.3 + 3.) + .35*vnoise(w*5.1 + 9.));
  }
  vec2 grad(vec2 uv){
    vec2 ex = vec2(1.5/uRes.x, 0.), ey = vec2(0., 1.5/uRes.y);
    return vec2(H(uv + ex) - H(uv - ex), H(uv + ey) - H(uv - ey)) / (3./uRes.y);
  }
  vec3 ramp(float h){ return mix(cTA, cTB, smoothstep(0., .85, h)); }
  float shade(vec2 g){ vec3 n = normalize(vec3(-g * uExag * .22, 1.)); vec3 l = normalize(vec3(uL, .85)); return clamp(dot(n, l), 0., 1.); }
  float caustic(vec2 p, float t){
    vec2 i = p; float c = 1., inten = .005;
    for (int n = 0; n < 4; n++){ float tt = t * (1. - (3.5 / float(n + 1)));
      i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
      c += 1. / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten))); }
    c /= 4.; c = 1.17 - pow(c, 1.4); return clamp(pow(abs(c), 8.), 0., 1.);
  }
  // contour lines of f: returns line mask, and whether the nearest line is an index line
  float lines(float f, float wpx, out float idx){
    float fw = max(fwidth(f), 1e-5), d = abs(fract(f - .5) - .5) / fw;
    idx = mod(floor(f + .5), uIndex) < .5 ? 1. : 0.;
    float w = wpx * (idx > .5 ? 1.8 : 1.) * .5;
    return 1. - smoothstep(w - .6, w + .6, d);
  }
  void main(){
    vec2 uv = gl_FragCoord.xy / uRes;
    float h = H(uv);
    vec2 g = grad(uv);
    float f = h * uLevels + uFlow * uT * .35;
    float band = clamp(floor(f) / uLevels, 0., 1.);
    float idx; float ln = lines(f, uLine * uDpr, idx);
    float land = uLand * smoothstep(uShore - .004, uShore + .004, h);
    float coast = uLand * (1. - smoothstep(1.1 * uDpr, 2.2 * uDpr, abs(h - uShore) / max(fwidth(h), 1e-5)));
    vec3 col;

    // pings: rings that travel out, lighting what they pass
    float ring = 0., passed = 0.;
    for (int i = 0; i < 4; i++){ vec4 P = uPing[i]; if (P.w < .5) continue;
      float d = length((uv - P.xy) * vec2(uAsp, 1.)), r = P.z * uPingSpeed;
      ring += exp(-pow((d - r) * 26., 2.)) * exp(-P.z * .45);
      passed += step(d, r) * exp(-max(0., P.z - d / uPingSpeed) * 1.1); }

    if (uStyle == 0){            // chart: tinted shoals, thin contours, heavy index lines
      col = band < 2.5 / uLevels ? cPaper : mix(cTA, cTB, pow(band, .85));
      col = mix(col, cInk, ln * (idx > .5 ? .9 : .42));
    } else if (uStyle == 1){     // Tanaka: lit on the sun side, dark on the shade side
      col = mix(mix(cTA, cTB, .25), mix(cTA, cTB, .8), pow(band, .9));
      float gl = length(g); vec2 a = gl > 1e-4 ? -g / gl : vec2(0.); float cs = dot(a, normalize(uL));
      float fw = max(fwidth(f), 1e-5), d = abs(fract(f - .5) - .5) / fw, dense = clamp(.9 / (fw * 6.), .35, 1.);
      float w = uLine * uDpr * (.45 + 1.6 * abs(cs)) * (idx > .5 ? 1.35 : 1.) * dense * .5;
      float l2 = 1. - smoothstep(w - .6, w + .6, d);
      col = mix(col, cs > 0. ? cLit : cShade, l2 * (.35 + .65 * abs(cs)));
    } else if (uStyle == 2){     // stacked layers with cast shadows
      float N = max(3., floor(uLevels * .45)), k = floor(h * N);
      col = ramp(k / N);
      vec2 L = normalize(uL) * vec2(1. / uAsp, 1.);
      float ks = floor(H(uv + L * .018) * N), ke = floor(H(uv + L * .004) * N);
      if (ke < k) col = mix(col, cLit, .45); else if (ks > k) col = mix(col, cShade, ks - k > 1. ? .55 : .38);
    } else if (uStyle == 3){     // multibeam survey, lane by lane
      float N = uLanes, v = 1. - uv.y, lane = floor(v * N + .05 * sin(uv.x * 29. + floor(v * N) * 2.3) + .03 * sin(uv.x * 71.));
      float cur = floor(uSurvey), fr = fract(uSurvey), done = step(N, uSurvey);
      float rev = max(done, max(step(lane + .5, cur), step(abs(lane - cur), .5) * (mod(cur, 2.) < .5 ? step(uv.x, fr) : step(1. - fr, uv.x))));
      vec3 grid = cPaper; vec2 gp = uv * vec2(16., 10.); vec2 gd = abs(fract(gp - .5) - .5) / fwidth(gp);
      grid = mix(grid, cInk, (1. - smoothstep(.4, 1.2, min(gd.x, gd.y))) * .1);
      vec3 rel = mix(ramp(h), cGlow, smoothstep(.3, .9, h) * .45) * (.55 + .8 * shade(g));
      float seam = step(abs(fract(v * N) - .5), .012);
      rel *= 1. - .12 * seam;
      col = mix(grid, rel, rev);
      if (done < .5){ float inLane = step(abs(floor(v * N) - cur), .5), xs = mod(cur, 2.) < .5 ? fr : 1. - fr;
        col = mix(col, cGlow, inLane * exp(-pow((uv.x - xs) * uRes.x / (3. * uDpr), 2.)) * .9);
        float trk = step(v * N, cur + 1.) * step(abs(fract(v * N) - .5) * uRes.y / N, .6 * uDpr) * step(mod(uv.x * uRes.x / uDpr, 8.), 4.);
        col = mix(col, cGlow, trk * .35 * (1. - rev * .3)); }
    } else if (uStyle == 4){     // echo profiles, near lines hiding far ones
      col = cPaper; float amp = .28;
      for (int i = 0; i < 64; i++){ if (float(i) >= uRows) break;
        float r = float(i) / max(uRows - 1., 1.), y0 = mix(.86, .07, r), hh = H(vec2(uv.x, y0)), yl = y0 + hh * amp;
        if (uv.y < yl) col = mix(cPaper, ramp(hh), .12);
        float d = abs(uv.y - yl) * uRes.y, w = uLine * uDpr * (mod(float(i), 6.) < .5 ? 1.5 : .9) * .5;
        col = mix(col, mix(cInk, cGlow, smoothstep(.25, .75, hh)), 1. - smoothstep(w - .6, w + .6, d)); }
    } else if (uStyle == 5){     // shaded relief, faint index lines
      col = mix(ramp(h), cGlow, smoothstep(.35, .95, h) * .3) * (.45 + .8 * shade(g));
      col = mix(col, cInk, ln * idx * .3);
    } else {                     // sonar: only what the pings have found
      col = cPaper;
      vec2 c0 = (uv - .5) * vec2(uAsp, 1.); float rr = length(c0);
      float rings = abs(fract(rr * 6.) - .5) / fwidth(rr * 6.); col = mix(col, cInk, (1. - smoothstep(.4, 1.2, rings)) * .12);
      float vis = max(clamp(passed, 0., 1.), .34);
      col = mix(col, ramp(h) * .9, vis * smoothstep(.12, .3, h) * .5);
      col = mix(col, cGlow, ln * vis * (idx > .5 ? 1. : .55));
      col += cGlow * ring * .35;
    }

    if (land > 0. && uStyle != 4 && uStyle != 6){
      vec3 lc = cLand * (uStyle == 3 || uStyle == 5 ? .75 + .4 * shade(g) : 1.);
      lc = mix(lc, cInk, ln * .22);
      col = mix(col, lc, land);
    }
    if (uStyle != 4) col = mix(col, uStyle == 6 ? cGlow : cInk, coast * .95);
    if (uStyle != 6) col = mix(col, cGlow, clamp(ring * .55 + ln * passed * .6, 0., 1.));

    if (uCaustic > 0.){ vec2 w = uv * vec2(uAsp, 1.) * 5.5; float cz = caustic(w + vec2(0., uT * .05), uT * .4);
      col += cLit * cz * uCaustic * (.35 + h) * .55; }
    if (uSnow > 0.){ for (int k = 0; k < 2; k++){ float s = k == 0 ? 18. : 30.; vec2 p = uv * vec2(uAsp, 1.) * s; p.y += uT * (k == 0 ? .35 : .2) * s / 18.; p.x += sin(p.y * .4 + float(k)) * .3;
      vec2 cell = floor(p), fp = fract(p) - vec2(hash(cell), hash(cell + 7.)); float on = step(.72, hash(cell + 3.));
      col += cGlow * on * smoothstep(.07 * (k == 0 ? 1. : .7), 0., length(fp)) * uSnow * .55; } }
    if (uClear > .5){          // see-through: the ground becomes transparent and only the marks stay
      vec3 d = abs(col - cPaper); float a = clamp(max(d.r, max(d.g, d.b)) * 2.6, 0., 1.);
      outC = vec4(clamp(cPaper + (col - cPaper) / max(a, .001), 0., 1.), a); return; }
    outC = vec4(col, 1.);
  }`;

  function create() {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    const hc = document.createElement('canvas'); hc.width = 640; hc.height = 400; const hx = hc.getContext('2d');
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pg, 0, 'p'); gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pg));
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const loc = {}; const U = n => n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(pg, n));
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
    const STYLES = { chart: 0, lit: 1, layers: 2, survey: 3, profiles: 4, relief: 5, sonar: 6 };

    function heights(o, t) {
      hx.setTransform(1, 0, 0, 1, 0, 0); hx.fillStyle = '#000'; hx.fillRect(0, 0, 640, 400);
      hx.setTransform(4, 0, 0, 4, 0, 0); hx.globalCompositeOperation = 'source-over';
      const s = SUBJECTS[o.subject] || SUBJECTS.eye; hx.save(); s.draw(hx, t, o.motion); hx.restore();
    }
    return {
      gl, heightCanvas: hc,
      render(ctx, W, H, t, o) {
        const pw = ctx.canvas.width, ph = ctx.canvas.height;
        if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
        heights(o, t);
        gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hc); gl.generateMipmap(gl.TEXTURE_2D);
        gl.viewport(0, 0, pw, ph); gl.useProgram(pg);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.uniform1i(U('uH'), 0); gl.uniform2f(U('uRes'), pw, ph); gl.uniform1f(U('uAsp'), W / H); gl.uniform1f(U('uDpr'), pw / W);
        gl.uniform1f(U('uZoom'), o.zoom); gl.uniform2f(U('uPan'), 0, 0); gl.uniform1f(U('uT'), t);
        gl.uniform1i(U('uStyle'), STYLES[o.style] ?? 0);
        const f1 = { uLevels: o.levels, uSoft: o.soft, uSwell: o.swell, uFlow: o.flow, uLine: o.line, uExag: o.exag, uRows: o.rows, uLanes: o.lanes, uSurvey: o.survey,
          uCaustic: o.caustic, uSnow: o.snow, uClear: o.clear ? 1 : 0, uShore: o.shore, uLand: o.land ? 1 : 0, uPingSpeed: o.pingSpeed, uIndex: o.index };
        for (const k in f1) gl.uniform1f(U(k), f1[k]);
        gl.uniform2f(U('uL'), o.light[0], o.light[1]);
        const P = o.palette; for (const k of ['Paper', 'TA', 'TB', 'Ink', 'Lit', 'Shade', 'Glow', 'Land']) gl.uniform3fv(U('c' + k), rgb(P[k.toLowerCase()]));
        const pings = new Float32Array(16); (o.pings || []).slice(0, 4).forEach((p, i) => pings.set([p.x, p.y, p.age, 1], i * 4)); gl.uniform4fv(U('uPing[0]'), pings);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (o.clear) ctx.clearRect(0, 0, W, H);
        ctx.drawImage(cv, 0, 0, W, H);
      },
    };
  }

  const WATERS = {
    sunlight: { paper: '#eef8f5', ta: '#cfe9e4', tb: '#3f8f97', ink: '#0b343e', lit: '#ffffff', shade: '#0a2f3a', glow: '#0a6f82', land: '#e9dcbc' },
    twilight: { paper: '#15465a', ta: '#1c5869', tb: '#6db3b4', ink: '#d8f4f0', lit: '#effffb', shade: '#03161e', glow: '#8ff0dc', land: '#9dc9bf' },
    deep:     { paper: '#03121b', ta: '#05202b', tb: '#16606a', ink: '#3a8690', lit: '#8ff0dc', shade: '#000407', glow: '#63f2d6', land: '#0c3a44' },
  };

  window.SeaChart = { SUBJECTS, WATERS, create };
})();
