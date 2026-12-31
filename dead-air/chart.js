'use strict';
// Chart coordinates are also the physical positions used by the direction finder.
const Chart = (() => {
  const W = 340,
    H = 218;
  function xy(ev, canvas, index) {
    const r = canvas.getBoundingClientRect(),
      [x, y] = Watch.masts[index];
    return Math.round(
      ((Math.atan2((W * (ev.clientX - r.left)) / r.width - x, y - (H * (ev.clientY - r.top)) / r.height) *
        180) /
        Math.PI +
        360) %
        360,
    );
  }
  function paint(el, s, st) {
    const k = el.width / W,
      ctx = el.getContext('2d');
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const fill = (c, x, y, w, h) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };
    const path = (points, colour, width = 1, dash = [], bg) => {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const p of points.slice(1)) ctx.lineTo(...p);
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      if (bg) {
        ctx.closePath();
        ctx.fillStyle = bg;
        ctx.fill();
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };
    const label = (txt, x, y, c = '#a6c8bf', size = 10.5, align = 'center') => {
      ctx.font = size + 'px Radio,monospace';
      ctx.textAlign = align;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.9;
      ctx.strokeStyle = '#0d2425';
      ctx.strokeText(txt, x, y);
      ctx.fillStyle = c;
      ctx.fillText(txt, x, y);
    };
    const ring = (x, y, r, colour, solid = false) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = ctx.fillStyle = colour;
      ctx.lineWidth = 1;
      solid ? ctx.fill() : ctx.stroke();
    };
    fill('#0a2027', 0, 0, W, H);
    const coast = [
      [-5, 155],
      [10, 159],
      [24, 150],
      [38, 151],
      [45, 141],
      [64, 148],
      [68, 142],
      [83, 146],
      [92, 131],
      [105, 128],
      [111, 113],
      [127, 114],
      [144, 95],
      [149, 104],
      [162, 92],
      [168, 84],
      [182, 94],
      [181, 102],
      [203, 108],
      [201, 119],
      [211, 119],
      [223, 128],
      [248, 128],
      [258, 137],
      [273, 136],
      [284, 148],
      [295, 142],
      [315, 157],
      [319, 170],
      [341, 175],
      [350, 231],
      [-8, 231],
    ];
    for (let i = 4; i > 0; i--)
      path(
        coast.map(([x, y], j) => [x + i * 2 * Math.sin(j * 8), y - i * 7]),
        '#39626079',
        0.6,
        [3, 2],
      );
    path(coast, '#86af94', 1, [], '#29433e');
    for (let i = 1; i <= 6; i++)
      path(
        coast.map(([x, y], j) => [x * 0.92 + 13 + i * 2.4 * Math.sin(j * 8), y + i * 7]),
        '#59776270',
        0.7,
      );
    for (let x of [18, 54, 90, 126, 162, 198, 234, 270, 306]) {
      fill('#92d9cf25', x, 0, 0.6, H);
      label(String.fromCharCode(65 + (x - 18) / 36), x, 11, '#739998', 8);
      for (let y = 18; y <= 206; y += 36) {
        if (x === 18) fill('#92d9cf25', 0, y, W, 0.6);
        fill('#92d9cf42', x - 1.4, y, 3, 0.7);
        fill('#92d9cf42', x, y - 1.4, 0.7, 3);
      }
    }
    const amber = '#ffc07a',
      light = '#d4ddbf',
      mint = '#8de6c8';
    // The broken pier and the exposed rocks split the two approaches.
    path(
      [
        [168, 86],
        [168, 63],
        [174, 63],
      ],
      '#aa9475',
      2.4,
    );
    for (let [x, y] of [
      [162, 41],
      [175, 35],
      [174, 50],
      [156, 67],
      [188, 68],
      [162, 23],
      [158, 55],
    ]) {
      path(
        [
          [x - 2, y],
          [x, y - 3],
          [x + 2, y + 1],
          [x - 2, y],
        ],
        '#b99a76',
        0.8,
        [],
        '#997a5b',
      );
    }
    path(
      [
        [149, 20],
        [188, 29],
        [198, 74],
        [139, 76],
        [149, 20],
      ],
      '#db8755',
      0.75,
      [3, 2],
    );
    label('NORTH PIER', 168, 89, '#ffa06f', 10.5);
    label('WEST', 75, 95, '#bbdcd6', 12);
    label('EAST', 264, 95, '#bbdcd6', 12);
    label('CHANNEL', 75, 107, '#8eb2ac', 9.5);
    label('CHANNEL', 264, 107, '#8eb2ac', 9.5);
    const roads = {
      Ridge: [
        [52, 176],
        [93, 149],
        [132, 134],
        [166, 124],
        [205, 140],
        [249, 147],
        [286, 173],
      ],
      Dunes: [
        [52, 176],
        [110, 190],
        [174, 183],
        [217, 190],
        [286, 173],
      ],
    };
    for (let [name, points] of Object.entries(roads)) {
      const flooded = s.act === 1 && Watch.ready(Watch.get(s, 'flood')) && s.flooded === name;
      const col = flooded ? '#ff8559' : '#cbbe94';
      path(points, col, 1.25, [5, 2]);
      label(name.toUpperCase() + (flooded ? ' ×' : ''), 167, name === 'Ridge' ? 141 : 201, col);
    }
    if (s.act === 2) label('OFFSHORE', 80, 25, '#b9d6ce', 8);
    for (let [x, y, num] of [
      [122, 39, 16],
      [130, 72, 5],
      [52, 57, 23],
      [286, 52, 19],
      [217, 38, 11],
      [24, 101, 14],
      [314, 120, 9],
      [104, 113, 7],
    ])
      label(num, x, y, '#5a888a', 7.5);
    path(
      [
        [315, 44],
        [320, 28],
        [325, 44],
        [320, 41],
        [315, 44],
      ],
      light,
      0.8,
      [],
      light,
    );
    label('N', 320, 24, light, 10);
    ring(320, 38, 12, '#87998b6b');
    function ray(i, deg, pinned) {
      let [x, y] = Watch.masts[i],
        angle = (deg * Math.PI) / 180;
      const end = (a) => [x + 440 * Math.sin(a), y - 440 * Math.cos(a)];
      if (!pinned) path([[x, y], end(angle - 0.105), end(angle + 0.105)], '#0000', 0, [], '#ffa44521');
      path([[x, y], end(angle)], pinned ? mint : '#ffac61', pinned ? 1.3 : 1.7, pinned ? [] : [5, 3]);
    }
    if (st) {
      st.bearings.forEach((angle, i) => ray(i, angle, true));
      if (!Watch.fixed(st)) ray(st.bearings.length, s.aim, false);
      else {
        let [x, y] = Watch.positions[st.origin];
        ring(x, y, 10, amber);
        ring(x, y, 6, amber);
        ring(x, y, 2.8, amber, true);
        path(
          [
            [x - 14, y],
            [x + 14, y],
          ],
          amber,
          1,
        );
        path(
          [
            [x, y - 14],
            [x, y + 14],
          ],
          amber,
          1,
        );
      }
    }
    Watch.masts.forEach(([x, y], i) => {
      let cur = st && i === st.bearings.length;
      ring(x, y, 8, cur ? amber : mint, true);
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#0a2027';
      ctx.fillText(i ? 'B' : 'A', x, y + 3.5);
      label(i ? 'LIGHT' : 'RELAY', x, y + 21, light);
    });
    if (s.act === 1 && Watch.ready(Watch.get(s, 'flood'))) {
      label('GAUGE', 168, 117, light, 8);
    }
  }
  return { paint, xy };
})();
