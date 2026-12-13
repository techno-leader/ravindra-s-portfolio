/* cursor.js - the pointer, with a little weight to it.

   An arrow in the page's own ink, edged in its paper, rides a spring behind the
   real pointer and turns to point where it is going; when the hand rests it eases
   back upright. Over anything you can press it stands up, grows a touch and takes
   the accent; a press squeezes it.

   It turns in every world. A world with a pointer of its own lends it: in Pixel the
   arrow is Pixel's pixel arrow (its hand over anything you can press), turning in
   eighth-turns as everything there moves in frames. In Paper Pixel the cat's
   feather toy still hangs from it.

   Only for a mouse (hover + fine pointer) and never under reduced motion. It steps
   aside for fields you type in and for a world or theme switch in flight (the page
   is a still picture for that moment). */
(() => {
  const root = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || calm.matches) return;

  const st = document.createElement('style');
  st.textContent = `
    html.hr-cur, html.hr-cur *{cursor:none!important;}
    html.hr-cur :is(input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea,select,[contenteditable]){cursor:auto!important;}
    .hr-cursor{position:fixed;left:0;top:0;width:0;height:0;z-index:2147483646;pointer-events:none;will-change:transform;opacity:0;transition:opacity .18s ease;contain:layout style;}
    .hr-cursor.on{opacity:1;}
    .hr-cursor svg{position:absolute;left:-1.5px;top:-1.5px;width:22px;height:26px;overflow:visible;transform-origin:1.5px 1.5px;transition:transform .22s cubic-bezier(.22,1,.36,1);}
    .hr-cursor path{fill:var(--ink,#161616);stroke:var(--paper,#fff);stroke-width:1.5px;stroke-linejoin:round;paint-order:stroke;transition:fill .2s ease;filter:drop-shadow(0 1px 1.5px rgb(0 0 0 / .18));}
    .hr-cursor.press svg{transform:scale(.82);}
    .hr-cursor.over svg{transform:scale(1.14);}
    .hr-cursor.over.press svg{transform:scale(.96);}
    .hr-cursor.over path{fill:var(--accent,var(--ink,#161616));}
    .hr-cursor img{display:none;position:absolute;image-rendering:pixelated;transform-origin:var(--hx) var(--hy);left:calc(var(--hx) * -1);top:calc(var(--hy) * -1);transition:transform .2s steps(3,end);}
    .hr-cursor.own svg{display:none;}
    .hr-cursor.own img.arrow{display:block;}
    .hr-cursor.own.over img.arrow{display:none;}
    .hr-cursor.own.over img.hand{display:block;}
    .hr-cursor.own.press img{transform:scale(.88);}
    @media print{.hr-cursor{display:none;}}`;
  document.head.append(st);

  const el = document.createElement('div'); el.className = 'hr-cursor'; el.setAttribute('aria-hidden', 'true');
  // the tip is the hot spot, at the element's origin; the body hangs down and to the right
  el.innerHTML = '<svg viewBox="0 0 22 26"><path d="M1.5 1.5 L1.5 20 L6.4 15.6 L9.9 23.4 L13.1 22 L9.7 14.4 L16.4 14.2 Z"/></svg><img class="arrow" alt=""><img class="hand" alt="">';
  const add = () => document.body.append(el);
  document.body ? add() : document.addEventListener('DOMContentLoaded', add);

  /* who is the pointer right now */
  const PRESS = 'a[href],button,[role="button"],[role="tab"],[role="menuitem"],[role="switch"],summary,label,select,input[type=range],input[type=checkbox],input[type=radio],.keycap,[data-snd-toggle]';
  const TYPE = 'input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),textarea,select,[contenteditable]';
  let vt = false, step = 0, worldNow = null;
  const yields = () => vt;
  /* a world's own pointer (a css cursor token: url(...) x y), worn by the arrow */
  const token = (v, im) => { const m = v && v.match(/url\((["']?)(.*?)\1\)\s*(\d+)?\s*(\d+)?/); if (!m) return false;
    im.src = m[2]; im.style.setProperty('--hx', (m[3] || 0) + 'px'); im.style.setProperty('--hy', (m[4] || 0) + 'px'); return true; };
  const dress = () => {
    const w = root.dataset.world || 'studio'; if (w === worldNow) return; worldNow = w;
    const cs = getComputedStyle(root), [a, h] = el.querySelectorAll('img');
    const own = token(cs.getPropertyValue('--cursor').trim(), a);
    if (own && !token(cs.getPropertyValue('--px-hand').trim(), h)) h.src = a.src;
    el.classList.toggle('own', own);
    step = w === 'pixel' ? 45 : 0;                 // Pixel turns in frames
    if (!own && w !== 'studio' && w !== 'paper' && w !== 'sunken' && w !== 'kolam' && w !== 'aurora') worldNow = null;   // its styles may still be on the way
  };
  const sync = () => { const y = yields(); root.classList.toggle('hr-cur', !y); if (y) el.classList.remove('on'); requestAnimationFrame(dress); };
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-world', 'class'] });
  sync();
  // a switch draws the page as a still picture: the real pointer stands in until it lands
  if (document.startViewTransition) {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = function (...a) {
      const t = start(...a); vt = true; sync();
      const end = () => { vt = false; sync(); if (seen) el.classList.add('on'); };
      t.finished.then(end, end); return t;
    };
  }

  /* the spring: position follows on a short exponential; heading follows the travel */
  let tx = -100, ty = -100, x = tx, y = ty, vx = 0, vy = 0, ang = 0, aim = 0, still = 0, last = 0, raf = 0, seen = false, lastMove = 0;
  const TAU = 0.045;          // seconds for the arrow to close most of the gap
  const AXIS = -116;          // the way the drawn arrow points (body to tip), in degrees from +x
  const frame = t => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000) || 0.016; last = t;
    const k = 1 - Math.exp(-dt / TAU);
    const nx = x + (tx - x) * k, ny = y + (ty - y) * k;
    vx = (nx - x) / dt; vy = (ny - y) / dt; x = nx; y = ny;
    const speed = Math.hypot(vx, vy);
    if (speed > 260 && !el.classList.contains('over')) { aim = Math.atan2(vy, vx) * 180 / Math.PI - AXIS; still = 0; }
    else if ((still += dt) > 0.35) aim = 0;   // resting, or over something to press: back upright
    // turn the short way round
    let d = ((aim - ang) % 360 + 540) % 360 - 180;
    ang += d * (1 - Math.exp(-dt / 0.09));
    const shown = step ? Math.round(ang / step) * step : ang;
    el.style.transform = `translate3d(${(step ? Math.round(x) : x).toFixed(2)}px,${(step ? Math.round(y) : y).toFixed(2)}px,0) rotate(${shown.toFixed(2)}deg)`;
    const settled = Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1 && Math.abs(d) < 0.1 && t - lastMove > 400;
    raf = settled ? 0 : requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') { el.classList.remove('on'); return; }
    tx = e.clientX; ty = e.clientY; lastMove = performance.now(); if (worldNow !== (root.dataset.world || 'studio')) dress();
    if (!seen) { seen = true; x = tx; y = ty; }
    const t = e.target, over = !!(t && t.closest && t.closest(PRESS)), typing = !!(t && t.closest && t.closest(TYPE));
    el.classList.toggle('over', over && !typing);
    el.classList.toggle('on', !yields() && !typing);
    wake();
  }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') el.classList.add('press'); }, { passive: true });
  addEventListener('pointerup', () => el.classList.remove('press'), { passive: true });
  document.addEventListener('mouseleave', () => el.classList.remove('on', 'press'));
  document.documentElement.addEventListener('mouseleave', () => el.classList.remove('on', 'press'));
  addEventListener('blur', () => el.classList.remove('press'));
  calm.addEventListener('change', () => { if (calm.matches) { root.classList.remove('hr-cur'); el.remove(); } });
})();
