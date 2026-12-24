'use strict';
const W = NAV_W, H = NAV_H;
const STRIP_Y = 0;
const TABS_Y = STRIP_Y + 28, BAR_Y = TABS_Y + 59;
const PANEL_Y = BAR_Y + 17, PANEL_B = 380;
const LP0 = 17, LP1 = 273, RP0 = 278, RP1 = 459;
const INSET_B = PANEL_B - 69;
let PV0 = RP0, PV1 = RP1;
const PILL_X = RP0 + 10, PILL_Y = PANEL_Y + 124, PILL_W = 162;
const BOX_B = PANEL_B;
let BELOW_Y = INSET_B + 10;
let CBY0 = INSET_B + 4, CBY1 = PANEL_B;
const TITLE_STYLE = { fill: '#1e1f1f', ink: '#5d6d7e' };
const THEME = {
  body: '#6794a7', hi: '#79aec4', lo: '#345e6f', page: '#d4dde1', title: '#efefef', ring: '#345e6f', ringHover: '#6794a7',
  tab: '#95b3c1', tabHover: '#b4cad4', tabInk: '#0b1f2b', areas: '#95b3c1',
  floor: '#53656e', floorLine: '#4e5f68', floorTop: '#44545c', floorTopLine: '#3f4e56',
};
const STORE = 'habbo-wardrobe-mock-v5';
const DEMO = !!window.WARDROBE_DEMO;
const AREAS = [['head', 'Head'], ['face', 'Face'], ['body', 'Body'], ['legs', 'Legs'], ['feet', 'Feet']];
const CATS = [
  { id: 'hr', area: 'head', name: 'Hair', one: 'Hairstyle', none: true },
  { id: 'ha', area: 'head', name: 'Headwear', one: 'Headwear', none: true },
  { id: 'he', area: 'head', name: 'Accessories', one: 'Accessory', none: true },
  { id: 'hd', area: 'face', name: 'Face', one: 'Face' },
  { id: 'ea', area: 'face', name: 'Eyewear', one: 'Eyewear', none: true },
  { id: 'fa', area: 'face', name: 'Facewear', one: 'Facewear', none: true },
  { id: 'ch', area: 'body', name: 'Shirts', one: 'Shirt' },
  { id: 'ca', area: 'body', name: 'Neck', one: 'Neckwear', none: true },
  { id: 'lg', area: 'legs', name: 'Bottoms', one: 'Bottoms' },
  { id: 'wa', area: 'legs', name: 'Belts', one: 'Belt', none: true },
  { id: 'sh', area: 'feet', name: 'Shoes', one: 'Shoes' },
];
const catOf = id => CATS.find(c => c.id === id);
const SECTIONS = [['plates', 'Plates', 'ise_plates'], ['furni', 'Furni', 'ise_furnis'], ['actions', 'Actions', 'ise_actions'],
  ['titles', 'Titles', 'ise_titles_tab'], ['badge', 'Badge', 'tab_badge']];
const TITLES = TITLE_GROUPS.flatMap(([g, l]) => l.map(t => Object.assign({ group: g }, t)));
const EXPR_SHOP = EXPRESSIONS.filter(e => e.price), ACT_SHOP = ACTIONS.filter(a => a.price);
const VIEW0 = { tab: 'clothes', area: 'head', cat: { head: 'hr', face: 'hd', body: 'ch', legs: 'lg', feet: 'sh' }, section: 'plates',
  outfitsOpen: false, outfitPage: 0 };
