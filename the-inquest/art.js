'use strict';
const Etch = (() => {
  const ink = '#081920',
    dark = '#112933',
    steel = '#34525a',
    reed = '#658083',
    paper = '#f9dfab',
    gold = '#f9b66c',
    flame = '#f99442',
    red = '#ca5641';
  const box = (x, y, w, h, f = ink, more = '') =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" fill="' +
    f +
    '" ' +
    more +
    '/>';
  const disk = (x, y, r, f = ink, extra = '') =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" ' + extra + '/>';
  const line = (x, y, a, b, f = ink, w = 1) =>
    '<path d="M' + x + ' ' + y + 'L' + a + ' ' + b + '" stroke="' + f + '" stroke-width="' + w + '"/>';
  const path = (d, f = ink, more = '') => '<path d="' + d + '" fill="' + f + '" ' + more + '/>';
  const wire = (d, c, w = 2) =>
    path(d, 'none', 'stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"');
  const put = (x, y, inset, z = 1, ex = '') =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + z + ')" ' + ex + '>' + inset + '</g>';
  const label = (x, y, s, f = paper, size = 17, anchor = 'middle') =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" fill="' +
    f +
    '" font-family="Mono,monospace" font-size="' +
    size +
    '" text-anchor="' +
    anchor +
    '">' +
    s +
    '</text>';
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const svg = (view, s, aria) =>
    '<svg class="etch" viewBox="' +
    view +
    '" role="img" aria-label="' +
    aria +
    '" xmlns="http://www.w3.org/2000/svg">' +
    s +
    '</svg>';
  const grad = (name, colours) =>
    '<linearGradient id="' +
    name +
    '" x1="0%" x2="0%" y1="0%" y2="100%">' +
    colours
      .map((c, j) => '<stop offset="' + j / (colours.length - 1) + '" stop-color="' + c + '"/>')
      .join('') +
    '</linearGradient>';
  function defs(id) {
    return (
      '<defs>' +
      grad(id + 'sky', [ink, '#153842', '#3d7278', '#94a79a', '#ffd39a']) +
      grad(id + 'water', ['#829392', '#476c71', '#204452', '#0e2631', ink]) +
      '<radialGradient id="' +
      id +
      'glow"><stop stop-color="#ffbd68" stop-opacity=".8"/><stop offset="1" stop-color="#fd963e" stop-opacity="0"/></radialGradient>' +
      '<pattern id="' +
      id +
      'hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M-1 1L1 -1M0 5L5 0M4 6L6 4" stroke="' +
      ink +
      '" opacity=".52" stroke-width="1.3"/></pattern></defs>'
    );
  }
  function lamp(x, y, id, z = 1) {
    return put(
      x,
      y,
      path('M-6 0h12L4 -18H2.2V-90h6L13 -120H-13L-8 -90H-2.2V-18H-4Z') +
        path('M-16 -120H16L0 -135Z') +
        disk(0, -135, 3) +
        disk(0, -106, 45, 'url(#' + id + 'glow)') +
        path('M-10 -118h20l-4 25H-6Z', gold) +
        path('M-6 -118H3L1 -95H-4Z', '#fff3ba') +
        line(-3, -120, -2, -90, dark, 1.5) +
        line(-2, -87, -2, -26, gold, 1),
      z,
    );
  }
  function roof(x, y, w, h, r, c, side, lit) {
    let left = r() > 0.48,
      chim = Math.floor(w * 0.63),
      floors = Math.max(1, Math.floor(h / 24)),
      n = Math.max(1, Math.floor(w / 16));
    let art = box(chim, -15, 7, 26, c) + box(chim - 1, -15, 9, 3, c);
    art += box(0, 9, w, h, c) + box(left ? w - 9 : 0, 9, 9, h, side);
    art +=
      path('M-3 10L' + w * 0.31 + ' -8H' + (w - 5) + 'L' + (w + 3) + ' 10Z', side) +
      path('M-3 10L' + w * 0.31 + ' -8L' + w * 0.58 + ' 10Z', c);
    if (lit) {
      art += line(0, 11, w, 11, reed, 1) + line(4, 12, 4, h + 7, steel, 1);
      for (let f = 0; f < floors; f++)
        for (let j = 0; j < n; j++) {
          const a = ((j + 0.5) * w) / n - 3,
            b = 18 + f * 23;
          art += box(a, b, 6, 11, r() > 0.72 ? (r() > 0.55 ? gold : paper) : ink);
          art += line(a - 1, b + 4, a + 7, b + 4, c) + line(a - 1, b + 12, a + 7, b + 12, side);
        }
    }
    return put(x, y, art);
  }
  function skyline(r, id) {
    let s = '';
    for (let j = 0; j < 3; j++) {
      let col = ['#6c8987', '#436972', '#244851'][j],
        shade = ['#8b9f94', '#55797c', '#193843'][j];
      let a = 325 + j * 48;
      s += path(
        'M0 ' + a + 'Q180 ' + (a + 90) + ' 350 ' + (a + 65) + 'T800 ' + (a - 18) + 'V525H0Z',
        shade,
      );
      for (let x = -5; x < 800; ) {
        const w = 20 + Math.floor(r() * 24) + j * 5;
        const y = Math.floor(a + 57 * Math.sin((Math.PI * x) / 800) + r() * 37 - 18);
        s += roof(x, y, w, 520 - y, r, col, shade, false);
        x += w - 1;
      }
    }
    for (const [x, y, w] of [
      [72, 241, 18],
      [110, 283, 13],
      [654, 293, 13],
      [763, 254, 19],
      [580, 342, 14],
    ]) {
      s += put(
        x,
        y,
        path('M0 0H' + w + 'L' + (w + 5) + ' 220H-6Z', '#28505a') +
          box(-3, 0, w + 6, 8, '#213e47') +
          box(1, 9, w * 0.35, 170, '#56767a'),
      );
      s += put(
        x,
        y,
        '<g class="smoke">' +
          path(
            'M0 0Q10 -14 -11 -18T-57 -34T-130 -44L-211 -80Q-88 -70 -61 -51T-8 -37Q21 -28 12 0Z',
            '#68858980',
          ) +
          '</g>',
      );
    }
    s += put(
      346,
      348,
      path('M-24 138V12H-16V0H-11L0 -73L13 0H17V13H23V138Z', '#2e5158') +
        box(-24, 12, 47, 3, steel) +
        disk(0, 29, 11, paper) +
        wire('M0 20V29L6 32', dark, 1.7) +
        repeat(4, (j) => box(-14 + j * 8, 53, 4, 27, dark)),
    );
    for (let x = -20; x < 810; ) {
      const y = Math.floor(392 + 48 * Math.sin((Math.PI * x) / 800) + r() * 46),
        w = 48 + Math.floor(r() * 23);
      s += roof(x, y, w, 512 - y, r, jitter(r), dark, true);
      x += w - 1;
    }
    return s;
  }
  const jitter = (r) => (r() > 0.5 ? '#203e46' : '#294b50');
  function tug(x, y, id, z = 1) {
    let ship = wire('M-90 6L-49 -117L32 -47L75 -87L100 0M75 -86L-28 -43', dark, 1.6);
    ship += box(-51, -120, 3, 130) + path('M-50 -117H-86L-78 -110L-90 -103L-50 -105Z', red);
    ship +=
      box(74, -91, 3, 96) +
      box(-26, -34, 89, 34) +
      box(-33, -38, 102, 6) +
      box(15, -56, 32, 22) +
      box(12, -60, 39, 5);
    ship += path('M-13 -35L-20 -82H-1L5 -35Z') + box(-22, -84, 23, 4) + line(-17, -70, 1, -70, red, 7);
    ship +=
      repeat(6, (k) => box(-18 + 13 * k, -27, 8, 11, k === 4 ? ink : gold)) +
      box(21, -52, 9, 10, paper) +
      box(33, -52, 8, 10, flame);
    ship +=
      box(-103, -9, 219, 10) +
      repeat(18, (k) => box(-102 + k * 12, -19, 1.6, 14)) +
      line(-102, -19, 105, -19);
    ship +=
      path('M-125 -14L-98 -6H89L124 -21L108 10L82 20H-81L-110 12Z') +
      line(-92, 10, 95, 10, red, 3) +
      repeat(12, (i) => disk(i * 13 - 71, 0, 2, i % 3 ? reed : gold));
    ship +=
      disk(75, -86, 12, 'url(#' + id + 'glow)') +
      disk(75, -86, 2.5, paper) +
      path(
        'M-12 -85Q-50 -120 -83 -96Q-120 -123 -174 -130Q-168 -115 -147 -117Q-99 -80 -65 -88Q-36 -100 -12 -81Z',
        '#11333f88',
        'class="smoke"',
      );
    return put(x, y, '<g class="bob">' + ship + '</g>', z);
  }
  function signal(x, y, z = 1) {
    return put(
      x,
      y,
      box(-63, -60, 109, 72) +
        box(-69, -119, 125, 64, dark) +
        box(-75, -62, 140, 9) +
        path('M-81 -117L-40 -157H14L71 -117Z') +
        line(-80, -117, 70, -117, reed, 3) +
        box(27, -168, 11, 34) +
        box(24, -171, 17, 5) +
        repeat(
          7,
          (j) =>
            box(-62 + j * 16, -108, 12, 33, j === 2 ? steel : gold) +
            box(-62 + j * 16, -108, 12, 14, paper),
        ) +
        box(-70, -94, 127, 3) +
        box(21, -40, 11, 40, steel) +
        box(-36, -38, 18, 26, gold) +
        box(-28, -38, 2, 26) +
        line(-35, -28, -18, -28, ink, 2) +
        box(-85, -66, 159, 4) +
        box(83, -200, 6, 199) +
        box(77, -190, 20, 13) +
        disk(85, -184, 5, '#e65b42') +
        path('M89 -188L150 -202L152 -190L89 -178Z', red) +
        line(117, -195, 120, -185, paper, 10) +
        repeat(7, (j) => line(76, -164 + 19 * j, 87, -164 + 19 * j, ink, 2)) +
        wire('M-75 -49L-111 8H-95L-61 -51M70 -80L99 0', ink, 4),
      z,
    );
  }
  function posts(id) {
    return (
      box(0, 509, 800, 14, dark) +
      box(0, 507, 800, 5) +
      repeat(48, (k) => box(17 * k, 491, 2, 18)) +
      line(0, 492, 800, 492, ink, 2) +
      repeat(7, (k) => lamp(55 + k * 118, 511, id, 0.51))
    );
  }
  function water(r, id) {
    let a = box(0, 522, 800, 378, 'url(#' + id + 'water)');
    for (let j = 0; j < 550; j++) {
      const y = 522 + Math.floor(r() * 312),
        x = r() * 800;
      const lit = Math.abs(x - 486) < (y - 482) * 0.52 || (x % 118 > 46 && x % 118 < 65);
      a += box(
        x,
        y,
        3 + r() * 34,
        1 + r() * 3,
        lit && r() < 0.68 ? gold : r() > 0.5 ? '#abc7bd' : ink,
        'opacity="' + (0.15 + r() * 0.42) + '"',
      );
    }
    return a;
  }
  function bollard(x, y, z = 1) {
    return put(
      x,
      y,
      box(-12, -50, 24, 54) +
        box(-16, -50, 32, 8) +
        box(-12, -42, 3, 39, steel) +
        line(-15, -50, 16, -50, reed, 2) +
        wire('M-16 -31L16 -34M-15 -29L16 -31', '#937457', 2.3),
      z,
    );
  }
  function detective(x, y, z = 1) {
    let d =
      path(
        'M-65 0L-50 -63L-47 -132L-36 -180L-17 -186V-212H15L24 -191L34 -185L50 -174L57 -131L69 -78L51 -64L42 -96L68 0Z',
      ) +
      path('M-32 -184L10 -205L33 -197L34 -184Z') +
      path('M-17 -199Q-40 -243 0 -253Q31 -254 25 -226L33 -216L26 -214L24 -198Z') +
      path('M-46 -227L-28 -231Q-29 -267 -9 -266L10 -265Q28 -262 26 -235L46 -231L38 -226L-36 -223Z') +
      wire('M-44 -228L-25 -232Q-29 -267 -6 -266L12 -265Q27 -263 26 -236L45 -230L18 -229', '#9a8569', 2) +
      path('M-27 -241L26 -245V-235L-28 -232Z', '#283942') +
      path('M26 -226L33 -216L27 -214L23 -201L17 -207L20 -222Z', '#e7a363') +
      path(
        'M21 -196L42 -199L34 -180L54 -172L40 -161L12 -168L-25 -154L-44 -149L-34 -165L-14 -173Z',
        '#993a2d',
      ) +
      path('M38 -195L30 -179L53 -173L26 -176L7 -169L-29 -161L12 -178Z', '#ef7851') +
      wire(
        'M-52 -36L-42 -142L12 -157L-16 -115L-28 -26M-55 -88L-45 -134L-33 -153M-14 -16L-6 -123M43 -160L58 -119',
        steel,
        2,
      ) +
      path('M36 -163L21 -124L51 -58L43 -106L64 -76L56 -131Z', dark) +
      wire('M54 -170L66 -103L76 -75L57 -62', '#dda265', 2) +
      path('M60 -65L83 -72L91 -58L69 -45Z') +
      wire('M75 -50Q81 -89 92 -49', '#bba173', 3) +
      box(70, -43, 27, 46, steel) +
      box(74, -39, 19, 35, paper) +
      box(68, -45, 31, 6) +
      line(82, -42, 82, 1, ink, 3);
    return put(x, y, d, z);
  }
  function town(mode = 'town', frame = 0, c = null) {
    const id = mode,
      r = Greywick.rand(8148),
      cover = mode === 'cover',
      film = mode === 'film',
      lanes = mode === 'sight';
    let art = defs(id) + box(0, 0, 800, 540, 'url(#' + id + 'sky)');
    art += repeat(90, () => disk(r() * 800, r() * 339, r() * 1.5, '#fceace99'));
    art +=
      disk(505, 295, 147, 'url(#' + id + 'glow)') +
      disk(505, 295, 57, '#ffe7ad') +
      disk(505, 295, 54, '#ffdf9d');
    for (let j = 0; j < 24; j++) {
      const x = r() * 880 - 150,
        y = r() * 150 + 210;
      art += put(x, y, path('M0 0l40 -2 41 -6 74 1 64 7 -108 3Z', j % 2 ? '#243f4c55' : '#c5ccac40'));
    }
    art += skyline(r, id) + posts(id) + water(r, id);
    art += repeat(11, (j) =>
      put(
        370 + Math.sin(j * 3.45) * 111,
        204 + j * 8,
        wire('M-12 -3Q-6 -4 0 3Q3 -5 14 -6', dark, 2),
        0.45 + r() * 0.65,
      ),
    );
    if (!lanes) {
      art +=
        signal(655, 510, 0.92) + roof(74, 382, 121, 119, r, dark, ink, true) + lamp(221, 528, id, 0.98);
      art += tug(
        film ? (frame < 5 ? 710 - frame * 22 : 457) : 476,
        film && frame >= 5 ? 632 : 586,
        id,
        0.82,
      );
    }
    if (cover) {
      art += path('M0 594L355 726L550 900H0Z') + path('M800 786L508 812L455 900H800Z');
      art +=
        wire('M0 610L319 730L493 875M0 639L292 742L448 889', steel, 4) +
        wire('M31 607Q121 765 200 672Q258 803 392 727', ink, 9);
      art +=
        lamp(88, 659, id, 2.32) +
        bollard(393, 777, 1.32) +
        bollard(690, 822, 1.57) +
        detective(219, 788, 1.16);
      art += path('M0 732L224 752L489 866L800 799V900H0Z');
      art += box(0, 724, 800, 170, 'url(#coverhatch)');
    } else if (!lanes) {
      art +=
        path('M0 604L243 634L292 747L800 672V910H0Z', ink) +
        box(0, 739, 800, 144, dark) +
        line(266, 745, 795, 677, reed, 4);
      art += put(
        17,
        613,
        box(0, -39, 156, 73, dark) +
          path('M-9 -35L46 -84H139L168 -35Z') +
          repeat(4, (j) => box(25 + j * 31, -28, 18, 24, j % 2 ? flame : paper)) +
          box(5, -39, 156, 6),
      );
      art +=
        lamp(265, 697, id, 1.25) +
        lamp(698, 717, id, 1.16) +
        bollard(760, 718) +
        bollard(359, 740, 0.8) +
        wire('M363 712Q530 815 760 687', ink, 7);
      art +=
        path('M344 704L372 654L580 649L612 690Z', '#3b4441') +
        repeat(12, (j) => line(365 + j * 20, 701 - j, 378 + j * 18, 655 - j / 2, ink, 2));
      const lift = film && frame >= 3 && !c.n.attack ? 525 : 617;
      art +=
        box(381, 594, 7, 73) +
        box(568, 595, 7, 66) +
        line(382, 618, lift === 525 ? 416 : 573, lift, ink, 7) +
        line(382, 619, lift === 525 ? 416 : 573, lift + 1, paper, 2);
      if (film) {
        const cloth = { red, yellow: gold, blue: '#75c6f9' }[c.colour];
        if (frame === 2) art += put(464, 675, person(0, 0, 1.6, paper));
        if (frame === 3) {
          if (c.n.attack)
            art += put(
              399,
              672,
              put(-13, -5, person(0, 0, 1.6, paper), 1, 'transform-origin="0 0"') +
                person(19, 0, 1.55, cloth) +
                wire('M21 -58L-12 -50M23 -52L-8 -44', cloth, 6),
            );
          else
            art += put(
              475,
              649,
              person(0, 0, 1.5, paper) + wire('M-33 9L-49 -16M29 0L50 -27M-17 0L-19 -15', paper, 3),
            );
        }
        if (frame === 5) art += line(380, 634, 362, 704, paper, 2) + line(535, 635, 577, 694, paper, 2);
      }
    }
    return svg(
      cover ? '0 0 800 900' : lanes ? '0 229 800 345' : '0 200 800 600',
      art,
      'The railway, ferry and lamplit houses of Greywick',
    );
  }
  function person(x, y, z, col) {
    return put(
      x,
      y,
      disk(0, -45, 6, col) + path('M-6 -39H6L10 -15H6L5 0H1V-14H-2L-3 0H-7L-9 -14Z', col),
      z,
    );
  }

  function sight(c, t, film = false) {
    const id = 'lens',
      r = Greywick.rand(9),
      d = t - c.offset;
    let body = defs(id) + box(0, 0, 720, 320, '#839c96') + disk(472, 58, 42, paper);
    for (let x = 0; x < 740; x += 53) body += roof(x, 71 + r() * 27, 54, 100, r, steel, dark, true);
    body +=
      box(0, 137, 720, 130, '#48717a') +
      repeat(90, () =>
        box(r() * 700, 137 + r() * 86, 10 + 26 * r(), 1.5, r() > 0.5 ? '#93a798' : '#295362'),
      );
    body +=
      box(188, 204, 352, 12, dark) +
      repeat(10, (k) => box(201 + k * 36, 215, 8, 38)) +
      line(189, 175, 544, 175, dark, 4);
    body +=
      lamp(449, 205, id, 1.17) +
      lamp(257, 204, id, 0.76) +
      person(359, 204, 1.26, paper) +
      wire('M337 220H380M337 132H380', '#f6daac', 3);
    if (film) {
      const cloth = { red, yellow: gold, blue: '#75c6f9' }[c.colour];
      body += c.n.attack
        ? person(379, 204, 1.2, cloth) + wire('M380 167L360 162', cloth, 5)
        : wire('M365 189L388 130', ink, 3) + path('M379 130L411 122L395 143L383 142Z', cloth);
    }
    body += box(0, 250, 720, 90, dark) + box(0, 246, 720, 8, ink) + line(0, 250, 720, 250, steel, 2);
    body += repeat(14, (j) => line(5 + j * 53, 290, 5 + j * 53, 320, ink, 10));
    const head = 478 + (d - c.start) * 190;
    for (let j = 0; j <= c.end - c.start; j++) {
      const x = head - 184 * (j + 1);
      let carriage =
        box(0, 130, 187, 90, dark) +
        box(-3, 118, 186, 14, ink) +
        box(-2, 215, 190, 11, ink) +
        path('M0 119l7 -29 21 -2 20 -15 17 -6 25 8 36 -9 20 19 22 2 12 34Z') +
        repeat(5, (k) => line(0, 132 + k * 17, 183, 132 + k * 17, steel, 2)) +
        repeat(4, (k) => box(5 + k * 55, 122, 8, 94, ink)) +
        wire('M10 135L166 210M169 134L10 210', ink, 6) +
        repeat(2, (k) => disk(39 + k * 104, 231, 16) + disk(39 + k * 104, 231, 8, steel)) +
        label(87, 177, 'G · N · R', '#e7cb93', 18);
      body += put(x, 0, carriage);
    }
    body +=
      repeat(2, (j) => box(9 + j * 685, 0, 17, 315)) +
      box(0, 0, 720, 14) +
      box(0, 298, 720, 23) +
      box(334, 302, 49, 6, flame) +
      wire('M348 26L359 39L370 26Z', gold, 3);
    return svg(
      '0 0 720 311',
      body,
      'Signal box view. ' +
        (d >= c.start && d <= c.end
          ? 'Wagons hide the test figure.'
          : 'A pale test figure is visible on the landing.'),
    );
  }
  function map(c, route) {
    const r = Greywick.rand(43),
      tracks = [
        'M56 192L177 221L323 214L403 181L518 185L636 192',
        'M56 192L120 268L243 279L426 282L535 263L636 192',
        'M56 192L97 92L252 53L450 58L585 91L636 192',
      ];
    let art =
      box(0, 0, 700, 360, '#d2c2a0') +
      path('M0 260L110 257L231 263L397 245L439 275L593 210L700 220V360H0Z', '#52737c');
    for (let k = 0; k < 65; k++)
      art += line(r() * 683, 290 + r() * 70, r() * 670, 302 + r() * 57, '#739493', 0.5);
    for (let j = 0; j < 9; j++)
      for (let m = 0; m < 5; m++) {
        const x = j * 76 + r() * 12,
          y = m * 50 + r() * 13;
        art += put(
          x,
          y,
          box(0, 0, 57, 36, '#aba485', 'stroke="#877f67"') +
            repeat(4, (n) => box(3 + n * 13, 3, 9, 24 + r() * 6, '#c2b59a', 'stroke="#716e5f"')),
          1,
          'transform-origin="0 0"',
        );
      }
    art +=
      wire('M281 0L334 251L339 360', dark, 14) +
      wire('M281 0L334 251L339 360', '#e1cc98', 7) +
      path('M281 0L334 251L339 360', 'none', 'stroke="#454840" stroke-width="12" stroke-dasharray="3 6"');
    art += repeat(3, (k) => wire(tracks[k], paper, 13) + wire(tracks[k], dark, 3));
    if (route >= 0) art += wire(tracks[route], '#fff2c8', 15) + wire(tracks[route], '#ad382a', 9);
    art += repeat(3, (k) =>
      put(
        [327, 351, 365][k],
        [180, 316, 33][k],
        box(-91, -21, 182, 39, k === route ? '#8a3425' : dark, 'rx="4"') +
          label(0, 6, c.paths[k].name, paper, 21),
      ),
    );
    art +=
      disk(56, 192, 15, dark) +
      disk(56, 192, 7, paper) +
      disk(636, 192, 15, dark) +
      disk(636, 192, 7, paper) +
      box(5, 125, 112, 36, dark) +
      label(61, 150, 'POST', paper, 22) +
      box(570, 125, 124, 36, dark) +
      label(632, 150, 'PIER', paper, 22);
    return svg('0 0 700 360', art, 'Street plan, three paths from the post office to the pier.');
  }
  function apparatus(pull, cracked, test) {
    const m = Greywick.rig(pull, cracked),
      go = test && m.bell;
    let art =
      box(0, 0, 690, 288, dark) +
      repeat(17, (k) => line(0, 16 * k, 690, 16 * k, '#243d46')) +
      repeat(44, (k) => line(k * 16, 0, k * 16, 288, '#243d46')) +
      box(28, 232, 629, 10, '#856447') +
      box(25, 229, 635, 5, paper) +
      wire('M126 54H540V176', reed, 5) +
      wire('M120 200V49H322V105', gold, 4) +
      disk(119, 50, 24, dark, 'stroke="#ac8a55" stroke-width="5"') +
      disk(119, 50, 6, gold) +
      disk(322, 54, 25, dark, 'stroke="#ac8a55" stroke-width="5"') +
      disk(322, 54, 8, gold) +
      line(113, 58, 113, test && pull ? 191 : 141, paper, 4) +
      box(77, test && pull ? 191 : 141, 74, 16, gold, 'rx="7"') +
      (test && pull
        ? disk(138, 220, 6, red) + line(65, 103, 92, 103, red, 5)
        : line(58, 106, 157, 106, red, 3) + disk(115, 106, 10, red)) +
      put(
        322,
        139,
        box(-19, -57, 38, 12, steel) +
          disk(0, 26, 15, gold) +
          path(
            'M-62 35Q-34 23 -34 -12A34 34 0 0 1 34 -12Q34 23 62 35Z',
            '#a87a45',
            'stroke="#edc185" stroke-width="4"',
          ) +
          path('M-36 27Q-29 17 -28 -11Q-28 -35 -13 -35L-15 27Z', paper) +
          box(-63, 35, 126, 9, gold),
        1,
        go ? 'class="ring"' : '',
      ) +
      (go ? wire('M262 102Q238 139 262 164M384 103Q410 139 384 164', gold, 5) : '') +
      wire('M389 183H461L487 149', gold, 7) +
      (cracked
        ? path('M434 173L426 183L439 183L426 192H434L445 181H435L445 173Z', ink) + disk(432, 220, 6, gold)
        : '') +
      box(497, 145, 22, 84, steel) +
      box(620, 145, 22, 84, steel) +
      put(513, 158, box(0, -10, 123, 15, gold) + '', 1, go ? 'class="up"' : '') +
      disk(510, 156, 10, ink) +
      disk(510, 156, 5, gold) +
      label(115, 270, 'HANDLE', paper, 20) +
      label(321, 270, 'BELL', paper, 20) +
      label(504, 270, 'CATCH  /  GATE', paper, 20);
    return svg(
      '0 0 690 288',
      art,
      go ? 'The bell rings and the gate rises.' : 'Test rig with handle, bell and gate.',
    );
  }
  function quay() {
    const r = Greywick.rand(41);
    let a =
      defs('dock') +
      box(0, 0, 740, 404, '#50717b') +
      repeat(160, () => box(r() * 730, r() * 220, r() * 51 + 7, 2, r() > 0.5 ? '#a8b3a2' : '#294956')) +
      tug(129, 108, 'dock', 0.94);
    a += path('M0 224L590 145L730 188L750 430H0Z', dark);
    for (let i = 0; i < 19; i++) a += line(i * 60 - 80, 436, i * 40, 222 - i * 4.6, ink, 4);
    a +=
      line(0, 226, 589, 146, reed, 5) +
      bollard(120, 243, 1.36) +
      lamp(695, 230, 'dock', 1.76) +
      wire('M0 170Q119 220 284 153', ink, 9) +
      wire('M360 136L405 170M390 137H607', ink, 8) +
      box(370, 94, 40, 132) +
      box(373, 92, 34, 6, gold) +
      box(584, 92, 44, 134) +
      box(581, 92, 49, 6, gold) +
      box(402, 135, 203, 13, '#a18665') +
      box(440, 111, 78, 56, ink) +
      disk(478, 137, 20, '#b68643') +
      put(
        236,
        288,
        wire('M-32 -48Q-22 -98 42 -81L101 -60', ink, 11) +
          box(-77, -56, 166, 108, '#844531', 'rx="10" stroke="#181717" stroke-width="5"') +
          box(-78, -54, 164, 48, '#ab5e3a', 'rx="12"') +
          repeat(
            2,
            (i) =>
              box(-53 + i * 90, -53, 14, 106, '#4f342a') +
              box(-56 + i * 90, -19, 21, 21, gold) +
              box(-52 + i * 90, -16, 13, 14, ink),
          ) +
          box(-2, -15, 20, 18, gold) +
          disk(8, -8, 3),
      );
    return svg('0 0 740 404', a, 'The mooring, landing gate and the clerk’s leather satchel');
  }
  function portrait(k) {
    const b = k === 'sister',
      woman = b || k === 'office',
      p = woman ? '#b06d48' : '#9b6448';
    let a =
      box(0, 0, 120, 135, b ? '#7b9185' : woman ? '#897462' : '#56757b') +
      repeat(37, (j) => line(0, 5 * j, 128, 5 * j - 64, '#1f3b4322', 1.7)) +
      path('M1 140L9 111L42 96L45 76L81 80L81 98L110 112L122 140Z') +
      path('M43 93L63 108L81 91L88 101L69 135H56L39 104Z', b ? red : paper) +
      (woman ? disk(51, 50, 38) + disk(30, 44, 21) + disk(30, 70, 20) : box(29, 35, 63, 29)) +
      path('M44 29L78 26L89 40L88 56L97 69L89 72L84 90L67 100L50 84L40 68L33 65L31 53L41 56Z', p) +
      path('M70 29L85 41L84 57L96 69L82 67L86 77L79 90L71 91L57 78L63 68L54 51L62 37Z', '#e6b781') +
      path('M64 51L81 49L83 54L77 52L65 55Z') +
      line(69, 57, 83, 56, ink, 1.7) +
      disk(77, 57, 2.5) +
      line(76, 77, 86, 76, ink, 2) +
      path('M30 51Q31 12 67 15L89 22L94 36Q76 35 68 29Q65 45 46 52L42 71L37 53Z') +
      (woman
        ? b
          ? wire('M18 50Q35 19 70 19L85 23', '#a55a3a', 5)
          : path('M12 39L41 21L52 9L76 12L86 23L113 36Z') +
            wire('M53 24Q34 30 31 67', reed, 4) +
            disk(42, 29, 6, gold) +
            disk(72, 57, 11, 'none', 'stroke="#684732" stroke-width="2"') +
            line(42, 56, 61, 59, dark, 1.7)
        : path('M14 18L24 5L82 11L97 25L87 31L111 44L88 42L40 32L23 42Z') +
          line(24, 29, 90, 35, gold, 2) +
          disk(73, 23, 5, gold) +
          path('M50 67L59 80L64 76L75 70L88 73L94 80L84 77L84 92L73 105L61 103L43 88L42 67Z') +
          wire('M52 78L63 95L78 99M44 73L53 89', steel, 2)) +
      path('M10 115L36 96L50 135H23Z', dark) +
      wire('M35 102L23 110L39 124L36 132M88 109L76 132', steel, 3);
    return svg('0 0 120 135', a, 'Witness portrait');
  }
  return { town, quay, sight, map, apparatus, portrait };
})();
