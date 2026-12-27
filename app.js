'use strict';

const LOOK = {
  default: {
    frame: '#6794a7',
    title: '#efefef',
    ink: '#000000',
    soft: '#333333',
    panel: '#efefef',
    line: '#000000',
    fill: '#efefef',
    low: '#bdbdbd',
    corner: '#8c8c8c',
    down: '#c8c8c8',
    onFrame: '#345e6f',
    onPanel: '#bdbdbd',
    slot: ['#e6e6e6', '#fafafa'],
    chosen: ['#979797', '#c5c5c5'],
    locked: ['#353535', '#464646'],
    part: ['#ffffff', '#ffffff'],
    lockInk: '#404040',
    cell: '#000000',
    nav: '#ffffff',
    cellOn: ['#000000', null, '#efefef'],
    track: '#c8c8c8',
    trackLine: '#000000',
    tile: '#84868a',
    tileIn: '#cedee6',
    shade: 0.137,
    had: ['#94949a', '#a0a0a5'],
    short: '#b3261e',
  },
  dark: {
    frame: '#2f4350',
    title: '#eeeeee',
    ink: '#eeeeee',
    soft: '#afbabe',
    panel: '#2f2f2f',
    line: '#8a8a8a',
    fill: '#4a4a4a',
    low: '#3e3e3e',
    corner: '#3e3e3e',
    down: '#5a5a5a',
    onFrame: '#1b2a33',
    onPanel: '#262626',
    slot: ['#6e6e6e', '#8a8a8a'],
    chosen: ['#6794a7', '#415a69'],
    locked: ['#1e1e1e', '#3a3a3a'],
    part: ['#6e6e6e', '#8a8a8a'],
    lockInk: '#6d6d6d',
    cell: '#8a8a8a',
    nav: '#525252',
    cellOn: ['#eeeeee', null, '#262626'],
    track: '#262626',
    trackLine: '#666666',
    tile: '#6794a7',
    tileIn: '#374c58',
    shade: 0.28,
    had: ['#262626', '#383838'],
    short: '#ff8f85',
  },
};
const C = () => LOOK[G.theme];

const SLOTS = [['hr', 'ha', 'he'], ['hd', 'ea', 'fa'], ['ch', 'ca'], ['lg', 'wa'], ['sh']];
const NEEDED = ['hd', 'lg', 'ch', 'sh'];
const ME = 'Proxy',
  FISHING_HAT = 9040;
const START = {
  sex: 'M',
  mission: 'Shockedwave',
  stamps: 3720,
  tokens: 312400,
  ec: 24,
  ec1: 12,
  bought: [],
  figure: {
    hr: { id: 125, colors: [1128] },
    hd: { id: 207, colors: [1014] },
    ha: { id: 2206, colors: [1] },
    ch: { id: 255, colors: [1314] },
    ca: { id: 1815, colors: [1244] },
    lg: { id: 285, colors: [1314] },
  },
  looks: Array(10).fill(null),
  stand: { badge: 'xmas24', plate: 'holly', furni: null, title: 'storm', action: 'mug' },
};
const KEY = 'habbo-details-v3';
let mode = 'new';
let reg = false;
const better = () => mode === 'new';
const clone = o => JSON.parse(JSON.stringify(o));
let saved, S;
let lockedIds = {},
  colourOrder = {};
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch (e) {}
};
const fresh = () => ({
  sex: saved.sex,
  mission: saved.mission,
  figure: clone(saved.figure),
  name: '',
  slot: [0, 0, 0, 0, 0],
  part: null,
  page: 0,
  colourPage: 0,
  colour: null,
  dir: 4,
  view: 'clothes',
  stand: clone(saved.stand),
  looksOpen: false,
  ask: null,
  caret: saved.mission.length,
});

const isLocked = (type, id) => (lockedIds[type] || []).includes(id) && !saved.bought.includes(id);

const priceOf = (type, id) =>
  id === FISHING_HAT
    ? { n: 250000, cur: 'fish', name: 'Fishing Tokens' }
    : { n: type === 'wa' ? 250 : 300, cur: 'stamp', name: 'Stamps' };

const sigOf = s => JSON.stringify([s.parts, s.colorable, s.hiddenlayers]);
function newSets(type, sex, both) {
  const mine = s => s.gender === sex || s.gender === 'U';
  const l = (better() ? AVO.sets(type) : AVO.sets(type, true).filter(mine)).filter(
    s => !s.club && !s.unlockable && !s.newer && !(lockedIds[type] || []).includes(s.id),
  );
  if (!both || !better()) return l;
  const own = new Set(AVO.sets(type, true).filter(mine).map(sigOf));
  return l.filter(s => own.has(sigOf(s)));
}
function setsFor(type) {
  if (reg) return newSets(type, S.sex);
  const l = better()
    ? AVO.sets(type)
    : AVO.sets(type, true).filter(s => s.gender === S.sex || s.gender === 'U');
  return better()
    ? inOrder(type, l)
    : [...l.filter(s => !isLocked(type, s.id)), ...l.filter(s => isLocked(type, s.id))];
}

const TWINS = {
  ch: [
    [215, 635, 210, 630],
    [640, 645],
    [225, 220],
    [235, 675, 230, 670],
    [650, 655],
    [245, 240],
    [876, 825, 875, 815],
    [878, 877],
    [880, 879],
    [882, 881],
    [265, 690, 262, 691],
    [266, 667],
    [806, 807],
    [822, 823],
    [808, 809],
    [267, 669],
    [804, 812, 805, 813],
    [816, 817],
    [818, 819],
    [820, 821],
    [886, 888],
    [803, 824],
  ],
  hd: [
    [180, 600],
    [185, 605],
    [190, 620],
    [195, 625],
    [205, 610],
    [207, 626],
    [206, 627],
    [208, 628],
    [209, 629],
  ],
  hr: [
    [802, 893],
    [681, 892],
  ],
  lg: [
    [275, 715],
    [270, 705],
  ],
};
function inOrder(type, l) {
  const kind = s =>
      (isLocked(type, s.id) ? 10 : 0) +
      (s.club ? 3 : s.id === FISHING_HAT ? 2 : s.unlockable || s.newer ? 1 : 0),
    at = new Map(l.map((s, i) => [s.id, i]));
  const place = s => {
    const m = (TWINS[type] || []).find(q => q.includes(s.id));
    return m
      ? [Math.min(...m.filter(i => at.has(i)).map(i => at.get(i))), m.indexOf(s.id)]
      : [at.get(s.id), 0];
  };
  return l
    .map(s => [kind(s), ...place(s), s])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])
    .map(q => q[3]);
}
const colourable = (type, id) => {
  const s = AVO.set(type, id);
  return !!s && !!s.colorable;
};
function coloursFor(type) {
  const order = colourOrder[AVO.fd.settypes[type].paletteid];
  const l = order ? order.map(id => AVO.colors[id]).filter(Boolean) : AVO.editorColors(type);
  return reg ? l.filter(c => !c.club) : l;
}
const hexOf = c => {
  const h = '#' + c.hex.toLowerCase();
  return h === '#ffffff' ? '#fefefe' : h;
};

function paged(list, first, per) {
  const out = first ? [{ nav: 'remove' }] : [];
  let fix = out.length;
  list.forEach((s, k) => {
    out.push(s);
    if ((k + 1 + fix) % (per - 1) === 0 && k + 2 < list.length) {
      out.push({ nav: 'next' }, { nav: 'previous' });
      fix++;
    }
  });
  return out;
}
const canRemove = type => !NEEDED.includes(type);
const setPages = type => paged(setsFor(type), canRemove(type), 10);
const colourPages = type => paged(coloursFor(type), false, 16);

function choosePart(type) {
  if (S.part === type) return;
  S.part = type;
  S.page = 0;
  S.colourPage = 0;
  const f = S.figure[type];
  S.colour = f && colourable(type, f.id) ? f.colors[0] : coloursFor(type)[0].id;
}
function wear(type, id) {
  S.figure[type] = { id, colors: [S.colour] };
}
function takeOff(type) {
  delete S.figure[type];
  if (NEEDED.includes(type)) S.figure[type] = { id: setsFor(type)[0].id, colors: [coloursFor(type)[0].id] };
}
function wearColour(type, id) {
  if (S.part === type) S.colour = id;
  if (S.figure[type]) S.figure[type].colors = [id];
}
const lastHue = {};
function stepPart(type, d) {
  const l = (canRemove(type) ? [null] : []).concat(setsFor(type).map(s => s.id)),
    f = S.figure[type];
  const id = l[(l.indexOf(f ? f.id : null) + d + l.length) % l.length],
    known = c => coloursFor(type).some(q => q.id === c);
  if (f && known(f.colors[0])) lastHue[type] = f.colors[0];
  const colour = lastHue[type] || coloursFor(type)[0].id;
  if (id === null) delete S.figure[type];
  else S.figure[type] = { id, colors: [colour] };
  if (!W.select.open) return;
  choosePart(type);
  S.colour = colour;
  S.page = Math.max(
    0,
    Math.floor(setPages(type).findIndex(q => (id === null ? q.nav === 'remove' : q.id === id)) / 10),
  );
}
function stepColour(type, d) {
  const l = coloursFor(type),
    i = l.findIndex(c => c.id === S.figure[type].colors[0]);
  wearColour(type, l[(i + d + l.length) % l.length].id);
}
function chooseSex(sex) {
  S.sex = sex;
  S.figure = {};
  const any = a => a[Math.floor(Math.random() * a.length)];
  for (const t of ['hd', 'hr', 'lg', 'ch', 'sh']) {
    const list = reg ? newSets(t, sex, true) : setsFor(t).filter(s => !isLocked(t, s.id));
    S.figure[t] = { id: any(list).id, colors: [any(coloursFor(t)).id] };
  }
  if (S.part) {
    const p = S.part;
    S.part = null;
    choosePart(p);
  }
}
const toBuy = () => {
  const l = toGet();
  return better() ? [...l.filter(costOf), ...l.filter(it => !costOf(it))] : l;
};
const toGet = () => [
  ...SLOTS.flat()
    .filter(t => S.figure[t] && isLocked(t, S.figure[t].id))
    .map(t => ({ type: t, id: S.figure[t].id })),
  ...(better() ? standToGet() : []),
];

const MONEY = {
  stamp: ['Stamps', 'stamps'],
  fish: ['Fishing Tokens', 'tokens'],
  ec: ['Season 2 EC', 'ec'],
  ec1: ['Season 1 EC', 'ec1'],
};

const SEASONS = [
  ['ec1', 'Season 1'],
  ['ec', 'Season 2'],
];
const costOf = it =>
  !it.item
    ? priceOf(it.type, it.id)
    : it.item.price
      ? { n: it.item.price[0], cur: it.item.price[1], name: MONEY[it.item.price[1]][0] }
      : null;

const WINS = [];
class Win {
  constructor(id, w, h, title, draw, close) {
    Object.assign(this, { id, w, h, title, draw, close, x: 0, y: 0, open: false });
    WINS.push(this);
  }
  front() {
    const i = WINS.indexOf(this);
    WINS.splice(i, 1);
    WINS.push(this);
    if (this !== W.order && this !== W.alert && W.order.open) W.order.front();
  }
  show(x, y) {
    this.open = true;
    this.x = Math.max(0, Math.round(x));
    this.y = Math.max(0, Math.round(y));
    this.front();
  }
  drag = (mx, my) => (x, y) => {
    this.x = Math.min(Math.max(x - mx, 30 - this.w), G.w - 30);
    this.y = Math.min(Math.max(y - my, 0), G.h - 20);
  };
  center() {
    this.show((G.w - this.w) / 2, (G.h - this.h) / 2);
  }
  paint() {
    G.ox = this.x;
    G.oy = this.y;
    const first = G.regions.length;
    hit(this.id, 0, 0, this.w, this.h, {});
    const back = this.back ? this.back() : this.id;
    if (back) spr(back, 0, 0);
    if (this.title) this.bar();
    else hit(this.id + ':bar', 0, 0, this.w, this.h, { down: this.drag });
    this.draw();
    for (let i = first; i < G.regions.length; i++) G.regions[i].win = this;
    G.ox = G.oy = 0;
  }
  bar() {
    const tw = textW(this.title, true),
      tx = Math.floor((this.w - tw) / 2) + TITLE_DX;
    rect(tx - 5, 4, tw + 9, 17, C().frame);
    text(tx, 6, this.title, C().title, { bold: true });
    hit(this.id + ':bar', 0, 0, this.w, 24, { down: this.drag });
    if (pressing(this.id + ':x')) spr('close_down', this.w - 25, 6);
    hit(this.id + ':x', this.w - 27, 4, 17, 17, { cursor: 'pointer', click: () => this.close() });
  }
}
const TITLE_DX = 0;

function button(id, x, y, w, label, click, opt) {
  opt = opt || {};
  const c = C(),
    h = opt.h || 17,
    on = opt.on || pressing(id),
    sh = opt.sh || (opt.panel ? c.onPanel : c.onFrame),
    r = x + w - 1,
    b = y + h - 1;
  const down = opt.on && G.theme === 'dark' ? c.chosen[1] : c.down,
    fill = on ? down : c.fill,
    low = on ? down : c.low;
  rect(x + 2, y, w - 4, h, c.line);
  rect(x + 1, y + 1, w - 2, h - 2, c.line);
  rect(x, y + 2, w, h - 4, c.line);
  rect(x + 2, y + 1, w - 4, h - 2, fill);
  rect(x + 1, y + 2, w - 2, h - 4, fill);
  rect(x + 2, b - 1, w - 4, 1, low);
  rect(r - 1, y + 2, 1, h - 4, low);
  rect(x + 1, b - 2, 1, 1, low);
  rect(r - 2, b - 2, 1, 1, low);
  rect(r - 2, y + 1, 1, 1, low);
  if (!on) {
    rect(r - 1, b - 2, 1, 1, c.corner);
    rect(r - 2, b - 1, 1, 1, c.corner);
  }
  rect(r + 1, y + 3, 1, h - 5, sh);
  rect(x, b - 1, 1, 1, sh);
  rect(r, b - 1, 2, 1, sh);
  rect(x + 1, b, 1, 1, sh);
  rect(r - 1, b, 2, 1, sh);
  rect(x + 2, b + 1, w - 3, 1, sh);
  if (label)
    text(
      x + (opt.tx === undefined ? (w - textW(label, true) + 1) >> 1 : opt.tx),
      y + (opt.ty || 5),
      label,
      c.ink,
      { bold: true },
    );
  if (opt.icon) spr(opt.icon[0], x + opt.icon[1], y + opt.icon[2]);
  hit(id, x, y, w, h + 1, { cursor: 'pointer', click });
}

