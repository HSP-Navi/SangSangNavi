import { T } from '../colors';

// ===== 나비 =====
// 경험 하나가 물감 한 방울이다. 방울이 날개에서 번져 섞인다. 가장 많이 한 색이 날개를 채우고, 다음 색은 끝과 뿌리에 물든다
// 색과 무늬는 경험이 정하고, 날개 모양은 사용자가 고른다
export const WF = {
  basic: [0.3, [214, -170, 246, -166, 252, -134, 236, -98], [236, -98, 222, -64, 208, -40, 182, 4]],
  slim: [0.24, [240, -158, 272, -156, 268, -126, 240, -98], [240, -98, 208, -70, 200, -36, 172, -4]],
  tail: [0.34, [212, -186, 250, -194, 256, -164, 226, -122], [226, -122, 194, -82, 222, -34, 184, 12]],
  round: [0.38, [186, -178, 246, -186, 272, -124, 246, -70], [246, -70, 232, -36, 216, -8, 178, 12]],
  tall: [0.2, [204, -204, 228, -212, 236, -186, 226, -140], [226, -140, 214, -92, 204, -40, 168, -2]],
  wide: [0.28, [222, -168, 252, -170, 256, -148, 252, -100], [252, -100, 248, -62, 240, -24, 190, 8]],
};
export const WH = {
  basic: [
    [166, 20, 206, 40, 208, 92, 174, 128],
    [174, 128, 148, 154, 138, 172, 114, 194],
    [114, 194, 98, 208, 74, 206, 58, 184],
  ],
  slim: [
    [160, 8, 196, 22, 206, 64, 182, 106],
    [182, 106, 164, 138, 150, 184, 120, 206],
    [120, 206, 98, 218, 74, 208, 60, 176],
  ],
  tail: [
    [168, 24, 204, 44, 198, 92, 168, 122],
    [168, 122, 142, 146, 146, 176, 142, 218],
    [142, 218, 132, 232, 118, 190, 58, 172],
  ],
  round: [
    [172, 22, 220, 42, 226, 104, 186, 146],
    [186, 146, 160, 174, 126, 190, 100, 186],
    [100, 186, 80, 184, 62, 176, 50, 156],
  ],
  tall: [
    [158, 14, 188, 34, 192, 76, 176, 112],
    [176, 112, 162, 142, 142, 190, 104, 218],
    [104, 218, 86, 222, 70, 200, 56, 170],
  ],
  wide: [
    [178, 20, 212, 32, 214, 74, 196, 110],
    [196, 110, 184, 140, 164, 172, 128, 188],
    [128, 188, 104, 200, 78, 198, 58, 178],
  ],
};
export const FORM = [
  ['basic', '기본'],
  ['round', '둥근 날개'],
  ['slim', '날렵한 날개'],
  ['tail', '꼬리 달린 날개'],
  ['tall', '솟은 날개'],
  ['wide', '넓은 날개'],
]; // 사용자가 고르는 모양
export const bz = (p, t) => {
  const u = 1 - t,
    a = u * u * u,
    b = 3 * u * u * t,
    c = 3 * u * t * t,
    d = t * t * t;
  return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]];
};
// u: 위에서 아래로 0~1, v: 몸통에서 가장자리로 0~1
export const wingPt = (w, k) => {
  const R = w === 'f' ? WF[k].slice(1) : WH[k],
    cut = w === 'f' ? [0, 0.5, 1] : [0, 0.46, 0.78, 1],
    bt = w === 'f' ? WF[k][0] : 0.16;
  return (u, v) => {
    let i = 0;
    while (i < R.length - 1 && u > cut[i + 1]) i++;
    const e = bz(R[i], (u - cut[i]) / (cut[i + 1] - cut[i])),
      r = w === 'f' ? [5, -10 + u * 12] : [5, 4 + u * 20],
      dx = e[0] - r[0],
      dy = e[1] - r[1],
      b = (bt - u * 0.34) * 2 * v * (1 - v);
    return [r[0] + dx * v + dy * b, r[1] + dy * v - dx * b];
  };
};
export const lineOf = (a, z) =>
  'M' + a.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + (z ? 'Z' : '');
export const edgeOf = (P) => {
  const o = [];
  for (let q = 0; q <= 14; q++) o.push(P(0, q / 14));
  for (let q = 1; q <= 48; q++) o.push(P(q / 48, 1));
  for (let q = 14; q >= 0; q--) o.push(P(1, q / 14));
  return lineOf(o, 1);
};
export const veinOf = (P, w) =>
  (w === 'f' ? [0.14, 0.3, 0.46, 0.62, 0.8] : [0.16, 0.34, 0.52, 0.7, 0.86])
    .map((u) => {
      const a = [],
        b = [];
      for (let q = 0; q <= 12; q++) {
        const v = 0.06 + (0.9 * q) / 12,
          p = P(u, v),
          n = P(Math.min(1, u + 0.02), v),
          L = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1,
          h = 1.7 * (1 - q / 12) + 0.35;
        a.push([p[0] + ((n[0] - p[0]) / L) * h, p[1] + ((n[1] - p[1]) / L) * h]);
        b.unshift([p[0] - ((n[0] - p[0]) / L) * h, p[1] - ((n[1] - p[1]) / L) * h]);
      }
      return lineOf(a.concat(b), 1);
    })
    .join('');
