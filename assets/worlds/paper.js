/* paper.js - heyrav.in, made in the Paper Pixel world (with paper.css).
   Registered by assets/looks.js through heyravWorlds.skin('paper', ...): it mounts after the
   design system's Paper module and is torn down with it. Nothing new is drawn: the module's
   own folded plants and its cardboard box are planted on this site's own lines through its
   plant() hook, the way the module plants them on the design system's pages:
   - the box, a tulip and a puff on the line the hero's credits stand on (the cat sleeps by the box);
   - a plant at the end of each section title's hairline, grass at the start;
   - a sprout on each line between two projects, a fern on the About picture;
   - a daisy by the signature; on a case study, the title's line and every other heading. */
(() => {
  window.HR_SKINS = window.HR_SKINS || {};
  window.HR_SKINS.paper = (ctx, world) => {
    if (!world || !world.plant) return {};
    const doc = document, spots = [];
    const PLANTS = ['tulip', 'daisy', 'bells', 'chard', 'seedling', 'puff', 'fern', 'cactus', 'rose', 'poppy'];
    let n = 0; const next = () => PLANTS[(n++ * 3 + 1) % PLANTS.length];
    const off = { x: -999, y: -999, room: 0 };
    const textBox = el => { const r = doc.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
    const shown = el => { const r = el.getBoundingClientRect(); return r.width && r.height ? r : null; };
    const add = (kind, U, at, extra) => spots.push(Object.assign({ kind, U, at }, extra || {}));

    /* the hero: its credits are the first line on the page */
    const cred = doc.querySelector('.hero-cred .wrap');
    if (cred) {
      const t = () => { const r = shown(cred) && textBox(cred); return r && r.width ? r : null; };
      add('box', 3.6, () => { const r = t(); return r ? { x: r.left - 120, y: r.bottom + 2, room: r.left - 140 } : off; }, { box: true, need: 0, cls: 'pp-hero' });
      add('tulip', 4.2, () => { const r = t(); return r ? { x: r.left - 34, y: r.bottom + 2, room: r.left } : off; }, { need: 60, cls: 'pp-hero' });
      add('puff', 4, () => { const r = t(); return r ? { x: r.right + 40, y: r.bottom + 2, room: innerWidth - r.right } : off; }, { need: 80, cls: 'pp-hero' });
      add('grass', 3.2, () => { const r = t(); return r ? { x: r.right + 104, y: r.bottom + 2, room: innerWidth - r.right } : off; }, { need: 150, cls: 'pp-hero' });
    }

    /* each section title sits between two hairlines: a plant at the end of the right one, grass on the left */
    doc.querySelectorAll('.sec-head').forEach(head => {
      const h2 = head.querySelector('h2'); if (!h2) return;
      const mid = r => r.top + r.height / 2;
      add(next(), 3.4, () => { const r = shown(head), h = r && textBox(h2); return r ? { x: r.right - 44, y: mid(r), room: r.right - h.right } : off; }, { need: 110 });
      add('grass', 3, () => { const r = shown(head), h = r && textBox(h2); return r ? { x: r.left + 70, y: mid(r), room: h.left - r.left } : off; }, { need: 130 });
    });

    /* the line between two projects */
    doc.querySelectorAll('.case + .case').forEach((c, i) => {
      add(i % 2 ? 'sprout' : 'seedling', 3.2, () => { const r = shown(c); return r ? { x: c.classList.contains('flip') ? r.left + 40 : r.right - 40, y: r.top, room: 999 } : off; });
    });

    /* the About picture: a fern on its top edge */
    const frame = doc.querySelector('.about-frame');
    if (frame) add('fern', 3.4, () => { const r = shown(frame); return r ? { x: r.right - 64, y: r.top + 1, room: 999 } : off; });

    /* the signature */
    const sig = doc.querySelector('footer .sig');
    if (sig) add('daisy', 3, () => { const r = shown(sig); return r ? { x: r.left - 26, y: r.bottom - 4, room: r.left } : off; }, { need: 60 });

    /* a case study: the title's line, then every other heading */
    const head = doc.querySelector('body > header');
    if (head && !cred) {
      add('box', 3.6, () => { const r = shown(head); return r ? { x: r.left + Math.min(170, r.width * .2), y: r.bottom - 1, room: 999 } : off; }, { box: true });
      add('tulip', 4.2, () => { const r = shown(head); return r ? { x: r.left + Math.min(80, r.width * .1), y: r.bottom - 1, room: 999 } : off; });
      add(next(), 3.6, () => { const r = shown(head); return r ? { x: r.right - 70, y: r.bottom - 1, room: 999 } : off; });
    }
    if (!cred) doc.querySelectorAll('body > main section h2').forEach((h2, i) => {
      if (i % 2) return;
      add(next(), 2.8, () => { const r = shown(h2), t = r && textBox(h2); return r ? { x: Math.min(t.right + 34, innerWidth - 30), y: t.bottom - 2, room: innerWidth - t.right } : off; }, { need: 70 });
    });

    world.plant(spots);
    return {};
  };
})();