function slotBox(x, y, look, paint, mark, plain) {
  if (look === LOOK.default.part && !plain) rect(x, y, 43, 41, '#ffffff');
  rect(x + 2, y + 2, 39, 37, look[0]);
  rect(x + 5, y + 4, 33, 33, look[1]);
  if (paint) paint();
  spr('frame', x, y);
  if (mark)
    spr(
      mark,
      x + { hand: 3, hc: 32, stamp: 32, fish: 28 }[mark],
      y + { hand: 31, hc: 29, stamp: 30, fish: 31 }[mark],
    );
}
function clothesPicture(x, y, type, id, colors, opt) {
  const ic = AVO.icon(type, id, colors, opt);
  if (ic) blit(ic, x + ic.ox, y + ic.oy);
}
const markOf = (type, s) => (s.club ? 'hc' : s.id === FISHING_HAT ? 'fish' : null);

function drawDetails() {
  const c = C();
  if (reg) return drawRegister();
  text(152, 57, ME, c.ink, { center: true, scale: 2 });
  text(153, 85, 'Your Mission:', c.ink, { center: true, bold: true });
  drawMission();
  const low = better() && !S.looksOpen ? 2 : 0;
  G.oy += low;
  if (S.looksOpen) drawLooks();
  else if (S.view === 'stand') drawStandPage();
  else drawEditor();
  G.oy -= low;
  if (better()) {
    const page = S.looksOpen ? 'looks' : S.view;
    if (ABOUT[page]) {
      text(22, 125, ABOUT[page][0], c.ink, { bold: true });
      text(22, 135, ABOUT[page][1], c.soft);
    }
    if (page !== 'looks') rect(11, LINE, 281, 1, G.theme === 'dark' ? '#4c4c4c' : '#bdbdbd');
    rect(252, 127, 1, 15, G.theme === 'dark' ? '#4a4a4a' : '#c8c8c8');
    PAGES.forEach(([v, name, icon, x, w]) => {
      const id = 'page:' + v,
        p = sizeOf(icon);
      button(id, x, 125, w, '', () => goView(v), { panel: true, h: 19, on: v === page });
      spr(icon, x + ((w - p[2]) >> 1), 125 + ((19 - p[3]) >> 1));
      if (hovering(id)) tip(name, x + (w >> 1), 124);
    });
  } else drawCoat();
  button('cancel', 11, 376, 58, 'Cancel', closeAll, { tx: 11 });
  if (better()) {
    drawReset();
    button('done', 244, 376, 48, 'Done', done, { tx: 11 });
    return;
  }
  button('done', 126, 376, 48, 'Done', done, { tx: 11 });
  button('next', 245, 376, 47, 'Next', () => {}, { tx: 11 });
}
const PAGES = [
  ['clothes', 'My Clothes', 'shirt', 166, 40],
  ['stand', 'My Info Stand', 'ise_plates', 208, 40],
  ['looks', 'My Looks', 'coat_art', 256, 30],
];
const LINE = 148;
const ABOUT = {
  clothes: ['My Clothes', 'Choose what you wear.'],
  stand: ['My Info Stand', 'This is what others see.'],
};
function goView(v) {
  S.looksOpen = v === 'looks';
  S.ask = null;
  if (v !== 'looks') S.view = v;
  if (v !== 'clothes') {
    W.select.open = false;
    S.part = null;
  }
  if (v !== 'stand') W.pick.open = false;
}
const toggleLooks = () => {
  S.looksOpen = !S.looksOpen;
  S.ask = null;
};
function drawCoat() {
  const coat = 'coat';
  spr(S.looksOpen ? 'coat_on' : 'coat', 229, 127);
  hit(coat, 229, 127, 28, 20, { cursor: 'pointer', click: toggleLooks });
  if (hovering(coat)) tip('My looks', 243, 126);
}

const NAME_MIN = 3,
  NAME_MAX = 15,
  REG_UP = 11;
let note = null,
  alertText = '';
function drawRegister() {
  const c = C(),
    w = textW(S.name) * 2,
    room = 162 - 4,
    off = Math.min(0, room - w);
  text(35, 47, 'Now make your Habbo! First, a name: up to', c.ink);
  text(35, 57, '15 letters and numbers, no spaces.', c.ink);
  clipped(66, 78, 168, 30, () => text(68 + off, 86, S.name, c.ink, { scale: 2 }));
  if (G.focus === 'name' && Math.floor(performance.now() / 500) % 2 === 0)
    rect(68 + off + textW(S.name.slice(0, S.caret)) * 2, 84, 1, 18, c.ink);
  hit('name', 55, 76, 194, 34, {
    cursor: 'text',
    down: mx => {
      G.focus = 'name';
      let i = 0;
      while (i < S.name.length && 13 + off + 2 * textW(S.name.slice(0, i)) + textW(S.name[i]) < mx) i++;
      S.caret = i;
    },
  });
  const up = better() ? REG_UP : 0;
  G.oy -= up;
  drawEditor();
  G.oy += up;
  const random = () => chooseSex(better() ? 'MF'[Math.floor(Math.random() * 2)] : S.sex);
  button('random', better() ? 127 : 124, better() ? 344 - up : 348, 54, 'Random', random, {
    panel: true,
    tx: 6,
  });
  button('back', 11, 376, 48, 'Back', () => say('Step 2 is not in this demo', 35), { tx: 11 });
  text(149, 381, '3/6', '#eeeeee', { bold: true, center: true });
  button('next', 245, 376, 47, 'Next', checkName, { tx: 11 });
  if (note && performance.now() < note.until) tip(note.label, note.x, 376);
}
const say = (label, x) => {
  note = { label, x, until: performance.now() + 2500 };
};
function checkName() {
  const n = S.name.length;
  if (n >= NAME_MIN) return say('Step 4 is not in this demo', 268);
  alertText = n
    ? 'Your name is too short. Use at least 3 letters or numbers.'
    : 'Please give your Habbo a name first.';
  W.alert.center();
}
function closeAlert() {
  W.alert.open = false;
  G.focus = 'name';
  S.caret = S.name.length;
}
function drawAlert() {
  const l = wrap(alertText, 160);
  l.forEach((s, i) => text(105, 29 + 11 * i, s, C().ink, { center: true }));
  okButton('alert:ok', 87, 71, closeAlert);
}
document.addEventListener('keydown', e => {
  if (!W.alert || !W.alert.open) return;
  if (e.key === 'Enter' || e.key === 'Escape') closeAlert();
  e.preventDefault();
  e.stopImmediatePropagation();
});

function drawMission() {
  const x = 34,
    y = 100;
  clipped(30, 97, 245, 14, () => {
    text(x, y, S.mission, C().ink);
    if (G.focus === 'mission' && Math.floor(performance.now() / 500) % 2 === 0)
      rect(x + textW(S.mission.slice(0, S.caret)), y - 1, 1, 9, C().ink);
  });
  hit('mission', 28, 95, 249, 17, {
    cursor: 'text',
    down: mx => {
      G.focus = 'mission';
      let i = 0;
      while (i < S.mission.length && x - 28 + textW(S.mission.slice(0, i)) + textW(S.mission[i]) / 2 < mx)
        i++;
      S.caret = i;
    },
  });
}
document.addEventListener('keydown', e => {
  const F = G.focus;
  if ((F !== 'mission' && F !== 'name') || e.ctrlKey || e.metaKey || e.altKey) return;
  const m = S[F],
    k = S.caret;
  if (e.key === 'Backspace') {
    if (k) {
      S[F] = m.slice(0, k - 1) + m.slice(k);
      S.caret--;
    }
  } else if (e.key === 'Delete') S[F] = m.slice(0, k) + m.slice(k + 1);
  else if (e.key === 'ArrowLeft') S.caret = Math.max(0, k - 1);
  else if (e.key === 'ArrowRight') S.caret = Math.min(m.length, k + 1);
  else if (e.key === 'Home') S.caret = 0;
  else if (e.key === 'End') S.caret = m.length;
  else if (e.key === 'Enter' && F === 'name') checkName();
  else if (e.key === 'Enter' || e.key === 'Escape') G.focus = null;
  else if (e.key.length === 1 && G.font.regular[e.key]) {
    const n = m.slice(0, k) + e.key + m.slice(k);
    if (F === 'name' ? /^[A-Za-z0-9]*$/.test(n) && n.length <= NAME_MAX : textW(n) <= 236) {
      S[F] = n;
      S.caret++;
    }
  } else return;
  e.preventDefault();
});

const ROWS = [149, 192, 235, 278, 321],
  ARROWS = [156, 199, 241, 284, 327];
function arrow(id, x, y, side, click) {
  spr('arrow_' + side + (pressing(id) ? '_down' : ''), x, y);
  hit(id, x, y, 25, 29, { cursor: 'pointer', click });
}
function greyColour(i, y, worn) {
  const ya = ARROWS[i],
    id = 'grey' + i;
  G.ctx.globalAlpha = 0.55;
  spr('arrow_left', 201, ya);
  spr('arrow_right', 261, ya);
  rect(224, y + 2, 39, 37, G.theme === 'dark' ? '#5a5a5a' : '#c8c8c8');
  spr('frame', 222, y);
  G.ctx.globalAlpha = 1;
  hit(id, 201, y, 85, 41, {});
  if (hovering(id)) tip(worn ? 'Comes in one colour only' : 'Nothing to colour here', 243, y + 4);
}
const lookKey = f =>
  JSON.stringify(
    Object.keys(f)
      .sort()
      .map(t => [t, f[t].id, colourable(t, f[t].id) ? f[t].colors[0] : 0]),
  );
function drawReset() {
  const stand = S.view === 'stand' && !S.looksOpen;
  const sameStand = JSON.stringify(S.stand) === JSON.stringify(saved.stand),
    sameLook = lookKey(S.figure) === lookKey(saved.figure);
  const same = stand ? sameStand : sameLook && (sameStand || !S.looksOpen);
  if (same) G.ctx.globalAlpha = 0.4;
  button(
    'resetlook',
    75,
    376,
    stand ? 128 : 22 + textW('Reset Clothes', true),
    stand ? 'Reset Info Stand' : 'Reset Clothes',
    () => {
      if (!same) {
        if (!stand) resetLook();
        if (stand || S.looksOpen) resetStand();
      }
    },
    { tx: 11 },
  );
  G.ctx.globalAlpha = 1;
}
function resetStand() {
  S.stand = clone(saved.stand);
  if (W.pick.open) choosePick(PICK.key);
}
function resetLook() {
  S.figure = clone(saved.figure);
  S.sex = saved.sex;
  S.dir = 4;
  if (S.part) {
    const p = S.part;
    S.part = null;
    choosePart(p);
  }
}
function drawEditor() {
  const c = C();
  if (!better()) {
    text(116, 127, 'Girl', c.ink);
    text(166, 127, 'Boy', c.ink);
    for (const [sex, x] of [
      ['F', 120],
      ['M', 168],
    ]) {
      spr(S.sex === sex ? 'radio_on' : 'radio_off', x, 139);
      hit('sex' + sex, x - 5, 125, 24, 28, { cursor: 'pointer', click: () => chooseSex(sex) });
    }
  }

  clipped(102, 144, 100, 213, () =>
    blit(AVO.render(S.figure, { dir: S.dir }), 89, better() && reg ? 129 : 135, 2),
  );
  SLOTS.forEach((parts, i) => {
    const type = parts[S.slot[i]],
      f = S.figure[type],
      y = ROWS[i];
    slotBox(
      44,
      y,
      c.part,
      () => {
        if (f) clothesPicture(44, y, type, f.id, colourable(type, f.id) ? f.colors : [], { flip: true });
        else spr('no_' + type, 46, y + 2);
      },
      'hand',
    );
    hit('part' + i, 44, y, 43, 41, {
      cursor: 'pointer',
      click: () => {
        openSelect();
        choosePart(type);
      },
    });
    const go = d => () => stepPart(type, d);
    arrow('left' + i, 23, ARROWS[i], 'left', go(-1));
    arrow('right' + i, 83, ARROWS[i], 'right', go(1));
    if (!f || !colourable(type, f.id)) {
      if (better()) greyColour(i, y, !!f);
      return;
    }
    if (G.theme === 'default') rect(222, y, 43, 41, '#ffffff');
    rect(224, y + 2, 39, 37, hexOf(AVO.colors[f.colors[0]]));
    spr('frame', 222, y);
    hit('colour' + i, 222, y, 43, 41, {
      cursor: 'pointer',
      click: () => {
        openSelect();
        choosePart(type);
      },
    });
    arrow('cleft' + i, 201, ARROWS[i], 'left', () => stepColour(type, -1));
    arrow('cright' + i, 261, ARROWS[i], 'right', () => stepColour(type, 1));
  });
}

function tip(label, x, y) {
  TIPS.push([label, G.ox + x, G.oy + y]);
}
let TIPS = [],
  TAGS = [];