export const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4),
  gam = (c) => 255 * (c <= 0.0031308 ? 12.92 * Math.max(0, c) : 1.055 * Math.min(1, c) ** (1 / 2.4) - 0.055);
export const toLab = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255)),
    l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
export const toRgb = (L, A, B) => {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3,
    m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3,
    s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
};
export const LAB = {};
Object.keys(T).forEach((k) => {
  LAB[k] = [toLab(T[k][1]), toLab(T[k][4])];
});
export const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 1540483477);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
// 순위마다 번지기 시작하는 자리
export const SPOT = [
  [0.5, 0.62, 0.36],
  [0.1, 0.86, 0.12],
  [0.92, 0.78, 0.1],
  [0.36, 0.97, 0.1],
  [0.7, 0.3, 0.2],
  [0.7, 0.95, 0.08],
];
// d: [{ k 색, n 이름, a 진하기 }]
export const dropsOf = (w, P, d) => {
  const c = {};
  d.forEach((x) => {
    c[x.k] = (c[x.k] || 0) + (x.a || 1);
  });
  const rk = Object.keys(c).sort((a, b) => c[b] - c[a]);
  return {
    rk,
    l: d.map((x, i) => {
      const s = SPOT[rk.indexOf(x.k)],
        h1 = hash(x.n + w + i),
        h2 = hash(i + x.n + 'v'),
        u = Math.max(0.03, Math.min(0.97, s[0] + (h1 - 0.5) * 2 * s[2])),
        v = Math.max(0.2, Math.min(0.98, s[1] + (h2 - 0.5) * 0.36));
      const p = P(u, v);
      return {
        k: x.k,
        x: p[0],
        y: p[1],
        a: x.a || 1,
        r: (rk[0] === x.k ? 42 : 21 + (15 * c[x.k]) / c[rk[0]]) + 8 * h1,
      };
    }),
  };
};
export const field = (D, ph) => (x0, y0) => {
  const x = x0 + 11 * Math.sin(y0 / 34 + ph) + 5 * Math.sin((x0 + y0) / 21 + ph * 2),
    y = y0 + 10 * Math.sin(x0 / 40 + ph * 1.7),
    o = {};
  let W = 0;
  D.l.forEach((q) => {
    const L = Math.hypot(q.x, q.y) || 1,
      ex = q.x / L,
      ey = q.y / L,
      dx = x - q.x,
      dy = y - q.y,
      al = (dx * ex + dy * ey) / 1.75,
      ac = -dx * ey + dy * ex,
      g = q.a * Math.exp(-(al * al + ac * ac) / (2 * q.r * q.r));
    o[q.k] = (o[q.k] || 0) + g;
    W += g;
  });
  return [o, W];
};
// 해 본 색은 적게 했어도 날개 어딘가에서 또렷이 보이게 한다
export const rich = (D, P) => {
  const pts = [];
  for (let a = 0.04; a < 1; a += 0.08) for (let v = 0.3; v < 0.99; v += 0.1) pts.push(P(a, v));
  for (let n = 0; n < 9; n++) {
    const F = field(D, 0),
      mx = {};
    pts.forEach((p) => {
      const [o] = F(p[0], p[1]);
      let s = 0;
      Object.values(o).forEach((x) => {
        s += (x as any) ** 2.3;
      });
      Object.keys(o).forEach((k) => {
        mx[k] = Math.max(mx[k] || 0, o[k] ** 2.3 / (s || 1));
      });
    });
    const weak = D.rk.slice(1).filter((k) => mx[k] < 0.82);
    if (!weak.length) break;
    D.l.forEach((q) => {
      if (weak.includes(q.k)) {
        q.a *= 1.35;
        q.r *= 0.97;
      }
    });
  }
  return D;
};
export const PSC = 0.56,
  BOXW = {
    f: [0, -214, 280, 236],
    h: [0, -6, 232, 246],
  };
