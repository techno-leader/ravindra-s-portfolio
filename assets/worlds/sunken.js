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
      if (!img.naturalWidth) return;
      const box = img.parentElement.getBoundingClientRect(), cs = getComputedStyle(img.parentElement);
      const pw = box.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ph = box.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (pw < 4 || ph < 4) return;
      const s = Math.min(pw / img.naturalWidth, ph / img.naturalHeight), w = Math.floor(img.naturalWidth * s), h = Math.floor(img.naturalHeight * s);
      Object.assign(img.style, { width: w + 'px', height: h + 'px', margin: `${Math.floor((ph - h) / 2)}px ${Math.floor((pw - w) / 2)}px` });
      img.classList.add('sk-fit'); fitted.add(img);
    }
    const fitAll = () => doc.querySelectorAll('.tile img').forEach(img => img.complete ? fit(img) : img.addEventListener('load', () => fit(img), { once: true }));
    fitAll(); ctx.later(fitAll, 600);
    let rt = 0; ctx.on(window, 'resize', () => { clearTimeout(rt); rt = setTimeout(fitAll, 150); });
    ctx.cleanup(() => fitted.forEach(img => { img.classList.remove('sk-fit'); img.style.width = img.style.height = img.style.margin = ''; }));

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