const coin = cur => (cur === 'ec' ? 'ec_s2' : cur === 'ec1' ? 'ec_s1' : cur);
function drawTag([p, x, y, had]) {
  const icon = coin(p.cur),
    size = G.pos[G.theme][icon],
    h = 23,
    tx = 14,
    ix = tx + 4 + textW(String(p.n), true),
    w = ix + size[2] + 6;
  const x0 = Math.min(Math.max(0, x - (w >> 1)), G.w - w),
    y0 = Math.max(0, y - 18);
  const [paper, fold, ink] = had
    ? G.theme === 'dark'
      ? ['#383838', '#2c2c2c', '#9a9a9a']
      : ['#c4c4c4', '#a2a2a2', '#5c5c5c']
    : G.theme === 'dark'
      ? ['#4a4a4a', '#3a3a3a', '#eeeeee']
      : ['#ffffff', '#bdbdbd', '#000000'];
  for (let j = 0; j < h; j++) {
    const k = Math.max(0, 6 - Math.min(j, h - 1 - j)),
      edge = j === 0 || j === h - 1;
    rect(x0 + k, y0 + j, w - k - (edge ? 1 : 0), 1, '#000000');
    if (!edge) rect(x0 + k + 1, y0 + j, w - k - 2, 1, j === h - 2 ? fold : paper);
  }
  rect(x0 + 6, y0 + 10, 3, 3, '#000000');
  rect(x0 + 7, y0 + 11, 1, 1, G.theme === 'dark' ? '#8a8a8a' : fold);
  text(x0 + tx, y0 + 8, String(p.n), ink, { bold: true });
  part(icon, x0 + ix, y0 + ((h - size[3]) >> 1), had && 'grey');
}

function padlock(x, y, c) {
  rect(x + 2, y, 2, 1, c);
  rect(x + 1, y + 1, 1, 2, c);
  rect(x + 4, y + 1, 1, 2, c);
  rect(x, y + 3, 6, 4, c);
}
function drawTip([label, x, y]) {
  const lines = wrap(label, 236),
    more = 11 * (lines.length - 1),
    tw = Math.max(...lines.map(l => textW(l))) - 1,
    w = tw + 17;
  const x0 = Math.min(Math.max(0, x - (w >> 1)), G.w - w),
    y1 = Math.max(more, y - 31),
    y0 = y1 - more;
  const box = yy => {
    spr('tip_m', x0 + 8, yy, w - 16);
    spr('tip_l', x0, yy);
    spr('tip_r', x0 + w - 8, yy);
  };
  if (more) {
    clipped(x0, y0, w, 8, () => box(y0));
    for (let j = 0; j < more; j++) clipped(x0, y0 + 8 + j, w, 1, () => box(y0 + j));
    clipped(x0, y1 + 8, w, 20, () => box(y1));
  } else box(y1);
  spr('tip_t', x - 11, y1 + 17);
  lines.forEach((l, i) => text(x0 + 8, y0 + 6 + 11 * i, l, C().ink));
}

const PLACES = [
  [72, 170, 2],
  [136, 170, 4],
  [200, 170, 4],
  [40, 218, 2],
  [104, 218, 2],
  [168, 218, 4],
  [232, 218, 4],
  [72, 266, 2],
  [136, 266, 4],
  [200, 266, 4],
];
const TICK = 83;
let over = -1,
  overSince = 0;
function putLook(i, l) {
  saved.looks[i] = l;
  save();
}
const lookNow = () => ({ sex: S.sex, figure: clone(S.figure), stand: clone(S.stand) });

function placeUnderMouse() {
  if (!G.hover || G.hover.win !== W.details || !String(G.hover.id).startsWith('look')) return -1;
  const x = G.mouse.x - G.ox,
    y = G.mouse.y - G.oy;
  if (over >= 0) {
    const [px, py] = PLACES[over];
    if (y >= py + 78 && y < py + 101 && x >= px - 6 && x < px + 38) return over;
  }
  for (let i = 9; i >= 0; i--) {
    const [px, py] = PLACES[i];
    if (x >= px && x < px + 32 && y >= py - 4 && y < py + 84) return i;
  }
  return -1;
}
const TILE_ROWS = Array.from({ length: 32 }, (_, j) => {
  const k = j < 16 ? j : 31 - j;
  return [30 - 2 * k, 4 + 4 * k];
});
function tile(cx, y, filled) {
  const c = C();
  TILE_ROWS.forEach(([dx, w], j) => {
    if (filled && w > 4) rect(cx - 32 + dx, y + j, w, 1, c.tileIn);
    if (j < 16 || filled) {
      rect(cx - 32 + dx, y + j, 2, 1, c.tile);
      rect(cx - 32 + dx + w - 2, y + j, 2, 1, c.tile);
    }
  });
}
function shadow(cx, y) {
  G.ctx.globalAlpha = C().shade;
  spr('shadow', cx - 17, y);
  G.ctx.globalAlpha = 1;
}

function drawLooks() {
  const c = C(),
    n = saved.looks.filter(Boolean).length,
    now = performance.now();
  hit('looks', 11, 153, 282, 215, {
    click: () => {
      S.ask = null;
    },
  });
  const i = S.ask ? S.ask.i : placeUnderMouse();
  if (i !== over) {
    over = i;
    overSince = now;
  }
  const empty = i >= 0 && !saved.looks[i];
  let head = 'My looks',
    line =
      n && !empty
        ? 'Click a look to try it on.'
        : better()
          ? 'Click a place to save it.'
          : 'Click a place to save this look.';
  if (S.ask)
    [head, line] =
      S.ask.what === 'replace'
        ? ['Replace this look?', better() ? 'Your look takes its place.' : 'Your look now takes its place.']
        : ['Remove this look?', 'Click the floor to keep it.'];
  const ty = better() ? 125 : 128;
  text(22, ty, head, c.ink, { bold: true });
  if (!S.ask) text(22 + textW(head, true) + 8, ty, n + ' of 10', c.soft);
  text(22, better() ? 135 : 139, line, c.soft);

  PLACES.forEach(([x, y, dir], k) => {
    const l = saved.looks[k],
      cx = x + 16,
      on = k === i;
    if (!l && !on) spr(dir === 2 ? 'place_r' : 'place_l', x, y);
    else {
      const hl = l && on;
      if (hl) tile(cx, y + 63, true);
      shadow(cx, y + 72);
      if (!l) tile(cx, y + 63, false);
      let opt = { dir };
      if (l && on && !S.ask) {
        const t = Math.floor((now - overSince) / TICK);
        opt = t < 18 ? { dir, hand: 'wav', frame: t >> 1 } : { dir, dance: (t - 18) % 8 };
      }
      if (!l) G.ctx.globalAlpha = 0.5;
      if (l || on) blit(AVO.render(l ? l.figure : S.figure, opt), cx + (dir === 4 ? -33 : -35), y - 21);
      G.ctx.globalAlpha = 1;
    }
    hit('look' + k, x, y - 4, 32, 88, { cursor: 'pointer', click: () => clickPlace(k) });
  });
  if (i < 0) return;
  const [x, y] = PLACES[i],
    cx = x + 16,
    by = y + 82;
  if (S.ask) {
    const what = S.ask.what,
      label = what === 'replace' ? 'Replace' : 'Remove',
      w = textW(label, true) + 19;
    button(
      'look:yes',
      cx - ((w + 1) >> 1),
      by,
      w,
      label,
      () => {
        putLook(i, what === 'replace' ? lookNow() : null);
        S.ask = null;
      },
      { panel: true, tx: 11, ty: 4 },
    );
  } else if (empty) {
    const w = textW('Save', true) + 19;
    button('look:save', cx - ((w + 1) >> 1), by, w, 'Save', () => clickPlace(i), {
      panel: true,
      tx: 11,
      ty: 4,
    });
  } else {
    hit('look:gap', cx - 22, by - 4, 44, 23, {});
    button(
      'look:replace',
      cx - 22,
      by,
      20,
      '',
      () => {
        S.ask = { i, what: 'replace' };
      },
      { panel: true, icon: ['disk', 5, 2] },
    );
    button(
      'look:remove',
      cx + 1,
      by,
      20,
      '',
      () => {
        S.ask = { i, what: 'remove' };
      },
      { panel: true, icon: ['bin', 6, 3] },
    );
    if (hovering('look:replace')) tip('Replace', cx - 12, by - 1);
    if (hovering('look:remove')) tip('Remove', cx + 11, by - 1);
  }
}
function clickPlace(k) {
  if (S.ask) {
    S.ask = null;
    return;
  }
  const l = saved.looks[k];
  if (!l) return putLook(k, lookNow());
  S.sex = l.sex;
  S.figure = clone(l.figure);
  if (better() && l.stand) S.stand = clone(l.stand);
  if (S.part) {
    const p = S.part;
    S.part = null;
    choosePart(p);
  }
}

const list = (...a) => a.map(([id, name]) => ({ id, name }));

const group = (name, l) => l.map(o => Object.assign(o, { group: name }));
const sold = (id, name, n, cur) => ({ id, name, price: [n, cur] }),
  earn = (id, name, how) => ({ id, name, how });
const had = (...a) => Object.assign(sold(...a), { own: true });
const sale = (n, cur, ...a) => a.map(([id, name]) => sold(id, name, n, cur));
const mine = (id, name, how, ink) => ({ id, name, ink, did: how }),
  todo = (id, name, how, ink) => ({ id, name, ink, how });
