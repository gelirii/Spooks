// A deterministic coastal panorama. Redraw the landscape only on resize.
// Horizon, lights, wires and the radio tower are laid out to suit the viewport.
(() => {
  const base = document.getElementById('land'),
    layer = document.getElementById('weather');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const c = base.getContext('2d', { alpha: false }),
    fx = layer.getContext('2d');
  const { PI, cos, sin, floor, round, min, max, abs, pow } = Math;
  let seed,
    w,
    h,
    pole,
    yTop,
    size,
    horizon,
    moon,
    lantern,
    last = 0,
    spray = [];
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const noise = new Float32Array(65536);
  seed = 86;
  for (let j = 0; j < noise.length; j++) noise[j] = rand();
  const at = (x, y) => noise[(x & 255) + ((y & 255) << 8)];
  function sample(x, y) {
    let X = floor(x),
      Y = floor(y),
      u = x - X,
      v = y - Y;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    return (
      (1 - v) * (at(X, Y) * (1 - u) + at(X + 1, Y) * u) +
      v * (at(X, Y + 1) * (1 - u) + at(X + 1, Y + 1) * u)
    );
  }
  function fb(x, y) {
    return (
      0.44 * sample(x, y) +
      0.25 * sample(2 * x, 2 * y) +
      0.16 * sample(x * 4, y * 4) +
      0.1 * sample(8 * x, 8 * y) +
      0.05 * sample(x * 16, y * 16)
    );
  }
  function fill(col, x, y, a, b) {
    c.fillStyle = col;
    c.fillRect(round(x), round(y), max(1, round(a)), max(1, round(b)));
  }
  function line(col, width, ...a) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
    c.stroke();
  }
  function shape(col, ...a) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
    c.closePath();
    c.fill();
  }
  function gradient(top, bottom, steps) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    for (const [p, col] of steps) g.addColorStop(p, col);
    return g;
  }
  function glow(cx, cy, r, col, ctx = c) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, col + 'd0');
    g.addColorStop(0.28, col + '52');
    g.addColorStop(1, col + '00');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  }
  function sky(tall) {
    const Y = horizon;
    const skyColours = [
      [0, '#081826'],
      [0.27, '#20374b'],
      [0.48, '#46566b'],
      [0.67, '#a77170'],
      [0.85, '#f18a60'],
      [0.99, '#ffb869'],
      [1, '#ffbe83'],
    ];
    fill(gradient(0, Y, skyColours), 0, 0, w, Y);
    for (let i = 0; i < (w * h) / 950; i++) {
      let y = rand() * Y * 0.7,
        x = rand() * w;
      c.globalAlpha = (0.25 + rand() * 0.72) * (1 - y / Y);
      fill('#fff4d4', x, y, rand() > 0.975 ? 2 : 1, 1);
    }
    c.globalAlpha = 1;
    const r = min(w, h) * (tall ? 0.05 : 0.046),
      x = moon,
      y = Y * (tall ? 0.737 : 0.74);
    glow(x, y, r * 5, '#ffa976');
    c.fillStyle = '#ffdfa7';
    c.beginPath();
    c.arc(x, y, r, 0, 2 * PI);
    c.fill();
    glow(x, y, r * 1.54, '#fff3bb');
    // Fractal cloud banks with a warm rim at their lower edges.
    const data = c.getImageData(0, 0, w, Y),
      p = data.data;
    for (let j = 0; j < Y; j++) {
      const t = j / Y;
      for (let i = 0; i < w; i++) {
        const a = (i / h) * 3.5,
          b = t * 8;
        const d = fb(a + 18, b * 0.8 + 12);
        const n = fb(a + 9, b * 1.6 + 0.85 * d + 24) * 0.67 + d * 0.33;
        let cutoff =
          0.384 +
          t * 0.18 +
          0.046 * cos(b * 3.4) +
          0.13 * max(0, 1 - abs(x - i) / (5 * r) - abs(y - j) / (3 * r));
        const thick = min(1, max(0, (n - cutoff) * 21));
        if (!thick) continue;
        const light = max(0, t - 0.37) * 1.6,
          shade = 0.6 + 1.2 * (1 - d);
        const red = 12 + light * (89 * shade + 18),
          green = 30 + light * 46 * shade,
          blue = 44 + light * 43 * shade;
        const edge = pow(t, 3) * max(0, 1 - abs(n - cutoff - 0.012) * 23);
        const k = 4 * (i + w * j),
          opacity = thick * (0.66 + d * 0.25);
        p[k] = p[k] * (1 - opacity) + (red + 115 * edge) * opacity;
        p[k + 1] = p[k + 1] * (1 - opacity) + (green + 72 * edge) * opacity;
        p[k + 2] = p[k + 2] * (1 - opacity) + (blue + 42 * edge) * opacity;
      }
    }
    c.putImageData(data, 0, 0);
    for (let i = 0; i < 170; i++) {
      const x = rand() * w,
        y = Y * (0.55 + 0.44 * rand());
      c.globalAlpha = rand() * 0.23;
      fill(rand() > 0.5 ? '#ffac70' : '#2e3040', x, y, 2 + rand() * w * 0.12, rand() * 2);
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 7; i++) {
      let x = w * (tall ? 0.32 : 0.53) + rand() * w * 0.13,
        y = Y * (tall ? 0.75 : 0.71) + rand() * 0.05 * Y;
      let s = 0.0033 * h * (0.6 + rand() * 0.8);
      line(
        '#172432',
        max(0.76, s * 0.35),
        x - 1.8 * s,
        y - s * 0.6,
        x - s * 0.45,
        y - s * 0.5,
        x,
        y,
        x + s * 0.7,
        y - s,
        x + s * 1.6,
        y - s * 1.2,
      );
    }
  }
  function water(tall) {
    let Y = horizon;
    fill(
      gradient(Y, h, [
        [0, '#b77c73'],
        [0.06, '#6a5866'],
        [0.24, '#304156'],
        [0.7, '#112635'],
        [1, '#091824'],
      ]),
      0,
      Y,
      w,
      h - Y,
    );
    for (let i = 0; i < (w * h) / 27; i++) {
      let d = rand(),
        y = Y + (h - Y) * d * d,
        x = rand() * w;
      const b = abs(moon - x) / w / (0.048 + 0.15 * d),
        bright = rand() > b;
      c.globalAlpha = (0.1 + rand() * 0.74) * (1 - d * 0.84);
      fill(
        bright ? '#ffb270' : rand() > 0.6 ? '#97777b' : '#172b42',
        x,
        y,
        (1 + rand() * w * 0.052) * (0.3 + d),
        1 + rand() * d * 2,
      );
    }
    c.globalAlpha = 1;
    // Distant headlands.
    for (let l = 0; l < 4; l++) {
      const col = ['#a06565', '#764f5b', '#474358', '#2b354a'][l],
        scale = h * 0.055;
      const length = tall ? 0.47 : 0.63;
      for (let i = 0; i < w; i++) {
        const k = i / w;
        let rise =
          (fb(4 * k + 6 * l, 4 * l) + 0.15 * fb(k * 26, 78 + l)) * 0.8 +
          0.9 * abs(k - (tall ? 0.31 : 0.6)) -
          0.52;
        if (l > 0) rise += 0.08 * l;
        let dip = max(0, 1 - abs(k - (tall ? 0.28 : 0.59)) / 0.33) * 0.28;
        const dy = rise - dip + max(0, length - k) * 0.72 - l * 0.15;
        const y = Y - scale * (dy * 2.8 + 1 - l * 0.38);
        const base = Y + max(0, l - 2) * scale * 0.18;
        if (y < base) fill(col, i, y, 1, base - y + 1);
      }
    }
    for (let i = 0; i < 5; i++) {
      let end = w * (tall ? 0.12 : 0.31) + i * w * (tall ? 0.024 : 0.046);
      let base = Y + h * (0.021 + i * 0.015);
      let col = ['#3a394b', '#272f40', '#202e3e', '#1c293b', '#142737'][4 - i];
      for (let x = 0; x < end; x++) {
        let e = x / end,
          d = 1 - e,
          amt = (0.11 * (5 - i)) / 5;
        let y = base - (0.32 + fb((x / h) * 12, 54 + i)) * h * pow(d, 0.75) * amt;
        fill(col, x, y, 1, base - y);
        if (rand() < 0.2) tree(x, y + 1, rand() * h * 0.017 + 0.5, col);
      }
    }
    const x = w * (tall ? 0.19 : 0.427),
      yb = Y + h * 0.075,
      unit = h * (tall ? 0.055 : 0.063);
    lantern = [x, yb - unit];
    shape(
      '#192535',
      x - unit * 1.3,
      yb + unit * 0.37,
      x - unit * 0.52,
      yb + unit * 0.01,
      x + unit * 0.24,
      yb - unit * 0.1,
      x + unit * 0.92,
      yb + unit * 0.26,
      x + unit * 1.44,
      yb + unit * 0.36,
    );
    shape(
      '#202737',
      x - unit * 0.15,
      yb + 3,
      x - unit * 0.08,
      yb - unit,
      x + unit * 0.08,
      yb - unit,
      x + unit * 0.15,
      yb + 3,
    );
    fill('#172537', x - unit * 0.19, yb - unit * 0.94, unit * 0.38, 2);
    fill('#ffce82', x - 0.08 * unit, yb - unit * 1.07, 0.16 * unit, unit * 0.12);
    shape(
      '#172537',
      x - unit * 0.16,
      yb - unit * 1.08,
      x,
      yb - unit * 1.24,
      x + unit * 0.16,
      yb - unit * 1.08,
    );
    glow(x, yb - unit, unit * 0.45, '#ff934b');
    for (let i = 0; i < 32; i++) {
      let x = rand() * w * 0.34,
        y = Y + 0.019 * h + rand() * 0.014 * h;
      if (rand() > 0.6) fill('#d99265', x, y, 1.6, 1);
    }
  }
  function tree(x, y, s, col) {
    let lean = rand() * s * 0.13;
    const top = x + lean;
    line(col, max(1, s * 0.015), x, y, top, y - s);
    for (let j = 0; j < 20; j++) {
      let d = 0.07 + j * 0.042,
        wide = s * d * 0.26 * (0.55 + rand() * 0.6),
        mid = top - lean * d,
        yy = y - s + d * s;
      shape(
        col,
        mid - wide,
        yy + rand() * s * 0.033,
        mid - wide * 0.5,
        yy - s * 0.04,
        mid,
        yy - s * 0.096,
        mid + wide * 0.71,
        yy - s * 0.012,
        mid + wide,
        yy,
        mid + wide * 0.55,
        yy - s * 0.002,
        mid + wide * 0.82,
        yy + s * 0.029,
        mid,
        yy + s * 0.001,
      );
    }
  }
  function mast(x, y, s) {
    const body = '#101e2b',
      hi = '#543840',
      u = s * 0.01;
    const coord = (a, b) => [x + a * u, y - b * u];
    function rod(a, b, d, e, t = 0.4, col = body) {
      line(col, max(0.75, t * u), ...coord(a, b), ...coord(d, e));
    }
    function beam(b) {
      return 0.66 + 5.7 * pow((95 - b) / 95, 1.8);
    }
    yTop = y - 100 * u;
    for (let sign of [-1, 1]) {
      for (let top of [53, 83]) {
        rod(sign * beam(top), top, sign * (top === 53 ? 26 : 39), -4, 0.18, '#18212eda');
        for (let n = 0; n < 4; n++) {
          let f = n * 0.18 + 0.16,
            m = sign * (beam(top) + (top === 53 ? 26 : 39) * f - beam(top) * f);
          rod(m - 0.25, top * (1 - f) - f * 4, m + 0.25, top * (1 - f) - f * 4, 0.45);
        }
      }
    }
    for (let k = 0; k < 19; k++) {
      let b = k * 5,
        v = beam(b),
        z = beam(b + 5);
      rod(-v, b, z, b + 5, 0.33);
      rod(v, b, -z, b + 5, 0.33);
      rod(-v, b, v, b, 0.42);
      rod(-v, b, -z, b + 5, 0.88);
      rod(v, b, z, b + 5, 0.84);
      rod(-v - 0.36, b, -z - 0.36, b + 5, 0.23, hi);
      if (k < 13) {
        rod(-0.84, b, -0.84, b + 5, 0.29);
        rod(0.84, b, 0.84, b + 5, 0.29);
        for (let n = 0; n < 5; n++) rod(-0.84, b + n, 0.84, b + n, 0.17);
      }
    }
    for (let b of [41, 68, 87]) {
      let d = beam(b) + 1.9;
      rod(-d, b, d, b, 0.91);
      rod(-d, b + 2, d, b + 2, 0.35);
      for (let i = -d; i <= d; i++) rod(i, b, i, b + 2, 0.2);
    }
    rod(0, 94, 0, 100, 0.75);
    rod(0, 95, 4.2, 95, 0.35);
    rod(4, 93, 4, 98, 0.33);
    for (let [a, b] of [
      [-4, 68],
      [3, 80],
      [-3, 87],
      [4, 42],
    ]) {
      rod(a, b, 0, b, 0.5);
      rod(a, b - 1, a, b + 5, 0.8);
    }
    for (let [a, b] of [
      [-4, 58],
      [4, 35],
    ]) {
      let [xx, yy] = coord(a, b);
      c.beginPath();
      c.ellipse(xx, yy, 1.65 * u, 2.35 * u, -a * 0.12, 0, 2 * PI);
      c.fillStyle = body;
      c.fill();
      rod(a, b, 0, b - 1, 0.78);
    }
    for (let b of [100, 68, 41]) {
      let [xx, yy] = coord(0, b);
      glow(xx, yy, (b === 100 ? 7 : 4) * u, '#ff371d');
      fill('#ff4829', xx - 0.5 * u, yy - 0.4 * u, 1.2 * u, 1.2 * u);
      fill('#fff0c1', xx, yy, 1, 1);
    }
  }
  function hut(x, y, size) {
    c.save();
    c.translate(x, y);
    c.scale(size / 100, size / 100);
    const black = '#0c1a25';
    shape('#1a2630', -57, 0, -57, -33, -38, -53, -17, -35, -17, 1);
    shape('#11202a', -17, -35, 53, -35, 53, 0, -17, 0);
    for (let i = -55; i < 53; i += 3) line('#0b1923', 0.8, i, -31, i, 0);
    shape(black, -66, -30, -39, -56, 35, -56, 61, -31, -16, -31, -39, -51, -59, -30);
    shape('#293440', -37, -54, 33, -54, 57, -34, -16, -34);
    for (let i = -36; i < 32; i += 4) line('#152433', 1, i, -54, i + 21, -34);
    line('#bf6c54', 1.24, -64, -32, -39, -56, 35, -56);
    fill(black, 16, -65, 9, 20);
    fill('#283341', 14, -66, 13, 3);
    fill('#0b1620', -45, -29, 13, 29);
    fill('#934730', -42, -26, 9, 12);
    for (let a of [-8, 13, 34]) {
      fill('#08131f', a - 2, -26, 18, 16);
      fill('#ed7639', a, -24, 14, 12);
      fill('#ffbf64', a + 1, -24, 9, 9);
      fill('#623331', a + 6, -24, 1, 12);
      fill('#623331', a, -21, 14, 1);
      glow(a + 6, -18, 26, '#fa6929');
    }
    fill('#ffd68e', -38, -34, 3, 2);
    glow(-37, -33, 22, '#ff7734');
    line('#151e29', 1.2, -3, -53, -3, -76, -3, -58);
    line('#151e29', 1.4, -10, -70, 4, -70);
    c.restore();
  }
  function coast(tall) {
    const cliff = horizon + h * (tall ? 0.102 : 0.082),
      l = pole - size * 0.53;
    for (let i = 0; i < 165; i++) {
      let x = pole + size * (0.27 + 0.95 * rand()),
        y = cliff - (x - pole) * 0.137 + size * 0.13;
      tree(x, y, 0.06 * size + size * 0.46 * rand() * min(1, ((x - pole) / size) * 1.5), '#142331');
    }
    mast(pole, cliff, size);
    const hutX = pole - size * (tall ? 0.182 : 0.2),
      hutW = size * (tall ? 0.37 : 0.39);
    hut(hutX, cliff, hutW);
    for (let z = 0; z < 4; z++) {
      let x = pole + size * (0.13 + z * 0.26),
        y = cliff - size * 0.13 - z * size * 0.039;
      line('#0b1822', 2, x, y, x, y + size * 0.18);
      line('#0b1822', 1.5, x - 0.016 * size, y + 0.016 * size, x + 0.016 * size, y + 0.016 * size);
      c.beginPath();
      c.moveTo(x, y + 0.012 * size);
      c.quadraticCurveTo(x + size * 0.13, y + size * 0.047, x + size * 0.26, y - 0.026 * size);
      c.lineWidth = 0.9;
      c.strokeStyle = '#101725';
      c.stroke();
    }
    let pts = [
      [-2, 1],
      [-1, 0.53],
      [-0.83, 0.49],
      [-0.76, 0.41],
      [-0.72, 0.39],
      [-0.66, 0.23],
      [-0.58, 0.18],
      [-0.53, 0.103],
      [-0.49, 0.07],
      [-0.42, 0.028],
      [-0.34, 0.006],
      [-0.27, 0],
      [0.04, 0],
      [0.18, -0.018],
      [0.38, -0.039],
      [0.65, -0.13],
      [1.8, -0.34],
      [10, -0.6],
    ];
    function ground(x) {
      let p = max(-2, (x - pole) / size),
        n = 1;
      while (n < pts.length - 1 && pts[n][0] < p) n++;
      const [a, b] = pts[n - 1],
        [d, e] = pts[n];
      return (
        cliff +
        size *
          (b + ((e - b) * (p - a)) / (d - a) + (0.62 - fb(x * 0.053, 6)) * 0.057 + (0.5 - rand()) * 0.008)
      );
    }
    for (let x = 0; x < w; x++) {
      let y = ground(x);
      if (y >= h) continue;
      fill('#091721', x, y, 1, h - y + 1);
      if (rand() < 0.4) fill('#1d2830', x, y, 1, rand() * size * 0.025);
      if (x < l + 0.14 * size || x > pole + 0.23 * size) {
        if (rand() < 0.42) line('#0d1b26', 1, x, y + 2, x + rand() * 4, y - size * 0.035 * rand());
      }
    }
    for (let i = 0; i < 1850; i++) {
      const x = rand() * w,
        y = ground(x),
        s = rand() ** 3 * size * 0.062;
      if (y > h) continue;
      const a = y + size * rand() * 0.37;
      shape(
        rand() > 0.7 ? '#152330' : '#0c1b27',
        x,
        a,
        x + s * 0.8,
        a - s * 0.29,
        x + s,
        a,
        x - s * 0.17,
        a + s * 0.6,
      );
    }
    for (let i = 0; i < 65; i++) {
      let x = w + rand() * 0.18 * w - w * 0.088;
      tree(x, ground(x) + size * 0.19, (0.11 + rand() * 0.49) * size, '#09151f');
    }
    // Foreground frames the stretch of open sea.
    for (let i = 0; i < 110; i++) {
      let x = rand() * w * (tall ? 0.29 : 0.255),
        p = x / w;
      tree(x, h * (0.92 + p * 0.48), h * (0.03 + rand() * 0.37) * (1 - 3.5 * p), '#091722');
    }
    for (let i = 0; i < 40; i++) {
      let x = rand() * w * 0.14;
      tree(x, h * (1 + (x / w) * 1.26), h * (0.04 + rand() * 0.49), '#08141e');
    }
    fill(
      gradient(0.65 * h, h, [
        [0, '#07131e00'],
        [0.32, '#07131e2e'],
        [0.82, '#06121bcc'],
        [1, '#06121b'],
      ]),
      0,
      h * 0.65,
      w,
      h * 0.35,
    );
    if (!tall) {
      let g = c.createLinearGradient(0, 0, w * 0.7, h * 0.1);
      g.addColorStop(0, '#030d1bc7');
      g.addColorStop(0.56, '#06152466');
      g.addColorStop(1, '#08131f00');
      fill(g, 0, 0, w, h);
    }
  }
  function build() {
    seed = 62422;
    const W = base.clientWidth,
      H = base.clientHeight;
    if (!W || !H || (W === lastWidth && H === lastHeight)) return;
    lastWidth = W;
    lastHeight = H;
    let ratio = min(1.22, 1460 / W, 1060 / H);
    w = base.width = layer.width = round(W * ratio);
    h = base.height = layer.height = round(H * ratio);
    const tall = w / h < 1.03;
    pole = round(w * (tall ? 0.716 : 0.778));
    moon = round(w * (tall ? 0.23 : 0.575));
    horizon = round(h * (tall ? 0.552 : 0.598));
    size = min(h * (tall ? 0.305 : 0.561), w * (tall ? 0.79 : 0.53));
    sky(tall);
    water(tall);
    coast(tall);
    // Dither the palette to soften banding in the gradients.
    let im = c.getImageData(0, 0, w, h),
      d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      let m = (rand() + rand() - 1) * 13;
      d[i] += m;
      d[i + 1] += m;
      d[i + 2] += m;
    }
    c.putImageData(im, 0, 0);
    spray = Array.from({ length: round((w * h) / 3500) }, () => [rand() * w, rand() * h, 0.36 + rand()]);
    frame(performance.now(), true);
  }
  function frame(ms, once = false) {
    if (!once) requestAnimationFrame(frame);
    if (!w || (!once && (still.matches || document.hidden || ms - last < 55))) return;
    last = ms;
    fx.clearRect(0, 0, w, h);
    const t = ms / 1000;
    fx.globalAlpha = 0.36 + 0.64 * pow(0.5 + 0.5 * sin(t * 3.5), 3);
    glow(pole, yTop, size * 0.062 + 5, '#ff3213', fx);
    fx.fillStyle = '#ffb482';
    fx.fillRect(pole - 1.5, yTop - 2, 3, 4);
    fx.globalAlpha = pow(0.5 + 0.5 * cos(1.49 * t), 6);
    glow(lantern[0], lantern[1], h * 0.024, '#fff4bf', fx);
    fx.globalAlpha = 0.78;
    for (let i = 0; i < 60; i++) {
      let u = (i / 60) ** 1.6,
        x = moon + (sin(i * 149 + t * 0.59) + cos(i * 159)) * (u + 0.4) * h * 0.037;
      fx.fillStyle = 'rgba(251,157,98,' + (0.19 + 0.18 * sin(i * 24 + 2.7 * t)) + ')';
      fx.fillRect(x, horizon + h * (0.001 + u * 0.13), 0.012 * h * (1 + sin(i * 0.61 + t * 1.7)), 1);
    }
    fx.beginPath();
    for (const [x, y, f] of spray) {
      let a = (x + ms * 0.055 * f) % w,
        b = (y + ms * 0.24 * f) % h;
      fx.moveTo(a, b);
      fx.lineTo(a + 1.72 * f, b + 7.5 * f);
    }
    fx.strokeStyle = '#c1e6fb23';
    fx.lineWidth = 0.81;
    fx.stroke();
    fx.globalAlpha = 1;
  }
  // Mobile WebKit may still have its desktop layout width during defer.
  // Use the first laid-out viewport, then debounce browser-chrome changes.
  let timer, lastWidth, lastHeight;
  new ResizeObserver(() => {
    if (!w) return build();
    clearTimeout(timer);
    timer = setTimeout(build, 90);
  }).observe(base);
  requestAnimationFrame((t) => frame(t));
})();
