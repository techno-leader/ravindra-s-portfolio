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
      if (!img.naturalWidth || doc.documentElement.dataset.world !== 'pixel') return; // a lazy image can finish loading after the world has gone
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

    /* ---------- the title screen: the valley, the design system's own scene ---------- */
    const PS = window.PixelScenes, small = () => innerWidth < 700;
    const hero = doc.querySelector('.hero');
    if (PS && hero) {
      const cv = own(doc.createElement('canvas')); cv.className = 'px-hero-scene'; cv.setAttribute('aria-hidden', 'true');
      hero.prepend(cv); hero.classList.add('px-scened'); ctx.cleanup(() => hero.classList.remove('px-scened'));
      const cred = hero.querySelector('.hero-cred .wrap');
      /* the land's ground line runs just above the credit card, so the lake and the village show */
      const args = () => { const r = cv.getBoundingClientRect(), c = cred && cred.getBoundingClientRect(), px = +cv.dataset.px || 3; return { kites: false, floor: c && c.height ? Math.round((c.top - r.top) / px) - 2 : 0 }; };
      const m = PS.mount(cv, 'valley', { px: () => (small() ? 2 : 3), still: 40, args }); ctx.cleanup(() => m && m.stop());
    }

    /* ---------- the project pictures: a little world for each case, drawn fine ----------
       ViewRyt   a light on a cliff sweeps the sea and the boats come in to the jetty;
       Dentomate a reminder flies out of the clinic's mailbox and the patient walks back in;
       IRBS      the petition is crossed out; three steps, a phone, and a free room is booked;
       Ad Studio one brief goes in, ads in four looks come out along a belt, out to every place. */
    const CASE = { eye: 'lighthouse', tooth: 'clinic', rooms: 'campus', ads: 'studio' };
    if (PS) doc.querySelectorAll('.case-visual canvas.fx').forEach(fx => {
      const name = CASE[fx.dataset.fx]; if (!name || fx.dataset.mode === 'bg' || fx.dataset.img) return;
      const cv = own(doc.createElement('canvas')); cv.className = 'px-scene'; cv.setAttribute('aria-hidden', 'true');
      fx.after(cv); fx.setAttribute('data-px-drawn', ''); ctx.cleanup(() => fx.removeAttribute('data-px-drawn'));
      const m = PS.mount(cv, name); ctx.cleanup(() => m && m.stop());
    });

    /* ---------- a case study's title: its scene, and the case acted out as a mission ---------- */
    const MISSION = { eye: 'lighthouse', tooth: 'clinic', rooms: 'campus' };
    const head = doc.querySelector('body > header'), hfx = head && head.querySelector('.hero-fx canvas.fx');
    if (world && world.mission && hfx && MISSION[hfx.dataset.fx]) world.mission(head, MISSION[hfx.dataset.fx], { card: head.querySelector('.wrap') });

    /* ---------- critters and curios round the page: something on most boxes ---------- */
    const EGGS = {
      /* flyers in the open only where the page is sky (the museum's room); elsewhere the panel's own boxes */
      count: 38, sky: '.px-hero-scene', open: !!doc.querySelector('.place'),
      boxes: '.case-visual, .fx-wrap, .vid, .mat, .jr-img, .ia-tree, .slides, .sys .stage, .shot, figure, img, .case-link, .contact-actions a, .ghost, .back, .gridsec .field, .about img, table, pre, .card, .tile, .frame, .cell, .stage, .shelf, .photos, .entry-head, .gal-row, .ctl, .zoom, .ph, .ring, .undo, main button, .entry',
    };
    /* once the page has its pictures: boxes first, then the strip and the open sky; a later
       pass tops up anything that came in late */
    if (world && world.eggs) {
      const go = () => { ctx.later(() => world.eggs({ ...EGGS, fill: false }), 600); ctx.later(() => world.eggs(EGGS), 2400); };
      if (doc.readyState === 'complete') go(); else ctx.on(window, 'load', go, { once: true });
    }

    /* the closing asks pay out too */
    if (world && world.celebrate) ctx.on(doc, 'click', e => {
      const a = e.target.closest && e.target.closest('.contact-actions a, .contact-actions button');
      if (a) world.celebrate(a);
    });

    return {};
  };
})();