const hold = (hand, item, l) => l.map(o => Object.assign(o, { hand, item }));
const both = (item, id, name, eat) => [
  ...hold('crr', item, sale(400, 'stamp', [id, name])),
  ...hold('drk', item, sale(400, 'stamp', [id + '_drk', (eat || 'Drink') + ' ' + name])),
];
const KINDS = [
  {
    key: 'badge',
    name: 'Badge',
    icon: 'tab_badge',
    none: true,
    items: [
      ...list(
        ['cake', 'Birthday Cake'],
        ['balloondog', 'Balloon Dog'],
        ['clover', 'Lucky Clover'],
        ['duck', 'Rubber Duck'],
        ['harvest', 'Harvest'],
        ['hc_red', 'Habbo Club'],
        ['hc', 'Habbo Club (gold)'],
        ['goldtree', 'Gold Plaque'],
        ['goldtree99', 'Gold Plaque 99'],
        ['catcookie', 'Cat Cookie'],
        ['pride', 'Pride Flag'],
        ['spaghetti', 'Spaghetti'],
        ['skull', 'Flaming Skull'],
        ['heart', 'Heart'],
        ['grin', 'Grin'],
        ['pumpkin', "Jack-o'-Lantern"],
        ['xmas24', 'Christmas 2024'],
        ['xmas25', 'Christmas 2025'],
        ['labrat', 'Beta Lab Rat'],
      ),
      sold('ecs1', 'Season 1 Medal', 15, 'ec1'),
      sold('ecs2', 'Season 2 Medal', 15, 'ec'),
    ],
  },
  {
    key: 'action',
    name: 'Action',
    icon: 'ise_actions',
    none: false,
    items: [
      ...list(['std', 'Stand']),
      ...hold('crr', 6, [had('mug', 'Coffee Mug', 400, 'stamp')]),
      ...hold('crr', 42, [had('can', 'Green Can', 400, 'stamp')]),
      ...hold('crr', 62, list(['champ', 'Champagne'])),
      Object.assign(sold('wav', 'Wave', 300, 'stamp'), { hand: 'wav' }),
      sold('quiet', 'Unknown Action', 400, 'stamp'),
      ...hold('drk', 1, sale(400, 'stamp', ['blue_drk', 'Drink Blue Can'])),
      ...both(5, 'juice', 'Juice'),
      ...hold('drk', 6, sale(400, 'stamp', ['mug_drk', 'Drink Coffee'])),
      ...both(9, 'potion', 'Pink Potion'),
      ...both(667, 'martini', 'Red Cocktail'),
      ...hold('drk', 42, sale(400, 'stamp', ['can_drk', 'Drink Green Can'])),
      ...both(43, 'red', 'Red Can'),
      ...both(56, 'tube', 'Blue Tube'),
      ...both(45, 'fizz', 'Pink Fizz'),
      ...both(2, 'carrot', 'Carrot', 'Eat'),
      ...both(3, 'ice', 'Ice Cream', 'Eat'),
      ...hold('crr', 73, sale(400, 'stamp', ['popcorn', 'Popcorn'])),
      ...both(60, 'lolly', 'Lollipop', 'Eat'),
      ...hold('crr', 216, sale(400, 'stamp', ['flag', 'Pride Flag'])),
    ],
  },
  {
    key: 'furni',
    name: 'Furni',
    icon: 'ise_furnis',
    none: true,
    items: [
      ...list(
        ['chair', 'Cream Chair'],
        ['speaker', 'Green Speaker'],
        ['plant', 'Potted Vine'],
        ['statue1', 'Pup Statue'],
        ['statue2', 'Kitty Statue'],
        ['statue3', 'Walrus Statue'],
        ['statue4', 'Winged Pup Statue'],
        ['statue5', 'Laurel Bear Statue'],
        ['statue6', 'Horned Croc Statue'],
      ),
      ...sale(
        500,
        'stamp',
        ['ring_white', 'White Ring'],
        ['ring_yellow', 'Yellow Ring'],
        ['ring_blue', 'Blue Ring'],
        ['ring_green', 'Green Ring'],
        ['ring_red', 'Red Ring'],
        ['ring_orange', 'Orange Ring'],
        ['ring_pink', 'Pink Ring'],
        ['ring_purple', 'Purple Ring'],
        ['ring_grey', 'Slate Ring'],
        ['ring_black', 'Black Ring'],
        ['ring_brown', 'Brown Ring'],
        ['ring_teal', 'Teal Ring'],
      ),
      ...sale(750, 'stamp', ['heart', 'Rainbow Heart'], ['crate', 'Dark Crate']),
      sold('barrel', 'Slime Barrel', 1000, 'stamp'),
      sold('tub', 'Slime Tub', 1250, 'stamp'),
      sold('gift1', 'Open Gift', 10, 'ec1'),
      sold('ducks1', 'Four Ducks', 20, 'ec1'),
      sold('gift2', 'Gift Box', 10, 'ec'),
      sold('ducks2', 'Duck Army', 20, 'ec'),
      sold('ribbon', 'Ribbon', 15, 'ec'),
    ],
  },
  {
    key: 'plate',
    name: 'Plate',
    icon: 'ise_plates',
    none: true,
    items: [
      ...list(['vines', 'Vine Plate'], ['stars', 'Star Plate'], ['fish', 'Spore Plate']),
      had('silver', 'Silver Gem Plate', 400, 'stamp'),
      had('snow', 'Snow Plate', 1500, 'stamp'),
      had('ecs1b', 'Season 1 Medal', 5, 'ec1'),
      ...list(['royalred', 'Royal Plate I'], ['royal', 'Royal Plate II']),
      had('ducks', 'Duck Plate', 1500, 'stamp'),
      ...list(
        ['steel', 'Steel Plate'],
        ['holly', 'Holly Plate'],
        ['hollygold', 'Gold Holly Plate'],
        ['tv', 'TV Plate'],
      ),
      had('sakura', 'Blossom Plate', 750, 'stamp'),
      ...list(['santa', 'Santa Plate'], ['firework', 'Blue Firework'], ['firework2', 'Yellow Firework']),
      ...sale(
        400,
        'stamp',
        ['grey', 'Slate Gem Plate'],
        ['green', 'Green Gem Plate'],
        ['blue', 'Blue Gem Plate'],
        ['orange', 'Orange Gem Plate'],
        ['pink', 'Pink Gem Plate'],
        ['purple', 'Purple Gem Plate'],
        ['red', 'Red Gem Plate'],
        ['teal', 'Teal Gem Plate'],
        ['yellow', 'Yellow Gem Plate'],
      ),
      ...sale(500, 'stamp', ...[1, 2, 3, 4, 5, 6].map(n => ['n' + n, 'Number ' + n + ' Plate'])),
      ...sale(2000, 'stamp', ['cypress', 'Cypress Plate'], ['trees', 'Tree Plate']),
      ...sale(500, 'stamp', ['sparkle', 'Sparkle Plate'], ['black', 'Black Ribbon']),
      sold('ninja', 'Ninja Plate', 1250, 'stamp'),
      sold('sushi', 'Sushi Plate', 1500, 'stamp'),
      sold('flake', 'Snowflake Plate', 2000, 'stamp'),
      sold('scroll', 'Scroll Plate', 1500, 'stamp'),
      ...sale(
        1000,
        'stamp',
        ['bgold', 'Gold Balloon'],
        ['bteal', 'Teal Balloon'],
        ['rainbow', 'Rainbow Plate'],
      ),
      ...sale(
        1250,
        'stamp',
        ['doggreen', 'Green Balloon Pet'],
        ['dogpink', 'Pink Balloon Pet'],
        ['dogorange', 'Orange Balloon Pet'],
      ),
      sold('slime', 'Slime Plate', 500, 'stamp'),
      sold('metal', 'Slime Metal Plate', 1000, 'stamp'),
      sold('bar', 'Bar Plate', 1250, 'stamp'),
      sold('ecs1a', 'Season 1 Plate', 3, 'ec1'),
      sold('ecs2a', 'Season 2 Plate', 3, 'ec'),
      sold('ecs2b', 'Season 2 Frame', 5, 'ec'),
    ],
  },
  {
    key: 'title',
    name: 'Title',
    icon: 'ise_titles_tab',
    none: true,
    items: [
      ...group('Spore Patrol', [
        mine('sporeling', 'Sporeling', 'Grow 1 mushroom.', '#86a453'),
        mine('forager', 'Forager', 'Grow 5 different mushroom types.', '#a5945f'),
        mine('sporekeeper', 'Sporekeeper', 'Grow 50 mushrooms.', '#839554'),
        todo('mycologist', 'Mycologist', 'Grow every unpotted mushroom type.', '#917f9c'),
        todo('mycomancer', 'Mycomancer', 'Grow 500 mushrooms.', '#745d93'),
        todo(
          'sporeguard',
          'Sporeguard',
          'Participate in 10 separate Spore Patrols by helping burn a mushroom in each.',
          '#ccb242',
        ),
        todo('sporebane', 'Sporebane', 'Burn every mushroom type at least once.', '#cd5c2e'),
        mine('sporehoard', 'Sporehoard', 'Earn 250 Mushroom Tokens.', '#d9b95b'),
        mine('mushlady', 'Mushlady', 'Earn 1,000 Mushroom Tokens.', '#bb5338'),
        mine('mushlord', 'Mushlord', 'Earn 1,000 Mushroom Tokens.', '#ba523a'),
        mine(
          'groveborn',
          'Groveborn',
          'Grow one of each of the four original Deepgrove mushroom types.',
          '#687549',
        ),
        todo('sporebound', 'Sporebound', 'Grow 250 mushrooms and burn 250 mushrooms.', '#675c8e'),
        todo(
          'deepwarden',
          'Deepwarden',
          'Grow 500 mushrooms, burn 500 mushrooms and earn 500 Mushroom Tokens.',
          '#4e6847',
        ),
        todo('funguy', 'Funguy', 'A secret mushroom title.', '#abb75d'),
      ]),
      ...group('Christmas', [
        mine('flake', 'Flake Catcher', 'Catch Snowflakes in a Blizzard Flurry: 500 / 500.', '#69bec7'),
        todo('chaser', 'Blizzard Chaser', 'Catch Snowflakes in a Blizzard Flurry: 1367 / 5000.', '#2282a0'),
        mine(
          'smasher',
          'Snowman Smasher',
          'Hit snowmen with Snowballs in a Blizzard Flurry: 100 / 100.',
          '#ec782b',
        ),
        todo(
          'abominable',
          'Abominable',
          'Hit snowmen with Snowballs in a Blizzard Flurry: 477 / 1000.',
          '#84abbe',
        ),
        mine('storm', 'Storm Survivor', 'Win SnowStorm matches: 10 / 10.', '#5d6d7e'),
        todo('champion', 'Snowstorm Champion', 'Win SnowStorm matches: 55 / 100.', '#d9a21a'),
      ]),
      ...group('Harvest Grounds', [
        mine('gourd', 'Gourdling', 'Grow 1 pumpkin.', '#e8862a'),
        todo('gourdmet', 'Gourdmet', 'Grow every pumpkin variety.', '#e09521'),
        mine('mulcher', 'Mulcher', 'Compost 10 pumpkin plants.', '#91762d'),
        mine('patchkeeper', 'Patchkeeper', 'Grow 50 pumpkins.', '#d1661e'),
        todo('fairy', 'Fairy Gourdmother', 'Grow 25 Cinderella pumpkins.', '#b87ec6'),
        mine('rotmonger', 'Rotmonger', 'Compost 100 pumpkin plants.', '#6f4f40'),
        todo('moon', 'Harvest Moon', 'Grow 25 of every pumpkin variety.', '#f7b747'),
        mine('great', 'Great Pumpkin', 'Grow 500 pumpkins.', '#f15e16'),
        todo('hallow', 'Hallowgourd', 'A secret pumpkin title.', '#77448e'),
      ]),
      ...group('Glukko Outbreak', [
        todo('guinea', 'Guinea Pig', 'Own 6 different pieces of the Glukko virus furniture.', '#96974d'),
        todo('chief', 'Chief Virologist', 'Own all 18 pieces of the Glukko virus furniture.', '#5a5089'),
        todo('zero', 'Patient Zero', 'Stun 100 rivals with a sneeze in Glukko Outbreak.', '#90ad51'),
        todo('spreader', 'Super Spreader', 'Infect 50 wards in Glukko Outbreak.', '#c74024'),
        todo('antibody', 'Antibody', 'Block 50 sneezes with a mask in Glukko Outbreak.', '#518ead'),
        todo('immune', 'Glukko Immune', 'Win 25 games of Glukko Outbreak.', '#d9a319'),
      ]),
      ...group('Trials of Olympus', [
        todo('zeus', 'Favoured of Zeus', 'Win 25 matches of Trials of Olympus.', '#d8a21a'),
        todo('wrath', 'Wrath of Olympus', 'Take out 100 dodgers as Zeus in Trials of Olympus.', '#bd441e'),
      ]),
      ...group('Festive', [
        todo('sweet', 'Sweet Tooth', 'Eat sweets from any event: 9 / 500.', '#de88b3'),
        todo(
          'connoisseur',
          'Connoisseur of Confectionaries',
          'Eat sweets from any event: 9 / 5000.',
          '#9662a4',
        ),
        todo('party', 'Party Animal', 'Use festive items from any event: 7 / 500.', '#cc3050'),
        todo('life', 'Life of the Party', 'Use festive items from any event: 7 / 5000.', '#2f915d'),
        todo('drunkard', 'Drunkard', 'Drink brews from any event: 6 / 500.', '#ab8f37'),
        todo('hound', 'Incorrigible Ale-Hound', 'Drink brews from any event: 6 / 5000.', '#7a5126'),
      ]),
    ],
  },
];
const STAND_LISTS = () => KINDS.map(k => [k.key, k.items]);
const locked = (key, it) =>
  !!it && !!(it.price || it.how) && !it.own && !saved.bought.includes(key + ':' + it.id);
const mineFirst = (key, l) => [...l.filter(o => !locked(key, o)), ...l.filter(o => locked(key, o))];
const itemOf = (key, id) =>
  STAND_LISTS()
    .find(l => l[0] === key)[1]
    .find(o => o.id === id);
const standToGet = () =>
  STAND_LISTS()
    .map(([key]) => ({ stand: key, id: S.stand[key], item: itemOf(key, S.stand[key]) }))
    .filter(o => locked(o.stand, o.item));
function lockTip(it, x, y, had) {
  if (it.how) tip(it.how, x, y + 4);
  else TAGS.push([costOf({ item: it }), G.ox + x, G.oy + y, had]);
}
const dims = {};
function dim(src, name) {
  const k = name && name + G.theme + C().lockInk;
  if (k && dims[k]) return dims[k];
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    p = name && sizeOf(name);
  c.width = p ? p[2] : src.width;
  c.height = p ? p[3] : src.height;
  const put = () =>
    p ? x.drawImage(G.sheet, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]) : x.drawImage(src, 0, 0);
  put();
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = C().lockInk;
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in';
  put();
  if (k) dims[k] = c;
  return c;
}
const greys = new Map();
function grey(src, name) {
  const k = name ? name + G.theme : src;
  if (greys.has(k)) return greys.get(k);
  const c = document.createElement('canvas'),
    p = name && sizeOf(name),
    x = c.getContext('2d', { willReadFrequently: true });
  c.width = p ? p[2] : src.width;
  c.height = p ? p[3] : src.height;
  if (p) x.drawImage(G.sheet, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]);
  else x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height),
    q = d.data,
    f = G.theme === 'dark' ? 0.7 : 1;
  for (let i = 0; i < q.length; i += 4)
    q[i] = q[i + 1] = q[i + 2] = f * (0.299 * q[i] + 0.587 * q[i + 1] + 0.114 * q[i + 2]);
  x.putImageData(d, 0, 0);
  if (greys.size > 300) greys.clear();
  greys.set(k, c);
  return c;
}
const part = (n, x, y, dark) => (dark ? blit((dark === 'grey' ? grey : dim)(null, n), x, y) : spr(n, x, y));
const kindOf = key => KINDS.find(k => k.key === key),
  PILL_W = 162;
let CUT = {},
  FURNI = {};
const OWN_FURNI = {
  chair: { at: [77, -62], pose: 'sit', hab: [79, -118] },
  speaker: { at: [100, -92] },
  plant: { at: [96, -70] },
};
const sizeOf = n => G.pos[G.theme][n];
const middle = (n, x, y, w, h, dark) => {
  const p = sizeOf(n);
  part(n, x + ((w - p[2]) >> 1), y + ((h - p[3]) >> 1), dark);
};
const optionsOf = k =>
  (k.none ? [{ id: null, name: 'Nothing' }] : []).concat(
    k.key === 'badge' ? k.items.filter(o => !locked('badge', o)) : mineFirst(k.key, k.items),
  );
const doing = id => {
  const a = itemOf('action', id) || {};
  return { dir: 4, hand: a.hand || 'std', item: a.item };
};
function stepStand(k, d) {
  const o = optionsOf(k),
    i = o.findIndex(q => q.id === S.stand[k.key]);
  S.stand[k.key] = o[(i + d + o.length) % o.length].id;
}

function pill(x, y, h, fill, line) {
  const ins = [6, 4, 3, 2, 1, 1],
    at = r => {
      const k = Math.min(r, h - 1 - r);
      return k < 6 ? ins[k] : 0;
    };
  for (let r = 0; r < h; r++) rect(x + at(r), y + r, PILL_W - 2 * at(r), 1, line || fill);
  if (!line) return;

  for (let r = 0; r < h; r++) rect(x + at(r), y + r, PILL_W - 2 * at(r), 1, fill);
  rect(x + 6, y + 1, PILL_W - 12, 1, line);
  rect(x + 6, y + h - 2, PILL_W - 12, 1, line);
  for (const [r, a, n] of [
    [1, 6, 4],
    [2, 4, 2],
    [3, 3, 1],
    [4, 2, 1],
    [5, 2, 1],
  ])
    for (const yy of [y + r, y + h - 1 - r]) {
      rect(x + a, yy, n, 1, line);
      rect(x + PILL_W - a - n, yy, n, 1, line);
    }
  rect(x + 1, y + 6, 1, h - 12, line);
  rect(x + PILL_W - 2, y + 6, 1, h - 12, line);
}
function pillName(x, y) {
  const nx = x + (PILL_W >> 1) - (textW(ME) >> 1) - 1;
  spr('pill_person', nx - 14, y + 4);
  text(nx, y + 6, ME, '#eeeeee');
}
function plateOver(id, x, y, dark) {
  if (id) {
    const o = CUT['plate_' + id] || [0, 0];
    part('plate_' + id, x + o[0], y + o[1], dark);
  }
}
const fit = (s, w) => {
  if (textW(s) <= w) return s;
  while (s && textW(s + '...') > w) s = s.slice(0, -1);
  return s.trimEnd() + '...';
};
const titleInk = id => (id && itemOf('title', id).ink) || '#5d6d7e';
function titlePill(id, x, y) {
  pill(x, y, 18, '#1e1f1f');
  text(
    x + (PILL_W >> 1) - 1,
    y + 5,
    id ? fit(itemOf('title', id).name, PILL_W - 12) : 'No title',
    titleInk(id),
    { center: true },
  );
}

