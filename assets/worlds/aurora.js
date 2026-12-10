/* aurora.js - heyrav.in, made in the Aurora world (with aurora.css).
   Registered by assets/looks.js through heyravWorlds.skin('aurora', ...): it mounts after the
   design system's Aurora module and is torn down with it (ctx.cleanup). Everything is drawn
   by the world's own sky and the site's own particle engine, nothing new:
   - the site has no night of its own, so it asks the module for nightfall: the top of a page is
     the blue hour, the night comes over the first screen of scroll, and the page turns to the
     world's night palette once the sky is too dark for the day's ink;
   - the projects keep their particle illustrations; case-fx.js draws them in the world's
     ink in the blue hour and in the aurora's own green light once night has come;
   - the closing grid fits each picture to its own shape, seen by the light of the night;
   - the word that converts, and the closing asks, answer a press with a flare. */
(() => {
  window.HR_SKINS = window.HR_SKINS || {};
  window.HR_SKINS.aurora = (ctx, world) => {
    const doc = document;
    if (world && world.nightfall) world.nightfall(true);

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
