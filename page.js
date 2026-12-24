'use strict';
window.onReady = HD => {
  const cv = document.getElementById('cv'), box = document.getElementById('win'), stage = document.getElementById('stage');
  const btns = [...document.querySelectorAll('[data-zoom]')];
  const modes = [...document.querySelectorAll('[data-mode]')];
  const MARGIN = 44;
  let zoom = 2;
  const place = () => {
    const w = Math.round(NAV_W * zoom), h = Math.round(NAV_H * zoom);
    stage.style.minHeight = Math.max(window.innerHeight, h + MARGIN * 2) + 'px';
    box.style.left = Math.max(0, Math.floor((stage.clientWidth - w) / 2)) + 'px';
    box.style.top = Math.max(MARGIN, Math.floor((window.innerHeight - h) / 2)) + 'px';
  };
  const setZoom = z => {
    zoom = z;
    cv.style.width = Math.round(NAV_W * z) + 'px';
    cv.style.height = Math.round(NAV_H * z) + 'px';
    btns.forEach(b => b.classList.toggle('on', +b.dataset.zoom === z));
    try { localStorage.setItem('habbo-details-zoom', z); } catch (e) {  }
    place();
  };
  btns.forEach(b => b.addEventListener('click', () => setZoom(+b.dataset.zoom)));
  modes.forEach(b => b.addEventListener('click', () => HD.setMode(b.dataset.mode)));
  window.onMode = m => {
    modes.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
    cv.setAttribute('aria-label', m === 'reg' ? 'Habbo Details, registration step 3' : 'Wardrobe');
    setZoom(zoom);
  };
  window.addEventListener('resize', place);
  const asked = +new URLSearchParams(location.search).get('zoom');
  let saved = 0;
  try { saved = +(localStorage.getItem('habbo-details-zoom') || 0); } catch (e) {  }
  const ZOOMS = btns.map(b => +b.dataset.zoom);
  setZoom(ZOOMS.includes(asked) ? asked : ZOOMS.includes(saved) ? saved : 2);
  const tb = document.getElementById('toolbtn');
  if (tb) tb.addEventListener('click', () => HD.setOpen(true));
};