function drawStand(x, y, room) {
  const d = (room || S).stand;
  pill(x, y, 19, '#595959', '#ffffff');
  const f = d.furni && (FURNI[d.furni] || {}),
    p = d.furni && sizeOf('furni_' + d.furni),
    [fx, fy] = f ? f.at || [115 - (p[2] >> 1), -2 - p[3]] : [],
    sit = !!f && f.pose === 'sit';
  if (!f || !/^statue/.test(d.furni)) spr('stand_tile', x + CUT.stand_tile[0], y + CUT.stand_tile[1]);
  if (f) {
    rect(x + 6, y + 1, PILL_W - 12, 1, '#ffffff');
    spr('furni_' + d.furni, x + fx, y + fy);
  }
  const [hx, hy] = f && f.hab ? f.hab : sit ? [80, -107] : [78, -114];
  blit(AVO.render((room || S).figure, Object.assign(doing(d.action), { frame: 0, sit })), x + hx, y + hy);
  if (f && f.front) spr('front_' + d.furni, x + fx, y + fy);
  pillName(x, y);
  plateOver(d.plate, x, y);
  if (room) spr('pill_gear', x + 143, y + 3);
  if (d.badge && room) spr('badge_' + d.badge, x + 145 - (sizeOf('badge_' + d.badge)[2] >> 1), y - 78);
  else if (d.badge) middle('badge_' + d.badge, x + 130, y - 84, 40, 40);
  if (d.title) titlePill(d.title, x, y + 20);
}

const ROOM = { small: false, list: null };
function mottoLines(s, width) {
  const out = [];
  for (const line of wrap(s, width)) {
    let l = '';
    for (const ch of line) {
      if (textW(l + ch) > width) {
        out.push(l);
        l = '';
      }
      l += ch;
    }
    out.push(l);
  }
  return out.slice(0, 3);
}
const BAR_H = 52,
  BAR_PLAIN = [300, 640];
function drawTaskbar() {
  const p = sizeOf('taskbar'),
    w = p[2],
    y = G.h - BAR_H,
    a = BAR_PLAIN[0],
    cut = Math.min(Math.max(0, w - G.w), BAR_PLAIN[1] - a),
    x = Math.max(0, (G.w - w + cut) >> 1);
  const part = (sx, sw, dx, dw) => G.ctx.drawImage(G.sheet, p[0] + sx, p[1], sw, BAR_H, dx, y, dw, BAR_H);
  part(0, 1, 0, G.w);
  part(0, a, x, a);
  part(a + cut, w - a - cut, x + a, w - a - cut);
  blit(AVO.head(saved.figure, 'std', 3), x + 6, y - 10);
  hit('taskbar', 0, y, G.w, BAR_H, {});
}
const ROOM_BUTTONS = [
  ['Choose Dance', 123, ['The Rollie', 'Duck Funk', 'Pogo Mogo', 'Hab-Hop']],
  ['Gestures', 94, ['Call out', 'Cheer', 'Stomp', 'Cheer jump', 'Jump', 'Spin', 'Yes', 'No']],
  ['Wave', 56],
  ['Badge', 46],
];
const roomButtons = () => ROOM_BUTTONS.slice(0, better() ? 3 : 4),
  roomWidth = () => roomButtons().reduce((n, b) => n + b[1] + 2, -2);
function roomButton(id, x, y, w, label, click) {
  const list = !!click.list,
    d = pressing(id) && !list ? '_down' : '',
    e = 6;
  spr('rb_l' + d, x, y);
  spr('rb_m' + d, x + e, y, w - 2 * e);
  spr('rb_r' + d, x + w - e, y);
  if (list) spr('dd_arrow', x + w - 18, y + 1);
  else if (label === 'Wave') spr('i_wave', x + 5, y + 3);
  text(list ? x + 8 : x + w - 4 - textW(label, true), y + 5, label, '#000000', { bold: true });
  hit(id, x, y, w, 17, {
    cursor: 'pointer',
    click: list
      ? () => {
          ROOM.list = label;
        }
      : () => {},
  });
}
function roomList(label, x, y, w, items) {
  const rows = [...items, label],
    h = 17 * rows.length,
    y0 = y + 17 - h;
  rect(x + 6, y0, w - 12, h, '#000000');
  rect(x, y0 + 6, w, h - 12, '#000000');
  rect(x + 6, y0 + 1, w - 12, h - 2, '#efefef');
  rect(x + 1, y0 + 6, w - 2, h - 12, '#efefef');
  rect(x + 6, y0 + h - 2, w - 12, 1, '#c3c3c3');
  spr('dd_tl', x, y0);
  spr('dd_tr', x + w - 6, y0);
  spr('dd_bl', x, y0 + h - 6);
  spr('dd_br', x + w - 6, y0 + h - 6);
  rows.forEach((r, i) => {
    text(x + 8, y0 + 17 * i + 5, r, '#000000', { bold: true });
    if (i) for (let k = 2; k < w - 2; k += 2) rect(x + k, y0 + 17 * i, 1, 1, '#000000');
    hit('room:list' + i, x, y0 + 17 * i, w, 17, {
      cursor: 'pointer',
      click: () => {
        ROOM.list = null;
      },
    });
  });
}
function soft(x, y, w, h, c) {
  rect(x + 2, y, w - 4, 1, c);
  rect(x + 1, y + 1, w - 2, 1, c);
  rect(x, y + 2, w, h - 4, c);
  rect(x + 1, y + h - 2, w - 2, 1, c);
  rect(x + 2, y + h - 1, w - 4, 1, c);
}
function roomArrow(x, y, up) {
  for (let r = 0; r < 4; r++) rect(x + r, y + (up ? 3 - r : r), 7 - 2 * r, 1, '#eeeeee');
  hit('room:fold', x - 5, y - 6, 17, 16, {
    cursor: 'pointer',
    click: () => {
      ROOM.small = !ROOM.small;
      ROOM.list = null;
    },
  });
}
function roomCog(x, y) {
  hit('room:cog', x + 139, y, 20, 19, {
    cursor: 'pointer',
    click: () => {
      if (W.details.open) W.details.front();
      else openAll();
    },
  });
}
function drawRoomStand() {
  const x = G.w - PILL_W - 5,
    bar = G.h - BAR_H,
    title = saved.stand.title;
  hit('room', 0, 0, G.w, bar, {});
  if (ROOM.small) {
    const y = bar - 44;
    soft(x - 41, y, 39, 39, 'rgba(0,0,0,.465)');
    blit(AVO.head(saved.figure, 'std', 2), x - 54, y - 20);
    pill(x, y, 19, '#595959', '#ffffff');
    clipped(x, y + 2, PILL_W, 15, () => spr('stand_tile', x + CUT.stand_tile[0], y + CUT.stand_tile[1]));
    pillName(x, y);
    plateOver(saved.stand.plate, x, y);
    spr('pill_gear', x + 143, y + 3);
    pill(x, y + 20, 18, '#1e1f1f');
    if (title) text(x + 69, y + 25, fit(itemOf('title', title).name, 128), titleInk(title), { center: true });
    roomArrow(x + 145, y + 27, true);
    roomCog(x, y);
    return;
  }
  const my = bar - 58,
    y = my - (title ? 40 : 20);
  drawStand(x, y, saved);
  soft(x + 1, my, 160, 36, 'rgba(0,0,0,.2)');
  mottoLines(saved.mission, 150).forEach((l, i) => text(x + 158 - textW(l), my + 2 + 11 * i, l, '#eeeeee'));
  roomArrow(x + 150, my + 28, false);
  roomCog(x, y);
  let bx = x + PILL_W;
  const open = [];
  for (const [label, w, items] of roomButtons().reverse()) {
    bx -= w;
    if (items && ROOM.list === label) open.push([label, bx, bar - 18, w, items]);
    else roomButton('room:' + label, bx, bar - 18, w, label, { list: items });
    bx -= 2;
  }
  open.forEach(a => roomList(...a));
}
function drawStandPage() {
  drawStand(120, 289);
  KINDS.forEach((k, i) => {
    const y = ROWS[i],
      id = 'kind' + i;
    slotBox(
      44,
      y,
      C().part,
      () =>
        k.key !== 'badge'
          ? middle(k.icon, 44, y, 43, 41)
          : S.stand.badge
            ? middle('badge_' + S.stand.badge, 44, y, 43, 41)
            : spr('remove', 53, y + 8),
      'hand',
    );
    hit(id, 44, y, 43, 41, { cursor: 'pointer', click: () => openPick(k.key) });
    if (hovering(id)) tip(k.name, 66, y + 4);
    arrow('kl' + i, 23, ARROWS[i], 'left', () => stepStand(k, -1));
    arrow('kr' + i, 83, ARROWS[i], 'right', () => stepStand(k, 1));
  });
}

const PICK = { key: 'badge', tab: '', page: 0, y: 0, season: '', open: {} };
const STORES = [
  ['stamp', 'Shop', 'shop', 33],
  ['ec', 'EC Shop', 'shop_ec', 41],
];
const soldFor = (key, cur) => kindOf(key).items.some(o => o.price && o.price[1] === cur);
const nowEC = SEASONS[SEASONS.length - 1][0],
  isEC = it => !!it.price && it.price[1].startsWith('ec');

const openSeasons = key =>
  SEASONS.filter(
    ([cur]) =>
      soldFor(key, cur) &&
      (cur === nowEC ||
        saved[MONEY[cur][1]] > 0 ||
        standToGet().some(o => o.item.price && o.item.price[1] === cur)),
  ).reverse();
const inTab = (key, l) =>
  l.filter(o =>
    PICK.tab
      ? o.price && (PICK.tab === 'ec' ? isEC(o) : o.price[1] === PICK.tab)
      : !(locked(key, o) && o.price),
  );
