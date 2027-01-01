import { RZ, rnd } from './shapes';

// ===== 홈 지도의 도시, 1인칭 시점, 내비 안내판 =====
// 학기 땅 바깥을 채우는 캠퍼스. 이름은 실제 학교 건물이고, 자리와 모양은 길에 맞춘 것이다
export const CAM = [
    ['상상관', 330, -262, 96, 66, 74],
    ['우촌관', 610, 314, 104, 56, 44],
    ['미래관', 760, -262, 88, 70, 60],
    ['창의관', 1010, 314, 84, 60, 50],
    ['학술정보관', 1190, -262, 98, 72, 56],
    ['공학관', 1400, 314, 106, 62, 48],
    ['연구관', 200, 314, 78, 58, 42],
    ['낙산관', 1590, -270, 92, 70, 40],
    ['인성관', 1830, 236, 72, 60, 40],
  ],
  CAP9 = {
    lt: ['#FFFFFF', '#BCD5F0', '#98BBE2'],
    dk: ['#3C68AE', '#2B4F8F', '#213F76'],
  };
// 길 끝의 나비. 앞날개는 끊기지 않는 한 줄(∞), 뒷날개는 갈라진 길이 올라와 이어진다. 로그인과 지도가 같은 모양을 쓴다. 가운데가 (0, 0)
export const WORD9 = '상상이 날개가 되는 길';
export const BF9 = (() => {
  const N = 120,
    pt = (t) => {
      const d = 1 + Math.sin(t) ** 2,
        u = Math.cos(t) / d;
      return [u * 176, ((-Math.sin(t) * Math.cos(t)) / d) * 200 - 16 * Math.abs(u) ** 1.4];
    },
    seg = (a, b, z?) =>
      'M' +
      [...Array(b - a + 1)]
        .map((_, n) =>
          pt(((a + n) / N) * Math.PI * 2)
            .map((v) => v.toFixed(1))
            .join(' '),
        )
        .join('L') +
      (z ? 'z' : '');
  const flip = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${-x} ${y}`),
    lo = 'M7 26C28 74 58 112 92 112C126 112 134 76 104 50L98 54C118 74 112 101 92 101C64 101 34 70 7 26z',
    li = 'M7 26C34 70 64 101 92 101C112 101 118 74 98 54L60 30z',
    H = 158;
  // 길에서 갈라져 뒷날개 끝으로 가는 갈래. 위로 갈수록 가늘다
  const fork = (w0, w1) => {
    const P = [
        [0, H],
        [3, 122],
        [38, 138],
        [92, 108],
      ],
      b = (t, k) => {
        const q = 1 - t;
        return q * q * q * P[0][k] + 3 * q * q * t * P[1][k] + 3 * q * t * t * P[2][k] + t * t * t * P[3][k];
      },
      L = [],
      R = [];
    for (let n = 0; n <= 24; n++) {
      const t = n / 24,
        x = b(t, 0),
        y = b(t, 1),
        dx = b(Math.min(1, t + 0.01), 0) - b(Math.max(0, t - 0.01), 0),
        dy = b(Math.min(1, t + 0.01), 1) - b(Math.max(0, t - 0.01), 1),
        l = Math.hypot(dx, dy) || 1,
        w = (w0 + (w1 - w0) * t ** 0.6) / 2;
      L.push(`${(x - (dy / l) * w).toFixed(1)} ${(y + (dx / l) * w).toFixed(1)}`);
      R.unshift(`${(x + (dy / l) * w).toFixed(1)} ${(y - (dx / l) * w).toFixed(1)}`);
    }
    return 'M' + [...L, ...R].join('L') + 'z';
  };
  const two = (d) => [d, flip(d)];
  return {
    H,
    up: seg(0, N, 1),
    wl: seg(30, 90, 1),
    wr: seg(90, 120) + seg(0, 30).replace('M', 'L') + 'z',
    hi: seg(10, 51),
    over: seg(20, 40),
    lo: two(lo),
    li: two(li),
    fe: two(fork(22, 10)),
    fr: two(fork(17, 6)),
    fb: two(fork(8, 5)),
  };
})();
// 동네: 큰길과 골목이 휘어지고, 칸의 크기와 쓰임이 저마다 다르다
export const cityOf = (EXx, goal) => {
  const CM = CAM.map(([n, x, ...q]) => [n, EXx > 1700 ? ((x as any) * EXx) / 1640 : x, ...q]),
    S = [],
    H = [],
    X0 = -1500,
    X1 = EXx + 1500,
    R = (n) => rnd(n + 3000),
    put = (p, k) =>
      S.push({
        p,
        k,
      }),
    oval = (x, z, rx, rz, k, n = 28, w = 0) =>
      put(
        [...Array(n)].map((_, i) => {
          const a = (i / n) * 6.283,
            q = 1 + w * Math.sin(a * 3 + x) + w * 0.7 * Math.sin(a * 2 + z);
          return [x + rx * q * Math.cos(a), z + rz * q * Math.sin(a)];
        }),
        k,
      ),
    tree = (x, z, s?) =>
      H.push({
        t: 1,
        x,
        z,
        s: s || 6 + R(x * 3.1 + z) * 5,
      }),
    house = (x, z, w, d, h, a = 0) =>
      H.push({
        c: 1,
        x,
        z,
        w,
        d,
        h,
        a,
      }),
    ring = (x, z, rx, rz, n) => {
      for (let i = 0; i < n; i++) {
        const q = 1 + (R(i * 3 + x) - 0.5) * 0.16;
        tree(
          x + rx * q * Math.cos((i / n) * 6.283),
          z + rz * q * Math.sin((i / n) * 6.283),
          6.5 + R(i + x) * 3,
        );
      }
    };
  // 구부러진 띠: 길과 물
  const rib = (l, w) => {
      const a = [],
        b = [];
      l.forEach((p, i) => {
        const q = l[Math.min(l.length - 1, i + 1)],
          o = l[Math.max(0, i - 1)],
          L = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1,
          nx = (-(q[1] - o[1]) / L) * w,
          nz = ((q[0] - o[0]) / L) * w;
        a.push([p[0] + nx, p[1] + nz]);
        b.push([p[0] - nx, p[1] - nz]);
      });
      return [...a, ...b.reverse()];
    },
    bow = (a, b, m, n = 8) =>
      [...Array(n + 1)].map((_, i) => {
        const t = i / n,
          s = Math.sin(t * Math.PI) * m,
          L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [
          a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / L) * s,
          a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / L) * s,
        ];
      });
  const BASE = [-2080, -1720, -1390, -1130, -860, -610, -392, 352, 566, 830, 1090, 1370, 1680],
    near = (j) => j === 6 || j === 7,
    f = (j, x) =>
      BASE[j] +
      (near(j) ? 0 : (x - 700) * [0.05, -0.03, 0.16, 0.02, -0.03, 0, 0, 0, 0, 0.03, -0.12, 0.03, 0.02][j]),
    HW = (j) => (near(j) || j === 4 || j === 9 ? 15 : 8.5),
    roads = [],
    T0 = [];
  const line = (j) => {
    const l = [];
    for (let x = X0; x <= X1; x += 44) l.push([x, f(j, x)]);
    return l;
  };
  BASE.forEach((_, j) => roads.push([line(j), HW(j), HW(j) > 12]));
  // 물줄기 하나가 위쪽 동네를 지난다
  const st = [];
  for (let t = 0; t <= 1; t += 0.025) st.push([EXx + 640 - t * 2500, -1560 + t * 760 + 46 * Math.sin(t * 6)]);
  const wet = (x, z, m) => st.some((p) => Math.hypot(p[0] - x, p[1] - z) < m);
  put([...line(6), ...line(7).reverse()], 'camp');
  let once = {
    field: 0,
    plaza: 0,
    garden: 0,
  };
  for (let j = 0; j < BASE.length - 1; j++) {
    if (j === 6) continue;
    let x = X0 + R(j * 7) * 160,
      a = null,
      n = 0;
    while (x < X1 + 300) {
      const b = [Math.min(X1, x), Math.min(X1, x + (R(j * 31 + n * 3) > 0.8 ? 120 : 14))],
        bend = 0;
      if (n)
        roads.push([
          bow([b[0], f(j, b[0])], [b[1], f(j + 1, b[1])], bend),
          6.5 + (R(n + j * 3) > 0.8 ? 5 : 0),
          0,
        ]);
      if (a) {
        const L = [],
          h1 = HW(j) + 5,
          h2 = HW(j + 1) + 5,
          wd = Math.min(b[0] - a[0], b[1] - a[1]),
          at = (u, v) => {
            const xt = a[0] + 12 + (b[0] - a[0] - 24) * u,
              xb = a[1] + 12 + (b[1] - a[1] - 24) * u,
              zt = f(j, xt) + h1,
              zb = f(j + 1, xb) - h2;
            return [xt + (xb - xt) * v, zt + (zb - zt) * v];
          },
          dir = Math.atan2(f(j, b[0]) - f(j, a[0]), b[0] - a[0]),
          key = j * 100 + n,
          r = R(key * 1.7),
          cx = at(0.5, 0.5),
          hid = !goal && Math.abs(cx[1]) < 700 && cx[0] > EXx - 330 && cx[0] < EXx + 480;
        for (let q = 0; q <= 6; q++) L.push(at(q / 6, 0));
        for (let q = 6; q >= 0; q--) L.push(at(q / 6, 1));
        const dep = at(0.5, 1)[1] - at(0.5, 0)[1];
        let use = r < 0.5 ? 'home' : r < 0.64 ? 'apt' : r < 0.86 ? 'park' : 'wood';
        if (wd > 270 && dep > 190 && cx[0] > -900 && cx[0] < EXx + 700 && r > 0.3) {
          const s = j > 6 ? ['plaza', 'field'] : ['garden'];
          const o = s.find((q) => !once[q]);
          if (o) {
            once[o] = 1;
            use = o;
          }
        }
        put(L, use === 'park' || use === 'wood' ? 'park' : 'lot');
        if (!hid) {
          if (use === 'home') {
            const c = Math.max(1, Math.floor(wd / 58)),
              rr = dep > 215 ? 3 : 2;
            for (let p = 0; p < c; p++)
              for (let q = 0; q < rr; q++) {
                const k = key * 13 + p * 5 + q * 29,
                  o = at((p + 0.5 + (R(k) - 0.5) * 0.3) / c, (q + 0.5 + (R(k + 1) - 0.5) * 0.26) / rr);
                if ((wet as any)(...o, 58)) continue;
                if (R(k + 2) < 0.3) {
                  if (R(k + 3) > 0.4) tree(o[0], o[1]);
                  continue;
                }
                house(
                  o[0],
                  o[1],
                  26 + R(k + 4) * 20,
                  23 + R(k + 5) * 14,
                  9 + R(k + 6) ** 2 * 26,
                  dir + (R(k + 7) - 0.5) * 0.22,
                );
              }
          } else if (use === 'apt') {
            const c = Math.max(2, Math.floor(wd / 110));
            for (let p = 0; p < c; p++)
              [0.28, 0.72].forEach((q, m) => {
                const o = at((p + 0.5) / c, q);
                if (!(wet as any)(...o, 70))
                  house(o[0], o[1], 70, 19, Math.abs(o[1]) > 700 ? 44 : 27, dir + 0.12);
                if (m) tree(o[0] + 44, o[1] - 34);
              });
          } else if (use === 'park') {
            S.push({
              p: rib(bow(at(0.04, 0.2), at(0.96, 0.82), 0), 4),
              k: 'path',
            });
            if (r > 0.72) {
              const o = at(0.42, 0.56);
              oval(o[0], o[1], wd * 0.2, dep * 0.17, 'sand', 26, 0.1);
              oval(o[0], o[1], wd * 0.17, dep * 0.14, 'pond', 26, 0.1);
            }
            for (let p = 0; p < 11; p++) {
              const o = at(0.07 + R(key + p * 3) * 0.86, 0.08 + R(key * 3 + p * 7) * 0.84);
              if (r <= 0.72 || Math.hypot(o[0] - cx[0], o[1] - cx[1]) > wd * 0.24) (tree as any)(...o);
            }
          } else if (use === 'wood')
            for (let p = 0; p < 20; p++)
              (tree as any)(
                ...at(0.05 + R(key + p * 3) * 0.9, 0.07 + R(key * 3 + p * 7) * 0.86),
                7 + R(p + key) * 6,
              );
          else if (use === 'field') {
            oval(cx[0], cx[1], 118, dep * 0.37, 'track', 34);
            oval(cx[0], cx[1], 100, dep * 0.29, 'field', 34);
            ring(cx[0], cx[1], 142, dep * 0.45, 12);
            (house as any)(...at(0.9, 0.5), 24, 90, 13, dir);
          } else if (use === 'plaza') {
            oval(cx[0], cx[1], 92, 78, 'path', 34);
            oval(cx[0], cx[1], 34, 28, 'sand');
            oval(cx[0], cx[1], 28, 22, 'pond');
            ring(cx[0], cx[1], 74, 61, 11);
            [
              [0.12, 0.22],
              [0.88, 0.24],
              [0.12, 0.8],
              [0.88, 0.8],
            ].forEach(([u, v], i) => (house as any)(...at(u, v), 44, 34, 16 + i * 7, dir));
          } else {
            for (let p = 0; p < 6; p++)
              put(
                [
                  at(0.08, 0.12 + p * 0.13),
                  at(0.56, 0.12 + p * 0.13),
                  at(0.56, 0.2 + p * 0.13),
                  at(0.08, 0.2 + p * 0.13),
                ],
                ['fl1', 'park', 'fl2'][p % 3],
              );
            (house as any)(...at(0.78, 0.3), 52, 40, 18, dir);
            [0.55, 0.72, 0.88].forEach((q) => (tree as any)(...at(0.76, q), 9));
          }
        }
      }
      a = b;
      n++;
      x += 170 + R(j * 17 + n * 9) * 270;
    }
  }
  put(rib(st, 21), 'sand');
  put(rib(st, 17), 'pond');
  // 캠퍼스를 감싸는 길과 양쪽 끝의 광장
  const z0 = RZ(0),
    z1 = RZ(EXx) - 6,
    xl = -560,
    xr = EXx + 470;
  roads.push(
    [bow([xl, f(6, xl)], [xl, f(7, xl)], 0), 13, 1],
    [bow([xr, f(6, xr)], [xr, f(7, xr)], 0), 13, 1],
    [bow([-190, z0], [xl, z0], 0), 9, 0],
  );
  if (goal) roads.push([bow([EXx + 180, z1], [xr, z1], 0), 9, 0]);
  roads.forEach(([l, w, m]) => put(rib(l, w + 2.6), m ? 'mainE' : 'edge'));
  roads.filter((q) => !q[2]).forEach(([l, w]) => put(rib(l, w), 'way'));
  roads.filter((q) => q[2]).forEach(([l, w]) => put(rib(l, w), 'main'));
  const g0 = -92;
  oval(g0, z0, 112, 96, 'edge', 40, 0.02);
  oval(g0, z0, 107, 91, 'path', 40, 0.02);
  oval(g0 - 8, z0, 38, 31, 'park', 26, 0.05);
  ring(g0 - 8, z0, 23, 18, 5);
  ring(g0 - 14, z0, 134, 118, 13);
  [-1, 1].forEach((q) =>
    H.push({
      c: 3,
      x: -2,
      z: z0 + q * 40,
      w: 13,
      d: 13,
      h: 40,
      a: 0,
    }),
  );
  H.push({
    c: 3,
    x: -2,
    z: z0,
    w: 11,
    d: 93,
    h: 9,
    y: 40,
    a: 0,
  });
  oval(-372, z0 - 176, 104, 74, 'park', 30, 0.09);
  oval(-372, z0 - 176, 58, 36, 'pond', 28, 0.12);
  ring(-372, z0 - 176, 94, 66, 9);
  house(-330, z0 + 150, 56, 40, 20, 0.1);
  house(-432, z0 + 176, 44, 36, 15, -0.08);
  tree(-380, z0 + 190);
  tree(-280, z0 + 176, 9);
  if (goal) {
    const e = EXx + 30;
    oval(e, z1, 164, 140, 'edge', 40, 0.02);
    oval(e, z1, 159, 135, 'path', 40, 0.02);
    oval(e, z1, 92, 78, 'park', 32, 0.04);
    ring(e, z1, 126, 107, 14);
    ring(e, z1, 190, 166, 15);
    oval(EXx + 320, z1 - 216, 92, 62, 'park', 30, 0.09);
    oval(EXx + 320, z1 - 216, 52, 32, 'pond', 28, 0.12);
    ring(EXx + 320, z1 - 216, 86, 56, 8);
    house(EXx + 300, z1 + 170, 58, 42, 24, 0.1);
    tree(EXx + 350, z1 + 190);
  }
  if (!goal) {
    const e = EXx + 10;
    [
      [70, -92],
      [104, -40],
      [118, 22],
      [96, 78],
      [44, 116],
      [-22, 130],
      [16, -128],
      [160, -96],
      [178, -10],
      [150, 104],
      [70, 172],
      [-60, 178],
      [-48, -176],
      [110, -180],
    ].forEach(([x, z], i) => tree(e + x, RZ(EXx) + z, 7 + (i % 4)));
  }
  for (let x = -230; x < EXx + 380; x += 66)
    [-1, 1].forEach((q) => {
      const z = q < 0 ? f(6, x) + 34 + R(x) * 42 : f(7, x) - 34 - R(x + 1) * 36;
      if (
        (goal || x < EXx - 240) &&
        !CM.some((c) => Math.abs((c[1] as any) - x) < (c[3] as any) * 0.72 && Math.sign(c[2] as any) === q) &&
        R(x * 2 + q) > 0.34
      ) {
        tree(x, z, 7 + R(x) * 5);
        if (R(x + q * 9) > 0.55) tree(x + 19, z + 13);
      }
    });
  CM.forEach(([n, x, v, w, d, h]) => {
    if (!goal && (x as any) > EXx - 220 && x < EXx + 320) return;
    const o = {
      c: 3,
      x,
      z: ((RZ(x) * 0.25) as any) + v,
      a: 0,
    };
    H.push(
      {
        ...o,
        w: (w as any) + 16,
        d: (d as any) + 14,
        h: 4,
      },
      {
        ...o,
        w,
        d,
        h,
        y: 4,
        n,
        win: 1,
      },
      {
        ...o,
        w: (w as any) * 0.5,
        d: (d as any) * 0.56,
        h: (h as any) * 0.3,
        y: (h as any) + 4,
      },
    );
    [
      [-1, 1],
      [1, 1],
    ].forEach(([a, b]) => {
      const tx = (x as any) + a * ((w as any) / 2 + 16);
      H.push({
        t: 1,
        x: tx,
        z: ((RZ(tx) * 0.25) as any) + v + b * (d as any) * 0.5,
        s: 7,
      });
    });
  });
  S.forEach((q) => {
    const xs = q.p.map((p) => p[0]),
      zs = q.p.map((p) => p[1]);
    q.x = (Math.min(...xs) + Math.max(...xs)) / 2;
    q.z = (Math.min(...zs) + Math.max(...zs)) / 2;
    q.r = Math.hypot(Math.max(...xs) - q.x, Math.max(...zs) - q.z);
  });
  return {
    S,
    H: H.filter((o) => !(o.t && Math.abs(o.z - RZ(o.x)) < 44 && o.x > -260 && o.x < EXx)),
  };
};
export const CTC = {
  lt: {
    lawn: '#F2F4F7',
    lot: '#E9EDF2',
    camp: '#EEF3F3',
    edge: '#D2D9E3',
    way: '#FFFFFF',
    main: '#FFFFFF',
    mainE: '#BAC5D6',
    path: '#F8F9FB',
    sand: '#DFE6EE',
    pond: '#C7E1F3',
    park: '#DEEAE2',
    track: '#DCE3EB',
    field: '#D3E4DA',
    fl1: '#DDE5EC',
    fl2: '#D3E4DA',
    bk: '#E8EDF5',
    pk: '#DAEDDD',
    wt: '#C9E2F5',
    top: '#FCFDFE',
    a: '#D9DFE8',
    b: '#C7CFDB',
    wl: ['#EDE8DC', '#D9D1BF', '#C8BFAB'],
    tx: '#66718C',
    sky: ['#A9D6F5', '#EFF8FF'],
    hill: ['#C3DDD0', '#D8E9E6'],
    fg: '#EFF6FC',
  },
  dk: {
    lawn: '#0D1930',
    lot: '#13213F',
    camp: '#0F2438',
    edge: '#1A2A4B',
    way: '#2B3F66',
    main: '#365081',
    mainE: '#1A2A4B',
    path: '#263650',
    sand: '#263650',
    pond: '#15467A',
    park: '#10303E',
    track: '#25375A',
    field: '#143B45',
    fl1: '#1D2E50',
    fl2: '#143B45',
    bk: '#0C1C43',
    pk: '#0E2B3A',
    wt: '#10345E',
    top: '#20376D',
    a: '#172B58',
    b: '#112247',
    wl: ['#3B4568', '#2D3657', '#242C49'],
    tx: '#93A6CC',
    sky: ['#040B1F', '#17386B'],
    hill: ['#0C2140', '#122C52'],
    fg: '#13305F',
  },
};
