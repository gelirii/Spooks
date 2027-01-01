'use strict';
const Atlas = (() => {
  const A = Art,
    W = World,
    { sin, cos, round, min, max, abs, floor, PI } = Math;
  let el,
    c,
    sw,
    sh,
    fw,
    fh,
    z = 1,
    cx = 0.5,
    cy = 0.5,
    ox,
    oy,
    base,
    stamp,
    tex,
    figures = [],
    labels = [],
    built = [],
    waves = [],
    effect = null;
  const config = { x: 0, y: 0, w: 0, h: 0 };
  function init(canvas) {
    el = canvas;
    c = el.getContext('2d');
    resize();
  }
  function resize() {
    sw = el.clientWidth;
    sh = el.clientHeight;
    if (!sw || !sh) return;
    const ratio = min(2, window.devicePixelRatio || 1);
    el.width = round(sw * ratio);
    el.height = round(sh * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.imageSmoothingEnabled = false;
    let top = document.getElementById('hud').getBoundingClientRect().bottom + 7;
    let bot = sh - document.getElementById('bottom').getBoundingClientRect().top + 3;
    const hv = max(190, sh - top - bot);
    fw = min(sw * 0.995, hv * 1.46);
    fh = min(hv, fw * 1.345);
    Object.assign(config, { x: sw / 2, y: top + hv / 2, w: fw, h: fh });
    clampCam();
  }
  function clampCam() {
    cx = W.clamp(cx, 0.4 / z, 1 - 0.4 / z);
    cy = W.clamp(cy, 0.4 / z, 1 - 0.4 / z);
    if (z <= 1) {
      cx = 0.5;
      cy = 0.5;
    }
    ox = config.x - cx * fw * z;
    oy = config.y - cy * fh * z;
  }
  const point = (x, y) => [ox + x * z * fw, oy + y * z * fh],
    world = (x, y) => [(x - ox) / fw / z, (y - oy) / fh / z];
  function focus(i, scale) {
    cx = i.x;
    cy = i.y;
    z = scale || max(2.65, z);
    clampCam();
  }
  function zoom(amt, x = config.x, y = config.y) {
    let a = world(x, y);
    z = W.clamp(z * amt, 1, 7.5);
    let b = world(x, y);
    cx += a[0] - b[0];
    cy += a[1] - b[1];
    clampCam();
  }
  function move(dx, dy) {
    cx -= dx / fw / z;
    cy -= dy / fh / z;
    clampCam();
  }
  function reset() {
    z = 1;
    cx = cy = 0.5;
    clampCam();
  }
  function land(s) {
    const scale = 840;
    base = A.canvas(scale, scale);
    const ctx = base.getContext('2d'),
      { box, line, poly, circle } = A.paint(ctx);
    const r = A.rng(s.seed),
      noise = (a, b) => sin(a * 0.073 + b * 0.058) + cos(b * 0.095) + 0.55 * cos(a * 0.103 - b * 0.166);
    const choose = (a) => a[floor(r() * a.length)];
    built = [];
    waves = [];
    for (let i of s.isles) {
      const x = i.x * scale,
        y = i.y * scale,
        rx = i.rx * scale,
        ry = i.ry * scale;
      const green = i.wood > 48,
        cloud = i.water > 43,
        hab = i.habitat;
      const woods = hab === 2,
        lake = hab === 4,
        heather = hab === 1,
        crags = hab === 0,
        steppe = hab === 3;
      const shoreDir = heather || crags ? -1 : 1;
      let palette =
        !green || !cloud
          ? ['#c59c4c', '#d9ac51', '#e2bd67', '#c7ad59', '#bac163']
          : ['#63ad57', '#90c95b', '#a5d061', '#70ba59', '#8bbe48'];
      if (green && cloud)
        palette = [
          ['#549764', '#78b967', '#a8cc7c', '#7db679', '#96b452'],
          ['#8aaf5b', '#acc860', '#cdd56e', '#a9b948', '#89b05c'],
          ['#469361', '#62b555', '#9bcb54', '#5ab466', '#6aa34c'],
          ['#90af42', '#b5cb49', '#e5d568', '#98b64a', '#bbb53a'],
          ['#4baf74', '#72c767', '#a3d86b', '#48bb6c', '#68ba5e'],
        ][hab];
      // Depth contours and a separate face below the cliff edge.
      const contour = (r, dy, col) => {
        let points = [];
        for (let k = 0; k < 256; k++) {
          let t = (k / 128) * PI,
            v = W.shore(i, t) * r;
          points.push([x + rx * v * cos(t), y + ry * v * sin(t) + dy]);
        }
        poly(points, col);
      };
      contour(1.085, 4, '#2cd4ca55');
      contour(1.048, 5, '#71ede278');
      contour(1.02, 6, '#cdfff0');
      contour(1, 7, '#255063');
      contour(1, 5, '#844c48');
      contour(1, 2, '#db8a54');
      contour(1, 0, '#ffdd87');
      for (let row = round(-ry * 1.32); row < ry * 1.32; row++) {
        for (let col = round(-rx * 1.32); col < rx * 1.32; col++) {
          let a = col + x,
            b = row + y,
            n = W.radius(i, a / scale, b / scale);
          if (n > 0.975) continue;
          let q = noise(a, b),
            v = n + q * 0.017;
          let grass = v < 0.89,
            colour =
              v < 0.83
                ? palette[q > 0.75 ? 0 : q < -0.81 ? 2 : 1]
                : grass
                  ? palette[4]
                  : v < 0.919
                    ? '#f1be6a'
                    : '#ffdf93';
          if (r() < 0.105) colour = grass ? choose(palette) : choose(['#f8c777', '#ffeaa1']);
          box(a, b, 1, 1, colour);
        }
      }
      // Stream, winding paths, scattered tufts and flowers.
      let px = x + rx * 0.04,
        py = y - ry * 0.4;
      for (let k = 1; k <= 62; k++) {
        const v = k / 62,
          a = x + rx * (0.05 + shoreDir * (sin(v * 8) * 0.069 + v * 0.29)),
          b = y + ry * (v * 1.23 - 0.4);
        line(px, py, a, b, '#468568', 6);
        line(px + 1, py, a + 1, b, '#40b4bb', 4);
        line(px + 2, py, a + 2, b, '#74ddce');
        px = a;
        py = b;
      }
      if (lake) {
        for (let [rad, col] of [
          [1, '#a7d866'],
          [0.95, '#589e63'],
          [0.895, '#9de8bc'],
          [0.84, '#42c6b6'],
          [0.64, '#309eba'],
        ]) {
          const points = [];
          for (let j = 0; j < 80; j++) {
            let a = (j * PI) / 40,
              t = 1 + 0.095 * sin(5 * a) + 0.123 * cos(3 * a);
            points.push([
              x + rx * (0.012 + 0.29 * t * rad * cos(a)),
              y + ry * (-0.504 + 0.135 * t * rad * sin(a)),
            ]);
          }
          poly(points, col);
        }
        for (let j = 0; j < 22; j++)
          box(x + 0.41 * rx * (r() - 0.5), y - ry * (0.44 + r() * 0.13), 2 + r() * 3, 1, '#76e6dc');
      }
      for (let angle of [0, 0.65, 1.57, 2.84, 3.55, 4.64]) {
        let x1 = x,
          y1 = y;
        for (let j = 0; j <= 20; j++) {
          let q = j / 20,
            v = angle + sin(q * 8) * 0.13,
            xx = x + cos(v) * rx * q * 0.72,
            yy = y + sin(v) * ry * q * 0.69;
          if (!(lake && angle === 4.64 && q > 0.45))
            line(x1, y1, xx, yy, '#d8b368', i.stage >= 6 ? 4 : 2);
          if (i.stage >= 9) line(x1, y1, xx, yy, '#73716b', 3);
          x1 = xx;
          y1 = yy;
        }
      }
      for (let k = 0; k < 1060; k++) {
        let a = x + (r() * 2 - 1) * rx,
          b = y + (r() * 2 - 1) * ry;
        if (
          W.radius(i, a / scale, b / scale) < 0.83 &&
          (!lake || Math.hypot((a - x) / rx, 2 * ((b - y) / ry + 0.5)) > 0.31)
        ) {
          box(a, b, 2, 1, choose(['#8dbb50', '#c4df70', '#66ae54', '#789e42', '#e2df73']));
          if (heather && noise(a, b) > 0.8) {
            box(a, b, 4, 2, '#91577c');
            box(a, b - 1, 3, 2, '#d885af');
            box(a, b - 2, 1, 2, '#efa8c8');
          }
          if (k % 12 === 0) box(a, b - 1, 1, 1, k % 24 === 0 ? '#ffe9b1' : '#f98472');
        }
      }
      for (let k = 0; k < [6, 3, 4, 2, 3][hab]; k++) {
        const a = x + rx * ([-0.5, 0.05, -0.59, 0.29, -0.46][hab] + (crags ? 0.186 : 0.143) * k),
          b = y + ry * (-(lake ? 0.59 : 0.32) - r() * 0.185),
          w = rx * (0.115 + r() * 0.123) * (crags ? 1.09 : steppe ? 0.71 : 1),
          h = w * (1.01 + r() * 0.61);
        if (heather || steppe) {
          circle(a, b, w * 1.4, h * 0.59, '#6c9842');
          circle(a - 2, b - 2, w * 1.3, h * 0.53, heather ? '#b0b648' : '#b5ad42');
          circle(a - 4, b - 5, w * 0.99, h * 0.4, heather ? '#cdd353' : '#d3c150');
          for (let n = 0; n < 15; n++)
            box(a - w * 0.7 + r() * w, b - r() * h * 0.42, 3, 2, heather ? '#d581a9' : '#e8d073');
          continue;
        }
        if (W.radius(i, a / scale, b / scale) > 0.87) continue;
        const hill = (...args) => poly(...args);
        hill(
          [
            [a - w - 2, b],
            [a, b - h - 2],
            [a + w + 1, b],
          ],
          '#345851',
        );
        hill(
          [
            [a - w, b - 1],
            [a, b - h],
            [a + w, b - 1],
          ],
          '#776e86',
        );
        hill(
          [
            [a - w, b - 1],
            [a, b - h],
            [a + 0.12 * w, b - h * 0.44],
            [a - w * 0.2, b - 1],
          ],
          '#b8a09b',
        );
        hill(
          [
            [a - 0.46 * w, b - h * 0.55],
            [a, b - h - 1],
            [a + 0.42 * w, b - h * 0.56],
            [a + 0.18 * w, b - h * 0.68],
            [a, b - h * 0.5],
            [a - 0.11 * w, b - h * 0.65],
            [a - 0.33 * w, b - h * 0.6],
          ],
          '#fff1d8',
        );
        line(a - w * 0.7, b - 2, a - w * 0.16, b - h * 0.59, '#ebccaf', 2);
        line(a + w * 0.2, b - 3, a + w * 0.27, b - h * 0.38, '#534d70', 2);
      }
      let arr = [];
      for (let k = 0; k < [170, 111, 269, 127, 187][hab]; k++) {
        let u = r() * 1.83 - 0.915,
          v = r() * 1.84 - 0.92,
          a = x + u * rx,
          b = y + v * ry;
        if (
          W.radius(i, a / scale, b / scale) > 0.86 ||
          Math.hypot(u, v) < 0.37 ||
          (v < -0.38 && abs(u) < 0.46) ||
          (u > 0.21 && v > 0.11) ||
          r() > 0.85
        )
          continue;
        arr.push({
          x: a / scale,
          y: b / scale,
          key: r() < (woods || crags ? 0.86 : steppe ? 0.07 : 0.42) ? 'fir' : 'wood',
          scheme: k % 2,
          deciduous: r() < 0.48,
          hardy: r(),
          sz: (1.18 + 0.72 * r()) * (woods ? 1.13 : 1),
        });
      }
      for (let k = 0; k < 30; k++) {
        let q = k * 2.4,
          V = k === 0 ? 0 : k < 4 ? 0.21 : k < 10 ? 0.34 : k < 18 ? 0.5 : 0.63;
        let a = x + rx * (V * cos(q) - 0.066),
          b = y + ry * (V * sin(q) * 0.78 + 0.05);
        if (k > 0 && abs(a - x - rx * 0.235) < 6) continue;
        arr.push({ x: a / scale, y: b / scale, key: 'dwelling', sz: 1.33 + r() * 0.47, num: k });
      }
      built.push(arr.sort((a, b) => a.y - b.y));
      for (let n = 0; n < 120; n++) {
        let t = r() * PI * 2,
          v = W.shore(i, t) * (1.03 + r() * 0.07);
        waves.push([(x + rx * v * cos(t)) / scale, (y + ry * v * sin(t) + 5) / scale, r() * 6]);
      }
    }
    const ocean = A.canvas(296, 252),
      p = A.paint(ocean.getContext('2d'));
    p.box(0, 0, 296, 252, '#177899');
    for (let j = 0; j < 252; j += 2) {
      for (let k = 0; k < 296; k += 2) {
        let n =
          sin((k / 296) * PI * 4 + (j / 252) * PI * 2) +
          cos((j / 252) * PI * 4) +
          cos((k / 296) * PI * 4 - (j / 252) * PI * 6) * 0.42;
        p.box(k, j, 2, 2, n < -0.75 ? '#166d92' : n < 0.1 ? '#197898' : n < 0.91 ? '#1c82a3' : '#238ba7');
      }
    }
    for (let k = 0; k < 2300; k++)
      p.box(r() * 296, r() * 252, 1 + floor(r() * 5), 1, k % 3 ? '#1e5c8819' : '#36bbbf33');
    tex = ocean;
  }
  // Ground conditions use a low-resolution mask cut to the same shoreline as
  // the island. Reuse it between frames and draw moving weather above sprites.
  const masks = new Map();
  function cover(i, x, y, w, h) {
    const fx = i.fx;
    const kind = ['snow', 'frost', 'drought', 'salt', 'blight', 'bloom', 'soil'].find((k) => fx[k]);
    if (!kind && !fx.flood) return;
    const name = i.shape + '-' + kind + '-' + !!fx.flood;
    let cached = masks.get(i.id);
    if (cached?.name !== name) {
      const tile = A.canvas(184, 184),
        { box, circle, line } = A.paint(tile.getContext('2d')),
        q = A.rng(2563 + i.id);
      const shades = {
        snow: ['#eefaffdf', '#eaf5ffd9', '#c8e5ffd9', '#ffffffed'],
        frost: ['#b5e5f27f', '#e7fbff9e', '#bdedef6e', '#9bbfe360'],
        drought: ['#d6904188', '#f1b55987', '#c774308c', '#eed38778'],
        salt: ['#eadace97', '#f6f0e89f', '#bca394af', '#d8c2a6a1'],
        blight: ['#8c5828a6', '#99702d66', '#96584797', '#77583396'],
        soil: ['#5c9c3245', '#49804959', '#6a9e4b49', '#87744e6d'],
        bloom: ['#ccff6b2c', '#aeeb443a', '#77f67631', '#ffd03d37'],
      };
      for (let b = 1; b < 183; b++)
        for (let a = 1; a < 183; a++) {
          const u = (a - 92) / 72,
            v = (b - 92) / 72;
          const n = W.radius(i, i.x + u * i.rx, i.y + v * i.ry);
          if (n > 0.934) continue;
          const ripple = sin(15 * u + v * 3) + cos(11 * v - 4 * u) + sin((u + v) * 17) * 0.65;
          const wash =
            fx.flood &&
            ((v > -0.18 + sin(6 * u) * 0.13 && ripple > 0.18) ||
              abs(u - 0.17 * v - 0.1) < 0.24 + 0.08 * sin(v * 11) ||
              n > 0.74 + ripple * 0.056);
          if (wash) {
            box(a, b, 1, 1, q() < 0.065 ? '#a0ecedb9' : ripple > 1 ? '#3eb9cec9' : '#3b99c9b8');
          } else if (kind && !(v < -0.31 && abs(u) < 0.68 && n < 0.78)) {
            const j = q() < 0.13 ? 3 : ripple > 1 ? 2 : ripple < -0.7 ? 1 : 0;
            box(a, b, 1, 1, shades[kind][j]);
          }
        }
      const colors = ['#f96c81', '#ffd653', '#ff9ac8', '#fff6d5'];
      for (let k = 0; k < 520; k++) {
        let u = q() * 1.8 - 0.9,
          v = q() * 1.8 - 0.9;
        if (W.radius(i, i.x + u * i.rx, i.y + v * i.ry) > 0.83 || (v < -0.32 && abs(u) < 0.67)) continue;
        const a = 92 + u * 72,
          b = 92 + v * 72;
        if (kind === 'bloom' && !fx.flood) {
          const tone = colors[k % 4];
          box(a, b, 2, 1, tone);
          box(a + 1, b - 1, 1, 2, tone);
          box(a, b - 1, 1, 1, '#ffedaf');
        }
        if (kind === 'frost' && k % 4 === 1) {
          line(a - 1, b, a + 1, b, '#e7ffffcc');
          line(a, b - 1, a, b + 1, '#ffffffd6');
        }
        if (kind === 'drought' && k % 14 === 0) {
          line(a, b, a + 3, b + 2, '#95512caa');
          line(a + 3, b + 2, a + 1, b + 5, '#8b482998');
        }
        if (kind === 'snow' && k % 7 === 0) circle(a, b, 2, '#ffffffcb', 1);
      }
      cached = { name, tile };
      masks.set(i.id, cached);
    }
    c.drawImage(
      cached.tile,
      round(x - (92 * w) / 72),
      round(y - (92 * h) / 72),
      round((w * 184) / 72),
      round((h * 184) / 72),
    );
  }
  function weather(i, x, y, w, h, zf, t, day, multi) {
    const fx = i.fx,
      q = A.rng(3748 + i.id),
      { line, box, poly, star, circle } = A.paint(c);
    const m = max(0.75, min(3.1, zf)),
      flakes = multi ? 98 : 46;
    if (fx.sunshine) {
      const a = x - w * 0.57,
        b = y - h * 0.63;
      for (let k = 0; k < 5; k++) {
        let start = a + w * (k - 0.8) * 0.25,
          dx = w * (0.52 + sin(t * 0.43 + k) * 0.06),
          dy = h * (0.6 + k * 0.18);
        poly(
          [
            [start, b - h * 0.11],
            [start + w * 0.045, b - h * 0.11],
            [start + dx + w * 0.19, b + dy],
            [start + dx, b + dy],
          ],
          '#fff4ac28',
        );
      }
      circle(a, b, 12 * m, '#ffe58b54');
      circle(a, b, 7 * m, '#ffed9a');
      circle(a, b, 5 * m, '#fffbd7');
      for (let k = 0; k < 8; k++) {
        const ang = (k * PI) / 4 + t * 0.12;
        line(
          a + cos(ang) * 10 * m,
          b + sin(ang) * 10 * m,
          a + cos(ang) * 14 * m,
          b + sin(ang) * 14 * m,
          '#ffe484',
          m,
        );
      }
    }
    if (fx.rain || fx.hail || fx.snow) {
      for (let k = 0; k < flakes; k++) {
        const snow = !!fx.snow,
          ice = !!fx.hail;
        let v = ((q() + t * (snow ? 0.17 : ice ? 1.16 : 0.79)) % 1) * 1.9 - 1;
        let u = (q() - 0.5) * 1.82 + (snow ? 0.043 * sin(t + k) : -0.09 * v) + (fx.wind ? 0.28 * v : 0);
        if (u * u + v * v > 1) continue;
        const a = x + w * u,
          b = y + h * v;
        if (snow && k % 6 === 0) star(a, b, 1 + m, '#fcffff');
        else if (snow || ice) box(a, b, 1 + m, 1 + m, ice ? '#a9dffc' : '#fff');
        else line(a, b, a + (fx.wind ? 4 : -2) * m, b + 5 * m, '#ccf7ffce', m);
      }
    }
    if (fx.wind || fx.fog) {
      for (let k = 0; k < (fx.fog ? 52 : 19); k++) {
        const u = ((q() + t * (fx.fog ? 0.052 : 0.48)) % 1) * 2 - 1,
          v = (q() - 0.5) * 1.64;
        if (u * u + v * v > 0.96) continue;
        const a = x + w * u,
          b = y + h * v;
        if (fx.fog) {
          circle(a, b, w * (0.18 + 0.28 * q()), '#c4e5ed4a', h * (0.04 + 0.04 * q()));
          box(a - w * 0.2, b, w * 0.5, 2, '#e0f3ff63');
        } else {
          box(a - 13 * m, b, 21 * m, m, '#ddffffac');
          box(a - 8 * m, b + 3 * m, 7 * m, m, '#c2ecffa3');
          box(a + 9 * m, b - 2 * m, 3 * m, 2 * m, '#e8c948');
        }
      }
    }
    if (fx.wildfire) {
      const fire = fx.wildfire,
        n = day - fire.d;
      let [cx, cy] = point(fire.x, fire.y);
      if (W.radius(i, fire.x, fire.y) > 1) {
        cx = x;
        cy = y + h * 0.62;
      }
      const wide = min(0.69, (0.22 + n * 0.019) * (fx.wind ? 1.7 : 1));
      for (let k = 0; k < 44; k++) {
        const a = cx + (q() * 2 - 1) * w * wide,
          b = cy + (q() * 2 - 1) * h * wide * 0.54;
        if (((a - x) / w) ** 2 + ((b - y) / h) ** 2 > 0.97) continue;
        const height = (3 + q() * 7 + sin(t * 6 + k) * 2) * m;
        circle(a, b, 5 * m, '#68372bad', 2.5 * m);
        line(a, b, a + (fx.wind ? 6 : 0) * m, b - height, '#db4022', m * 3);
        box(a - m, b - height * 0.68, m * 3, height * 0.8, '#ff9524');
        box(a, b - height * 0.4, m, height * 0.5, '#fff291');
        if (k % 2) continue;
        const age = (t * 0.63 + q()) % 1;
        circle(
          a + age * (fx.wind ? 36 : 8) * m,
          b - height - 1 - age * 28 * m,
          (3 + age * 4) * m,
          age > 0.62 ? '#40384150' : '#4d454285',
          (2 + age * 3) * m,
        );
      }
    }
    if (fx.flood) {
      for (let k = 0; k < 24; k++) {
        let a = x + w * (q() - 0.5) * 1.35,
          b = y + h * (0.25 + 0.38 * q()) + sin(t * 2 + k) * m;
        if (k % 4 === 0) box(a, b, m * 9, m, '#deffffbf');
      }
    }
    if (
      multi &&
      (fx.heal || fx.fertility || fx.barren || fx.sickness || fx.unity || fx.discord || fx.herds)
    ) {
      const heal = fx.heal,
        young = fx.fertility || fx.herds,
        loss = fx.barren || fx.sickness || fx.discord;
      for (let n = 0; n < 7; n++) {
        const rate = (t * 0.25 + q()) % 1;
        let a = x + w * (q() - 0.5) * 0.75,
          b = y + h * (0.19 - rate * 0.62);
        if (heal || (young && !loss)) star(a, b, m * 2, heal ? '#aeffbc' : '#ffdfa9');
        else box(a, b, 4 * m, m, loss ? '#bc4656' : '#8affb1');
      }
    }
  }

  function paint(s, t, selected, tool, target) {
    if (!sw || !sh) return;
    let code =
      s.seed +
      '|' +
      s.isles
        .map(
          (i) =>
            (i.wood > 48 ? 1 : 0) +
            (i.water > 43 ? 2 : 0) +
            (i.stage >= 6 ? 4 : 0) +
            (i.stage >= 9 ? 8 : 0),
        )
        .join(',');
    if (stamp !== code) {
      land(s);
      stamp = code;
    }
    const { box, line, circle, poly, star } = A.paint(c);
    const f = (min(fw, fh) * z) / 840,
      day = W.dayOf(s),
      multi = z > 1.6 ? 1 : 0,
      r = A.rng(s.seed);
    c.imageSmoothingEnabled = false;
    const xo = (round(ox) % 592) - 592,
      yo = (round(oy) % 504) - 504;
    for (let a = xo; a < sw; a += 592)
      for (let b = yo; b < sh; b += 504) c.drawImage(tex, a, b, 592, 504);
    for (let k = 0; k < min(400, sw * sh * 0.00053); k++) {
      let xx = (r() * sw + sw + ox * 0.21 + t * 2) % (sw + 15),
        yy = (r() * sh + sh + oy * 0.18) % (sh + 15),
        v = sin(t * 1.6 + k * 7);
      if (v > 0.13) {
        box(xx, yy, 2 + 8 * v, 2, '#49b2c590');
        if (v > 0.82) box(xx + 5, yy - 2, 5, 2, '#64c1cd83');
      }
    }
    c.drawImage(base, round(ox), round(oy), round(fw * z), round(fh * z));
    for (let [x, y, a] of waves) {
      let [xx, yy] = point(x, y);
      if (cos(t * 1.8 + a) > 0.3) box(xx, yy, 3 + f * 2, f * 0.66, '#acfbf5ae');
    }
    figures = [];
    labels = [];
    const atmos = [];
    let arch = [];
    function at(key, x, y, size, scheme = 0, flip = false, who = null, isle = -1) {
      let [xx, yy] = point(x, y);
      if (xx < -140 || xx > sw + 140 || yy < -110 || yy > sh + 160) return;
      const scale = min(f, 4.7) * size + min(1, f * 0.91) * 0.17;
      arch.push({ key, x: xx, y: yy, size: scale, scheme, flip, who, isle, wx: x, wy: y });
    }
    for (let i of s.isles) {
      let [anchorX, anchorY] = point(i.x, i.y),
        w = i.rx * fw * z,
        h = i.ry * fh * z;
      // Keep the decorative random stream independent of camera position.
      const q = A.rng(s.seed + i.id * 81);
      if (
        anchorX + w * 1.45 < 0 ||
        anchorX - w * 1.45 > sw ||
        anchorY + h * 1.5 < 0 ||
        anchorY - h * 1.5 > sh
      )
        continue;
      if (Object.keys(i.fx).length) {
        cover(i, anchorX, anchorY, w, h);
        atmos.push([i, anchorX, anchorY, w, h]);
      }
      if (i.id === selected && z < 1.66) {
        c.save();
        c.setLineDash([3, 7]);
        c.strokeStyle = '#ffe09b93';
        c.lineWidth = 1.5;
        c.beginPath();
        for (let n = 0; n <= 200; n++) {
          const t = (n * PI) / 100,
            v = W.shore(i, t) * 1.135;
          c.lineTo(anchorX + cos(t) * w * v, anchorY + sin(t) * h * v + 3 * f);
        }
        c.stroke();
        c.restore();
      }
      for (let a of built[i.id]) {
        if (a.key !== 'dwelling') {
          if (a.hardy < 0.23 + i.wood / 104)
            at(
              a.key,
              a.x,
              a.y,
              a.sz,
              i.fx.snow || i.fx.frost
                ? 3
                : a.deciduous && day % 360 >= 180
                  ? day % 360 >= 270
                    ? 3
                    : 2
                  : a.scheme,
            );
        } else {
          let houses = Math.max(2, 3 + floor(i.stage * 1.93) - round(i.damage / 11));
          if (a.num >= houses) continue;
          let building =
            i.stage < 2
              ? 'hut'
              : i.stage < 6
                ? 'house'
                : i.stage < 10
                  ? a.num % 3
                    ? 'house'
                    : 'tower'
                  : a.num % 3
                    ? 'city'
                    : 'tower';
          if (i.customs.some((v) => v.stage > 0) && a.num === 0) building = 'shrine';
          if (i.stage >= 13 && a.num === 1) building = 'rocket';
          at(building, a.x, a.y, a.sz * (a.num === 0 ? 1.35 : 1), 0, false, null, i.id);
          if (i.stage >= 2 && a.num % 3 === 2) {
            let [x, y] = point(a.x, a.y);
            for (let k = 0; k < 4; k++)
              box(x + 4 * f, y + 2 * f * k, 11 * f, 2 * f, k % 2 ? '#a67142' : '#e9c055');
          }
        }
      }
      for (let scar of i.scars) {
        let [a, b] = point(scar.x, scar.y),
          n = day - scar.d;
        if (scar.p === 'meteor') {
          circle(a, b, 16 * f, '#9c6744', 10 * f);
          circle(a, b, 14 * f, '#403640', 8 * f);
          circle(a + 2 * f, b - 2 * f, 7 * f, '#6a677a', 5 * f);
          box(a, b - 5 * f, 5 * f, 2 * f, '#f9ca8a');
        } else if (scar.p === 'ore' || scar.p === 'slide') {
          for (let j = 0; j < 8; j++) {
            const px = a + f * (sin(j * 3.45) * 10 + j),
              py = b + f * cos(j * 6) * 6,
              ore = scar.p === 'ore';
            circle(px, py, 4 * f, ore ? '#484159' : '#805645', 3 * f);
            box(px - 2 * f, py - 2 * f, 4 * f, 2 * f, ore ? '#ffc766' : '#ba9260');
          }
        } else if (scar.p === 'spring') {
          circle(a, b, 7 * f, '#257986', 4 * f);
          circle(a - 1, b - 1, 5 * f, '#5bd8d5', 3 * f);
        } else if (scar.p === 'volcano') {
          poly(
            [
              [a - 16 * f, b + 2 * f],
              [a - 5 * f, b - 18 * f],
              [a + 4 * f, b - 18 * f],
              [a + 17 * f, b + 2 * f],
            ],
            '#4b4056',
          );
          line(a - 5 * f, b - 17 * f, a + 4 * f, b - 17 * f, '#ff7b35', max(1, f * 2));
        } else if (scar.p === 'quake') {
          line(a - 12 * f, b - 4 * f, a + 2 * f, b + 6 * f, '#634443', max(1, f * 2));
          line(a + 2 * f, b + 6 * f, a + 15 * f, b - 1 * f, '#634443', max(1, f * 2));
        } else {
          circle(a, b, 10 * f, '#663d3588', 5 * f);
          if (n < 13 && !scar.out) {
            circle(a, b - 2 * f, 4 * f, '#ee6022', 6 * f);
            circle(a, b - 3 * f, 2 * f, '#ffda73', (3 + sin(t * 8)) * f);
          }
        }
      }
      const fauna = [
        ['fox', 0.51, 0.34],
        ['deer', -0.46, 0.26],
        ['hare', 0.45, -0.26],
      ];
      for (let [a, u, v] of fauna) {
        for (let k = 0; k < (multi ? min(2, i.animals[a]) : min(1, i.animals[a])); k++) {
          let p = k === 0 ? u : u * 0.72,
            b = k === 0 ? v : -v;
          let n = t * 0.32 + i.id + k * 2,
            tx = p + 0.071 * sin(n),
            ty = b + 0.068 * cos(n * 1.71);
          const X = i.x + tx * i.rx,
            Y = i.y + ty * i.ry;
          const dead = i.fallen,
            near =
              dead &&
              dead.animal === a &&
              day - dead.d < 16 &&
              Math.hypot((dead.x - X) / i.rx, (dead.y - Y) / i.ry) < 0.22;
          at(
            a,
            near ? i.x - i.rx * 0.61 : X,
            near ? i.y + i.ry * 0.07 : Y,
            a === 'hare' ? 1.56 : a === 'fox' ? 1.99 : 1.8,
            0,
            cos(n) > 0,
            a,
            i.id,
          );
        }
      }
      const ritual = i.customs.find(
        (v) =>
          v.stage && (v.cadence === 'moon' + W.phase(day) || (v.cadence === 'year' && day % 360 < 3)),
      );
      let count = multi ? min(26, 6 + floor(Math.log2(i.pop))) : min(10, 3 + i.stage);
      for (let j = 0; j < count; j++) {
        let n = j * 2.4 + i.id + sin(t * 0.37 + j) * 0.63;
        let v = ritual ? 0.296 : 0.15 + 0.2 * q(),
          u = sin(n) * v - 0.04,
          dy = cos(n) * v * 0.68 + 0.12;
        at(
          'villager',
          i.x + i.rx * u,
          i.y + i.ry * (dy + 0.007 * sin(t * 6 + j)),
          multi ? 1.54 : 1.39,
          j % 5,
          false,
          'human',
          i.id,
        );
      }
      if (i.stage >= 3 && !i.fx.fog && !i.fx.discord && !i.fx.slide) {
        let p = (t * 0.012 + i.id * 0.28) % 1,
          j = s.isles[(i.id + 2) % 5],
          x = i.x + (j.x - i.x) * p,
          y = i.y + (j.y - i.y) * p;
        if (W.nearest(s, x, y)[1] > 1.04) at('fish', x, y, 1.54);
      }
      if (multi) {
        if (ritual) {
          const [a, b] = point(i.x, i.y + i.ry * 0.31);
          box(a - 7 * f, b - 4 * f, 14 * f, 4 * f, '#ae4936');
          box(a - 5 * f, b, 10 * f, 2 * f, '#844129');
          star(a, b - 8 * f, 4, '#ffec9c');
        }
      }
      if (!tool && z < 2.34) labels.push({ i, x: anchorX, y: anchorY + h * 0.78 });
    }
    arch.sort((a, b) => a.y - b.y);
    for (let a of arch) {
      let v = a.size;
      circle(a.x, a.y, 4.2 * v, '#1b42344f', 1.25 * v);
      A.draw(c, a.key, a.x, a.y, v, a.scheme, a.flip);
      if (a.who) figures.push(a);
      if (a.isle !== -1 && !a.who) {
        const isle = s.isles[a.isle];
        if (
          (a.key === 'house' || a.key === 'hut') &&
          isle.customs.some((v) => v.key === 'sign-bolt-fire' && v.stage)
        ) {
          box(a.x - v, a.y - 3 * v, v * 2, 3 * v, '#bd372b');
        }
        if (a.key === 'shrine' && multi) {
          const x = a.x,
            y = a.y - 14 * v;
          line(x, y, x, y - 5 * v, '#42253d', max(1, v * 0.6));
          const shade = {
            moon: '#fff7bc',
            ice: '#b3eeff',
            growth: '#a1e565',
            wind: '#d5ecf3',
            life: '#ff84ac',
            rain: '#4dedff',
            stone: '#e7b5be',
            fire: '#fe6145',
            sun: '#ffbc39',
            mercy: '#ffffff',
            plenty: '#ffd568',
            night: '#654888',
            water: '#3684d4',
            insight: '#d9a5f4',
            chance: '#a5e690',
            wonder: '#f1d5fa',
          };
          for (let j = 0; j < 7; j++)
            box(
              x + j * v * 0.85,
              y - 5 * v + sin(t * 4 - j * 0.55) * v * 0.46,
              v,
              3.3 * v,
              shade[isle.face] || '#ffe18b',
            );
          if (isle.face === 'moon') circle(x + v * 2, y - 3.6 * v, v, '#94629a');
        }
      }
    }
    for (const args of atmos) weather(...args, f, t, day, multi);
    // Soft coastal stripes and flocks. Night is gentle so work is always legible.
    let night = 0;
    if (window.slowWorld) night = 0.32 * (0.5 + 0.5 * cos((s.t / 86400) * PI * 2));
    if (night) {
      c.fillStyle = 'rgba(27,22,81,' + night + ')';
      c.fillRect(0, 0, sw, sh);
    }
    for (let j = 0; j < 5; j++) {
      let n = ((t * 10 + j * 26) % (sw + 110)) - 80,
        m = sh * 0.32 + sin(j * 1.5) * 11 + sin(t * 0.27) * 18;
      line(n - 4, m + sin(t * 4 + j) * 2, n, m + 1, '#fff7dbd9', 1.4);
      line(n, m + 1, n + 4, m + sin(t * 4 + j) * 2, '#fff7dbd9', 1.4);
    }
    for (let l of labels) {
      c.font = 'bold ' + (sw < 500 ? 13 : 15) + 'px DM,sans-serif';
      let x = round(l.x),
        y = round(l.y),
        w = round(c.measureText(l.i.name).width / 2) + 10,
        pick = l.i.id === selected;
      const edge = pick ? '#ffca62' : '#a1c1b8',
        bg = pick ? '#382a33' : '#11283b';
      box(x - w, y - 10, w * 2, 24, '#081c31ac');
      box(x - w - 1, y - 10, 2 * w + 2, 20, edge);
      box(x - w + 1, y - 12, 2 * w - 2, 24, edge);
      box(x - w, y - 9, w * 2, 18, bg);
      box(x - w + 2, y - 11, 2 * w - 4, 22, bg);
      c.fillStyle = pick ? '#ffdd88' : '#fff3d6';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(l.i.name, x, y + 0.2);
      l.w = w;
      l.x = x;
      l.y = y;
    }
    if (target) {
      const [x, y] = point(target.x, target.y);
      c.beginPath();
      c.arc(x, y, 17, 0, PI * 2);
      c.strokeStyle = '#35283c';
      c.lineWidth = 4;
      c.stroke();
      c.strokeStyle = '#ffdd68';
      c.lineWidth = 2;
      c.stroke();
      star(x, y, 5, '#fff0a4');
      for (let j = -1; j <= 1; j += 2) {
        box(x - 1, y + 19 * j - 4, 3, 9, '#fff7cf');
        box(x + 19 * j - 4, y - 1, 9, 3, '#fff7cf');
      }
    }
    if (effect) {
      let age = (performance.now() - effect.time) / 1000;
      if (age >= 1.5) effect = null;
      else {
        const [x, y] = point(effect.x, effect.y);
        c.save();
        c.globalAlpha = min(1, (1.5 - age) * 1.5);
        let col =
          {
            fire: '#ffb257',
            water: '#78eaff',
            rain: '#90e4ff',
            ice: '#ffffff',
            life: '#ffbace',
            growth: '#a2ff90',
            night: '#d3a7fa',
            mercy: '#c4ffb9',
            insight: '#edccfa',
            wind: '#c3f7f7',
          }[W.powers[effect.p]?.domain] || '#fff6a0';
        if (effect.p === 'meteor' && age < 0.45) {
          line(x + 160, y - 270, x, y, '#c0513f', 6);
          line(x + 155, y - 270, x, y, '#ffcb55', 4);
          circle(x, y, 10, '#fff0bc');
        }
        if (effect.p === 'bolt' && age < 0.47) {
          let a = x,
            b = y;
          for (let k = 1; k <= 20; k++) {
            let u = x + r() * 26 - 14 + k * 0.75,
              v = y - k * 38;
            line(a, b, u, v, '#cc86ff', 6);
            line(a + 2, b, u + 2, v, '#fffde0', 2);
            a = u;
            b = v;
          }
        }
        c.beginPath();
        c.arc(x, y, age * 57, 0, PI * 2);
        c.strokeStyle = col;
        c.lineWidth = 2;
        c.stroke();
        for (let k = 0; k < 38; k++) {
          let angle = k * 2.4,
            v = age * (33 + k * 2);
          star(x + v * sin(angle), y + v * cos(angle) - age * 19, 1 + (k % 3), col);
        }
        c.restore();
      }
    }
  }
  function hit(x, y, tool) {
    if (!tool) {
      const l = labels.find((l) => abs(l.x - x) < l.w + 5 && abs(l.y - y) < 17);
      if (l) return { label: l.i };
    }
    let near = null,
      score = Infinity;
    for (let a of figures) {
      const dist = Math.hypot(x - a.x, y - a.y + 3 * a.size);
      if (dist < max(6, (a.who === 'human' ? 3 : 5) * a.size) && dist < score) {
        near = a;
        score = dist;
      }
    }
    let [u, v] = world(x, y);
    // Keep the actual point of impact. Sprite identity is a hit test only.
    return { x: u, y: v, subject: near?.who || null, actor: near };
  }
  function flash(x, y, p) {
    effect = { x, y, p, time: performance.now() };
  }
  return {
    init,
    resize,
    paint,
    hit,
    point,
    world,
    move,
    zoom,
    focus,
    reset,
    flash,
    get level() {
      return z;
    },
    get subjects() {
      return figures;
    },
  };
})();