const shown = k => inTab(k.key, optionsOf(k));
const isShop = () => PICK.tab === 'stamp' || PICK.tab === 'ec';
const forSaleFirst = (key, l) => [...l.filter(o => locked(key, o)), ...l.filter(o => !locked(key, o))];
function rowsNow(k) {
  if (PICK.tab === 'ec')
    return gridRows(
      k,
      forSaleFirst(
        k.key,
        k.items.filter(o => o.price && o.price[1] === PICK.season),
      ),
    );
  if (PICK.tab) return gridRows(k, forSaleFirst(k.key, inTab(k.key, k.items)));
  if (k.key !== 'title') return gridRows(k, shown(k));
  const l = shown(k),
    rows = [[24, noTitle, [null]]];
  for (const g of new Set(l.filter(q => q.id).map(q => q.group))) {
    rows.push([
      18,
      y => {
        fold('tg' + g, y, 18, PICK.open[g], () => {
          PICK.open[g] = !PICK.open[g];
        });
        text(37, y + 5, g, C().ink);
      },
      [],
    ]);
    if (PICK.open[g])
      rows.push(
        ...gridRows(
          k,
          l.filter(q => q.group === g),
        ),
      );
  }
  return rows;
}
function noTitle(y) {
  const [box, cross] = G.theme === 'dark' ? ['#4a4a4a', '#6a6a6a'] : ['#dedede', '#c6c6c6'],
    on = !S.stand.title;
  rect(15, y, 216, 24, box);
  for (let q = 0; q < 18; q++) {
    rect(113 + q, y + 3 + q, 3, 1, cross);
    rect(130 - q, y + 3 + q, 3, 1, cross);
  }
  if (on) ring4(15, y, 216, 24, C().chosen[0]);
  hit('ti', 15, y, 216, 24, { cursor: 'pointer', click: putOn('title', null) });
}
function fold(id, y, h, on, click) {
  const c = C(),
    w = 216,
    m0 = (h - 7) >> 1,
    ins = [6, 4, 3, 2, 1, 1],
    at = q => {
      const m = Math.min(q, h - 1 - q);
      return m < 6 ? ins[m] : 0;
    };
  for (let q = 0; q < h; q++) rect(15 + at(q), y + q, w - 2 * at(q), 1, c.line);
  for (let q = 1; q < h - 1; q++) {
    const a = Math.max(at(q) + 1, q === 1 || q === h - 2 ? 6 : 0);
    rect(15 + a, y + q, w - 2 * a, 1, q === h - 2 ? c.low : c.fill);
  }
  if (on) for (let q = 0; q < 4; q++) rect(23 + q, y + m0 + 2 + q, 7 - 2 * q, 1, c.ink);
  else for (let q = 0; q < 4; q++) rect(25 + q, y + m0 + q, 1, 7 - 2 * q, c.ink);
  hit(id, 15, y, w, h, { cursor: 'pointer', click });
}
const MANY = { badge: 'Badges', action: 'Actions', furni: 'Furni', plate: 'Plates', title: 'Titles' };
function seasonPicker(l) {
  const c = C(),
    i = l.findIndex(s => s[0] === PICK.season),
    dark = G.theme === 'dark',
    y = 86,
    x = 30,
    w = 204,
    h = 21;
  [
    ['left', i - 1, 15],
    ['right', i + 1, 232],
  ].forEach(([side, to, ax]) => {
    const id = 'season:' + side;
    if (!l[to]) G.ctx.globalAlpha = 0.35;
    spr('small_' + side + (l[to] && pressing(id) ? '_down' : ''), ax, y + 1);
    G.ctx.globalAlpha = 1;
    if (l[to])
      hit(id, ax, y + 1, 17, 19, {
        cursor: 'pointer',
        click: () => {
          PICK.season = l[to][0];
          PICK.y = 0;
        },
      });
  });
  const round = (d, ins, ink) => {
    for (let q = d; q < h - d; q++) {
      const a = ins[Math.min(q, h - 1 - q) - d] || 0;
      rect(x + d + a, y + q, w - 2 * (d + a), 1, ink);
    }
  };
  round(0, [3, 2, 1], dark ? '#666666' : '#000000');
  round(2, [1], dark ? c.fill : c.slot[1]);
  text(132, y + 8, l[i][1] + ' EC ' + MANY[PICK.key], c.ink, { bold: true, center: true });
}
function gridRows(k, l) {
  const wide = PICK.tab !== 'stamp',
    [n, h, draw] =
      k.key === 'plate'
        ? [1, 46, (o, j, y) => plateRow(o, y)]
        : k.key === 'title'
          ? [1, 28, (o, j, y) => titleRow(o, y)]
          : k.key === 'badge'
            ? [4, 41, (o, j, y) => badgeBox(o, 15 + 47 * j, y)]
            : k.key === 'action'
              ? [3, 104, (o, j, y) => actionBox(o, 15 + 73 * j, y)]
              : wide
                ? [2, 88, (o, j, y) => furniTile(o, 15 + 110 * j, y, 106)]
                : [3, 82, (o, j, y) => furniTile(o, 15 + 73 * j, y, 70)];
  const rows = [];
  for (let i = 0; i < l.length; i += n) {
    const m = l.slice(i, i + n);
    rows.push([h, y => m.forEach((o, j) => draw(o, j, y)), m.map(o => o.id)]);
  }
  return rows;
}
const listTop = () => (PICK.tab === 'ec' ? 109 : 86);
const putOn = (key, id) => () => {
  S.stand[key] = id;
};
function plateRow(p, y) {
  choice(
    'pl:' + p.id,
    15,
    y,
    216,
    46,
    p.id === S.stand.plate,
    putOn('plate', p.id),
    lock => {
      if (lock) G.ctx.globalAlpha = lock === 'grey' ? 0.6 : 0.35;
      pill(42, y + 18, 19, '#595959', '#ffffff');
      pillName(42, y + 18);
      G.ctx.globalAlpha = 1;
      plateOver(p.id, 42, y + 18, lock);
    },
    'plate',
    p,
  );
}
function titleRow(t, y) {
  choice(
    'ti' + (t.id || ''),
    15,
    y,
    216,
    28,
    t.id === S.stand.title,
    putOn('title', t.id),
    () => {
      if (t.id) titlePill(t.id, 37, y + 5);
      else text(123, y + 11, 'No title', C().soft, { center: true });
    },
    'title',
    t,
  );
}
function furniTile(f, x, y, w) {
  const h = PICK.tab === 'stamp' ? 82 : 88;
  choice(
    'fu:' + f.id,
    x,
    y,
    w,
    h,
    f.id === S.stand.furni,
    putOn('furni', f.id),
    lock => middle(f.id ? 'furni_' + f.id : 'tile', x, y, w, h, lock),
    'furni',
    f,
  );
}
function badgeBox(b, x, y) {
  const c = C(),
    id = 'eb:' + b.id,
    own = !locked('badge', b),
    on = S.stand.badge === b.id;
  slotBox(x, y, own ? c.had : on ? c.chosen : c.slot, () =>
    middle('badge_' + b.id, x, y, 43, 41, own && 'grey'),
  );
  hit(id, x, y, 43, 41, { cursor: 'pointer', click: putOn('badge', b.id) });
  if (hovering(id)) {
    lockTip(b, x + 22, y + 62, own);
  }
}
function ring4(x, y, w, h, c) {
  for (const [a, b, p, q] of [
    [1, 0, w - 2, 1],
    [1, h - 1, w - 2, 1],
    [0, 1, 1, h - 2],
    [w - 1, 1, 1, h - 2],
  ])
    rect(x + a, y + b, p, q, c);
}
function actionBox(a, x, y) {
  const id = 'action:' + a.id;
  choice(
    id,
    x,
    y,
    70,
    104,
    S.stand.action === a.id,
    putOn('action', a.id),
    lock =>
      clipped(x + 3, y + 3, 64, 98, () => {
        const h = AVO.render(S.figure, doing(a.id));
        blit(lock === 'grey' ? grey(h) : lock ? dim(h) : h, x + 5, y - 8);
      }),
    'action',
    a,
  );
  if (hovering(id) && !isShop() && !locked('action', a)) tip(a.name, x + 35, Math.max(y, 86) + 4);
}
function openPick(key) {
  choosePick(key);
  if (W.pick.open) return W.pick.front();
  const [x, y] = besideDetails(W.pick);
  W.pick.show(x, y);
}
function choosePick(key) {
  const k = kindOf(key),
    it = itemOf(key, S.stand[key]);
  PICK.key = key;
  PICK.page = 0;
  PICK.tab = !locked(key, it) || !it.price ? '' : isEC(it) ? 'ec' : it.price[1];
  PICK.season = PICK.tab === 'ec' ? it.price[1] : nowEC;
  PICK.open = {};
  PICK.y = 0;
  if (key === 'badge')
    PICK.page = Math.max(0, Math.floor(badgePages().findIndex(b => b.id === S.stand.badge) / 15));
  else {
    let y = 0;
    for (const q of rowsNow(k)) {
      if (q[2].includes(S.stand[key])) {
        if (y + q[0] > 236 - listTop()) PICK.y = y;
        break;
      }
      y += q[0] + 3;
    }
  }
}
const badgePages = () =>
  paged(
    kindOf('badge').items.filter(o => !locked('badge', o)),
    true,
    15,
  );
function choice(id, x, y, w, h, on, set, paint, key, it) {
  const c = C(),
    shop = isShop(),
    not = locked(key, it),
    lock = shop ? !not && 'grey' : not,
    look = lock === 'grey' ? c.had : lock ? c.locked : on ? c.chosen : c.slot;
  rect(x + 1, y, w - 2, h, look[0]);
  rect(x, y + 1, w, h - 2, look[0]);
  rect(x + 3, y + 3, w - 6, h - 6, look[1]);
  if (lock && on) ring4(x, y, w, h, c.chosen[1]);
  paint(lock);
  if (lock && it.how && !shop) padlock(x + w - 13, y + ((h - 7) >> 1), '#c8c8c8');
  hit(id, x, y, w, h, { cursor: 'pointer', click: set });
  if (hovering(id)) {
    const yy = Math.max(y, listTop());
    if (lock === 'grey' || not)
      lockTip(it, x + (w >> 1), it.how ? yy : yy + (PICK.tab === 'ec' ? 13 : 6), lock === 'grey');
  }
}
function drawPick() {
  const c = C(),
    k = kindOf(PICK.key),
    v = S.stand[k.key],
    set = id => () => {
      S.stand[k.key] = id;
    };
  W.pick.title =
    PICK.tab === 'pill'
      ? 'Select Pill Style'
      : PICK.tab
        ? k.name + ' ' + STORES.find(s => s[0] === PICK.tab)[1]
        : 'Select ' + k.name;
  const mine = !PICK.tab,
    go = tab => () => {
      PICK.tab = tab;
      PICK.y = 0;
      PICK.season = nowEC;
    };
  rect(17, 36, 39, 37, mine ? c.chosen[1] : c.slot[1]);
  middle(k.icon, 15, 34, 43, 41);
  spr('frame', 15, 34);
  {
    hit('mine', 15, 34, 43, 41, { cursor: 'pointer', click: go('') });
    if (hovering('mine')) tip('My ' + k.name + (k.key === 'furni' ? '' : 's'), 37, 38);
    const pills = k.key === 'title',
      x0 = pills ? 113 : 66,
      w = pills ? 59 : 82;
    if (pills) {
      const on = PICK.tab === 'pill';
      rect(64, 36, 39, 37, on ? c.chosen[1] : c.slot[1]);
      middle('pill_styles', 62, 34, 43, 41);
      spr('frame', 62, 34);
      hit('pills', 62, 34, 43, 41, { cursor: 'pointer', click: go('pill') });
      if (hovering('pills')) tip('Pill Styles', 84, 38);
    }
    rect(x0, 40, 1, 29, G.theme === 'dark' ? '#5c5c5c' : '#a8a8a8');
    STORES.forEach(([cur, name, icon, iw], i) => {
      const any = cur === 'ec' ? openSeasons(k.key).length > 0 : soldFor(k.key, cur),
        x = x0 + 9 + (w + 5) * i,
        ix = (w - iw) >> 1;
      if (!any) G.ctx.globalAlpha = 0.4;
      button('store' + i, x, 34, w, '', any ? go(cur) : () => {}, {
        panel: true,
        h: 40,
        icon: [icon, ix, 3],
        on: PICK.tab === cur,
      });
      G.ctx.globalAlpha = 1;
      if (!any) {
        G.regions.pop();
        hit('store' + i, x, 34, w, 40, {});
      }
      if (hovering('store' + i)) tip(name, x + (w >> 1), 38);
    });
  }
  if (k.key === 'badge' && !PICK.tab) {
    badgePages()
      .slice(PICK.page * 15, PICK.page * 15 + 15)
      .forEach((b, i) => {
        const x = 15 + 47 * (i % 5),
          y = 85 + 45 * Math.floor(i / 5),
          none = b.nav === 'remove',
          id = 'badge' + i;
        slotBox(x, y, (none ? !v : b.id === v && !b.nav) ? c.chosen : c.slot, () => {
          if (b.nav) spr(b.nav, x + 9, y + 8);
        });
        if (!b.nav) middle('badge_' + b.id, x, y, 43, 41);
        hit(id, x, y, 43, 41, {
          cursor: 'pointer',
          click: () => {
            if (none) S.stand.badge = null;
            else if (b.nav) PICK.page += b.nav === 'next' ? 1 : -1;
            else S.stand.badge = b.id;
          },
        });
        if (!b.nav && hovering(id)) tip(b.name, x + 22, y + 4);
      });
  } else if (PICK.tab === 'pill') {
    choice(
      'pill0',
      15,
      86,
      216,
      28,
      true,
      () => {},
      () => {
        pill(37, 91, 18, '#1e1f1f');
        text(37 + (PILL_W >> 1) - 1, 96, 'Classic', '#eeeeee', { center: true });
      },
    );
    drawScroll(234, 86, 150, 0, PICK, 'y', 30);
  } else {
    const top = listTop(),
      high = 236 - top;
    if (PICK.tab === 'ec') {
      const l = openSeasons(k.key);
      if (!l.some(s => s[0] === PICK.season)) PICK.season = nowEC;
      seasonPicker([...l].reverse());
    }
    const rows = rowsNow(k),
      max = Math.max(0, rows.reduce((n, q) => n + q[0] + 3, -3) - high);
    PICK.y = Math.min(Math.max(0, PICK.y), max);
    PICK.step = rows.length ? rows[0][0] + 3 : 30;
    clipped(15, top, 216, high, () => {
      let y = top - PICK.y;
      for (const [h, draw] of rows) {
        if (y < 236 && y + h > top) draw(y);
        y += h + 3;
      }
    });
    drawScroll(234, top, high, max, PICK, 'y', PICK.step);
  }
}
function besideDetails(w) {
  const d = W.details;
  let x = d.x - 262;
  if (x < 0) x = d.x + 304;
  if (x + 262 > G.w) x = Math.max(0, G.w - 262);
  return [x, Math.min(d.y + 149, Math.max(0, G.h - w.h))];
}
function openSelect() {
  if (W.select.open) return W.select.front();
  const [x, y] = besideDetails(W.select);
  W.select.show(x, y);
}
const facing = () => better();
function kindIcon(t, x, y) {
  if (!facing()) return spr('no_' + t, x, y);
  const p = sizeOf('no_' + t),
    c = G.ctx;
  c.save();
  c.translate(G.ox + x + p[2], G.oy + y);
  c.scale(-1, 1);
  c.drawImage(G.sheet, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]);
  c.restore();
}
const faded = {};
function fadedTab(t) {
  const key = t + facing();
  if (faded[key]) return faded[key];
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    P = G.pos.default;
  c.width = 43;
  c.height = 41;
  for (const [n, dx, dy] of [
    ['no_' + t, 2, 2],
    ['frame', 0, 0],
  ]) {
    const p = P[n];
    x.save();
    if (dx && facing()) {
      x.translate(43, 0);
      x.scale(-1, 1);
    }
    x.drawImage(G.sheet, p[0], p[1], p[2], p[3], dx, dy, p[2], p[3]);
    x.restore();
  }
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(255,255,255,.6)';
  x.fillRect(0, 0, 43, 41);
  return (faded[key] = c);
}
function drawSelect() {
  const c = C(),
    type = S.part,
    X = 15,
    group = SLOTS.findIndex(l => l.includes(type)),
    tabs = SLOTS[group];
  tabs.forEach((t, k) => {
    const x = X + 47 * k;
    if (t !== type && G.theme === 'default') blit(fadedTab(t), x, 34);
    else {
      if (t !== type) G.ctx.globalAlpha = 0.4;
      kindIcon(t, x + 2, 36);
      spr('frame', x, 34);
    }
    G.ctx.globalAlpha = 1;
    hit('tab' + t, x, 34, 43, 41, {
      cursor: 'pointer',
      click: () => {
        S.slot[group] = k;
        choosePart(t);
      },
    });
  });
  const list = setPages(type).slice(S.page * 10, S.page * 10 + 10),
    worn = S.figure[type];
  list.forEach((s, k) => {
    const x = X + 47 * (k % 5),
      y = 85 + 45 * Math.floor(k / 5),
      lock = !s.nav && isLocked(type, s.id);
    const on = s.nav === 'remove' ? !worn : !s.nav && worn && worn.id === s.id;
    slotBox(
      x,
      y,
      lock ? c.locked : on ? c.chosen : c.slot,
      () => {
        if (s.nav) spr(s.nav, x + 21 - 12, y + 20 - 12);
        else clothesPicture(x, y, type, s.id, [S.colour], { locked: lock ? c.lockInk : false });
      },
      s.nav ? null : markOf(type, s),
    );
    if (lock && better() && hovering('set' + k)) TAGS.push([priceOf(type, s.id), G.ox + x + 22, G.oy + y]);
    hit('set' + k, x, y, 43, 41, {
      cursor: 'pointer',
      click: () => {
        if (s.nav === 'remove') takeOff(type);
        else if (s.nav) S.page += s.nav === 'next' ? 1 : -1;
        else wear(type, s.id);
      },
    });
  });
  if (worn && !colourable(type, worn.id)) {
    text(21, 184, 'This one comes in one colour only.', c.ink);
    return;
  }
  colourPages(type)
    .slice(S.colourPage * 16, S.colourPage * 16 + 16)
    .forEach((q, k) => {
      const x = 17 + 29 * (k % 8),
        y = 179 + 29 * Math.floor(k / 8),
        on = !q.nav && q.id === S.colour;
      rect(x, y, 25, 25, c.cell);
      rect(x + 1, y + 1, 23, 23, q.nav ? c.nav : hexOf(q));
      if (q.nav) spr('s' + q.nav, x + 7, y + 7);
      if (on)
        [0, 1, 2].forEach(r => {
          const col = c.cellOn[r];
          if (col) ring(x + r, y + r, 25 - 2 * r, col);
        });
      if (q.club) spr('hc', x + 10, y + 9);
      hit('hue' + k, x, y, 25, 25, {
        cursor: 'pointer',
        click: () => {
          if (q.nav) S.colourPage += q.nav === 'next' ? 1 : -1;
          else wearColour(type, q.id);
        },
      });
    });
}
function ring(x, y, n, col) {
  rect(x, y, n, 1, col);
  rect(x, y + n - 1, n, 1, col);
  rect(x, y, 1, n, col);
  rect(x + n - 1, y, 1, n, col);
}