const S = Object.assign(clone(VIEW0), {
  mode: 'game',
  saved: null, draft: null, owned: null, stamps: STAMPS, tokens: FISH_TOKENS, colPage: {},
  dd: null, ddDraw: null, dialog: null, editMission: false, shown: true,
});
E.inputs.mission = { value: '', max: 38 };
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function startLook() {
  return { hd: { id: 207, colors: [1014] }, hr: { id: 125, colors: [1128] }, ha: null, he: null, ea: null, fa: null,
    ch: { id: 255, colors: [1217] }, ca: null, lg: { id: 285, colors: [1217] }, wa: null, sh: null };
}
function seed() {
  S.saved = Object.assign({ look: startLook() }, clone(START));
  S.owned = {
    plates: PLATES.filter(p => p.own).map(p => p.id), furni: FURNI.filter(f => f.own).map(f => f.id),
    expressions: EXPRESSIONS.filter(e => e.own).map(e => e.id), actions: ACTIONS.filter(a => a.own).map(a => a.id),
    titles: TITLES.filter(t => t.own).map(t => t.id), clothes: [], outfitpages: [],
  };
  S.stamps = STAMPS; S.tokens = FISH_TOKENS;
  S.outfits = [startLook(), Object.assign(startLook(), { ha: { id: 9036, colors: [] } })].concat(Array(10).fill(null));
}
function save() {
  try { localStorage.setItem(STORE, JSON.stringify({ saved: S.saved, owned: S.owned, stamps: S.stamps, tokens: S.tokens, outfits: S.outfits })); } catch (e) {  }
}
function restore() {
  seed();
  try {
    const d = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (d) { S.saved = d.saved; S.owned = d.owned; S.stamps = d.stamps; S.tokens = d.tokens; if (d.outfits) S.outfits = d.outfits.concat(Array(12).fill(null)).slice(0, 12);
      S.owned.outfitpages = S.owned.outfitpages || []; }
  } catch (e) { seed(); }
  S.draft = clone(S.saved);
}
const D = () => S.draft;
const itemKey = (c, v) => !v ? null : c.id + ':' + v.id;
function itemName(k) {
  const [t, id] = k.split(':'), set = AVO.set(t, +id);
  return (set && set.name) || catOf(t).one;
}
function lookFigure(look) {
  const f = {};
  for (const c of CATS) if (look[c.id]) f[c.id] = { id: look[c.id].id, colors: look[c.id].colors };
  return f;
}
const owns = (kind, id) => S.owned[kind].includes(id);
function unpaid() {
  const d = D(), out = [];
  const add = (kind, list, id) => { const it = list.find(x => x.id === id); if (it && it.price && !owns(kind, id)) out.push([kind, it]); };
  add('plates', PLATES, d.plate); add('furni', FURNI, d.furni); add('expressions', EXPRESSIONS, d.expression);
  add('actions', ACTIONS, d.action); add('titles', TITLES, d.title);
  for (const c of CATS) {
    const k = itemKey(c, d.look[c.id]), sh = k && shopOf(c.id, d.look[c.id].id);
    if (sh && !owns('clothes', k)) out.push(['clothes', { id: k, name: itemName(k), price: sh.price, cur: sh.cur }]);
  }
  if (S.tab === 'clothes' && S.outfitsOpen && pageLocked(S.outfitPage)) out.push(['outfitpages', OUTFIT_PAGE2]);
  return out;
}
const OUTFIT_PAGE2 = { id: 'outfits2', name: 'Outfits page 02', price: 300, cur: 'stamps', desc: 'Six more spots for your outfits.' };
const pageLocked = p => p === 1 && !(S.owned.outfitpages || []).includes(OUTFIT_PAGE2.id);
function drawWardrobe() {
  E.ctx.drawImage(E.img.b_chrome, 0, 0);
  const t = 'Wardrobe', tw0 = tw(t, true), tx = (W - tw0) >> 1;
  rect(tx - 6, 5, tx + tw0 + 5, 20, THEME.body);
  text(tx, 6, t, THEME.title, { bold: true });
  hit(W - 27, 4, 17, 17, { id: 'close', onClick: cancel });
  hit(20, 0, W - 60, 22, { id: 'titlebar', cursor: 'move', onDown: (x, y, e) => startWindowDrag(e) });
  E.ctx.drawImage(S.tab === 'clothes' ? E.img.b_tabs_l : E.img.b_tabs_r, 10, TABS_Y);
  const half = (W - 28) >> 1;
  [['clothes', 'Clothes', 'tab_clothes', 17], ['stand', 'Info Stand', 'tab_stand', 17 + half + 1]].forEach(([k, label, icon, x0]) => {
    const on = S.tab === k, sp = on ? icon : icon + '_off', ix = x0 + 12;
    spr(sp, ix, TABS_Y + 31 - (sh(sp) >> 1));
    text(ix + sw(sp) + 12, TABS_Y + 28, label, on ? COL.black : THEME.tabInk, { bold: true });
    hit(x0 + 1, TABS_Y + 3, half - 9, 55, { id: 'tab:' + k, onClick: () => openTab(k) });
  });
}
function openTab(k) {
  if (S.tab !== k) dropUnpaid(S.tab);
  S.outfitsOpen = false;
  S.tab = k; S.dd = null;
  closeMission();
}
const STAND_KEY = { plates: 'plate', furni: 'furni', expressions: 'expression', actions: 'action', titles: 'title' };
function dropUnpaid(tab) {
  const d = D(), keep = S.saved;
  for (const [kind, it] of unpaid()) {
    if (kind === 'outfitpages') { if (tab === 'clothes') S.outfitPage = 0; }
    else if (kind === 'clothes' && tab === 'clothes') { const t = it.id.split(':')[0]; d.look[t] = clone(keep.look[t]); }
    else if (kind !== 'clothes' && tab === 'stand') d[STAND_KEY[kind]] = keep[STAND_KEY[kind]];
  }
}
function oneCurrency(cur) {
  const d = D(), keep = S.saved;
  for (const [kind, it] of unpaid()) {
    if ((it.cur || 'stamps') === cur) continue;
    if (kind === 'outfitpages') S.outfitPage = 0;
    else if (kind === 'clothes') { const t = it.id.split(':')[0]; d.look[t] = clone(keep.look[t]); }
    else d[STAND_KEY[kind]] = keep[STAND_KEY[kind]];
  }
}
function drawPanels() {
  E.ctx.drawImage(E.img.b_bar, 10, BAR_Y);
  subOptions();
  rrect(LP0, PANEL_Y, LP1, PANEL_B, 5, THEME.page, COL.black, 'blbr');
  blit(floorCanvas(RP1 - RP0 + 1, INSET_B - PANEL_Y + 1), RP0, PANEL_Y);
  rrect(RP0, INSET_B + 4, RP1, PANEL_B, 5, THEME.page, COL.black);
}
function floorCanvas(w, h) {
  const ck = 'floor:' + w + 'x' + h;
  if (E.cache[ck]) return E.cache[ck];
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  const hexc = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const [base, line, top, topLine] = [THEME.floor, THEME.floorLine, THEME.floorTop, THEME.floorTopLine].map(hexc);
  const d = x.createImageData(w, h), p = d.data;
  for (let yy = 0; yy < h; yy++)
    for (let xx = 0; xx < w; xx++) {
      const a = ((xx - 13 + 2 * (yy - 14)) % 28 + 28) % 28, b = ((xx - 13 - 2 * (yy - 14)) % 28 + 28) % 28;
      const on = a <= 1 || b <= 1, band = yy >= 1 && yy <= 4;
      const col = band ? (on ? topLine : top) : (on ? line : base);
      const i = (yy * w + xx) * 4;
      p[i] = col[0]; p[i + 1] = col[1]; p[i + 2] = col[2]; p[i + 3] = 255;
    }
  x.putImageData(d, 0, 0);
  const sp = spans(0, 0, w - 1, h - 1, 5, 'blbr'), isp = spans(1, 1, w - 2, h - 2, 4, 'blbr');
  x.fillStyle = '#000';
  for (let yy = 0; yy < h; yy++) {
    const [a, b] = sp[yy];
    x.clearRect(0, yy, a, 1); x.clearRect(b + 1, yy, w - b - 1, 1);
    for (let xx = a; xx <= b; xx++) if (!isp[yy] || xx < isp[yy][0] || xx > isp[yy][1]) x.fillRect(xx, yy, 1, 1);
  }
  return (E.cache[ck] = c);
}
function obox(x, y, w, h, fill) {
  const K = COL.black;
  rect(x + 3, y, x + w - 4, y, K); rect(x + 2, y + 1, x + w - 3, y + 1, K);
  rect(x + 3, y + h - 1, x + w - 4, y + h - 1, K); rect(x + 2, y + h - 2, x + w - 3, y + h - 2, K);
  rect(x + 1, y + 2, x + 2, y + 2, K); rect(x + w - 3, y + 2, x + w - 2, y + 2, K);
  rect(x + 1, y + h - 3, x + 2, y + h - 3, K); rect(x + w - 3, y + h - 3, x + w - 2, y + h - 3, K);
  rect(x, y + 3, x + 1, y + h - 4, K); rect(x + w - 2, y + 3, x + w - 1, y + h - 4, K);
  rect(x + 3, y + 2, x + w - 4, y + 2, fill); rect(x + 2, y + 3, x + w - 3, y + h - 4, fill); rect(x + 3, y + h - 3, x + w - 4, y + h - 3, fill);
}
function darken(x0, y0, x1, y1, r) {
  if (E.dry) return;
  const sp = spans(x0, y0, x1, y1, r || 0);
  E.ctx.globalCompositeOperation = 'multiply';
  for (const y in sp) rect(sp[y][0], +y, sp[y][1], +y, '#404040');
  E.ctx.globalCompositeOperation = 'source-over';
}
const darkenTile = (x, y, w, h) => darken(x + 2, y + 2, x + w - 3, y + h - 3, 1);
function chosenRing(x, y, w, h, on, hov, r, light) {
  r = r === undefined ? 5 : r;
  const ring = light ? '#ffe3a6' : THEME.ring, hover = light ? '#d9b47a' : THEME.ringHover;
  if (on) { rrect(x - 2, y - 2, x + w + 1, y + h + 1, r + 1, null, ring); rrect(x - 1, y - 1, x + w, y + h, r, null, ring); }
  else if (hov) rrect(x - 1, y - 1, x + w, y + h, r, null, hover);
}
function noneCross(cx, cy, r, c) {
  c = c || '#c8c8c8';
  for (let i = -r; i <= r; i++) {
    rect(cx + i, cy + i, cx + i + 1, cy + i, c);
    rect(cx + i, cy - i, cx + i + 1, cy - i, c);
  }
}
const NONE_ON = { fill: '#c5c5c5', ink: '#979797' };
function boxed(c, x, y, w, h, bottom) {
  if (!c) return;
  pushView(x + 3, y + 3, x + w - 4, y + h - 4, 0, 0);
  const cw = c.width, ch = c.height;
  const dy = bottom ? y + h - 5 - ch : y + ((h - ch) >> 1);
  blit(c, x + ((w - cw) >> 1), dy);
  popView();
}
function groupTitle(y, label, right) {
  rect(CX0, y, CX1, y, LINE_GREY);
  text(CX0, y + 7, label, COL.black, { bold: true });
  if (right) text(CX1, y + 7, right, COL.dim, { right: true });
  return y + 22;
}
const CUT = {};
const PILL_INS = [6, 4, 3, 2, 1, 1];
function namePill(x, y, lit) {
  const N = lit ? '#6b6b6b' : '#595959', G = COL.white;
  for (let r = 0; r < 19; r++) {
    const k = r < 6 ? r : r > 12 ? 18 - r : 6;
    const a = k < 6 ? PILL_INS[k] : 0;
    rect(x + a, y + r, x + PILL_W - 1 - a, y + r, N);
  }
  const ring = [[1, 6, 4], [2, 4, 2], [3, 3, 1], [4, 2, 1], [5, 2, 1]];
  rect(x + 6, y + 1, x + PILL_W - 7, y + 1, G); rect(x + 6, y + 17, x + PILL_W - 7, y + 17, G);
  for (const [r, a, n] of ring) {
    for (const yy of [y + r, y + 18 - r]) { rect(x + a, yy, x + a + n - 1, yy, G); rect(x + PILL_W - a - n, yy, x + PILL_W - 1 - a, yy, G); }
  }
  rect(x + 1, y + 6, x + 1, y + 12, G); rect(x + PILL_W - 2, y + 6, x + PILL_W - 2, y + 12, G);
}
function plateOver(x, y, plate) {
  if (!plate) return;
  const k = 'plate_' + plate, o = CUT[k] || [0, 0];
  spr(k, x + o[0], y + o[1]);
}
function titlePill(x, y, t, style) {
  const ins = [6, 4, 3, 2, 1, 1];
  for (let r = 0; r < 18; r++) {
    const k = r < 6 ? r : r > 11 ? 17 - r : 6, a = k < 6 ? ins[k] : 0;
    rect(x + a, y + r, x + PILL_W - 1 - a, y + r, style.fill);
  }
  if (t) text(x + (PILL_W >> 1), y + 6, t, style.ink, { center: true });
}
const titleOf = id => TITLES.find(t => t.id === id);
function pillName(x, y) {
  const nw = tw(ME), nx = x + (PILL_W >> 1) - (nw >> 1) + 6;
  spr('pill_person', nx - 14, y + 4);
  text(nx, y + 6, ME, '#eeeeee');
}
function lit(c) {
  if (c._lit) return c._lit;
  const l = document.createElement('canvas');
  l.width = c.width; l.height = c.height;
  const x = l.getContext('2d');
  x.drawImage(c, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3]) for (let k = 0; k < 3; k++) p[i + k] += (255 - p[i + k]) * 0.16;
  x.putImageData(d, 0, 0);
  return (c._lit = l);
}
const sprLit = (name, x, y, on) => { if (on) blit(lit(spriteCanvas(name)), x, y); else spr(name, x, y); };
function drawStand() {
  const d = D(), x = PILL_X, y = PILL_Y;
  const hv = k => isHover('st:' + k);
  namePill(x, y, hv('plate'));
  const f = FURNI.find(q => q.id === d.furni);
  if (f) { const k = 'furni_' + f.id; sprLit(k, x + 111 + f.at[0] - (sw(k) >> 1), y - 10 + f.at[1] - sh(k), hv('tile')); }
  else sprLit('stand_tile', x + CUT.stand_tile[0], y + CUT.stand_tile[1], hv('tile'));
  rect(x + 6, y + 1, x + PILL_W - 7, y + 1, COL.white);
  const sit = !!(f && f.sit);
  const av = AVO.render(lookFigure(d.look), { dir: d.direction, hand: d.action, gesture: d.expression, sit,
    frame: Math.floor(E.frame / 4) });
  blit(hv('habbo') ? lit(av) : av, x + 78 + (sit ? f.sit[0] : 0), y - 114 + (sit ? f.sit[1] : 0));
  pillName(x, y);
  if (d.plate) { const k = 'plate_' + d.plate, o = CUT[k] || [0, 0]; sprLit(k, x + o[0], y + o[1], hv('plate')); }
  if (d.badge) { const b = badgeSprite(d.badge); sprLit(b, x + 147 - (sw(b) >> 1), y - 73, hv('badge')); }
  const t = titleOf(d.title);
  if (t) titlePill(x, y + 20, t.name, hv('title') ? { fill: '#30302f', ink: '#7488a0' } : TITLE_STYLE);
  const by = y + (t ? 40 : 21), my = by + 3;
  rrect(x, by, x + PILL_W - 1, by + 35, 3, hv('mission') ? 'rgba(0,0,0,0.32)' : 'rgba(0,0,0,0.2)');
  if (S.editMission) {
    E.inputs.mission.onEnter = () => closeMission(true);
    field('mission', x + 2, by + 2, x + PILL_W - 3, E.inputs.mission.value, { placeholder: 'Your motto', fill: COL.white });
  } else {
    const m = d.mission || '', mw = tw(m);
    text(x + PILL_W - 3 - mw + 1, my, m, '#eeeeee');
    spr('ise_titles', x + 3, by + 2);
  }
  hit(x, by, PILL_W, 36, { id: 'st:mission', cursor: 'text', onClick: openMission });
  const go = (tab, sec) => () => { if (tab === 'clothes') openTab('clothes'); else { openTab('stand'); S.section = sec; } };
  hit(x + 66, y - 36, 92, 36, { id: 'st:tile', onClick: go('stand', 'furni') });
  hit(x + 78 + 14, y - 96, 36, 84, { id: 'st:habbo', onClick: go('clothes') });
  hit(x, y, PILL_W, 19, { id: 'st:plate', onClick: go('stand', 'plates') });
  if (t) hit(x, y + 20, PILL_W, 18, { id: 'st:title', onClick: go('stand', 'titles') });
  if (d.badge) hit(x + 128, y - 74, 40, 40, { id: 'st:badge', onClick: go('stand', 'badge') });
  return by + 36;
}
function openMission() {
  S.editMission = true;
  E.inputs.mission.value = D().mission || '';
  E.focus = 'mission';
}
function closeMission(keep) {
  if (!S.editMission) return;
  if (keep !== false) D().mission = E.inputs.mission.value.trim();
  S.editMission = false;
  if (E.focus === 'mission') E.focus = null;
}
const badgeSprite = id => (BADGES.find(b => b.id === id) || {}).sprite || 'badge_' + id;
const BOX = 40, GAP = 3;
function iconTabs() {
  const n = SECTIONS.length, w = Math.floor((IB1 - IB0 - 5) / n), x0 = IB0 + ((IB1 - IB0 + 1 - n * w) >> 1), xs = [];
  SECTIONS.forEach(([k, label, icon], i) => {
    const x = x0 + i * w, y = ITAB_Y, id = 'top:' + k, on = S.section === k, cx = x + (w >> 1);
    rrect(x, y, x + w - 1, IBY0, 4, on ? BOX_GREY : isHover(id) ? THEME.tabHover : THEME.tab, COL.black, 'tltr');
    const pic = k === 'badge' ? 'tab_badge' : icon;
    if (pic && E.sprites[pic]) spr(pic, cx - (sw(pic) >> 1), y + 4 + ((ICON_H - sh(pic)) >> 1));
    else noneCross(cx, y + 4 + (ICON_H >> 1), 9);
    text(cx, y + ITAB_H - 12, label, on ? COL.black : THEME.tabInk, { center: true, bold: on });
    hit(x, y, w, ITAB_H, { id, onClick: () => { S.section = k; closeMission(); } });
    xs.push([x, w, on]);
  });
  return xs;
}
function spriteCanvas(name) {
  const ck = 'spr:' + name;
  if (E.cache[ck]) return E.cache[ck];
  const m = E.spriteMeta[name], c = document.createElement('canvas');
  c.width = m[0]; c.height = m[1];
  c.getContext('2d').drawImage(E.sprites[name], 0, 0, m[0], m[1], 0, 0, m[0], m[1]);
  return (E.cache[ck] = c);
}
const CLOTHES_PRICE = { hr: 150, ha: 200, he: 120, ea: 120, fa: 150, ch: 250, ca: 120, lg: 200, wa: 100, sh: 150 };
const FISHING_HAT = 9040;
const SHOP_SIGS = {};
const setSig = s => JSON.stringify([s.parts, s.colorable, s.club, s.hiddenlayers]);
const STAMP_ITEMS = 2;
function buildShop(owned) {
  for (const c of CATS) {
    const sets = ((owned.locked || {})[c.id] || []).map(id => AVO.set(c.id, id)).filter(Boolean);
    const pick = sets.filter(q => q.unlockable && q.icon === 1).slice(0, STAMP_ITEMS);
    if (c.id === 'ha' && AVO.set('ha', FISHING_HAT)) pick.push(AVO.set('ha', FISHING_HAT));
    for (const q of pick) SHOP_SIGS[c.id + setSig(q)] = true;
  }
}
function shopOf(type, id) {
  const s = AVO.set(type, id);
  if (!s || !SHOP_SIGS[type + setSig(s)]) return null;
  if (type === 'ha' && id === FISHING_HAT) return { price: 250000, cur: 'fish' };
  return { price: s.newer ? 300 : CLOTHES_PRICE[type], cur: 'stamps' };
}
const OCOLORS = {};
function colourList(type) {
  const k = 'cl:' + type;
  if (OCOLORS[k]) return OCOLORS[k];
  const pal = String(AVO.fd.settypes[type].paletteid), order = OCOLORS[pal];
  const list = order ? order.map(id => AVO.colors[id]).filter(Boolean) : AVO.editorColors(type);
  return (OCOLORS[k] = list.map(c => ({ id: c.id, hex: c.hex, club: !!c.club })));
}
const pickColours = type => S.mode === 'reg' ? colourList(type).filter(c => !c.club) : colourList(type);
const wornColours = (type, v) => v ? v.colors : [pickColours(type)[0].id];
const FW = 43, FH = 41;
const BOX_LOOK = { off: ['#e6e6e6', '#fafafa'], on: ['#979797', '#c5c5c5'], locked: ['#353535', '#464646'] };
function frame(x, y, look) {
  const [ring, fill] = BOX_LOOK[look === true ? 'on' : look || 'off'];
  spr('o_frame', x, y);
  rect(x + 3, y + 2, x + FW - 4, y + 2, ring);
  rect(x + 2, y + 3, x + FW - 3, y + FH - 4, ring);
  rect(x + 3, y + FH - 3, x + FW - 4, y + FH - 3, ring);
  rect(x + 5, y + 4, x + FW - 6, y + FH - 5, fill);
}
function emptyPicture(x, y, type) { spr('o_no_' + type, x + 2, y + 2); }
const PITCH_X = FW + 4, PITCH_Y = FH + 4;
let AB0 = LP0 + 3, AX = AB0 + 5, AB1 = AX + FW - 1 + 5;
let GBX0 = AB1 + 4, GBX1 = LP1 - 4, TABS_TOP = PANEL_Y + 14, GBY0 = TABS_TOP + 16;
let PER_ROW_I = 4, ROWS_I = 5;
let TX0 = GBX0 + ((GBX1 - GBX0 + 1 - (PER_ROW_I - 1) * PITCH_X - FW) >> 1), TY0 = GBY0 + 5;
let GBY1 = TY0 + (ROWS_I - 1) * PITCH_Y + FH - 1 + 5, ABY1 = GBY1;
const IB0 = AB0, IB1 = GBX1, ITAB_Y = PANEL_Y + 6, ITAB_H = 46, IBY0 = ITAB_Y + ITAB_H, IBY1 = GBY1;
const SB_X = IB1 - 15, CX0 = IB0 + 5, CX1 = SB_X - 5, LIST_Y = IBY0 + 4;
const ICON_H = 28;
const BOX_GREY = '#efefef', LINE_GREY = '#d0d0d0';
const AREA_BOX = THEME.areas;
const MARK_AT = { o_hc: [32, 29], o_stamp: [33, 31], o_fish: [28, 27] };
function slotIcon(ic, x, y) {
  if (!ic) return;
  pushView(x + 2, y + 2, x + FW - 3, y + FH - 3, 0, 0);
  blit(ic, x + ic.ox, y + ic.oy);
  popView();
}
const unbought = (c, v) => !!(v && shopOf(c.id, v.id) && !owns('clothes', itemKey(c, v)));
const wornIcon = (c, v) => v ? AVO.icon(c.id, v.id, v.colors, { flip: true, locked: unbought(c, v) }) : null;
function areaBoxes() {
  const look = D().look;
  rrect(AB0, GBY0, AB1, ABY1, 4, AREA_BOX, COL.black);
  AREAS.forEach(([a], i) => {
    const x = AX, y = TY0 + i * PITCH_Y, id = 'area:' + a, on = S.area === a && !S.outfitsOpen;
    const shown = CATS.filter(c => c.area === a && look[c.id]).sort((p, q) => (q.id === 'ha') - (p.id === 'ha'))[0];
    frame(x, y, shown && unbought(shown, look[shown.id]) ? 'locked' : false);
    if (shown) slotIcon(wornIcon(shown, look[shown.id]), x, y);
    else emptyPicture(x, y, CATS.find(c => c.area === a).id);
    chosenRing(x, y, FW, FH, on, isHover(id));
    hit(x, y, FW, FH, { id, onClick: () => { S.area = a; S.outfitsOpen = false; closeMission(); } });
  });
}
const BAR_LOOK = { lit: '#e6ecee', in: '#b4cad4', shade: '#95b3c1' };
function subOptions() {
  if (S.tab !== 'clothes') return;
  const id = 'outfits', on = S.outfitsOpen, hv = isHover(id), cx = 17 + 12 + (sw('tab_clothes') >> 1);
  const hx = cx - (sw('hanger') >> 1), x0 = hx - 7, x1 = hx + sw('hanger') + 6, top = BAR_Y - 1, bottom = PANEL_Y;
  if (on) {
    rect(x0 + 1, top + 1, x1 - 1, top + 2, BAR_LOOK.shade);
    rect(x0 + 1, top + 3, x1 - 1, bottom - 1, BAR_LOOK.in);
  } else if (hv) rect(x0 + 1, top + 2, x1 - 1, bottom - 3, BAR_LOOK.lit);
  rect(x0, top, x0, bottom, COL.black);
  rect(x1, top, x1, bottom, COL.black);
  spr('hanger', hx, BAR_Y + 1 + (on ? 1 : 0));
  hit(x0 + 1, top + 1, x1 - x0 - 1, bottom - top - 1, { id, onClick: () => { S.outfitsOpen = !S.outfitsOpen; closeMission(); } });
}
function catTabs() {
  const cats = CATS.filter(c => c.area === S.area), cur = S.cat[S.area], y = TABS_TOP;
  let x = GBX0 + 3;
  const xs = [];
  for (const c of cats) {
    const on = c.id === cur, id = 'cat:' + c.id, w = tw(c.name, on) + 14;
    rrect(x, y, x + w, y + 16, 4, on ? '#efefef' : isHover(id) ? THEME.tabHover : THEME.tab, COL.black, 'tltr');
    text(x + 7, y + 6, c.name, on ? COL.black : THEME.tabInk, { bold: on });
    hit(x, y, w + 1, 17, { id, onClick: () => { S.cat[S.area] = c.id; } });
    xs.push([x, w, on]);
    x += w + 1;
  }
  return xs;
}
function catItems(c) {
  if (S.mode === 'reg') return regSets(c.id).map(set => ({ set, key: c.id + ':' + set.id }));
  const all = AVO.sets(c.id).map(set => ({ set, key: c.id + ':' + set.id, hc: !!set.club }));
  for (const it of all) { const sh = shopOf(c.id, it.set.id); if (sh && !owns('clothes', it.key)) it.shop = sh; }
  return all.filter(it => !it.shop).concat(all.filter(it => it.shop));
}
function drawClothes() {
  areaBoxes();
  const c = catOf(S.cat[S.area]), look = D().look, cur = look[c.id];
  const tabs = catTabs();
  rrect(GBX0, GBY0, GBX1, GBY1, 4, '#efefef', COL.black);
  for (const [x, w, on] of tabs) if (on) rect(x + 1, GBY0, x + w - 1, GBY0, '#efefef');
  const cols = wornColours(c.id, cur);
  const items = (c.none ? [null] : []).concat(catItems(c));
  const per = PER_ROW_I * ROWS_I, pages = [];
  if (items.length <= per) pages.push({ s: 0, e: items.length, prev: false, next: false });
  else {
    let at = 0;
    pages.push({ s: 0, e: per - 1, prev: false, next: true }); at = per - 1;
    while (items.length - at > per - 1) { pages.push({ s: at, e: at + per - 2, prev: true, next: true }); at += per - 2; }
    pages.push({ s: at, e: items.length, prev: true, next: false });
  }
  const pkey = 'items:' + c.id;
  if (S.colPage[pkey] === undefined) {
    const wi = items.findIndex(it => (it ? itemKey(c, cur) === it.key : !cur));
    S.colPage[pkey] = Math.max(0, pages.findIndex(p => wi >= p.s && wi < p.e));
  }
  const pg = pages[Math.min(S.colPage[pkey], pages.length - 1)];
  const at = k => [TX0 + (k % PER_ROW_I) * PITCH_X, TY0 + Math.floor(k / PER_ROW_I) * PITCH_Y];
  const arrow = (k, sprite, id, onClick) => {
    const [x, y] = at(k);
    frame(x, y, false);
    spr(sprite, x + ((FW - sw(sprite)) >> 1), y + ((FH - sh(sprite)) >> 1));
    chosenRing(x, y, FW, FH, false, isHover(id));
    hit(x, y, FW, FH, { id, onClick });
  };
  let k = 0;
  if (pg.prev) arrow(k++, 'o_page_prev', 'items:prev', () => { S.colPage[pkey]--; });
  for (let i = pg.s; i < pg.e; i++, k++) {
    const it = items[i], [x, y] = at(k), id = 'item:' + c.id + ':' + (it ? it.key : 'none');
    const on = it ? itemKey(c, cur) === it.key : !cur;
    frame(x, y, !it ? on : it.shop ? 'locked' : 'off');
    if (!it) spr('o_remove', x + ((FW - sw('o_remove')) >> 1), y + ((FH - sh('o_remove')) >> 1));
    else slotIcon(AVO.icon(c.id, it.set.id, cols, { locked: !!it.shop }), x, y);
    chosenRing(x, y, FW, FH, on, isHover(id));
    if (it) {
      const mark = it.shop ? (it.shop.cur === 'fish' ? 'o_fish' : 'o_stamp') : it.hc ? 'o_hc' : null;
      if (mark) spr(mark, x + MARK_AT[mark][0], y + MARK_AT[mark][1]);
    }
    hit(x, y, FW, FH, { id, onClick: () => {
      if (!it) { look[c.id] = null; return; }
      look[c.id] = { id: it.set.id, colors: cols.slice() };
      if (it.shop) oneCurrency(it.shop.cur);
    } });
  }
  if (pg.next) arrow(per - 1, 'o_page_next', 'items:next', () => { S.colPage[pkey]++; });
}
const CB = 25;
const CG = 4;
let PER_ROW = 6, SLOTS = 12;
function colourPages(n) {
  if (n <= SLOTS) return [{ s: 0, e: n, prev: false, next: false }];
  const pages = [{ s: 0, e: SLOTS - 1, prev: false, next: true }];
  let at = SLOTS - 1;
  while (n - at > SLOTS - 1) { pages.push({ s: at, e: at + SLOTS - 2, prev: true, next: true }); at += SLOTS - 2; }
  pages.push({ s: n - (SLOTS - 1), e: n, prev: true, next: false });
  return pages;
}
function colourPicker(y, key, list, selected, onPick) {
  const pages = colourPages(list.length);
  if (S.colPage[key] === undefined) S.colPage[key] = Math.max(0, pages.findIndex(p => selected >= p.s && selected < p.e));
  const pg = pages[Math.min(S.colPage[key], pages.length - 1)];
  const x0 = PV0 + ((PV1 - PV0 + 1 - (PER_ROW * CB + (PER_ROW - 1) * CG)) >> 1);
  const at = k => [x0 + (k % PER_ROW) * (CB + CG), y + Math.floor(k / PER_ROW) * (CB + CG)];
  const arrowBox = (k, glyphName, id, onClick) => {
    const [x, yy] = at(k);
    rect(x, yy, x + CB - 1, yy + CB - 1, COL.black);
    rect(x + 1, yy + 1, x + CB - 2, yy + CB - 2, COL.white);
    spr(glyphName, x + 7, yy + 7);
    chosenRing(x, yy, CB, CB, false, isHover(id), 1);
    hit(x, yy, CB, CB, { id, onClick });
  };
  let k = 0;
  if (pg.prev) arrowBox(k++, 'o_col_prev', 'col:prev', () => { S.colPage[key]--; });
  for (let i = pg.s; i < pg.e; i++, k++) {
    const [x, yy] = at(k), id = 'col:' + i, c = list[i];
    rect(x, yy, x + CB - 1, yy + CB - 1, COL.black);
    rect(x + 1, yy + 1, x + CB - 2, yy + CB - 2, '#' + c.hex);
    if (c.club) spr('o_hc', x + 10, yy + 9);
    chosenRing(x, yy, CB, CB, selected === i, isHover(id), 1);
    hit(x, yy, CB, CB, { id, onClick: () => onPick(i) });
  }
  if (pg.next) arrowBox(SLOTS - 1, 'o_col_next', 'col:next', () => { S.colPage[key]++; });
}
function centredBelow(t) {
  text((PV0 + PV1 + 1) >> 1, CBY0 + ((CBY1 - CBY0 + 1 - 7) >> 1), t, COL.mid, { center: true });
}
function clothesBelow(y) {
  const d = D(), c = catOf(S.cat[S.area]);
  const cur = d.look[c.id];
  if (!cur) { centredBelow('Nothing on'); return; }
  const set = AVO.set(c.id, cur.id);
  if (!set || !set.colorable) { centredBelow('This one has its own colours'); return; }
  const list = pickColours(c.id);
  colourPicker(BELOW_Y, 'col:' + c.id, list, list.findIndex(q => q.id === cur.colors[0]), i => { cur.colors = [list[i].id]; });
}
const RADIO = ['...###...', '.##...##.', '.#.....#.', '#.......#', '#.......#', '#.......#', '.#.....#.', '.##...##.', '...###...'];
function radio(id, x, y, on, label, onClick) {
  RADIO.forEach((row, j) => {
    const a = row.indexOf('#'), b = row.lastIndexOf('#');
    if (b - a > 1) rect(x + a + 1, y + j, x + b - 1, y + j, COL.white);
    for (let i = 0; i < row.length; i++) if (row[i] === '#') rect(x + i, y + j, x + i, y + j, COL.black);
  });
  if (on) rect(x + 3, y + 3, x + 5, y + 5, COL.black);
  text(x + 14, y + 1, label, COL.black);
  hit(x - 2, y - 2, 17 + tw(label), 13, { id, onClick });
}
function drawStandTab() {
  const tabs = iconTabs();
  rrect(IB0, IBY0, IB1, IBY1, 4, BOX_GREY, COL.black);
  for (const [x, w, on] of tabs) if (on) rect(x + 1, IBY0, x + w - 2, IBY0, BOX_GREY);
  scrollArea('stand:' + S.section, IB0 + 1, LIST_Y, SB_X - 2, IBY1 - 3, S.listH || 200, () => {
    const y0 = LIST_Y + 2;
    const y = S.section === 'plates' ? listPlates(y0) : S.section === 'furni' ? listFurni(y0)
      : S.section === 'actions' ? listActions(y0) : S.section === 'titles' ? listTitles(y0) : listBadges(y0);
    S.listH = y - LIST_Y + 4;
  }, [SB_X, LIST_Y, IBY1 - 3]);
}
const pick = (key, id) => { D()[key] = id; S.info = { key, id }; oneCurrency('stamps'); };
function listPlates(y) {
  const row = (p, yy) => {
    const id = 'plate:' + (p ? p.id : 'none'), on = (D().plate || null) === (p ? p.id : null), h = 40;
    const px = CX0 + ((CX1 - CX0 + 1 - PILL_W) >> 1);
    namePill(px, yy + 15);
    pillName(px, yy + 15);
    if (p) plateOver(px, yy + 15, p.id);
    if (p && p.price && !owns('plates', p.id)) darken(CX0, yy, CX1, yy + h - 1, 5);
    chosenRing(CX0, yy, CX1 - CX0 + 1, h, on, isHover(id));
    hit(CX0, yy, CX1 - CX0 + 1, h, { id, onClick: () => pick('plate', p ? p.id : null) });
    return yy + h + 5;
  };
  y = row(null, y);
  PLATES.filter(p => owns('plates', p.id)).forEach(p => { y = row(p, y); });
  const shop = PLATES.filter(p => !owns('plates', p.id));
  if (shop.length) { y = groupTitle(y + 2, 'Shop'); shop.forEach(p => { y = row(p, y); }); }
  return y;
}
function listFurni(y) {
  const FW = 104, FH = 92;
  const grid = (list, yy, withNone) => {
    const tiles = (withNone ? [null] : []).concat(list);
    tiles.forEach((f, i) => {
      const x = CX0 + ((CX1 - CX0 + 1 - 2 * FW - 4) >> 1) + (i % 2) * (FW + 4), ty = yy + Math.floor(i / 2) * (FH + 4);
      const id = 'furni:' + (f ? f.id : 'none'), on = (D().furni || null) === (f ? f.id : null);
      obox(x, ty, FW, FH, !f && on ? NONE_ON.fill : COL.white);
      if (f) boxed(spriteCanvas('furni_' + f.id), x, ty, FW, FH, true); else noneCross(x + 52, ty + 46, 16, on ? NONE_ON.ink : null);
      if (f && !owns('furni', f.id)) darkenTile(x, ty, FW, FH);
      chosenRing(x, ty, FW, FH, on, isHover(id));
      hit(x, ty, FW, FH, { id, onClick: () => pick('furni', f ? f.id : null) });
    });
    return yy + Math.ceil(tiles.length / 2) * (FH + 4) + 2;
  };
  y = grid(FURNI.filter(f => owns('furni', f.id)), y, true);
  const shop = FURNI.filter(f => !owns('furni', f.id));
  if (shop.length) { y = groupTitle(y, 'Shop'); y = grid(shop, y, false); }
  return y;
}
const TALL_W = 50, TALL_H = 92;
function actionTile(kind, it, x, y) {
  const d = D(), fig = lookFigure(d.look);
  const key = kind === 'expr' ? 'expression' : kind === 'act' ? 'action' : 'direction';
  const val = kind === 'dir' ? it : it.id, id = 'act:' + kind + ':' + val, on = d[key] === val;
  const w = kind === 'expr' ? BOX : TALL_W, h = kind === 'expr' ? BOX : TALL_H;
  obox(x, y, w, h, COL.white);
  const av = kind === 'expr' ? AVO.head(fig, it.id, 4)
    : AVO.render(fig, { dir: kind === 'dir' ? it : 4, hand: kind === 'act' ? it.id : d.action, gesture: d.expression,
      frame: Math.floor(E.frame / 4) });
  boxed(trimmed(av), x, y, w, h, kind !== 'expr');
  const kindOf = kind === 'expr' ? 'expressions' : 'actions';
  if (kind !== 'dir' && it.price && !owns(kindOf, it.id)) darkenTile(x, y, w, h);
  chosenRing(x, y, w, h, on, isHover(id));
  hit(x, y, w, h, { id, onClick: () => pick(key, val) });
}
function trimmed(c) {
  if (!c._trim) c._trim = AVO.trim(c);
  return c._trim;
}
function listActions(y) {
  const sub = (label, yy) => { text(CX0, yy, label, COL.black); return yy + 13; };
  const row = (kind, list, yy) => {
    const per = kind === 'expr' ? 5 : 4, w = kind === 'expr' ? BOX : TALL_W, h = kind === 'expr' ? BOX : TALL_H;
    const gap = kind === 'expr' ? GAP : 4;
    list.forEach((it, i) => actionTile(kind, it, CX0 + (i % per) * (w + gap), yy + Math.floor(i / per) * (h + gap)));
    return yy + Math.ceil(list.length / per) * (h + gap) + 6;
  };
  y = row('expr', EXPRESSIONS.filter(e => owns('expressions', e.id)), sub('Expressions', y + 1));
  y = row('act', ACTIONS.filter(a => owns('actions', a.id)), sub('Actions', y));
  y = row('dir', DIRECTIONS, sub('Directions', y));
  const se = EXPRESSIONS.filter(e => !owns('expressions', e.id)), sa = ACTIONS.filter(a => !owns('actions', a.id));
  if (se.length || sa.length) {
    y = groupTitle(y - 2, 'Shop');
    if (se.length) y = row('expr', se, sub('Expressions', y));
    if (sa.length) y = row('act', sa, sub('Actions', y));
  }
  return y;
}
function listTitles(y) {
  const style = TITLE_STYLE;
  const row = (t, yy) => {
    const id = 'title:' + (t ? t.id : 'none'), on = (D().title || null) === (t ? t.id : null);
    const locked = t && t.need && !owns('titles', t.id), px = CX0 + ((CX1 - CX0 + 1 - PILL_W) >> 1);
    if (t) {
      titlePill(px, yy, t.name, locked ? { fill: '#bdbdbd', ink: '#7a7a7a' } : style);
      if (locked) spr('lock_bell', CX1 - 10, yy + 6);
    } else {
      titlePill(px, yy, '', { fill: on ? NONE_ON.fill : COL.page, ink: COL.page });
      rrect(px, yy, px + PILL_W - 1, yy + 17, 8, null, on ? NONE_ON.ink : '#c8c8c8');
      text(px + (PILL_W >> 1), yy + 6, 'No title', on ? NONE_ON.ink : COL.mid, { center: true });
    }
    if (t && t.price && !owns('titles', t.id)) {
      darken(CX0, yy - 2, CX1, yy + 19, 5);
      text(px + (PILL_W >> 1), yy + 6, t.name, style.ink, { center: true });
    }
    const looking = locked && S.info && S.info.key === 'title' && S.info.id === t.id;
    chosenRing(px, yy, PILL_W, 18, on, isHover(id) || looking, 8);
    hit(CX0, yy - 1, CX1 - CX0 + 1, 20, { id, onClick: () => {
      if (locked) { S.info = { key: 'title', id: t.id }; return; }
      pick('title', t ? t.id : null);
    } });
    return yy + 23;
  };
  y = row(null, y + 2);
  for (const [g, list] of TITLE_GROUPS) {
    if (g === 'In the Shop') continue;
    y = groupTitle(y, g);
    list.forEach(t => { y = row(t, y); });
  }
  const shop = TITLES.filter(t => t.price && !owns('titles', t.id)), bought = TITLES.filter(t => t.price && owns('titles', t.id));
  if (bought.length) { y = groupTitle(y, 'Bought'); bought.forEach(t => { y = row(t, y); }); }
  if (shop.length) { y = groupTitle(y, 'Shop'); shop.forEach(t => { y = row(t, y); }); }
  return y;
}
function listBadges(y) {
  const BW = 50, all = [null].concat(BADGES);
  all.forEach((b, i) => {
    const x = CX0 + ((CX1 - CX0 + 1 - 4 * BW - 12) >> 1) + (i % 4) * (BW + 4), ty = y + Math.floor(i / 4) * (BW + 4);
    const id = 'badge:' + (b ? b.id : 'none'), on = (D().badge || null) === (b ? b.id : null);
    obox(x, ty, BW, BW, !b && on ? NONE_ON.fill : COL.white);
    if (b) boxed(spriteCanvas(badgeSprite(b.id)), x, ty, BW, BW); else noneCross(x + 25, ty + 25, 10, on ? NONE_ON.ink : null);
    chosenRing(x, ty, BW, BW, on, isHover(id));
    hit(x, ty, BW, BW, { id, onClick: () => pick('badge', b ? b.id : null) });
  });
  return y + Math.ceil(all.length / 4) * (BW + 4);
}
function stamps(x, y, n, color, right, cur) {
  const fish = cur === 'fish', icon = fish ? 'o_fish' : 'o_stamp', t = n + (fish ? ' Fishing Tokens' : ' Stamps');
  const w = sw(icon) + 5 + tw(t), x0 = right ? x - w + 1 : x;
  spr(icon, x0, y + 4 - (sh(icon) >> 1) - 1);
  text(x0 + sw(icon) + 5, y, t, color);
  return w;
}
const wallet = cur => cur === 'fish' ? S.tokens : S.stamps;
function totals(due) {
  const t = {};
  for (const [, it] of due) t[it.cur || 'stamps'] = (t[it.cur || 'stamps'] || 0) + it.price;
  return t;
}
function standBelow(y) {
  const sec = S.section, d = D();
  let it = null, kind = null;
  if (sec === 'plates') { it = PLATES.find(p => p.id === d.plate); kind = 'plates'; }
  else if (sec === 'furni') { it = FURNI.find(f => f.id === d.furni); kind = 'furni'; }
  else if (sec === 'badge') it = BADGES.find(b => b.id === d.badge);
  else if (sec === 'titles') { it = titleOf(S.info && S.info.key === 'title' ? S.info.id : d.title); kind = 'titles'; }
  else if (sec === 'actions') {
    const k = S.info && ['expression', 'action'].includes(S.info.key) ? S.info.key : 'action';
    it = (k === 'expression' ? EXPRESSIONS : ACTIONS).find(a => a.id === d[k]);
    kind = k === 'expression' ? 'expressions' : 'actions';
  }
  if (!it) {
    const none = { plates: 'No plate', furni: 'No furni', badge: 'Your badge is hidden', titles: 'No title', actions: '' }[sec];
    if (none) centredBelow(none);
    return;
  }
  text(PV0 + 4, y, fit(it.name, PV1 - PV0 - 8, true), COL.black, { bold: true });
  y += 12;
  const locked = kind === 'titles' && it.need && !owns('titles', it.id);
  const lines = wrap(locked ? it.need : it.desc || '', PV1 - PV0 - 8).slice(0, 2);
  lines.forEach((l, i) => text(PV0 + 4, y + i * 11, l, COL.dim));
  y += lines.length * 11 + 3;
  if (locked) { spr('lock_bell', PV0 + 4, y + 1); text(PV0 + 14, y + 1, 'Not earned yet', COL.mid); }
}
function origButton(id, x, y, label, opt) {
  const w = opt.w, K = COL.black, G = '#bdbdbd', sh = opt.page ? G : '#345e6f', down = !opt.dim && isPress(id), r = x + w - 1;
  for (let j = 0; j < 17; j++) {
    const a = j === 0 || j === 16 ? 2 : j === 1 || j === 15 ? 1 : 0, yy = y + j;
    if (j === 0 || j === 16) rect(x + a, yy, r - a, yy, K);
    else {
      rect(x + a, yy, r - a, yy, K);
      rect(x + a + 1, yy, r - a - 1, yy, j === 15 && !down ? G : down ? COL.pressed : COL.page);
      if (!down) rect(r - a - 1, yy, r - a - 1, yy, G);
    }
  }
  if (!down) { rect(x + 1, y + 14, x + 1, y + 14, G); rect(r - 2, y + 14, r - 2, y + 14, G);
    rect(r - 1, y + 14, r - 1, y + 14, COL.mid); rect(r - 2, y + 15, r - 2, y + 15, COL.mid); }
  rect(r + 1, y + 3, r + 1, y + 14, sh);
  rect(x, y + 15, x, y + 15, sh); rect(r, y + 15, r + 1, y + 15, sh);
  rect(x + 1, y + 16, x + 1, y + 16, sh); rect(r - 1, y + 16, r, y + 16, sh);
  rect(x + 2, y + 17, r - 1, y + 17, sh);
  const tx = x + (opt.tx === undefined ? (w - tw(label, true) + 1) >> 1 : opt.tx), d = down ? 1 : 0;
  text(tx + d, y + 5 + d, label, opt.dim ? COL.mid : K, { bold: true });
  if (!opt.dim && opt.onClick) hit(x, y, w, 18, { id, onClick: opt.onClick });
}
function okButton(id, x, y, label, onClick) {
  const w = Math.max(tw(label, true) + 24, 42);
  origButton(id, x, y, label, { w, onClick });
  return w;
}
function drawPanel() {
  const by = BOX_B + 8;
  origButton('cancel', 24, by, 'Cancel', { w: tw('Cancel', true) + 16, onClick: cancel });
  const due = unpaid(), tot = totals(due);
  const label = due.length ? 'Buy' : 'OK', w = Math.max(tw(label, true) + 24, 42);
  okButton('ok', RP1 - 2 - w, by, label, !due.length ? commit : DEMO ? () => { if (buy(due, tot)) commit(); }
    : () => { S.dialog = { kind: 'buy', due, tot }; });
  let rx = RP1 - 2 - w - 10;
  for (const cur of Object.keys(tot)) rx -= stamps(rx, by + 4, tot[cur], wallet(cur) >= tot[cur] ? COL.white : '#ffa090', true, cur) + 12;
}
function buy(due, tot) {
  const curs = Object.keys(tot);
  if (!curs.every(c => wallet(c) >= tot[c])) return false;
  for (const [kind, it] of due) if (!S.owned[kind].includes(it.id)) S.owned[kind].push(it.id);
  for (const c of curs) { if (c === 'fish') S.tokens -= tot.fish; else S.stamps -= tot[c]; }
  return true;
}
function commit() {
  closeMission(true);
  S.saved = clone(S.draft);
  save();
  if (!DEMO) setOpen(false);
}
function cancel() {
  if (DEMO) return;
  closeMission(false);
  S.draft = clone(S.saved);
  S.dialog = null;
  resetView();
  setOpen(false);
}
function resetView() {
  Object.assign(S, clone(VIEW0), { colPage: {}, info: null, dd: null });
  for (const k of Object.keys(SCROLL)) delete SCROLL[k];
}
function dialogWindow(w, h, title) {
  const x0 = Math.floor((W - w) / 2), y0 = Math.max(4, Math.floor((H - h) / 2) - 6), x1 = x0 + w - 1, y1 = y0 + h - 1;
  hit(0, 0, W, H, { id: 'modal' });
  rrect(x0 + 2, y0 + 10, x1 - 2, y1, 5, THEME.body, COL.black);
  rect(x0 + 3, y0 + 22, x0 + 4, y1 - 5, THEME.hi);
  rect(x1 - 4, y0 + 22, x1 - 3, y1 - 5, THEME.lo);
  titleStrip(x0, y0, x1, title, 'dlg:close', () => { S.dialog = null; });
  rrect(x0 + 8, y0 + 27, x1 - 8, y1 - 7, 4, THEME.page, COL.black);
  return { x0: x0 + 8, y0: y0 + 27, x1: x1 - 8, y1: y1 - 7 };
}
function titleStrip(x0, y0, x1, title, closeId, onClose) {
  rrect(x0, y0, x1, y0 + 21, 6, THEME.body, COL.black, 'tltr');
  rect(x0 + 4, y0 + 2, x1 - 4, y0 + 2, THEME.hi);
  const tw0 = tw(title, true), tx0 = Math.floor((x0 + x1 - tw0) / 2);
  for (let yy = y0 + 5; yy <= y0 + 19; yy += 2)
    for (let xx = x0 + 5; xx <= x1 - 5; xx += 2)
      if ((xx < tx0 - 6 || xx > tx0 + tw0 + 5) && xx < x1 - 24) rect(xx, yy, xx, yy, THEME.title);
  text(tx0, y0 + 8, title, THEME.title, { bold: true });
  E.ctx.drawImage(E.img.b_chrome, W - 25, 6, 13, 13, x1 - 18, y0 + 6, 13, 13);
  hit(x1 - 20, y0 + 4, 15, 15, { id: closeId, onClick: onClose });
}
const OUTFIT_SLOTS = 6, OT_PER = 3, OT_W = 47, OT_H = 58, OT_AH = 17;
const sameLook = (a, b) => JSON.stringify(lookFigure(a)) === JSON.stringify(lookFigure(b));
const smallHabbo = look => trimmed(AVO.render(lookFigure(look), { dir: 4, size: 'sh' }));
function emptyFigure() {
  const k = 'outfit:empty';
  if (E.cache[k]) return E.cache[k];
  const src = smallHabbo(startLook());
  const c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  const x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = '#e2e2e2';
  x.fillRect(0, 0, c.width, c.height);
  return (E.cache[k] = c);
}
function arrowBoxAt(id, x, y, w, h, glyph, onClick, light) {
  rrect(x, y, x + w - 1, y + h - 1, 3, onClick ? COL.white : '#f4f4f4', COL.black);
  if (!onClick) E.ctx.globalAlpha = 0.3;
  spr(glyph, x + ((w - sw(glyph)) >> 1), y + ((h - sh(glyph)) >> 1));
  E.ctx.globalAlpha = 1;
  if (onClick) { chosenRing(x, y, w, h, false, isHover(id), 3, light); hit(x, y, w, h, { id, onClick }); }
}
const INSIDE = { ink: '#ffe3a6', fill: '#7e4b27', dark: '#1f1209', grain: '#734424', rail: ['#000000', '#c4c4c4', '#8a8a8a', '#000000'] };
function outfitTabs() {
  let x = GBX0 + 3;
  const y = TABS_TOP, xs = [];
  [['01', 0], ['02', 1]].forEach(([label, p]) => {
    const on = S.outfitPage === p, id = 'opage:' + p, locked = pageLocked(p);
    const w = tw(label, on) + 14, fill = locked ? INSIDE.dark : INSIDE.fill;
    rrect(x, y, x + w, y + 16, 4, on ? fill : isHover(id) ? THEME.tabHover : THEME.tab, COL.black, 'tltr');
    text(x + 7, y + 6, label, on ? INSIDE.ink : THEME.tabInk, { bold: on });
    hit(x, y, w + 1, 17, { id, onClick: () => { S.outfitPage = p; if (pageLocked(p)) oneCurrency('stamps'); } });
    xs.push([x, w, on, fill]);
    x += w + 1;
  });
  return xs;
}
function drawOutfitsPage() {
  const x0 = GBX0, y0 = GBY0, x1 = GBX1, y1 = GBY1;
  const tabs = outfitTabs(), page = S.outfitPage, locked = pageLocked(page);
  rrect(x0, y0, x1, y1, 4, INSIDE.fill, COL.black);
  for (const gx of [x0 + 9, x0 + 67, x0 + 128, x1 - 24]) rect(gx, y0 + 4, gx, y1 - 4, INSIDE.grain);
  text((x0 + x1 - tw('Outfits', true)) >> 1, y0 + 6, 'Outfits', INSIDE.ink, { bold: true });
  const hangH = sh('hanger'), rowH = 2 + hangH + OT_H + 3 + OT_AH, rows = Math.ceil(OUTFIT_SLOTS / OT_PER), gy = 10;
  const gx = 18, gw = OT_PER * OT_W + (OT_PER - 1) * gx, top = y0 + 18;
  const ox = x0 + ((x1 - x0 + 1 - gw) >> 1), oy = top + ((y1 - 4 - top + 1 - (rows * rowH + (rows - 1) * gy)) >> 1);
  const aw = (OT_W - 1) >> 1;
  for (let r = 0; r < rows; r++) {
    const ry = oy + r * (rowH + gy) + 2;
    INSIDE.rail.forEach((c, i) => rect(x0 + 6, ry + i, x1 - 6, ry + i, c));
    for (const bx of [x0 + 5, x1 - 8]) rect(bx, ry - 1, bx + 3, ry + 4, COL.black);
  }
  for (let i = 0; i < OUTFIT_SLOTS; i++) {
    const r = Math.floor(i / OT_PER), ry = oy + r * (rowH + gy) + 2, slot = page * OUTFIT_SLOTS + i, o = S.outfits[slot];
    const x = ox + (i % OT_PER) * (OT_W + gx), hx = x + ((OT_W - sw('hanger')) >> 1), hy = ry - 2, y = hy + hangH - 1;
    obox(x, y, OT_W, OT_H, COL.white);
    boxed(o ? smallHabbo(o) : emptyFigure(), x, y, OT_W, OT_H, true);
    chosenRing(x, y, OT_W, OT_H, !!(o && sameLook(o, D().look)), false, 5, true);
    spr('hanger', hx, hy);
    const ay = y + OT_H + 3;
    arrowBoxAt('outfit:save:' + slot, x, ay, aw, OT_AH, 'arrow_up',
      locked ? null : () => { S.outfits[slot] = clone(D().look); save(); }, true);
    arrowBoxAt('outfit:wear:' + slot, x + OT_W - aw, ay, aw, OT_AH, 'arrow_down',
      o && !locked ? () => { D().look = Object.assign(startLook(), clone(o)); } : null, true);
  }
  if (locked) darken(x0 + 1, y0, x1 - 1, y1 - 1, 3);
  for (const [x, w, on, fill] of tabs) if (on) rect(x + 1, y0, x + w - 1, y0, fill);
}
function outfitsBelow(y) {
  if (pageLocked(S.outfitPage)) {
    text(PV0 + 4, y - 8, OUTFIT_PAGE2.name, COL.black, { bold: true });
    text(PV0 + 4, y + 4, OUTFIT_PAGE2.desc, COL.dim);
    return;
  }
  const a = 'Saves your look there', b = 'Puts that outfit on';
  const x = PV0 + ((PV1 - PV0 + 1 - 15 - Math.max(tw(a), tw(b))) >> 1);
  y = CBY0 + ((CBY1 - CBY0 + 1 - 24) >> 1) - 2;
  spr('arrow_up', x, y + 3);
  text(x + 15, y + 2, a, COL.black);
  spr('arrow_down', x, y + 20);
  text(x + 15, y + 19, b, COL.black);
}
function drawDialog() {
  const d = S.dialog;
  if (!d) return;
  E.regions = [];
  if (d.kind === 'buy') {
    const curs = Object.keys(d.tot), enough = curs.every(c => wallet(c) >= d.tot[c]);
    const h = 104 + d.due.length * 12 + curs.length * 12;
    const b = dialogWindow(300, h, 'Shop');
    spr(curs.includes('fish') && !curs.includes('stamps') ? 'o_fish' : 'stamp', b.x0 + 12, b.y0 + 10);
    text(b.x0 + 44, b.y0 + 12, enough ? 'Buy these?' : 'You do not have enough', COL.black, { bold: true });
    d.due.forEach(([, it], i) => {
      text(b.x0 + 44, b.y0 + 26 + i * 12, fit(it.name, 120), COL.dim);
      text(b.x1 - 10, b.y0 + 26 + i * 12, it.price + (it.cur === 'fish' ? ' Fishing Tokens' : ' Stamps'), COL.dim, { right: true });
    });
    curs.forEach((c, i) => text(b.x0 + 44, b.y0 + 32 + (d.due.length + i) * 12,
      'You have ' + wallet(c) + (c === 'fish' ? ' Fishing Tokens.' : ' Stamps.'), wallet(c) >= d.tot[c] ? COL.black : COL.red));
    origButton('dlg:cancel', b.x1 - 128, b.y1 - 24, 'Cancel', { w: 60, page: true, onClick: () => { S.dialog = null; } });
    origButton('dlg:ok', b.x1 - 62, b.y1 - 24, 'Buy', { w: 52, page: true, dim: !enough, onClick: () => {
      buy(d.due, d.tot);
      S.dialog = null;
      commit();
    } });
  }
}
let dragWin = null;
function startWindowDrag(e) {
  if (!e || e.clientX === undefined) return;
  const box = document.getElementById('win'), st = document.getElementById('stage').getBoundingClientRect();
  const b = box.getBoundingClientRect(), left = b.left - st.left, top = b.top - st.top;
  box.style.left = left + 'px';
  box.style.top = top + 'px';
  dragWin = { x: e.clientX - left, y: e.clientY - top };
}
window.addEventListener('mousemove', e => {
  if (!dragWin) return;
  const box = document.getElementById('win');
  box.style.left = (e.clientX - dragWin.x) + 'px';
  box.style.top = Math.max(0, e.clientY - dragWin.y) + 'px';
});
window.addEventListener('mouseup', () => { dragWin = null; });
const RW = 304, RH = 405;
const RG = { x0: 11, x1: 291, nameY: 33, nameB: 98, box0: 71, box1: 287, colY0: 305, colY1: 365, pv0: 217, pv1: 283 };
const REG_LOOK = { hr: [165, 0], hd: [180, 0], ch: [210, 3], lg: [270, 5], sh: [290, 2] };
E.inputs.name = { value: '', max: 15 };
function regSets(type) {
  const k = 'reg:' + type;
  return E.cache[k] || (E.cache[k] = AVO.sets(type).filter(s => !s.club && !s.unlockable && !s.newer && !SHOP_SIGS[type + setSig(s)]));
}
function lookOf(pick) {
  const l = {};
  for (const c of CATS) l[c.id] = pick(c) || null;
  return l;
}
function randomLook(g) {
  const any = a => a[Math.floor(Math.random() * a.length)];
  g = g || any(['M', 'F']);
  return lookOf(c => {
    if (!['hr', 'hd', 'ch', 'lg', 'sh'].includes(c.id)) return null;
    const mine = new Set(AVO.sets(c.id, true).filter(s => s.gender === g || s.gender === 'U').map(setSig));
    return { id: any(regSets(c.id).filter(s => mine.has(setSig(s)))).id, colors: [any(colourList(c.id).filter(q => !q.club)).id] };
  });
}
const regStart = () => lookOf(c => {
  const p = REG_LOOK[c.id];
  return p && { id: p[0], colors: [colourList(c.id).filter(q => !q.club)[p[1]].id] };
});
function bigField(id, x, y, w, value) {
  const ctx = E.ctx;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(2, 2);
  capBox(0, 0, w / 2 - 1, 17, COL.page);
  ctx.beginPath(); ctx.rect(4, 1, w / 2 - 8, 15); ctx.clip();
  const n = tw(value), room = w / 2 - 11, off = Math.min(0, room - n);
  if (value) text(6 + off, 5, value, COL.black);
  ctx.restore();
  if (E.focus === id && E.caretOn) rect(x + 12 + (n + off) * 2, y + 8, x + 12 + (n + off) * 2, y + 25, COL.black);
  hit(x, y, w, 34, { id: 'input:' + id, cursor: 'text', onClick: () => { E.focus = id; } });
}
const KEEP = ['draft', 'area', 'cat', 'colPage', 'tab', 'outfitsOpen'];
const PARKED = {};
function setMode(m) {
  if (S.mode === m) return;
  closeMission(true);
  E.focus = null; S.dialog = null; S.dd = null;
  PARKED[S.mode] = {};
  for (const k of KEEP) PARKED[S.mode][k] = S[k];
  if (!PARKED[m]) {
    PARKED[m] = Object.assign(clone(VIEW0), { colPage: {}, draft: { look: regStart() } });
  }
  for (const k of KEEP) S[k] = PARKED[m][k];
  S.mode = m;
  const reg = m === 'reg';
  [NAV_W, NAV_H] = reg ? [RW, RH] : [W, H];
  AB0 = reg ? 14 : LP0 + 3; AX = AB0 + 5; AB1 = AX + FW - 1 + 5;
  GBX0 = reg ? RG.box0 : AB1 + 4; GBX1 = reg ? RG.box1 : LP1 - 4;
  TABS_TOP = reg ? 101 : PANEL_Y + 14; GBY0 = TABS_TOP + 16;
  PER_ROW_I = reg ? 3 : 4; ROWS_I = reg ? 4 : 5;
  TX0 = reg ? GBX0 + 5 : GBX0 + ((GBX1 - GBX0 + 1 - (PER_ROW_I - 1) * PITCH_X - FW) >> 1); TY0 = GBY0 + 5;
  GBY1 = TY0 + (ROWS_I - 1) * PITCH_Y + FH - 1 + 5; ABY1 = reg ? RG.colY1 : GBY1;
  PV0 = reg ? RG.box0 : RP0; PV1 = reg ? RG.box1 : RP1;
  PER_ROW = reg ? 7 : 6; SLOTS = PER_ROW * 2;
  CBY0 = reg ? RG.colY0 : INSET_B + 4; CBY1 = reg ? RG.colY1 : PANEL_B; BELOW_Y = CBY0 + ((CBY1 - CBY0 + 1 - 2 * CB - CG) >> 1);
  E.cv.width = NAV_W; E.cv.height = NAV_H;
  E.ctx.imageSmoothingEnabled = false;
  if (window.onMode) window.onMode(m);
}
function drawRegistration() {
  E.ctx.drawImage(E.img.r_chrome, 0, 0);
  hit(20, 0, RW - 60, 22, { id: 'titlebar', cursor: 'move', onDown: (x, y, e) => startWindowDrag(e) });
  rrect(19, RG.nameY, 283, RG.nameB, 5, '#cccccc', COL.black);
  const l1 = 'Now make your Habbo! First, a name: up to', l2 = '15 letters and numbers, no spaces.';
  const lx = 19 + ((265 - tw(l1)) >> 1);
  text(lx, RG.nameY + 7, l1, COL.black);
  text(lx, RG.nameY + 17, l2, COL.black);
  const nm = E.inputs.name;
  nm.value = nm.value.replace(/[^A-Za-z0-9]/g, '');
  bigField('name', 54, RG.nameY + 27, 194, nm.value);
  areaBoxes();
  drawClothes();
  rrect(RG.box0, RG.colY0, RG.box1, RG.colY1, 4, THEME.page, COL.black);
  clothesBelow(BELOW_Y);
  const { pv0, pv1 } = RG, cx = (pv0 + pv1 + 1) >> 1, by = GBY1 - 22;
  for (let y = TY0 + 7; y + 18 < by; y += 43) rect(pv0, y, pv1, y + 18, '#bdbdbd');
  blit(AVO.render(lookFigure(D().look), { dir: 4 }), cx - 32, TY0 + 18);
  origButton('random', cx - 27, by + 2, 'Random', { w: 54, tx: 6, page: true, onClick: () => {
    S.draft.look = randomLook();
    S.colPage = {};
  } });
  origButton('back', 11, 376, 'Back', { w: 48, tx: 11, onClick: () => {} });
  text((RW >> 1) - 3, 381, '3/6', THEME.title, { center: true, bold: true });
  origButton('next', 245, 376, 'Next', { w: 47, tx: 11, onClick: () => {} });
}
function setOpen(v) {
  S.shown = v;
  if (v) S.draft = clone(S.saved);
  document.getElementById('win').style.display = v ? 'block' : 'none';
  document.body.classList.toggle('closed', !v);
}
function render() {
  S.ddDraw = null;
  if (S.mode === 'reg') { drawRegistration(); return; }
  drawWardrobe();
  drawPanels();
  drawStand();
  if (S.tab === 'clothes' && S.outfitsOpen) { areaBoxes(); drawOutfitsPage(); outfitsBelow(BELOW_Y + 8); }
  else if (S.tab === 'clothes') { drawClothes(); clothesBelow(BELOW_Y); }
  else { drawStandTab(); standBelow(BELOW_Y); }
  drawPanel();
  if (S.ddDraw && !S.dialog) S.ddDraw();
  drawDialog();
}
E.onKey = e => {
  if (e.key === 'Escape') {
    if (S.dialog) { S.dialog = null; return true; }
    if (S.editMission) { closeMission(false); return true; }
  }
  return false;
};
window.HD = {
  S, E, SCROLL, setOpen, setMode,
  reset() { setMode('game'); delete PARKED.reg; E.inputs.name.value = ''; localStorage.removeItem(STORE); seed(); S.draft = clone(S.saved); },
  click(x, y) {
    const r = regionAt(x, y, q => q.onClick || q.onDrag);
    if (r && r.onDown) r.onDown(x, y, {});
    E.focus = r && (r.id || '').startsWith('input:') ? r.id.slice(6) : null;
    if (S.editMission && !(r && r.id === 'input:mission')) closeMission(true);
    if (r && r.onClick) r.onClick(x - r.x0, y, {});
    return r ? r.id : null;
  },
  type(s) { const f = E.inputs[E.focus]; if (f) f.value += s; },
  key(k) { window.dispatchEvent(new KeyboardEvent('keydown', { key: k })); },
  wheel(x, y, d) { const r = regionAt(x, y, q => q.scroll); if (r) scrollBy(r.scroll, d, r.max); },
  hover(x, y) { E.mouse = { x, y, in: true }; },
};
async function runSteps(steps) {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (const st of steps.split(';').filter(Boolean)) {
    const [op, arg] = [st[0], st.slice(2)];
    const n = arg.split(',').map(Number);
    if (op === 'c') HD.click(n[0], n[1]);
    else if (op === 't') HD.type(decodeURIComponent(arg));
    else if (op === 'k') HD.key(arg);
    else if (op === 'w') HD.wheel(n[0], n[1], n[2]);
    else if (op === 'h') HD.hover(n[0], n[1]);
    else if (op === 'p') await wait(n[0]);
    else if (op === 'R') HD.reset();
    else if (op === 'M') setMode(arg);
    else if (op === 'O') setOpen(true);
    else if (op === 'L') for (const kv of arg.split(',')) {
      const [k, v] = kv.split('=');
      D().look[k] = v === '0' ? null : { id: +v, colors: wornColours(k, D().look[k]).slice() };
    }
    else if (op === 'V') D().direction = +arg;
    E.redraw();
    await wait(120);
    E.redraw();
  }
  document.body.dataset.done = '1';
}
async function boot() {
  await Promise.all([loadAssets(['b_chrome', 'b_tabs_l', 'b_tabs_r', 'b_bar', 'r_chrome']), AVO.load(),
    fetch('assets/ocolors.json').then(r => r.json()).then(c => Object.assign(OCOLORS, c)),
    fetch('assets/cuts.json').then(r => r.json()).then(c => Object.assign(CUT, c))]);
  buildShop(await fetch('assets/oowned.json').then(r => r.json()));
  restore();
  attach(document.getElementById('cv'), render);
  document.getElementById('cv').addEventListener('mousedown', () => {
    if (S.editMission && E.focus !== 'mission') closeMission(true);
  });
  if (window.onReady) window.onReady(HD);
  const m = location.hash.match(/steps=([^&]*)/);
  if (m) setTimeout(() => { HD.reset(); E.redraw(); runSteps(m[1]); }, 300);
}
boot().catch(reportError);