// 날개 한 장을 칠한 그림
export const paint = (w, F, only, dk, d, vn, deep, sc) => {
  if (typeof document === 'undefined') return '';
  const [bx, by, bw, bh] = BOXW[w],
    cw = Math.round(bw * PSC),
    ch = Math.round(bh * PSC),
    cv = document.createElement('canvas');
  cv.width = cw;
  cv.height = ch;
  const g = cv.getContext('2d'),
    im = g.createImageData(cw, ch),
    base = dk ? [0.33, 0.005, -0.035] : [0.965, 0.002, -0.008];
  for (let j = 0; j < ch; j++)
    for (let i = 0; i < cw; i++) {
      const x = bx + (i + 0.5) / PSC,
        y = by + (j + 0.5) / PSC,
        [o, W] = F(x, y),
        ks = Object.keys(o);
      let s = 0,
        L = 0,
        A = 0,
        B = 0,
        C = 0,
        on = 0;
      const r = Math.min(1, Math.hypot(x, y) / 250),
        t = r * r * 0.75;
      ks.forEach((k) => {
        o[k] = o[k] ** 2.3;
        s += o[k];
      });
      if (!s) s = 1;
      ks.forEach((k) => {
        const q = o[k] / s,
          [a, b] = LAB[k],
          l = a[0] + (b[0] - a[0]) * t,
          m = a[1] + (b[1] - a[1]) * t,
          n = a[2] + (b[2] - a[2]) * t;
        L += q * l;
        A += q * m;
        B += q * n;
        C += q * Math.hypot(m, n);
        if (k === only) on = q;
      });
      // 먼 색끼리 만나면 탁해지는 대신 밝아진다
      const lost = C - Math.hypot(A, B);
      L += lost * (dk ? 0.4 : 0.55);
      L += 0.012 * Math.sin(Math.atan2(y, x) * 58 + r * 5);
      let cov = 1 - Math.exp(-W * 2.6);
      if (only) cov *= 0.1 + 0.9 * on;
      const R = toRgb(
          base[0] + (L - base[0]) * cov,
          base[1] + (A - base[1]) * cov,
          base[2] + (B - base[2]) * cov,
        ),
        q = 4 * (j * cw + i);
      im.data[q] = R[0];
      im.data[q + 1] = R[1];
      im.data[q + 2] = R[2];
      im.data[q + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  const o2 = document.createElement('canvas');
  o2.width = Math.round(bw * sc);
  o2.height = Math.round(bh * sc);
  const q = o2.getContext('2d'),
    P2 = new Path2D(d);
  q.scale(sc, sc);
  q.translate(-bx, -by);
  q.save();
  q.clip(P2);
  q.imageSmoothingQuality = 'high';
  q.drawImage(cv, bx, by, bw, bh);
  q.fillStyle = dk ? 'rgba(255,255,255,.38)' : 'rgba(255,255,255,.62)';
  if (sc > 0.4) q.fill(new Path2D(vn));
  q.lineJoin = 'round';
  q.strokeStyle = deep;
  q.globalAlpha = 0.075;
  for (let i = 1; i <= 7; i++) {
    q.lineWidth = i * 4.4;
    q.stroke(P2);
  }
  q.restore();
  return o2.toDataURL('image/png');
};
export const BFC = new Map();
// f: 수업 방울, h: 활동 방울
export const butterfly = (f, h, o = {}) => {
  const key = JSON.stringify([f, h, o]);
  if (BFC.has(key)) return BFC.get(key);
  const cn = (d) => {
      const c = {};
      d.forEach((x) => {
        c[x.k] = (c[x.k] || 0) + (x.a || 1);
      });
      return c;
    },
    all = cn(f.concat(h)),
    rank = (c) => Object.keys(c).sort((a, b) => c[b] - c[a] || (all[b] || 0) - (all[a] || 0)),
    top = rank(all)[0],
    kf = (o as any).sh || 'basic',
    kh = kf;
  const one = (w, k, d) => {
    const P = wingPt(w, k),
      dr = rich(dropsOf(w, P, d), P),
      F = field(
        dr,
        hash(
          f
            .concat(h)
            .map((x) => x.n)
            .join() + w,
        ) * 6.28,
      ),
      mid = {};
    dr.rk.forEach((q) => {
      let X = 0,
        Y = 0,
        S = 0,
        N = 0;
      for (let a = 0.05; a < 1; a += 0.06)
        for (let v = 0.3; v < 0.99; v += 0.07) {
          const p = P(a, v),
            [z] = F(p[0], p[1]),
            t = Object.values(z).reduce((m, n) => (m as any) + (n as any) ** 2.3, 0) || 1,
            g = ((z[q] || 0) ** 2.3 / (t as any)) ** 3 * v;
          X += p[0] * g;
          Y += p[1] * g;
          S += g;
          N += g;
        }
      if (S) mid[q] = [X / S, Y / S, N];
    });
    const d0 = edgeOf(P);
    return {
      d: d0,
      F,
      mid,
      img: paint(
        w,
        F,
        (o as any).only,
        (o as any).dk,
        d0,
        veinOf(P, w),
        top ? T[top][5] : '#5B6178',
        (o as any).s || 1.7,
      ),
    };
  };
  const r = {
    a: [f, h, o],
    top,
    kf,
    kh,
    ln: top ? T[top][(o as any).dk ? 4 : 5] : (o as any).dk ? '#AEB5CF' : '#8A92AB',
    sw: ((o as any).s || 1.7) < 0.4 ? 9 : 2.6,
    f: one('f', kf, f),
    h: one('h', kh, h),
  };
  if (BFC.size > 180) BFC.clear();
  BFC.set(key, r);
  return r;
};
export const BODY =
    'M0-34C5-34 7-28 5.500-22 9-14 8 0 5 14 4 40 2.500 62 0 84-2.500 62-4 40-5 14-8 0-9-14-5.500-22-7-28-5-34 0-34z',
  ANT = 'M2-32C10-62 24-92 50-112M-2-32C-10-62-24-92-50-112';
export const EDF = edgeOf(wingPt('f', 'basic')),
  EDH = edgeOf(wingPt('h', 'basic'));
