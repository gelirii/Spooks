'use strict';
// Hand-drawn pixel sprites and a tiny set of landscape drawing primitives.
const Art = (() => {
  const { sin, cos, round, ceil, min, max, floor, abs, PI } = Math;
  function rng(n) {
    return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  function canvas(w, h) {
    let el = document.createElement('canvas');
    el.width = round(w);
    el.height = round(h);
    return el;
  }
  function paint(c) {
    function box(x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(round(x), round(y), max(1, round(w)), max(1, round(h)));
    }
    function line(x, y, a, b, col, w = 1) {
      let dx = a - x,
        dy = b - y,
        k = ceil(max(1, abs(dx), abs(dy)));
      c.fillStyle = col;
      for (let p = 0; p <= k; p++) c.fillRect(round(x + (dx * p) / k), round(y + (dy * p) / k), w, w);
    }
    function circle(x, y, r, col, ry = r) {
      for (let a = -floor(ry); a <= ry; a++) {
        let dx = round(r * Math.sqrt(1 - (a * a) / (ry * ry || 1)));
        box(x - dx, y + a, 2 * dx + 1, 1, col);
      }
    }
    function poly(points, col) {
      let ys = points.map((p) => p[1]);
      for (let y = ceil(min(...ys)); y <= max(...ys); y++) {
        let xs = [];
        for (let j = 0; j < points.length; j++) {
          const [a, b] = points[j],
            [d, e] = points[(j + 1) % points.length];
          if ((b <= y && e > y) || (e <= y && b > y)) xs.push(a + ((y - b) / (e - b)) * (d - a));
        }
        xs.sort((a, b) => a - b);
        for (let j = 0; j + 1 < xs.length; j += 2) box(xs[j], y, xs[j + 1] - xs[j], 1, col);
      }
    }
    function gradient(y, h, stops) {
      let g = c.createLinearGradient(0, y, 0, y + h);
      for (let [p, v] of stops) g.addColorStop(p, v);
      return g;
    }
    function star(x, y, r, col) {
      box(x - r, y, 2 * r + 1, 1, col);
      box(x, y - r, 1, 2 * r + 1, col);
      if (r > 2) box(x - 1, y - 1, 3, 3, col);
    }
    return { box, line, circle, poly, gradient, star };
  }
  function title(el) {
    let W = el.clientWidth,
      H = el.clientHeight;
    if (!W || !H) return;
    let narrow = W / H < 1.05,
      unit = min(1, 590 / H, 910 / W),
      w = (el.width = round(W * unit)),
      h = (el.height = round(H * unit));
    const c = el.getContext('2d'),
      { box, line, circle, poly, gradient, star } = paint(c),
      r = rng(17279),
      x = w / 2;
    let y = round(h * (narrow ? 0.61 : 0.59)),
      sun = round(h * (narrow ? 0.145 : 0.136)),
      u = min(w / 270, h / 515);
    const col = (a) => a[floor(r() * a.length)];
    box(
      0,
      0,
      w,
      y,
      gradient(0, y, [
        [0, '#101332'],
        [0.33, '#293268'],
        [0.6, '#725591'],
        [0.8, '#df7796'],
        [0.92, '#ffb578'],
        [1, '#ffdc94'],
      ]),
    );
    let glow = c.createRadialGradient(x, y, 0, x, y, w * 0.45);
    glow.addColorStop(0, '#fffeb1ae');
    glow.addColorStop(1, '#ff936400');
    box(0, 0, w, y, glow);
    for (let n = 0; n < round((w * h) / 720); n++) {
      let px = r() * w,
        py = r() ** 1.4 * y * 0.72;
      c.globalAlpha = (0.25 + 0.74 * r()) * (1 - py / y);
      if (n % 14 === 0) star(px, py, r() > 0.8 ? 2 : 1, '#ffeab7');
      else box(px, py, 1, 1, '#fffdf1');
    }
    c.globalAlpha = 1;
    for (let side of [-1, 1]) {
      // Bands of clouds with stepped highlights and coral undersides.
      for (let j = 0; j < 5; j++) {
        let bottom = round(y * (0.31 + j * 0.15 + r() * 0.06)),
          span = (0.13 + 0.045 * j + r() * 0.1) * w,
          level = bottom / y;
        let colors =
          level < 0.5
            ? ['#27336b', '#41447e', '#64518c']
            : level < 0.72
              ? ['#4e437c', '#88568e', '#b06496']
              : ['#875386', '#d66b91', '#ffab85'];
        for (let t = 0; t < 17; t++) {
          let q = t / 17,
            px = x + side * (x - span * q),
            size = u * (1 - q * 0.76) * (21 + 32 * r());
          circle(px, bottom - 1 - size * 0.34, size, colors[2], size * 0.59);
          circle(px + side * 2, bottom - size * 0.28, size, colors[1], size * 0.59);
          circle(px + side * 3, bottom - size * 0.23, size, colors[0], size * 0.47);
        }
        for (let q = 0; q < 28; q++) {
          let f = r(),
            p = x + side * (x - f * span * 1.1),
            ww = r() * span * 0.63;
          box(side === -1 ? p - ww : p, bottom + r() * 8, ww, 1 + floor(r() * 2), col(colors));
        }
      }
    }
    for (let k = 0; k < 4; k++) {
      let px = r() * w * 0.6 + w * 0.2,
        py = y * (0.79 + r() * 0.18);
      box(px, py, 15 + r() * 47, 1, '#ffd094');
      box(px + 12, py - 2, 5 + r() * 21, 1, '#ffb27e');
    }
    // Sun disc, distant hills in four planes and their settlement lights.
    let sr = round(29 * u);
    circle(x, y - 5, sr, '#ffdc94');
    circle(x, y - 4, sr - 3, '#fff7bb');
    for (let j = 0; j < 5; j++) box(x - sr, y - j * 4, sr * 2, 1, '#ffbf7d');
    for (let l = 0; l < 4; l++) {
      const colour = ['#aa6187', '#794b81', '#534375', '#31345e'][l];
      for (let k = 0; k < w; k++) {
        let f = k / w,
          v = abs(f - 0.5) * 2;
        let ridge =
          sin(f * 18 + 2 * l) +
          0.55 * sin(f * 42 + 0.75 * l) +
          0.39 * cos(f * 88 + 2 * l) +
          0.13 * sin(f * 181) +
          r() * 0.24;
        let rise = round((v * (92 - l * 7) - l * 13 + ridge * 9 - 2) * u);
        if (rise > 0) {
          box(k, y - rise, 1, rise, colour);
          if (l > 1 && r() > 0.44) box(k, y - rise - r() * 4, 1, 6, colour);
        }
      }
    }
    box(
      0,
      y,
      w,
      h - y,
      gradient(y, h - y, [
        [0, '#b6658b'],
        [0.1, '#885484'],
        [0.37, '#493f77'],
        [0.73, '#212955'],
        [1, '#131e46'],
      ]),
    );
    for (let j = 0; j < w * h * 0.011; j++) {
      let t = r(),
        a = r() * w,
        b = y + (h - y) * t * t;
      const light = abs(a - x) < w * (0.17 + t * 0.21) * r() * (1 - 0.52 * t);
      c.globalAlpha = 0.13 + 0.66 * r();
      box(
        a,
        b,
        1 + r() * w * 0.043,
        1 + floor(t * r() * 2),
        light ? col(['#ffc57b', '#ff977a', '#ffe499']) : col(['#b976a5', '#e78e9c', '#332e60']),
      );
    }
    c.globalAlpha = 1;
    function fir(a, b, size, shadow, hi) {
      const left = a - x;
      box(a - size * 0.028, b - size, size * 0.062, size, shadow);
      for (let j = 0; j < 8; j++) {
        let f = 0.2 + j * 0.091,
          hh = b - size + size * f,
          ww = size * f * (0.165 + r() * 0.104);
        poly(
          [
            [a, hh - 0.205 * size],
            [a - ww, hh + 0.05 * size],
            [a - ww * 0.28, hh],
            [a, hh + size * 0.06],
            [a + ww, hh + size * 0.025],
          ],
          shadow,
        );
        line(a, hh - 0.17 * size, a - Math.sign(left) * ww, hh + size * 0.024, hi);
      }
    }
    function rock(side, depth, end, width, height) {
      const top = y + depth * height * 0.25 - height * 0.43,
        bottom = top + height;
      let c1 = depth === 1 ? '#383560' : '#161e40',
        c2 = depth === 1 ? '#524072' : '#29315b',
        c3 = depth === 1 ? '#77507d' : '#444378';
      let start = end + side * width;
      for (let j = 0; j < width; j++) {
        let f = j / width,
          px = start - side * j,
          ty = top + Math.sin(f * 9 + depth) * height * 0.04 + f * f * height * 0.24;
        let by = bottom - height * 0.13 * abs(sin(f * 5)) + height * 0.12 * r();
        box(px, ty, 1, by - ty, c1);
        box(px, ty, 1, height * 0.076, c3);
        if (j % 5 === 0) box(px, ty + height * 0.07, r() * 5, r() * height * 0.64, col([c2, c3, c1]));
        if (j % 3 === 0) box(px, ty - 1 - r() * 2, 4, 3, col(['#b67273', '#60517d', '#c57b76']));
        if (j % 4 === 0 && f < 0.93) fir(px, ty + 2, round((0.07 + r() * 0.32) * height), c1, c3);
      }
      for (let j = 0; j < 21; j++) {
        let q = r(),
          yy = bottom + q * height * 0.36;
        box(end + side * r() * width, yy, r() * width * 0.52, 1, c2);
      }
      for (let j = 0; j < 62; j++) {
        let px = start - side * r() * width,
          yy = bottom - height * r() * 0.22;
        box(px, yy, r() * 15 + 1, 1, '#ffb28b9e');
      }
      if (side === 1 && depth === 1) {
        const a = end + side * 0.27 * width;
        const y0 = top + 0.096 * height;
        for (let t = 0; t < height * 0.83; t++) {
          let b = t / height;
          box(a - 2 * b + r(), y0 + t, 7 * u + 3 * b, 1, col(['#9188bf', '#8779ad', '#7376ae']));
          box(a + 2, y0 + t, 2 + 2 * r(), 1, '#cdc0d9');
        }
        for (let k = 0; k < 16; k++)
          circle(a + 10 * u * (r() - 0.35), bottom - 5 + r() * 5, 2 + r() * 4, '#b5a1ce', 1 + r() * 2);
      }
      for (let n = 0; n < 14; n++)
        box(end + side * r() * width, top + height * (0.1 + r() * 0.11), 1 + r(), 1 + r(), '#ffd88f');
    }
    for (let side of [-1, 1]) {
      let span = w * (narrow ? 0.225 : 0.292);
      let end = x + side * (x - span);
      rock(side, 1, end, span + 5, u * (side < 0 ? 87 : 114));
      // An ancient terraced sanctuary built into the left cliffs.
      if (side < 0) {
        let a = end - span * 0.35,
          b = y - u * 5;
        for (let j = 0; j < 4; j++)
          box(a - (17 - j * 3) * u, b - u * (j * 5 + 4), u * (34 - j * 6), 6 * u, '#34305d');
        for (let j = -1; j <= 1; j++) box(a + (j * 6 - 1) * u, b - u * 31, 2 * u, 13 * u, '#34305d');
        poly(
          [
            [a - u * 11, b - u * 30],
            [a, b - u * 37],
            [a + u * 11, b - u * 30],
          ],
          '#34305d',
        );
        star(a, b - 39 * u, 2, '#ffda81');
      }
    }
    // Two banks close the frame. Keep a channel of uninterrupted light.
    for (let side of [-1, 1]) {
      for (let l = 0; l < 2; l++) {
        for (let j = 0; j < w * (narrow ? 0.52 : 0.47); j++) {
          let f = j / (w * (narrow ? 0.52 : 0.47)),
            px = side < 0 ? j : w - j,
            py = h * (0.688 + 0.335 * f ** 0.7 + l * 0.092) + sin(f * 11) * 7;
          let col = l ? '#101730' : '#20244c';
          box(px, py, 1, h - py + 10, col);
          if (j % 6 === 0)
            fir(
              px,
              py + 11,
              u * (1 - f) * (0.4 + r()) * (l ? 101 : 84) + 6,
              col,
              l ? '#20234b' : '#403668',
            );
          if (j % 4 === 0) circle(px, py + 10, r() * 10, col);
        }
      }
    }
    for (let i = 0; i < 8; i++) {
      let a = x + (i < 4 ? -1 : 1) * (w * (0.17 + r() * 0.18)),
        b = y * (0.72 + r() * 0.14),
        size = u * (1.6 + r() * 2);
      line(a - size, b - 1, a, b + 1, '#403960');
      line(a, b + 1, a + size, b - 2, '#403960');
    }
    for (let i = 0; i < 150; i++) {
      let p = r() ** 2 * 0.37 * w,
        b = h * (0.8 + r() * 0.22);
      box(r() > 0.5 ? p : w - p, b, 1, 1, col(['#ffad70', '#ffe594', '#d69594', '#5b5080']));
    }
  }
  const sprites = {
    fir: [
      '....k....',
      '....h....',
      '...hgd...',
      '..hhggd..',
      '...hgd...',
      '..hggdd..',
      '.hhgggdd.',
      '..hggdd..',
      '.hggddgd.',
      'hhgggdddd',
      '..ddddd..',
      '...btb...',
      '...btb...',
    ],
    wood: [
      '...hhh...',
      '.hhhlhgg.',
      'hhhlhhggd',
      'hhghggggd',
      'hgghgggdd',
      '.gggdddd.',
      '..ddbdd..',
      '....t....',
      '...btb...',
    ],
    hut: [
      '.....b.....',
      '....bwb....',
      '...blllb...',
      '..bllwwdb..',
      '.bllwwdddb.',
      'bllwdddbddb',
      '.wllbdbddw.',
      '.wllbdbddw.',
      'bbbbbbbbbbb',
    ],
    house: [
      '.....k......',
      '...hhb......',
      '..hhoorrkk..',
      '.hhoorrrrkk.',
      'hhoorrrrrrrk',
      'kolwllkddbbk',
      '.wlbdlkwfbbk',
      '.wlbdlkddbbk',
      '.wlbdlkwfbbk',
      '.bbkkbkkkkkk',
    ],
    tower: [
      '...kk....',
      '...kf....',
      '...kw....',
      '..kwlk...',
      '..kwlk...',
      '.kgdddk..',
      '.kwlwlk..',
      '.kllldk..',
      '.kwkwlk..',
      '.kllldk..',
      '.kwkwlk..',
      '.kllldk..',
      '.kwkwlk..',
      'kkkkkkkk.',
    ],
    city: [
      '.....i...',
      '....ik...',
      '...iiik..',
      '...iwfk..',
      '.kiiiik..',
      '.ikfffk..',
      'kiiidiikk',
      'kiwikifdk',
      'kiwikkidk',
      'kiwfkkifk',
      'kiwikkidk',
      'kbiikkibk',
      'kkkkkkkkk',
    ],
    rocket: [
      '...r...',
      '..rwr..',
      '..wwd..',
      '..cfd..',
      '..iwk..',
      '..wwd..',
      '.rwwdr.',
      '.rwidr.',
      'rrwwdrr',
      'k.kbk.k',
      '..fof..',
      '...f...',
    ],
    fox: [
      '..r..r.....',
      '.rkrrk..ww.',
      '.oorrk..wo.',
      'wlfrroorro.',
      '.wwroorrrr.',
      '...wrrroo..',
      '...k..k.k..',
    ],
    deer: [
      '.b...b....',
      '..b.b.....',
      '..oob....w',
      'wofob...ow',
      '..lobooood',
      '..booooddb',
      '...b.b..b.',
      '...b....b.',
    ],
    hare: ['..w.w...', '..wlw...', '.wwwd...', '.kwllll.', 'wwlllldw', '..wdddb.'],
    villager: ['.kkk.', '.klb.', '..w..', '.rrb.', 'lrrbl', '.d.d.'],
    shrine: [
      '.....f.....',
      '....fwf....',
      '.....l.....',
      '...llwlk...',
      '..lkkklbk..',
      '.lkkfkkllk.',
      'kkklwlkkkkk',
      '.w.bb.bb.l.',
      '.w.bf.bb.l.',
      '.w.bb.bb.l.',
      'lllllllllld',
      'wlllllllldd',
    ],
    fish: ['..k....', '..kw...', '..klw..', '..kllw.', '..klllw', 'bbbbbbb', '.ddddd.'],
  };
  const palette = {
    k: '#29243a',
    b: '#573743',
    t: '#95543c',
    h: '#beda55',
    g: '#4eac58',
    d: '#205655',
    f: '#ffe375',
    w: '#fff4ca',
    l: '#dfad70',
    o: '#ff9f32',
    r: '#c54e30',
    i: '#7792a3',
    c: '#3e6d83',
  };
  const cache = {};
  function sprite(key, scheme = 0) {
    const id = key + '-' + scheme;
    if (cache[id]) return cache[id];
    const a = sprites[key],
      el = canvas(a[0].length, a.length),
      ctx = el.getContext('2d');
    let pal = { ...palette };
    if (key === 'villager') pal.r = ['#c84333', '#3f7295', '#efb847', '#8f5391', '#537454'][scheme % 5];
    if (key === 'house' || key === 'hut') {
      pal.h = '#ff9953';
      pal.d = '#8c584d';
    }
    if (key === 'fox') {
      pal.f = '#282540';
      pal.r = '#c44420';
      pal.o = '#ff8221';
    }
    if (key === 'wood' || key === 'fir') {
      if (scheme === 1) Object.assign(pal, { h: '#76be64', g: '#348653', d: '#124448' });
      if (scheme === 2) Object.assign(pal, { h: '#f4c94e', g: '#cd8037', d: '#984235' });
      if (scheme === 3) Object.assign(pal, { h: '#f4ffed', g: '#9cceb8', d: '#2c7474' });
    }
    a.forEach((line, y) => {
      for (let x = 0; x < line.length; x++) {
        let k = line[x];
        if (pal[k]) {
          ctx.fillStyle = pal[k];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    });
    cache[id] = el;
    return el;
  }
  function draw(c, key, x, y, scale = 1, scheme = 0, flip = false) {
    let a = sprite(key, scheme);
    c.save();
    c.translate(round(x), round(y));
    if (flip) c.scale(-1, 1);
    c.drawImage(
      a,
      -round((a.width * scale) / 2),
      -round(a.height * scale),
      round(a.width * scale),
      round(a.height * scale),
    );
    c.restore();
  }
  return { paint, canvas, rng, title, sprite, draw };
})();