let order = null;
const BUY = { y: 0 };

const SLIP = { win: 264, x: 3, w: 256, top: 62, line: 22, foot: 58 };
const slipInks = () =>
  G.theme === 'dark'
    ? {
        paper: '#4b4a48',
        dim: '#454442',
        fold: '#383735',
        lit: '#5c5b58',
        dash: '#8a8884',
        ink: '#f0eee8',
        soft: '#b8b5ad',
      }
    : {
        paper: '#fcfaf2',
        dim: '#f4f0e3',
        fold: '#d5cfbc',
        lit: '#ffffff',
        dash: '#a39d8c',
        ink: '#1c1a17',
        soft: '#767062',
      };
const trims = new WeakMap();
function trim(cv) {
  if (trims.has(cv)) return trims.get(cv);
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  let a = cv.width,
    b = cv.height,
    p = -1,
    q = -1;
  for (let y = 0; y < cv.height; y++)
    for (let x = 0; x < cv.width; x++)
      if (d[4 * (y * cv.width + x) + 3]) {
        a = Math.min(a, x);
        p = Math.max(p, x);
        b = Math.min(b, y);
        q = Math.max(q, y);
      }
  const r = p < 0 ? [0, 0, 1, 1] : [a, b, p - a + 1, q - b + 1];
  trims.set(cv, r);
  return r;
}
function slipPicture(it) {
  const of = cv => {
    const [a, b, w, h] = trim(cv);
    return [w, h, (x, y) => blit(cv, x - a, y - b)];
  };
  if (!it.item) {
    const cv = AVO.icon(it.type, it.id, (S.figure[it.type] || {}).colors);
    return cv ? of(cv) : [1, 1, () => {}];
  }
  if (it.stand === 'action') return of(AVO.render(S.figure, doing(it.id)));
  if (it.stand === 'title') return [PILL_W, 18, (x, y) => titlePill(it.id, x, y)];
  if (it.stand !== 'plate') {
    const n = it.stand + '_' + it.id,
      p = sizeOf(n);
    return [p[2], p[3], (x, y) => spr(n, x, y)];
  }
  const p = sizeOf('plate_' + it.id),
    o = CUT['plate_' + it.id] || [0, 0],
    a = Math.min(0, o[0]),
    b = Math.min(0, o[1]);
  return [
    Math.max(PILL_W, o[0] + p[2]) - a,
    Math.max(19, o[1] + p[3]) - b,
    (x, y) => {
      pill(x - a, y - b, 19, '#595959', '#ffffff');
      pillName(x - a, y - b);
      plateOver(it.id, x - a, y - b);
    },
  ];
}
function slipParts() {
  const list = toBuy(),
    sale = list.filter(costOf),
    kinds = Object.keys(MONEY).filter(m => total(sale, m)),
    rows = [];
  let y = 0;
  for (const m of [...kinds, null])
    for (const it of list.filter(q => (costOf(q) || { cur: null }).cur === m)) {
      const pic = slipPicture(it),
        h = Math.max(26, pic[1] + 10);
      rows.push({ it, pic, y, h });
      y += h;
    }
  const sums = kinds.length ? 20 + SLIP.line * kinds.length + 6 : 0,
    high = Math.min(y, Math.max(100, Math.min(230, G.h - 24 - SLIP.top - sums - SLIP.foot)));
  const sum = SLIP.top + high + 6,
    end = sum + sums;
  return { list, sale, kinds, rows, all: y, high, sum, end, h: end + SLIP.foot };
}
const papers = {};
function paperOf(h) {
  const key = G.theme + h;
  if (papers[key]) return papers[key];
  const c = slipInks(),
    w = SLIP.w,
    cv = document.createElement('canvas'),
    x = cv.getContext('2d');
  cv.width = SLIP.win;
  cv.height = h + 3;
  const torn = q => Math.abs(3 - (q % 6));
  const on = (px, y) => {
    const q = px - SLIP.x;
    return q >= 0 && q < w && y >= torn(q) && y < h - torn(q + 3);
  };
  const dot = (px, y, ink) => {
    x.fillStyle = ink;
    x.fillRect(px, y, 1, 1);
  };
  for (let y = 0; y < h + 3; y++)
    for (let px = 0; px < SLIP.win; px++) {
      if (!on(px, y)) {
        if (on(px - 2, y - 3)) dot(px, y, 'rgba(0,0,0,0.3)');
        continue;
      }
      const edge = n => !on(px - n, y) || !on(px + n, y) || !on(px, y - n) || !on(px, y + n);
      if (edge(1)) {
        dot(px, y, '#000000');
        continue;
      }
      dot(
        px,
        y,
        !on(px + 2, y) || !on(px, y + 2)
          ? c.fold
          : !on(px - 2, y) || !on(px, y - 2)
            ? c.lit
            : !on(px + 3, y)
              ? c.dim
              : c.paper,
      );
    }
  return (papers[key] = cv);
}
function paintSlip() {
  const h = (W.buy.h = slipParts().h);
  W.buy.y = Math.max(0, Math.min(W.buy.y, G.h - h));
  G.oy = W.buy.y;
  blit(paperOf(h), 0, 0);
}

const HABBO = '211214' + '231113' + '111323' + '131123' + '131123' + '133121' + '121124' + '2331112';
function barcode(cx, y, h) {
  let x = cx - [...HABBO].reduce((n, q) => n + +q, 0);
  if (G.theme === 'dark') rect(x - 20, y - 3, 2 * (cx - x) + 40, h + 6, '#e8e5dc');
  [...HABBO].forEach((q, i) => {
    if (i % 2 === 0) rect(x, y, 2 * q, h, '#1c1a17');
    x += 2 * q;
  });
}
function drawSlip() {
  const c = slipInks(),
    { list, sale, kinds, rows, all, high, sum, end } = slipParts(),
    w = SLIP.w,
    short = missing(sale);
  if (!list.length) {
    W.buy.open = false;
    return;
  }
  G.ox += SLIP.x;
  const dashes = y => {
      for (let x = 12; x < w - 12; x += 4) rect(x, y, 2, 1, c.dash);
    },
    right = (x, y, s, ink, bold) => text(x - textW(s, bold), y, s, ink, { bold });
  const money = (m, x, y, h) => {
    const p = sizeOf(coin(m));
    spr(coin(m), x + ((15 - p[2]) >> 1), y + ((h - p[3]) >> 1));
  };
  const now = new Date(),
    two = n => String(n).padStart(2, '0');
  text(w >> 1, 13, 'Receipt', c.ink, { center: true, scale: 2 });
  text(14, 41, ME, c.soft);
  right(
    w - 14,
    41,
    two(now.getDate()) +
      '-' +
      two(now.getMonth() + 1) +
      '-' +
      now.getFullYear() +
      '  ' +
      two(now.getHours()) +
      ':' +
      two(now.getMinutes()),
    c.soft,
  );
  dashes(55);
  const max = all - high,
    edge = max ? w - 24 : w - 12;
  BUY.y = Math.min(Math.max(0, BUY.y), max);
  clipped(4, SLIP.top, w - 8, high, () =>
    rows.forEach(({ it, pic, y: at, h }) => {
      const y = SLIP.top + at - BUY.y,
        mid = y + (h >> 1),
        p = costOf(it),
        i = list.indexOf(it),
        id = 'drop' + i,
        px = pic[0] < 44 ? 12 + ((44 - pic[0]) >> 1) : pic[0] > 150 ? 8 : 12;
      if (y + h <= SLIP.top || y >= SLIP.top + high) return;
      pic[2](px, mid - (pic[1] >> 1));
      const s = p && String(p.n),
        x1 = edge - (p ? 29 + textW(s, true) : 20);
      for (let x = Math.ceil((px + pic[0] + 7) / 4) * 4; x < x1 - 6; x += 4) rect(x, mid + 2, 1, 1, c.dash);
      if (p) {
        text(x1, mid - 3, s, c.ink, { bold: true });
        money(p.cur, edge - 27, mid - 9, 18);
      } else {
        padlock(x1, mid - 4, c.ink);
        hit('how' + i, 12, y, edge - 26, h, {});
        if (hovering('how' + i)) lockTip(it.item, w >> 1, Math.max(y, SLIP.top) + 2);
      }
      spr('bin', edge - 9, mid - 5);
      hit(id, edge - 13, mid - 10, 16, 20, {
        cursor: 'pointer',
        click: () => {
          if (it.item) S.stand[it.stand] = saved.stand[it.stand];
          else if (saved.figure[it.type]) S.figure[it.type] = clone(saved.figure[it.type]);
          else delete S.figure[it.type];
        },
      });
      if (hovering(id)) tip('Remove', edge - 5, mid - 8);
    }),
  );
  if (max) drawScroll(w - 19, SLIP.top, high, max, BUY, 'y', 30);
  dashes(sum - 2);
  if (kinds.length) dashes(sum);
  if (kinds.length) {
    const at = [84, 154, w - 14];
    ['You have', 'Price', 'Left'].forEach((s, i) => right(at[i], sum + 6, s, c.soft));
    kinds.forEach((m, i) => {
      const y = sum + 18 + SLIP.line * i,
        ty = y + 8,
        p = total(sale, m),
        have = saved[MONEY[m][1]],
        left = have - p;
      money(m, 14, y, SLIP.line);
      right(at[0], ty, String(have), c.ink);
      rect(99, ty + 3, 6, 1, c.ink);
      right(at[1], ty, String(p), c.ink);
      rect(170, ty + 2, 6, 1, c.ink);
      rect(170, ty + 4, 6, 1, c.ink);
      right(at[2], ty, left < 0 ? -left + ' short' : String(left), left < 0 ? C().short : c.ink, true);
    });
    dashes(end - 2);
    dashes(end);
  }
  const close = () => {
      W.buy.open = false;
    },
    by = end + 8;
  barcode(w >> 1, end + 32, 15);
  if (!sale.length) return button('buy:no', (w - 60) >> 1, by, 60, 'Close', close, { panel: true });
  button('buy:no', 63, by, 60, 'Cancel', close, { panel: true });
  if (short) G.ctx.globalAlpha = 0.4;
  button(
    'buyall',
    132,
    by,
    60,
    'Buy',
    () => {
      order = sale;
      payOrder();
    },
    { panel: true },
  );
  if (short) {
    G.ctx.globalAlpha = 1;
    G.regions.pop();
  }
}
function drawBuy() {
  if (better()) return drawSlip();
  const c = C(),
    list = toBuy();
  if (!list.length) {
    W.buy.open = false;
    return;
  }
  W.buy.title = 'Buy Clothes';
  wrap('You need to own these ' + list.length + ' clothes to save your current outfit.', 217, true).forEach(
    (l, i) => text(124, 36 + 10 * i, l, c.ink, { bold: true, center: 'left' }),
  );
  const max = Math.max(0, 45 * list.length + 4 - 135);
  BUY.y = Math.min(Math.max(0, BUY.y), max);
  clipped(15, 61, 206, 135, () =>
    list.forEach((it, i) => {
      const y = 61 + 45 * i - BUY.y,
        p = costOf(it),
        id = 'drop' + i;
      slotBox(
        15,
        y,
        c.slot,
        () => {
          if (hovering(id)) spr('remove', 15 + 9, y + 8);
          else clothesPicture(15, y, it.type, it.id, S.figure[it.type].colors);
        },
        hovering(id) ? null : it.id === FISHING_HAT ? 'fish' : null,
      );
      hit(id, 15, y, 43, 41, { cursor: 'pointer', click: () => takeOff(it.type) });
      spr('price', 64, y + 4);
      text(76, y + 17, p.n + ' ' + p.name, c.ink);
      button('buy' + i, 183, y + 11, 34, 'Buy', () => askOrder([it]), { panel: true, tx: 6 });
    }),
  );
  drawScroll(225, 61, 131, max, BUY, 'y', 45);
  if (total(list, 'stamp')) wrap(costLine(list), 160).forEach((l, i) => text(23, 203 + 11 * i, l, c.ink));
  button('buyall', 202, 203, 31, 'Buy', () => askOrder(list), { panel: true, tx: 6 });
}
function drawScroll(x, y, h, max, at, k, step) {
  const c = C(),
    st = max ? 'active' : 'passive',
    room = h - 28 - 15,
    ty = y + 14 + (max ? Math.round((room * at[k]) / max) : 0);
  rect(x, y + 14, 15, h - 28, c.trackLine);
  rect(x + 1, y + 14, 13, h - 28, c.track);
  spr('sc_up_' + st, x, y);
  spr('sc_down_' + st, x, y + h - 14);
  spr('sc_lift_' + st, x, ty);
  if (!max) return;
  hit('up:' + k, x, y, 15, 14, {
    cursor: 'pointer',
    click: () => {
      at[k] -= step;
    },
  });
  hit('down:' + k, x, y + h - 14, 15, 14, {
    cursor: 'pointer',
    click: () => {
      at[k] += step;
    },
  });
  hit('bar:' + k, x, y + 14, 15, h - 28, {
    cursor: 'pointer',
    down: (mx, my) => {
      const lift = my + y + 14 >= ty && my + y + 14 < ty + 15,
        go = v => {
          at[k] = Math.min(max, Math.max(0, step * Math.round(v / step)));
        };
      if (!lift) go(((my - 7) * max) / room);
      const s0 = at[k],
        m0 = G.mouse.y;
      return (a, b) => go(s0 + ((b - m0) * max) / room);
    },
  });
}
const total = (list, cur) =>
  list.reduce((n, it) => {
    const p = costOf(it);
    return n + (p && p.cur === cur ? p.n : 0);
  }, 0);
