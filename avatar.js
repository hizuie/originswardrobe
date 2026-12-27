'use strict';

const AVO = {
  atlas: null,
  idx: {},
  fd: null,
  cache: {},
  colors: {},
  setsById: {},
  typeOfSet: {},
  FLIP: [0, 1, 2, 3, 2, 1, 0, 7],

  base:
    document.currentScript && document.currentScript.src ? new URL('.', document.currentScript.src).href : '',
};

AVO.loadImage = src =>
  new Promise((ok, fail) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = fail;
    im.src = src;
  });

AVO.load = async function (base) {
  if (base !== undefined) AVO.base = base;
  const [idx, fd, im] = await Promise.all([
    fetch(AVO.base + 'assets/oavatar.json?v=b975ee08').then(r => r.json()),
    fetch(AVO.base + 'assets/ofigure.json?v=b975ee08').then(r => r.json()),
    AVO.loadImage(AVO.base + 'assets/oavatar.png?v=b975ee08'),
  ]);
  AVO.idx = idx;
  AVO.fd = fd;
  AVO.atlas = im;
  AVO.cache = {};
  for (const [pid, list] of Object.entries(fd.palettes))
    for (const c of list) AVO.colors[c.id] = Object.assign({ palette: +pid }, c);
  for (const [type, list] of Object.entries(fd.sets)) {
    AVO.setsById[type] = {};
    for (const s of list) {
      AVO.setsById[type][s.id] = s;
      AVO.typeOfSet[s.id] = type;
    }
  }
  const ps = fd.partsets;
  AVO.PARTS = ps.parts;
  AVO.FLIPPART = ps.flip;
  AVO.SUB = ps.active;
  AVO.EDITOR_ORDER = fd.draworder.std['2'];
};

AVO.sets = function (type, all) {
  const k = 'sets:' + type + (all ? ':all' : '');
  if (AVO.cache[k]) return AVO.cache[k];
  const seen = new Set();
  return (AVO.cache[k] = (AVO.fd.sets[type] || []).filter(s => {
    if (!s.selectable) return false;
    if (all) return true;
    const sig = JSON.stringify([s.parts, s.colorable, s.club, s.hiddenlayers]);
    if (seen.has(sig)) return false;
    seen.add(sig);
    return true;
  }));
};
AVO.set = (type, id) => (AVO.setsById[type] || {})[id] || null;

AVO.palette = function (type, all) {
  const k = 'pal:' + type + (all ? ':all' : '');
  if (AVO.cache[k]) return AVO.cache[k];
  const st = AVO.fd.settypes[type];
  const list = st ? AVO.fd.palettes[st.paletteid] || [] : [];
  return (AVO.cache[k] = all ? list : list.filter(c => c.selectable));
};

AVO.editorColors = function (type, club) {
  club = club === undefined ? true : !!club;
  const k = 'epal:' + type + ':' + club;
  if (AVO.cache[k]) return AVO.cache[k];
  return (AVO.cache[k] = AVO.palette(type)
    .filter(c => club || !c.club)
    .sort((a, b) => a.pos - b.pos));
};

AVO.color = id => (AVO.colors[id] ? '#' + AVO.colors[id].hex.toUpperCase() : '#EEEEEE');

AVO.parts = function (figure) {
  const list = [],
    hidden = {};
  for (const [type, pick] of Object.entries(figure || {})) {
    if (!pick) continue;
    const set = AVO.set(type, pick.id);
    if (!set) continue;
    const cols = pick.colors && pick.colors.length ? pick.colors : [1];
    for (const p of set.parts) {
      const colorable = set.colorable && p.colorable;
      const cid =
        cols[Math.max(1, p.colorindex) - 1] !== undefined ? cols[Math.max(1, p.colorindex) - 1] : cols[0];
      list.push({ type: p.type, model: String(p.id), color: colorable ? AVO.color(cid) : '#EEEEEE' });
    }
    hidden[type] = set.hiddenlayers || [];
  }

  const ordered = AVO.PARTS.slice()
    .reverse()
    .filter(t => hidden[t])
    .map(t => [t, hidden[t]]);
  for (let i = 0; i < ordered.length; i++) {
    for (const h of ordered[i][1]) {
      for (let k = list.length - 1; k >= 0; k--) if (list[k].type === h) list.splice(k, 1);
      const j = ordered.findIndex(o => o[0] === h);
      if (j > i) ordered.splice(j, 1);
    }
  }

  for (const [t, r] of Object.entries(AVO.fd.partsets.remove))
    if (list.some(e => e.type === t)) {
      const k = list.findIndex(e => e.type === r);
      if (k >= 0) list.splice(k, 1);
    }
  return list;
};

