'use strict';

const G = {
  ctx: null,
  sheet: null,
  pos: null,
  theme: 'default',
  font: null,
  glyphs: {},
  tints: {},
  ox: 0,
  oy: 0,
  regions: [],
  mouse: { x: -1, y: -1 },
  hover: null,
  press: null,
  focus: null,
  w: 0,
  h: 0,
  clip: null,
};
const image = src =>
  new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => no(new Error('could not load ' + src));
    im.src = src;
  });
const json = src =>
  fetch(src).then(r => {
    if (!r.ok) throw new Error('could not load ' + src);
    return r.json();
  });
async function loadEngine() {
  [G.pos, G.font, G.sheet, G.glyphs.regular, G.glyphs.bold] = await Promise.all([
    json('assets/ui/ui.json?v=b975ee08'),
    json('assets/font.json?v=b975ee08'),
    image('assets/ui/ui.png?v=b975ee08'),
    image('assets/font_regular.png?v=b975ee08'),
    image('assets/font_bold.png?v=b975ee08'),
  ]);
}

function rect(x, y, w, h, c) {
  G.ctx.fillStyle = c;
  G.ctx.fillRect(G.ox + x, G.oy + y, w, h);
}
function spr(name, x, y, w) {
  const p = G.pos[G.theme][name];
  G.ctx.drawImage(G.sheet, p[0], p[1], p[2], p[3], G.ox + x, G.oy + y, w || p[2], p[3]);
}
function blit(c, x, y, scale) {
  G.ctx.drawImage(c, G.ox + x, G.oy + y, c.width * (scale || 1), c.height * (scale || 1));
}

function tint(style, color) {
  const k = style + color;
  if (!G.tints[k]) {
    const a = G.glyphs[style],
      c = document.createElement('canvas'),
      x = c.getContext('2d');
    c.width = a.width;
    c.height = a.height;
    x.drawImage(a, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = color;
    x.fillRect(0, 0, c.width, c.height);
    G.tints[k] = c;
  }
  return G.tints[k];
}
const glyph = (st, ch) => G.font[st][ch] || G.font[st]['?'];
const textW = (s, bold) => [...String(s)].reduce((w, ch) => w + glyph(bold ? 'bold' : 'regular', ch)[2], 0);

function text(x, y, s, color, opt) {
  opt = opt || {};
  const st = opt.bold ? 'bold' : 'regular',
    k = opt.scale || 1,
    t = tint(st, color);
  if (opt.center)
    x -= opt.center === 'left' ? Math.ceil(textW(s, opt.bold) / 2) : Math.floor((textW(s, opt.bold) * k) / 2);
  for (const ch of String(s)) {
    const [cx, cw, adv] = glyph(st, ch);
    G.ctx.drawImage(
      t,
      cx,
      0,
      cw,
      13,
      G.ox + x,
      G.oy + y - k + (opt.bold && (ch === '.' || ch === ':') ? k : 0),
      cw * k,
      13 * k,
    );
    x += adv * k;
  }
}
function wrap(s, width, bold) {
  const out = [''];
  for (const w of s.split(' ')) {
    const t = (out[out.length - 1] + ' ' + w).trim();
    if (textW(t, bold) <= width) out[out.length - 1] = t;
    else out.push(w);
  }
  return out;
}

function clipped(x, y, w, h, draw) {
  const c = G.ctx,
    old = G.clip;
  c.save();
  c.beginPath();
  c.rect(G.ox + x, G.oy + y, w, h);
  c.clip();
  G.clip = [G.ox + x, G.oy + y, G.ox + x + w, G.oy + y + h];
  draw();
  c.restore();
  G.clip = old;
}

function hit(id, x, y, w, h, opt) {
  let a = [G.ox + x, G.oy + y, G.ox + x + w, G.oy + y + h];
  if (G.clip)
    a = [
      Math.max(a[0], G.clip[0]),
      Math.max(a[1], G.clip[1]),
      Math.min(a[2], G.clip[2]),
      Math.min(a[3], G.clip[3]),
    ];
  if (a[2] > a[0] && a[3] > a[1]) G.regions.push(Object.assign({ id, a, x0: G.ox + x, y0: G.oy + y }, opt));
}
const regionAt = (x, y) => {
  for (let i = G.regions.length - 1; i >= 0; i--) {
    const r = G.regions[i];
    if (x >= r.a[0] && y >= r.a[1] && x < r.a[2] && y < r.a[3]) return r;
  }
  return null;
};
const hovering = id => !!G.hover && G.hover.id === id && (!G.press || G.press.id === id);
const pressing = id => !!G.press && G.press.id === id && !!G.hover && G.hover.id === id;

function attach(cv) {
  G.ctx = cv.getContext('2d');
  const at = e => {
    const r = cv.getBoundingClientRect();
    return [
      Math.floor(((e.clientX - r.left) * G.w) / r.width),
      Math.floor(((e.clientY - r.top) * G.h) / r.height),
    ];
  };
  let drag = null;
  const move = e => {
    [G.mouse.x, G.mouse.y] = at(e);
    if (drag) drag(G.mouse.x, G.mouse.y);
  };
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerleave', () => {
    if (!drag) G.mouse.x = G.mouse.y = -1;
  });
  cv.addEventListener('pointerdown', e => {
    if (e.button) return;
    move(e);
    const r = regionAt(G.mouse.x, G.mouse.y);
    G.focus = null;
    G.press = r;
    if (!r) return;
    cv.setPointerCapture(e.pointerId);
    if (r.win) r.win.front();
    if (r.down) drag = r.down(G.mouse.x - r.x0, G.mouse.y - r.y0) || null;
  });
  const up = e => {
    const p = G.press;
    G.press = null;
    drag = null;
    if (!p || e.type === 'pointercancel') return;
    move(e);
    const r = regionAt(G.mouse.x, G.mouse.y);
    if (r && r.id === p.id && r.click) r.click(G.mouse.x - r.x0, G.mouse.y - r.y0);
    if (e.pointerType === 'touch') G.mouse.x = G.mouse.y = -1;
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
}