const missing = list => {
  const cur = Object.keys(MONEY).find(m => total(list, m) > saved[MONEY[m][1]]);
  return cur ? MONEY[cur][0] : null;
};

function costLine(list) {
  const st = total(list, 'stamp');
  return (
    (list.length > 1 ? 'Buy all ' + list.length : 'Buy') +
    ' for ' +
    (st ? st + ' Stamps.' : total(list, 'fish') + ' Fishing Tokens.')
  );
}
function askOrder(list) {
  order = list;
  const short = !!missing(list);
  W.order.w = short ? 311 : 316;
  W.order.h = short ? 152 : 185;
  W.order.center();
}
function okButton(id, x, y, click) {
  const d = pressing(id) ? '_down' : '',
    r = G.pos[G.theme]['ok_r' + d][2];
  spr('ok_l' + d, x, y);
  spr('ok_m' + d, x + G.pos[G.theme]['ok_l' + d][2], y, 35 - r - G.pos[G.theme]['ok_l' + d][2]);
  spr('ok_r' + d, x + 35 - r, y);
  text(x + 11, y + 8, 'OK', C().ink, { bold: true });
  hit(id, x, y, 35, 23, { cursor: 'pointer', click });
}
const closeOrder = () => {
  W.order.open = false;
};
function payOrder() {
  if (missing(order)) return closeOrder();
  for (const m in MONEY) saved[MONEY[m][1]] -= total(order, m);
  saved.bought.push(...order.map(it => (it.item ? it.stand + ':' + it.id : it.id)));
  save();
  closeOrder();
}
function drawOrder() {
  const c = C(),
    short = missing(order),
    n = order.length,
    by = short ? 101 : 134;
  text(154, 27, costLine(order), c.ink, { bold: true, center: 'left' });
  if (short) text(154, 47, 'You do not have enough ' + short + '.', c.ink, { center: 'left' });
  else
    order.forEach((it, i) => {
      const row = Math.floor(i / 5),
        inRow = Math.min(5, n - 5 * row),
        x = 154 - Math.ceil((47 * inRow - 4) / 2) + 47 * (i % 5),
        y = 44 + 45 * row;
      slotBox(
        x,
        y,
        c.part,
        () => clothesPicture(x, y, it.type, it.id, (S.figure[it.type] || {}).colors),
        null,
        true,
      );
    });
  button('order:no', 103, by + 3, 48, 'Cancel', closeOrder, { panel: true, tx: 6 });
  okButton('order:yes', 159, by, payOrder);
}
document.addEventListener('keydown', e => {
  if (!W.order || !W.order.open) return;
  if (e.key === 'Enter') payOrder();
  else if (e.key === 'Escape') closeOrder();
  else return;
  e.preventDefault();
});

const W = {};
function makeWindows() {
  W.alert = new Win('alert', 215, 117, '', drawAlert, closeAlert);
  W.order = new Win('order', 316, 185, '', drawOrder, closeOrder);
  W.order.back = () => (missing(order) ? 'order_short' : 'order');
  W.buy = new Win('buy', 256, 245, 'Buy Clothes', drawBuy, () => {
    W.buy.open = false;
  });
  W.select = new Win('select', 262, 252, 'Select Clothes', drawSelect, () => {
    W.select.open = false;
    S.part = null;
  });
  W.pick = new Win('pick', 262, 252, 'Select Badge', drawPick, () => {
    W.pick.open = false;
  });
  W.pick.back = () => 'select';
  W.buy.back = () => (better() ? paintSlip() : 'buy');
  W.details = new Win('details', 304, 405, 'Habbo Details', drawDetails, closeAll);
  W.details.back = () =>
    reg
      ? better()
        ? 'register_new'
        : 'register'
      : (S.looksOpen ? 'looks' : 'details') + (better() ? '_new' : '');
}
function openAll(kept) {
  if (kept) {
    S = kept;
    S.part = S.ask = null;
  } else {
    S = fresh();
    if (reg) {
      S.mission = '';
      chooseSex('M');
    }
  }
  note = null;
  if (reg) {
    G.focus = 'name';
    S.caret = S.name.length;
  } else S.caret = S.mission.length;
  W.details.center();
  if (!reg) W.details.y = Math.max(0, (G.h - BAR_H - W.details.h) >> 1);
  if (!reg) W.details.x = Math.max(0, Math.min(W.details.x, G.w - roomWidth() - 9 - W.details.w));
  document.getElementById('open').hidden = true;
}
function closeAll() {
  for (const w of WINS) w.open = false;
  G.focus = null;
  document.getElementById('open').hidden = !reg;
}
function done() {
  if (toBuy().length) {
    BUY.y = 0;
    [W.buy.w, W.buy.h] = better() ? [SLIP.win, slipParts().h] : [256, 245];
    if (better()) W.buy.title = '';
    if (better() && !W.buy.open) {
      const d = W.details,
        x = d.x - SLIP.win - 4;
      return W.buy.show(
        x < 0 ? Math.min(d.x + d.w + 4, G.w - SLIP.win) : x,
        Math.min(d.y + 73, G.h - W.buy.h),
      );
    }
    return W.buy.open ? W.buy.front() : W.buy.show(Math.max(0, W.details.x - 226), W.details.y + 73);
  }
  Object.assign(saved, { sex: S.sex, mission: S.mission, figure: clone(S.figure), stand: clone(S.stand) });
  save();
  closeAll();
}

function render() {
  const c = G.ctx;
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, G.w, G.h);
  G.regions = [];
  TIPS = [];
  TAGS = [];
  if (!reg) {
    drawTaskbar();
    drawRoomStand();
  }
  for (const w of WINS.slice())
    if (w.open) {
      if (w === W.order || w === W.alert) {
        hit('modal', 0, 0, G.w, G.h, {});
      }
      w.paint();
    }
  TIPS.forEach(drawTip);
  TAGS.forEach(drawTag);
  G.hover = G.mouse.x < 0 ? null : regionAt(G.mouse.x, G.mouse.y);
  document.getElementById('cv').style.cursor = (G.hover && G.hover.cursor) || 'default';
}

async function boot() {
  const cv = document.getElementById('cv'),
    main = document.querySelector('main'),
    q = new URLSearchParams(location.search);
  const [lock, colours, cuts, stand] = await Promise.all([
    json('assets/oowned.json?v=b975ee08'),
    json('assets/ocolors.json?v=b975ee08'),
    json('assets/cuts.json?v=b975ee08'),
    json('assets/stand.json?v=b975ee08'),
    loadEngine(),
    AVO.load(),
  ]);
  CUT = Object.assign(
    cuts,
    Object.fromEntries(Object.entries(stand.plate).map(([n, at]) => ['plate_' + n, at])),
  );
  FURNI = Object.assign(stand.furni, OWN_FURNI);
  lockedIds = lock.locked;
  colourOrder = colours;
  let kept = null;
  try {
    kept = JSON.parse(localStorage.getItem(KEY));
  } catch (e) {}
  if (START.looks[5] === null)
    START.looks[5] = { sex: 'M', figure: clone(START.figure), stand: clone(START.stand) };
  saved = Object.assign(clone(START), kept);

  const known = s => {
    for (const k of KINDS)
      if (s[k.key] !== null && !itemOf(k.key, s[k.key]))
        s[k.key] = k.key === 'action' && s[k.key] === 'crr' ? 'mug' : START.stand[k.key];
    delete s.face;
    return s;
  };
  saved.stand = known(Object.assign(clone(START.stand), saved.stand));
  for (const l of saved.looks) if (l && l.stand) known(l.stand);
  saved.bought = saved.bought.filter(b => {
    if (typeof b !== 'string' || !b.includes(':')) return true;
    const [k, id] = b.split(':'),
      it = kindOf(k) && itemOf(k, id);
    return !!it && !!it.price;
  });
  attach(cv);
  cv.addEventListener('pointerdown', () => {
    if (!G.press || !String(G.press.id).startsWith('room:list')) ROOM.list = null;
  });
  const pressed = (attr, v) =>
    document
      .querySelectorAll('[data-' + attr + ']')
      .forEach(b => b.setAttribute('aria-pressed', b.dataset[attr] === String(v)));
  const setTheme = t => {
    G.theme = t;
    pressed('theme', t);
    try {
      localStorage.setItem(KEY + '-theme', t);
    } catch (e) {}
  };
  const setMode = m => {
    mode = m;
    pressed('mode', m);
    try {
      localStorage.setItem(KEY + '-mode', m);
    } catch (e) {}
    if (S) {
      S.dir = 4;
      S.view = 'clothes';
      W.pick.open = W.buy.open = W.order.open = false;
      if (S.part) {
        const p = S.part;
        S.part = null;
        choosePart(p);
      }
    }
  };
  const parked = {};
  const setPage = r => {
    if (S && r !== reg) {
      parked[reg] = W.details.open ? S : null;
      closeAll();
      reg = r;
      openAll(parked[r]);
    } else reg = r;
    pressed('page', r ? 'reg' : 'hotel');
  };
  document
    .querySelectorAll('[data-page]')
    .forEach(b => b.addEventListener('click', () => setPage(b.dataset.page === 'reg')));
  setPage(q.get('page') === 'reg');
  let zoom = 1;
  const size = () => {
    const ow = G.w,
      oh = G.h;
    G.w = Math.max(Math.floor(main.clientWidth / zoom), 304);
    G.h = Math.max(Math.floor(main.clientHeight / zoom), 405);
    cv.width = G.w;
    cv.height = G.h;
    cv.style.width = G.w * zoom + 'px';
    cv.style.height = G.h * zoom + 'px';
    for (const w of WINS)
      if (w.open) {
        w.x = Math.max(0, w.x + ((G.w - ow) >> 1));
        w.y = Math.max(0, w.y + ((G.h - oh) >> 1));
      }
  };
  const setZoom = z => {
    zoom = z;
    pressed('zoom', z);
    size();
  };
  makeWindows();
  document
    .querySelectorAll('[data-theme]')
    .forEach(b => b.addEventListener('click', () => setTheme(b.dataset.theme)));
  document
    .querySelectorAll('[data-mode]')
    .forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  let m = 'new';
  try {
    m = localStorage.getItem(KEY + '-mode') || m;
  } catch (e) {}
  m = q.get('mode') || m;
  setMode(m === 'game' ? 'game' : 'new');
  document
    .querySelectorAll('[data-zoom]')
    .forEach(b => b.addEventListener('click', () => setZoom(+b.dataset.zoom)));
  document.getElementById('open').addEventListener('click', () => openAll());
  document.getElementById('reset').addEventListener('click', () => {
    saved = clone(START);
    save();
    parked[true] = parked[false] = null;
    closeAll();
    openAll();
  });
  let t = 'default';
  try {
    t = localStorage.getItem(KEY + '-theme') || t;
  } catch (e) {}
  setTheme(LOOK[q.get('theme')] ? q.get('theme') : LOOK[t] ? t : 'default');
  setZoom(+q.get('zoom') || (main.clientHeight >= 810 && main.clientWidth >= 640 ? 2 : 1));
  addEventListener('resize', size);
  cv.addEventListener(
    'wheel',
    e => {
      const w = G.hover && G.hover.win,
        d = Math.sign(e.deltaY);
      if (w === W.buy) BUY.y += d * (better() ? 30 : 45);
      else if (w === W.pick) PICK.y += d * (PICK.step || 48);
      else return;
      e.preventDefault();
    },
    { passive: false },
  );
  openAll();
  const loop = () => {
    render();
    requestAnimationFrame(loop);
  };
  loop();
  window.ready = true;
}
boot().catch(e => {
  document.getElementById('errors').textContent = e.message;
});