AVO.tinted = function (name, color) {
  const key = name + '|' + (color || '');
  if (AVO.cache[key] !== undefined) return AVO.cache[key];
  const e = AVO.idx[name];
  if (!e) return (AVO.cache[key] = null);
  const c = document.createElement('canvas');
  c.width = e[2];
  c.height = e[3];
  const x = c.getContext('2d');
  x.drawImage(AVO.atlas, e[0], e[1], e[2], e[3], 0, 0, e[2], e[3]);
  if (color) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
    const d = x.getImageData(0, 0, e[2], e[3]),
      p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      if (r < 255) p[i] = (p[i] * r) >> 8;
      if (g < 255) p[i + 1] = (p[i + 1] * g) >> 8;
      if (b < 255) p[i + 2] = (p[i + 2] * b) >> 8;
    }
    x.putImageData(d, 0, 0);
  }
  return (AVO.cache[key] = { c, regX: e[4], regY: e[5] });
};

AVO.cap = function (hex) {
  const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return v[0] + v[1] + v[2] > 238 * 3 ? '#EEEEEE' : hex.toUpperCase();
};

AVO.order = function (dir, sit, lhUp, rhUp) {
  const D = AVO.fd.draworder,
    has = k => D[k] && D[k][dir];
  let k = 'std';
  if (sit && has('sit')) k = 'sit';
  if (lhUp && has(k === 'std' ? 'lh-up' : k + '.lh-up')) k = k === 'std' ? 'lh-up' : k + '.lh-up';
  if (rhUp && has(k === 'std' ? 'rh-up' : k + '.rh-up')) k = k === 'std' ? 'rh-up' : k + '.rh-up';
  return D[k][dir];
};

AVO.member = function (part, model, dir, act, frame, size) {
  const sz = size || 'h',
    tdir = AVO.FLIP[dir];
  let d = tdir,
    p = part,
    flip = dir !== tdir;
  const fp = AVO.FLIPPART[part];
  if (fp) {
    if (AVO.idx[sz + '_' + act + '_' + part + '_' + model + '_' + dir + '_' + frame]) {
      d = dir;
      flip = false;
    } else if (dir !== tdir) p = fp;
  }
  return { name: sz + '_' + act + '_' + p + '_' + model + '_' + d + '_' + frame, flip };
};

AVO.render = function (figure, opt) {
  const ck = 'r:' + JSON.stringify([figure, opt]);
  if (AVO.cache[ck]) return AVO.cache[ck];
  return (AVO.cache[ck] = AVO.renderNow(figure, opt || {}));
};
AVO.renderNow = function (figure, opt) {
  const dir = opt.dir === undefined ? 2 : opt.dir,
    headDir = opt.headDir === undefined ? dir : opt.headDir;
  const small = opt.size === 'sh',
    sz = small ? 'sh' : 'h',
    CW = small ? 32 : 64,
    CH = small ? 82 : 116,
    AY = small ? 54 : 98;
  if (small) opt = { dir: opt.dir, headDir: opt.headDir, parts: opt.parts, size: 'sh' };
  const counter = opt.frame || 0,
    hand = opt.hand || 'std',
    S = AVO.SUB;
  const carry = hand === 'crr' || hand === 'drk',
    wave = hand === 'wav';
  const gesture = opt.gesture && opt.gesture !== 'std' ? opt.gesture : null;

  const action = {};
  if (opt.sit) for (const p of S.sit) action[p] = 'sit';
  if (gesture) for (const p of S.gesture) action[p] = gesture;
  if (opt.talk) for (const p of S.speak) action[p] = 'spk';
  if (wave) for (const p of S.handLeft) action[p] = 'wav';
  if (carry) for (const p of S.handRight) action[p] = hand;

  const layers = {};
  for (const e of AVO.parts(figure)) (layers[e.type] = layers[e.type] || []).push(e);
  layers.ri = carry ? [{ type: 'ri', model: String(opt.item || 1), color: null }] : [];
  delete layers.li;
  const c = document.createElement('canvas');
  c.width = CW;
  c.height = CH;
  const x = c.getContext('2d');
  let item = false;
  for (const part of AVO.order(dir, !!opt.sit, wave, hand === 'drk')) {
    if (!layers[part] || (opt.parts && !opt.parts.includes(part))) continue;
    let pdir = S.head.includes(part) ? headDir : dir;
    let act = action[part] || 'std';
    const anim = AVO.fd.animation[act] && AVO.fd.animation[act][part];
    let frame = anim ? anim[counter % anim.length] : 0;

    let dy = part === 'ey' && opt.talk && counter % 2 === 0 ? -1 : 0;

    const dn = opt.dance !== undefined && AVO.fd.dance[part];
    if (dn) {
      const i = opt.dance % dn.act.length;
      act = dn.act[i];
      frame = dn.frm[i];
      dy = dn.OffY[i];
      pdir = (dir + dn.OffD[i] + 8) % 8;
    }
    for (const l of layers[part]) {
      const m = AVO.member(part, l.model, pdir, act, frame, sz);
      const ink41 = part !== 'ey' && part !== 'ri' && part !== 'li';
      const t = AVO.tinted(m.name, ink41 ? AVO.cap(l.color || '#EEEEEE') : null);
      if (!t) continue;
      const w = t.c.width;
      if (part === 'ri') item = true;
      if (m.flip) {
        x.save();
        x.translate(CW + t.regX - w + 1 + w - (small ? 2 : 0), AY - t.regY + dy);
        x.scale(-1, 1);
        x.drawImage(t.c, 0, 0);
        x.restore();
      } else x.drawImage(t.c, -t.regX - 1, AY - t.regY + dy);
    }
  }

  if (item) {
    const d = x.getImageData(0, 0, CW, CH),
      p = d.data;
    for (let i = 0; i < p.length; i += 4)
      if (p[i] === 255 && p[i + 1] === 255 && p[i + 2] === 255) p[i + 3] = 0;
    x.putImageData(d, 0, 0);
  }
  return c;
};

AVO.head = (figure, gesture, dir) => AVO.render(figure, { dir, gesture, parts: AVO.SUB.head });

AVO.icon = function (type, id, colors, opt) {
  opt = opt || {};
  const key =
    'icon:' +
    type +
    ':' +
    id +
    ':' +
    JSON.stringify(colors || []) +
    (opt.flip ? ':f' : '') +
    (opt.locked ? ':l' + opt.locked : '');
  if (AVO.cache[key] !== undefined) return AVO.cache[key];
  const set = AVO.set(type, id);
  if (!set) return (AVO.cache[key] = null);
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 102;
  const x = c.getContext('2d');
  for (const t of AVO.EDITOR_ORDER)
    for (const p of set.parts) {
      if (p.type !== t || (type === 'hd' && !['hd', 'fc', 'ey'].includes(p.type))) continue;
      let color = '#FFFFFF';
      if (set.colorable && p.colorable && p.type !== 'ey' && colors && colors.length) {
        const ci = colors[Math.max(1, p.colorindex) - 1];
        color = AVO.color(ci !== undefined ? ci : colors[0]);
      }
      if (color.toUpperCase() === '#FFFFFF' && set.colorable && p.colorable) color = '#FEFEFE';
      if (opt.locked) color = opt.locked === true ? '#404040' : opt.locked;
      const m = AVO.tinted('h_std_' + p.type + '_' + p.id + '_2_0', color);
      if (m) x.drawImage(m.c, -m.regX, 102 - m.regY - 10);
    }

  const d = x.getImageData(0, 0, 64, 102),
    px = d.data;
  for (let i = 0; i < px.length; i += 4)
    if (px[i] === 255 && px[i + 1] === 255 && px[i + 2] === 255) px[i + 3] = 0;
  x.putImageData(d, 0, 0);
  let t = AVO.trim(c);
  if (t === c) return (AVO.cache[key] = null);
  if (opt.flip) t = AVO.mirror(t);
  const w = t.width,
    h = t.height;
  const out = document.createElement('canvas');
  out.width = Math.min(w, 43);
  out.height = Math.min(h, 41);
  out.getContext('2d').drawImage(t, 0, 0);
  out.ox = 21 - Math.floor(w / 2);
  out.oy = 20 - Math.floor(h / 2);
  return (AVO.cache[key] = out);
};

AVO.mirror = function (c) {
  const m = document.createElement('canvas');
  m.width = c.width;
  m.height = c.height;
  const x = m.getContext('2d');
  x.translate(c.width, 0);
  x.scale(-1, 1);
  x.drawImage(c, 0, 0);
  return m;
};

AVO.trim = function (c) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width,
    y0 = c.height,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if (d[(y * c.width + x) * 4 + 3]) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  if (x1 < 0) return c;
  const t = document.createElement('canvas');
  t.width = x1 - x0 + 1;
  t.height = y1 - y0 + 1;
  t.getContext('2d').drawImage(c, x0, y0, t.width, t.height, 0, 0, t.width, t.height);
  return t;
};
