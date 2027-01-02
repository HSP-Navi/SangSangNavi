import * as React from 'react';
import { isMaj, planOf, profOf, sumCr } from '../../lib/roadmap';
import { collOf, t1Of } from '../../lib/terms';
import { C, DP, DUAL, HASD, J, JT, RULES, TRACK, W, baseK, josa, putC, trOf } from '../../mock/data';
import { nickOf } from '../../mock/people-data';
import { TRW } from '../../mock/start-data';
import { RQ } from '../graduation/Requirements';
import { TrackPick } from './TrackPick';
import { IfDetail, whyItems } from './IfDetail';
import { MoreDown } from '../plan/SemesterCard';
import { ST0 } from '../start/Start';
import { BCK, pairKey, tgI } from '../together/Together';
import { RZ, cityOf, hash, kind, rnd } from '@sangsang/ui';

// 다른 길 비교: 목적지나 트랙을 바꿨을 때의 길을 지금 길과 같은 자로 잰다
// 돌아가는 거리 = 전공으로 못 세게 되는 들은 수업 + 활동으로 따로 해 볼 일 + 이어지는 트랙이 없으면 2. 지금 길과의 차이로만 말한다
export const VIAS = [
  ['교내 실험실 연구 참여', 'd3'],
  ['포스터 디자인 공모전', 's1'],
  ['블로그에 글 연재하기', 's2'],
].map(([n, t]) => ({
  n,
  cr: 0,
  cat: '교외활동',
  term: 0,
  ts: [t],
  pt: 0,
  c: false,
  my: true,
}));
const CAT0 = Object.keys(C),
  JOB0 = Object.keys(J),
  TRK0 = [...new Set(DP.flatMap((q) => q.t))],
  TR2 = TRK0.filter((t) => /트랙$/.test(t)),
  sh0 = (t) => String(t || '').replace(/트랙$/, '');
const TRAF = [
    ['원활', '15학점까지'],
    ['서행', '16~17학점'],
    ['정체', '18학점'],
  ],
  TRC = [
    ['#0A4595', '#F2A09A', '#E0483E'],
    ['#8DD0F8', '#C77B7E', '#FF6B60'],
  ],
  traf = (n) => (n > 17 ? 2 : n > 15 ? 1 : 0);
const IFW = [
  ['더 가까운 길', 0],
  ['거의 같은 길', 0],
  ['조금 돌아가요', 1],
  ['많이 돌아가요', 2],
];
export const ifSame = (a, b) => a.g === b.g && a.t1 === b.t1 && a.t2 === b.t2,
  ifCur = (s) => ({
    g: s.goal,
    t1: s.tr1,
    t2: s.tr2,
  });
// 졸업 요건에 들어가는 수업인지. 자유선택, 자율교양, 다른 트랙은 요건이 아니다
const needC = (c) => !!c.c && /^(전공|교양필수|선택필수)/.test(c.cat);
const cntIn = (c, m) =>
  c.tr ? m.includes(c.tr) : DUAL.includes(c.n) ? HASD.some((t) => m.includes(t)) : m.includes(trOf(c));
// 길 하나를 계산한다. 지난 학기는 그대로 두고, 담아 둔 계획은 되도록 지키고, 빈 학기는 추천으로 채운다
export const ifCalc = (app, q) => {
  const s = app.state,
    R = RULES[s.ut],
    n0 = R.tot === 4 ? 4 : 0,
    ix = s.rows.map((_, i) => i).filter((i) => !s.lv.includes(i) && !s.lv.includes(i - 1));
  let cu = Math.max(0, ix.filter((i) => i <= s.cu).length - 1);
  if (cu % 2) cu--;
  const o = (x) => ({
      ...C[x.n],
      n: x.n,
    }),
    past = ix.slice(0, cu + 1).map((i) => s.rows[i].map(o)),
    did = new Set(s.rows.flatMap((r, i) => (i <= s.cu ? r.flatMap((x) => x.did) : []))),
    keep =
      q.keep ||
      ix
        .slice(cu + 1)
        .flatMap((i) => s.rows[i].map((x) => x.n))
        .filter((n) => !C[n].ph);
  const d = {
    ...ST0,
    ...(s.prof || {}),
    job: q.g,
    jf: '',
    ut: s.ut,
    sem: n0 + cu / 2,
    dept: s.dept,
    t1: q.t1,
    t2: q.t2,
    inc: s.inc || ST0.inc,
    imp: past.flat().some((c) => c.imp) ? [] : null,
    act: null,
    took: [],
    a: 0,
    b: 0,
    x: 0,
    p: 0,
    past,
    keep,
    did,
    busy: s.lv.flatMap((i) => [...s.rows[i], ...s.rows[i + 1]].map((x) => x.n)),
  };
  const r = planOf(profOf(d), d, q.t1, q.t2),
    fut = r.rows.map((l, i) => (i > cu ? l : [])),
    mine = [q.t1, q.t2].filter(Boolean),
    was = [s.tr1, s.tr2].filter(Boolean),
    done = past.flat().filter((c) => c.c && isMaj(c)),
    G = q.g ? J[q.g].split(' ') : [];
  const off = done.filter((c) => cntIn(c, was) && !cntIn(c, mine)),
    on = done.filter((c) => !cntIn(c, was) && cntIn(c, mine)),
    stops = [],
    delay = Math.ceil(sumCr(r.lost) / 18),
    e = baseK(s.cu, RULES[s.ut].tot === 4 ? 4 : 0) + ((s.rows.length - 1) >> 1) - (s.cu >> 1) + delay;
  r.via.forEach((v) => {
    if (!v.c) return;
    const p = stops.find((x) => x.c.n === v.c.n);
    if (p) p.t.push(v.t);
    else
      stops.push({
        c: v.c,
        i: v.i,
        t: [v.t],
      });
  });
  stops.sort((a, b) => a.i - b.i);
  const load = r.st.map((v, i) => (i > cu && !v.vac ? sumCr(r.rows[i]) : 0));
  return {
    q,
    r,
    cu,
    ix,
    fut,
    off,
    on,
    stops,
    delay,
    load,
    G,
    did: G.filter((t) => did.has(t)),
    end: e % 2 ? (e >> 1) + 1 + '년 2월' : (e >> 1) + '년 8월',
    left: sumCr(fut.flat()) + sumCr(r.lost),
    hard: load.filter((n) => n > 17).length,
    need: r.via.length,
    far: q.g && mine.length && !mine.some((t) => JT[q.g].split(',').includes(t)) ? 2 : 0,
    link: q.g ? mine.filter((t) => JT[q.g].split(',').includes(t)) : [],
    cls: mine.length ? G.filter((t) => !did.has(t) && mine.some((x) => TRW[x].includes(t))) : [],
  };
};
// 지금 길과 견준 말. 어떤 변화든 같은 기준을 쓴다
export const ifSay = (x, b) => {
  const a = x.off.length - x.on.length,
    c = x.need - b.need,
    f = x.far - b.far,
    n = a + c + f,
    late = x.delay - b.delay,
    k = late > 0 || n > 3 ? 3 : n > 0 ? 2 : n < 0 ? 0 : 1;
  return {
    n,
    late,
    k,
    t: IFW[k][0],
    lv: IFW[k][1],
    a,
    c,
    f,
  };
};
export const ifWhy = (y, x) => {
  const l = [
    y.late > 0 && `졸업이 ${y.late}학기 늦어져요`,
    x.off.length && `들은 전공 수업 ${x.off.length}개를 자유선택으로 세요`,
    x.on.length && `전에 들은 수업 ${x.on.length}개가 전공으로 들어와요`,
    y.f > 0 && `목적지와 바로 이어지는 트랙이 없어요`,
    y.f < 0 && `목적지와 이어지는 트랙이 생겨요`,
    y.c > 0 && `활동으로 따로 해 볼 일이 ${y.c}가지 늘어요`,
    y.c < 0 && `활동으로 따로 해 볼 일이 ${-y.c}가지 줄어요`,
  ].filter(Boolean);
  return l.length ? l : ['들은 수업을 그대로 쓰고, 따로 해 볼 일의 수도 같아요'];
};
// 공유 코드: 목적지, 트랙, 앞으로 들을 것의 번호만 담는다. 성적과 지난 기록은 없다
const n36 = (n) => (n + 1).toString(36).padStart(2, '0'),
  chk36 = (t) =>
    Math.floor(hash(t + CAT0.length + '.' + JOB0.length) * 1295)
      .toString(36)
      .padStart(2, '0');
const codeOf = (x, nm) => {
  const l = [
    JOB0.indexOf(x.q.g),
    TRK0.indexOf(x.q.t1),
    TRK0.indexOf(x.q.t2),
    ...x.fut
      .flat()
      .map((c) => CAT0.indexOf(c.n))
      .filter((i) => i >= 0),
  ]
    .map(n36)
    .join('');
  return `NAVI-${(l + chk36(l)).toUpperCase()}${nm ? '-' + nm.replace(/[-\s]/g, '') : ''}`;
};
const codeIn = (t) => {
  const m = /NAVI-([0-9A-Z]+)(?:-([^\s-]{1,12}))?/i.exec(t);
  if (!m) return null;
  const b = m[1].toLowerCase(),
    l = b.slice(0, -2);
  if (l.length < 6 || l.length % 2 || chk36(l) !== b.slice(-2)) return null;
  const v = l.match(/../g).map((x) => parseInt(x, 36) - 1);
  return {
    g: JOB0[v[0]] || '',
    t1: TRK0[v[1]] || '',
    t2: TRK0[v[2]] || '',
    keep: v
      .slice(3)
      .map((i) => CAT0[i])
      .filter(Boolean),
    by: m[2] || '친구',
  };
};
// 이 길로 안내 시작: 앞으로의 학기만 바꾸고, 쓰던 길은 저장한 길에 남긴다
const ifGo = (app, x, nm) =>
  app.ask({
    t: '이 길로 바꿀까요?',
    d: '다음 학기부터의 계획이 바뀌어요. 지금 계획은 ‘전에 가던 길’로 남아요',
    ok: '바꾸기',
    go: () => app.gate(app.CU + 1, () => ifGo1(app, x, nm)),
  });
const ifGo1 = (app, x, nm) => {
  const s = app.state,
    was = {
      rows: s.rows,
      goal: s.goal,
      tr1: s.tr1,
      tr2: s.tr2,
      asg: s.asg,
      ifs: s.ifs,
    },
    rows = s.rows.slice(),
    old = {
      ...ifCur(s),
      id: 'r' + Date.now(),
      nm: '전에 가던 길',
      keep: s.rows.flatMap((r, i) => (i > s.cu ? r.map((y) => y.n) : [])).filter((n) => !C[n].ph),
    };
  x.fut.flat().forEach((c) => {
    if (c.ph || !C[c.n]) putC(c);
  });
  x.fut.forEach((l, k) => {
    if (k > x.cu)
      rows[x.ix[k]] = l.map((c) => ({
        n: c.n,
        did: [],
      }));
  });
  app.setState({
    rows,
    goal: x.q.g,
    tr1: x.q.t1,
    tr2: x.q.t2,
    asg: x.r.asg,
    ifs: [old, ...s.ifs.filter((q) => !ifSame(q, x.q) && q.nm !== '전에 가던 길')].slice(0, 6),
    item: '',
    view: 'dest',
    light: '',
    card: false,
  });
  if (!app.done(s.rows, rows, '새 길로 안내를 시작해요', () => app.setState(was))) {
    app.visit('navi');
    app.say('새 길로 안내를 시작해요', () =>
      app.setState({
        ...was,
        toast: '',
        prev: null,
      }),
    );
  }
};

// ===== 지도 =====
// 길마다 옆으로 벌어지는 정도. 목적지가 다르면 끝까지 갈라지고, 같으면 돌아가는 거리만큼 불룩했다가 다시 만난다
const ifShape = (list) => {
  const goals = [list[0].x.q.g],
    endOf = (g) => {
      let i = goals.indexOf(g);
      if (i < 0) {
        goals.push(g);
        i = goals.length - 1;
      }
      return i ? (i % 2 ? 1 : -1) * 270 * Math.ceil(i / 2) : 0;
    };
  const used = {};
  return list.map((o, i) => {
    const end = endOf(o.x.q.g),
      c = (used[end] = (used[end] || 0) + 1),
      n = i ? Math.max(0, Math.min(6, o.y.n)) : 0,
      amp = !i
        ? 0
        : end
          ? c > 1
            ? Math.sign(end) * (70 + n * 12) * (c - 1)
            : 0
          : (c % 2 ? -1 : 1) * (105 + n * 20) * Math.ceil((c - 1) / 2);
    return {
      ...o,
      end,
      amp,
    };
  });
};
// p는 0에서 1. 길이 앞으로 뻗고, 지나는 자리의 건물이 올라온다. 색은 고른 길과 새로 생기는 건물에만 쓴다
const IFC = {
  lt: {
    lawn: '#F9FAFC',
    lot: '#F4F6F9',
    camp: '#F7F9FB',
    park: '#F0F5F2',
    field: '#F0F5F2',
    fl2: '#F0F5F2',
    pond: '#EAF3F9',
    edge: '#E9EDF3',
    mainE: '#E3E8F0',
    way: '#FFFFFF',
    main: '#FFFFFF',
    path: '#FBFCFD',
    top: '#FFFFFF',
    a: '#EEF1F6',
    b: '#E5E9F1',
    t1: '#E3EAE8',
    t2: '#EEF3F1',
    fg: '#FFFFFF',
  },
  dk: {
    lawn: '#0A152C',
    lot: '#0E1A34',
    camp: '#0C1830',
    park: '#0E2032',
    field: '#0E2032',
    fl2: '#0E2032',
    pond: '#10283F',
    edge: '#14213E',
    mainE: '#14213E',
    way: '#1A2947',
    main: '#1D2D4E',
    path: '#13203B',
    top: '#1A2948',
    a: '#142140',
    b: '#101B35',
    t1: '#1A2C44',
    t2: '#21364F',
    fg: '#0A152C',
  },
};
const ifMap = (app, cv, W, H, list, sel, dk, px, p = 1) => {
  const g = cv.getContext('2d'),
    P = app.pal(dk),
    XS = app.XS,
    EX = app.EX,
    x0 = XS[app.CU] - 10,
    xa = x0 - 110,
    cam = app.cam,
    view = app.view,
    wide = W > H * 1.05,
    born = app.born,
    sp = wide ? 1.3 : 1.75;
  if (cv.width !== Math.round(W * px) || cv.height !== Math.round(H * px)) {
    cv.width = Math.round(W * px);
    cv.height = Math.round(H * px);
  }
  g.setTransform(px, 0, 0, px, 0, 0);
  g.fillStyle = P.gr;
  g.fillRect(0, 0, W, H);
  g.lineJoin = g.lineCap = 'round';
  const N1 = P.next,
    N0 = dk ? '#3A4367' : '#DFE4EE',
    pt = (o, x) => {
      const t = Math.max(0, Math.min(1, (x - x0) / (EX - x0))),
        u = Math.min(1, t * 1.25),
        e = u * u * (3 - 2 * u);
      return [x, RZ(x) + o.end * sp * e + o.amp * Math.sin(Math.PI * t)];
    },
    dir = (o, x) => {
      const a = pt(o, x - 6),
        b = pt(o, x + 6);
      return Math.atan2(b[1] - a[1], 12);
    },
    side = (o, x, u, v) => {
      const a = dir(o, x),
        q = pt(o, x);
      return [q[0] + u * Math.cos(a) - v * Math.sin(a), q[1] + u * Math.sin(a) + v * Math.cos(a), a];
    };
  app.view = [W, H];
  app.born = null;
  app.cam = {
    x: (xa + EX) / 2,
    z0: list.reduce((q, o) => q + o.end * sp, 0) / list.length / 2,
    yaw: wide ? 0.3 : -1.12,
    k: 1,
    px: 0,
    py: 0,
  };
  const all = list.flatMap((o) => {
      const l = [];
      for (let x = xa + 60; x <= EX; x += 40) {
        const q = pt(o, x);
        l.push([q[0], q[1], 0]);
      }
      const e = pt(o, EX);
      l.push([e[0] + 60, e[1], 0], [e[0] + 30, e[1], 170]);
      return l;
    }),
    pd = wide ? [40, 64, 74, 92] : [48, 104, 52, 62];
  for (let n = 0; n < 5; n++) {
    const q = all.map((a) => app.pj(a[0], a[2], a[1])),
      L = Math.min(...q.map((a) => a[0])),
      Rr = Math.max(...q.map((a) => a[0])),
      To = Math.min(...q.map((a) => a[1])),
      B = Math.max(...q.map((a) => a[1])),
      f = Math.min((W - pd[0] - pd[2]) / (Rr - L), (H - pd[1] - pd[3]) / (B - To), 1.5 / app.cam.k),
      c = app.cam;
    c.k *= f;
    const cx = W / 2,
      cy = H * 0.53;
    c.px = (pd[0] + W - pd[2]) / 2 - cx - ((L + Rr) / 2 - cx - c.px) * f;
    c.py = (pd[1] + H - pd[3]) / 2 - cy - ((To + B) / 2 - cy - c.py) * f;
  }
  const k = app.cam.k,
    path = (l) => {
      g.beginPath();
      l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    },
    seg = (o, a, b, v = 0) => {
      const l = [],
        add = (x) => {
          const q = side(o, x, 0, v);
          l.push(app.pj(q[0], 0, q[1]));
        };
      for (let x = a; x < b; x += 10) add(x);
      add(b);
      return l;
    },
    st = (l, w, c, d?) => {
      path(l);
      g.lineWidth = w;
      g.strokeStyle = c;
      g.setLineDash(d || []);
      g.stroke();
      g.setLineDash([]);
    },
    q1 = Math.max(0.6, k),
    RW = 40;
  const near = (x, z, d) =>
      list.some((o) => {
        for (let y = Math.max(xa, x - d - 30); y <= Math.min(EX + 20, x + d + 30); y += 12) {
          const q = pt(o, y);
          if (Math.hypot(q[0] - x, q[1] - z) < d) return true;
        }
        return false;
      }),
    quad = (x, z, a, w, d, c) => {
      path(
        [
          [-w, -d],
          [w, -d],
          [w, d],
          [-w, d],
        ].map(([u, v]) => {
          const X = x + u * Math.cos(a) - v * Math.sin(a),
            Z = z + u * Math.sin(a) + v * Math.cos(a);
          return app.pj(X, 0, Z);
        }),
      );
      g.closePath();
      g.fillStyle = c;
      g.fill();
    };
  const so = list[sel] || list[0],
    xe = x0 + (EX - x0) * Math.min(1, p * 1.05),
    mids = so.x.ix.map((i) => XS[i]),
    things = [],
    old = new Set(list[0].x.fut.flat().map((c) => c.n)),
    ends = [...new Map([...list.filter((o) => o !== so), so].map((o) => [o.end, o])).values()],
    news = [];
  // 배경: 내비 지도와 같은 동네를 훨씬 옅은 색으로 깐다. 길과 학기 땅에 걸리는 건물은 뺀다
  const Q = IFC[dk ? 'dk' : 'lt'],
    bk = [EX, ...list.map((o) => o.end + ',' + o.amp)].join('|');
  if (!app.if9 || app.if9.k !== bk) {
    const c9 = cityOf(EX, 1),
      far = (o, d) =>
        !near(o.x, o.z, d) && !ends.some((e) => Math.hypot(EX + 30 - o.x, pt(e, EX)[1] - o.z) < 130);
    app.if9 = {
      k: bk,
      S: c9.S,
      H: c9.H.filter((o, n) =>
        o.t
          ? rnd(n + 77) > 0.45 && far(o, 130)
          : !(o.x > -90 && o.x < 10 && Math.abs(o.z) < 60) && far(o, 125 + Math.max(o.w, o.d) / 2),
      ).map((o) =>
        o.t
          ? {
              tr: 1,
              x: o.x,
              z: o.z,
              s: o.s,
            }
          : {
              ...o,
              c: 1,
              win: 0,
              n: '',
              bg: 1,
            },
      ),
    };
  }
  g.fillStyle = Q.lawn;
  g.fillRect(0, 0, W, H);
  app.if9.S.forEach((q) => {
    const p = app.pj(q.x, 0, q.z),
      r = q.r * p[3];
    if (q.r < 900 && (p[0] < -r || p[0] > W + r || p[1] < -r || p[1] > H + r)) return;
    path(q.p.map((o) => app.pj(o[0], 0, o[1])));
    g.closePath();
    g.fillStyle = Q[q.k] || Q.lot;
    g.fill();
  });
  things.push(...app.if9.H);
  // 고른 길 옆에는 학기마다 땅이 있고, 그 학기의 수업과 활동이 건물로 선다. 지금 길에 없던 것만 색이 있다
  so.x.fut.forEach((l, i) => {
    if (i <= so.x.cu) return;
    const vac = so.x.r.st[i].vac,
      m = mids[i],
      sd = [-1, 1];
    if (!vac)
      sd.forEach((q) => {
        const a = side(so, m, 0, q * 72);
        if (!near(a[0], a[1], 40)) quad(a[0], a[1], a[2], 58, 46, P.on);
      });
    [true, false].forEach((isC) => {
      const rank = (c) => (needC(c) && !old.has(c.n) ? 0 : c.c ? 1 : 2),
        b = l.filter((c) => c.c === isC).sort((p1, p2) => rank(p1) - rank(p2)),
        per = isC ? 3 : vac ? 1 : 2,
        lay = (q, base) =>
          b.map((c, j) => {
            const row = Math.floor(j / per),
              w = Math.min(per, b.length - row * per);
            return [c, side(so, m, ((j % per) - (w - 1) / 2) * 41, q * (base + row * 38))];
          });
      let pos = null;
      for (const base of isC ? [52, 92, 136] : [52]) {
        for (const q of isC ? [-1, 1] : [1, -1]) {
          const t = lay(q, base);
          if (!t.some(([, a]) => near(a[0], a[1], 33))) {
            pos = t;
            break;
          }
        }
        if (pos) break;
      }
      if (!pos) pos = lay(isC ? -1 : 1, isC ? 52 : 52).filter(([, a]) => !near(a[0], a[1], 30));
      pos.forEach(([c, a]) => {
        const nw = so !== list[0] && isC && needC(c) && !old.has(c.n);
        things.push({
          n: c.n,
          x: a[0],
          z: a[1],
          a: a[2],
          k: kind(c),
          s: nw ? 'done' : 'wait',
          c: nw ? N1 : dk ? '#59648F' : '#C3CBDC',
          big: nw ? 1.12 : isC ? 0.8 : 0.66,
          at: m,
        });
        if (nw)
          news.push({
            n: c.n,
            cat: c.cat,
            i,
            x: a[0],
            z: a[1],
          });
      });
    });
  });
  // 길. 안 고른 길은 색 없이 점선만 있다
  const order = [...list.filter((o) => o !== so), so];
  order.forEach((o) => o !== so && st(seg(o, x0, EX), (RW + 5) * k, P.edge));
  st(seg(list[0], xa, x0), (RW + 5) * k, P.edge);
  order.forEach((o) => {
    if (o === so) return;
    st(seg(o, x0, EX), RW * k, P.road);
    st(seg(o, x0 + 20, EX - 10), 2.6 * q1, P.past, [9 * q1, 9 * q1]);
  });
  st(seg(list[0], xa, x0), RW * k, P.road);
  st(seg(list[0], xa, x0), 8 * q1, P.past);
  ends.forEach((o) => {
    const e = pt(o, EX),
      on = o.end === so.end;
    things.push({
      x: EX + 30,
      z: e[1],
      a: 0,
      k: 'tower',
      s: o.x.q.g && on ? 'goal' : 'wait',
      c: on && o.x.q.g ? N1 : dk ? '#59648F' : '#B9C2D6',
      flag: on && o.x.q.g ? 1 : 0,
      big: 0.95,
    });
  });
  const back = (o) =>
      o.k !== 'tower' &&
      app.pj(o.x, 0, o.z)[2] <
        app.pj(...((v) => [v[0], 0, v[1]])(pt(so, Math.max(xa, Math.min(EX, o.x)))))[2],
    put = (L0) =>
      L0.map((o) => ({
        ...o,
        p: app.pj(o.x, 0, o.z),
      }))
        .sort((a, b) => a.p[2] - b.p[2])
        .forEach((o) => {
          if (o.p[0] < -80 || o.p[0] > W + 80 || o.p[1] < -40 || o.p[1] > H + 120) return;
          if (o.bg) return app.block(g, o, Q);
          if (o.tr) {
            const r = o.s * o.p[3];
            g.fillStyle = P.sh;
            g.beginPath();
            g.ellipse(o.p[0] + r * 0.7, o.p[1], r * 1.2, r * 0.6, 0, 0, 7);
            g.fill();
            g.fillStyle = Q.t1;
            g.beginPath();
            g.arc(o.p[0], o.p[1] - r, r, 0, 7);
            g.fill();
            g.fillStyle = Q.t2;
            g.beginPath();
            g.arc(o.p[0] - r * 0.3, o.p[1] - r * 1.3, r * 0.5, 0, 7);
            g.fill();
            return;
          }
          if (o.at && p < 1) {
            const u = Math.max(0, Math.min(1, ((xe - o.at) / (EX - x0) + 0.06) * 5));
            if (!u) return;
            app.born = {
              names: [o.n],
              g: 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2),
            };
          }
          app.house(g, o, P, dk);
          app.born = null;
        });
  put(things.filter(back));
  st(seg(so, x0, EX), (RW + 5) * k, P.edge);
  st(seg(so, x0, EX), RW * k, P.road);
  if (dk) {
    g.shadowColor = N1;
    g.shadowBlur = 16;
  }
  st(seg(so, x0, xe), 9 * q1, N1);
  so.x.r.st.forEach((v, i) => {
    const t = i > so.x.cu && !v.vac ? traf(so.x.load[i]) : 0;
    if (!t) return;
    const a = Math.max(x0 + 26, mids[i] - 66),
      b = Math.min(EX, mids[i] + 66);
    if (a < xe) st(seg(so, a, Math.min(b, xe)), 12 * q1, TRC[dk ? 1 : 0][t]);
  });
  g.shadowBlur = 0;
  put(things.filter((o) => !back(o)));
  const at = (o, x, y = 0) => {
      const a = pt(o, x),
        q = app.pj(a[0], y, a[1]);
      return [q[0], q[1]];
    },
    res = {
      now: at(list[0], x0),
      goals: ends.map((o) => ({
        p: app.pj(EX + 30, 178, pt(o, EX)[1]),
        n: o.x.q.g || '정하는 중',
        on: o.end === so.end,
      })),
      sems: so.x.r.st
        .map((v, i) => {
          if (i <= so.x.cu || v.vac) return null;
          const a = side(so, mids[i], 0, 56),
            q = app.pj(a[0], 0, a[1]);
          return {
            n: v.s,
            c: so.x.load[i],
            nw: so === list[0] ? 0 : so.x.fut[i].filter((c) => needC(c) && !old.has(c.n)).length,
            p: [q[0], q[1]],
          };
        })
        .filter(Boolean),
      news: news.map((q) => {
        const c = app.pj(q.x, 18, q.z);
        return {
          ...q,
          p: [c[0], c[1]],
          w: 46 * k,
        };
      }),
    };
  // 이름표는 다른 표시와 겹치지 않는 자리를 찾아 놓는다
  const cross = (a, b) =>
      Math.abs(a[0] - b[0]) < (a[2] + b[2]) / 2 + 3 && Math.abs(a[1] - b[1]) < (a[3] + b[3]) / 2 + 3,
    hitB = [
      ...res.news.map((q) => [q.p[0], q.p[1], 40 * k, 38 * k, 0.4]),
      [...res.now, 54, 50],
      [res.now[0], res.now[1] + 32, 84, 28],
      ...res.goals.flatMap((q) => [
        [q.p[0], q.p[1] - 22, q.n.length * 15 + 34, 50],
        [q.p[0], q.p[1] + 55, 54, 110],
      ]),
      [190, 28, wide ? 420 : 340, 44],
    ];
  res.sems.forEach((q) => {
    let b = null;
    [
      [0, 0],
      [0, 14],
      [-16, 10],
      [16, 10],
      [-30, 0],
      [30, 0],
      [-34, 20],
      [34, 20],
      [0, 30],
      [0, -70],
      [40, -60],
      [-40, -60],
      [0, -86],
      [60, -20],
      [-60, -20],
      [66, 0],
      [-66, 0],
      [70, 34],
      [-70, 34],
      [0, 48],
      [0, 66],
      [-30, 60],
      [30, 60],
      [0, 84],
      [-50, 78],
      [50, 78],
      [0, -100],
      [30, -92],
      [-30, -92],
      [0, -118],
      [70, -70],
      [-70, -70],
    ].forEach(([dx, dy], c) => {
      const x = [
          Math.max(36, Math.min(W - 36, q.p[0] + dx)),
          Math.min(H - (q.nw ? 38 : 26), q.p[1] + dy),
          q.nw ? 84 : 60,
          q.nw ? 60 : 40,
        ],
        v =
          hitB.reduce((t, y) => t + (cross(x, y) ? y[4] || 1 : 0), 0) * 100 +
          Math.hypot(dx, dy) * 0.34 +
          c * 0.1;
      if (!b || v < b.v)
        b = {
          v,
          x,
        };
    });
    q.p = b.x.slice(0, 2);
    hitB.push(b.x);
  });
  (res as any).names = list
    .map((o, i) => ({
      o,
      i,
    }))
    .filter((q) => wide || q.o !== so)
    .sort((a, b) => ((b.o === so) as any) - ((a.o === so) as any))
    .map(({ o, i }: any) => {
      const w = (o.lb || '').length * 13.5 + 26;
      let best = null;
      [0.5, 0.62, 0.4, 0.72, 0.32, 0.8, 0.24].forEach((t, a) =>
        [0, 36, -36, 62, -62, 90, -90].forEach((dy, c) => {
          const q = at(o, x0 + (EX - x0) * t),
            b = [
              Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, q[0])),
              Math.max(20, Math.min(H - 20, q[1] + dy)),
              w,
              34,
            ],
            v =
              hitB.reduce((t, y) => t + (cross(b, y) ? y[4] || 1 : 0), 0) * 100 +
              a +
              c * 3 +
              Math.abs(b[0] - q[0]);
          if (!best || v < best.v)
            best = {
              v,
              b,
            };
        }),
      );
      hitB.push(best.b);
      return {
        i,
        p: best.b,
      };
    });
  app.cam = cam;
  app.view = view;
  app.born = born;
  return res;
};
// 길 모양 그림: 가까움, 같음, 조금 돌아감, 많이 돌아감
const ifBend = (y, cur) => {
  const n = cur ? 1 : y.k;
  return (
    <svg
      width={46}
      height={20}
      viewBox="0 0 46 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path
        d={['M13 10h20', 'M5 10h36', 'M5 14c9 0 8-9 18-9s9 9 18 9', 'M5 16h7c8 0-1-13 8-13s3 13 12 13h9'][n]}
      />
      <circle cx={n ? 5 : 13} cy={[10, 10, 14, 16][n]} r={3} fill="currentColor" stroke="none" />
      <circle cx={n ? 41 : 33} cy={[10, 10, 14, 16][n]} r={3} fill="var(--sf)" strokeWidth={2.2} />
    </svg>
  );
};
const ifHouse = (cat) => (
  <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden fill="currentColor">
    <path
      d={
        /교양/.test(cat)
          ? 'M4 20h16v-5h-2v-4h-2V7H8v4H6v4H4z'
          : 'M12 3L3 8v2h18V8zM5 11.500h2.600V18H5zM10.700 11.500h2.600V18h-2.600zM16.400 11.500H19V18h-2.600zM3 19h18v2H3z'
      }
    />
  </svg>
);
const IfMap = ({ app, list, sel, pick, dk }: any) => {
  const box = React.useRef(null),
    cv = React.useRef(null),
    drew = React.useRef(''),
    [m, setM] = React.useState(null),
    [z, setZ] = React.useState([0, 0]),
    [tip, setTip] = React.useState('');
  React.useEffect(() => {
    const e = box.current,
      f = () => setZ([e.clientWidth, e.clientHeight]);
    f();
    const o = new ResizeObserver(f);
    o.observe(e);
    return () => o.disconnect();
  }, []);
  React.useEffect(() => {
    if (!z[0]) return;
    const px = Math.min(2, devicePixelRatio || 1),
      one = (p) => ifMap(app, cv.current, z[0], z[1], list, sel, dk, px, p),
      kk = list.map((o) => o.id + o.road).join() + sel,
      move = drew.current !== kk && !app.calm() && !document.hidden,
      t0 = performance.now();
    let f = 0;
    drew.current = kk;
    setM({
      ...one(move ? 0 : 1),
      l: list,
      s: sel,
    });
    const step = (t) => {
      if (!cv.current) return;
      const u = Math.min(1, Math.max(0, (t - t0) / 900));
      one(1 - Math.pow(1 - u, 2));
      if (u < 1) f = requestAnimationFrame(step);
    };
    if (move) f = requestAnimationFrame(step);
    return () => cancelAnimationFrame(f);
  }, [z, list, sel, dk]);
  const pos = (p) => ({
    left: p[0],
    top: p[1],
  });
  return (
    <div className="if-map" ref={box}>
      <canvas ref={cv} aria-hidden />
      {m && (
        <>
          {m.sems.map((q) => (
            <span key={q.n} className={'if-sm t' + traf(q.c)} style={pos(q.p)}>
              <b>{q.n}</b>
              <small>{q.c + '학점'}</small>
              {q.nw > 0 && <em>{`새 수업 ${q.nw}`}</em>}
            </span>
          ))}
          {m.news.map((q) => (
            <button
              key={q.n}
              className={'if-bd' + (tip === q.n ? ' on' : '')}
              aria-label={`${q.n}, ${q.cat}`}
              style={{
                ...pos(q.p),
                width: q.w,
                height: q.w,
              }}
              onMouseEnter={() => setTip(q.n)}
              onMouseLeave={() => setTip('')}
              onFocus={() => setTip(q.n)}
              onBlur={() => setTip('')}
              onClick={() => setTip(tip === q.n ? '' : q.n)}
            >
              {tip === q.n && (
                <span>
                  <b>{q.n}</b>
                  <small>{q.cat + ', 졸업에 필요해요'}</small>
                </span>
              )}
            </button>
          ))}
          {m.goals.map((q) => (
            <span key={q.n} className={'if-gl' + (q.on ? ' on' : '')} style={pos(q.p)}>
              <small>목적지</small>
              {q.n}
            </span>
          ))}
          {m.l.length > 1 &&
            m.names.map((q) => (
              <button
                key={q.i}
                className="if-nm"
                aria-pressed={q.i === m.s}
                style={pos(q.p)}
                onClick={() => pick(m.l[q.i].id)}
              >
                {m.l[q.i].lb}
              </button>
            ))}
          <span className="if-me" style={pos(m.now)}>
            {tgI('M12 4l6.500 15L12 15.500 5.500 19z', 22)}
            <b>지금 여기</b>
          </span>
        </>
      )}
      <div className="if-lg" aria-label="학기마다 부담">
        {TRAF.map((t, i) => (
          <span key={t[0]}>
            <i
              style={{
                background: TRC[dk ? 1 : 0][i],
              }}
            />
            <b>{t[0]}</b>
            <small>{t[1]}</small>
          </span>
        ))}
      </div>
    </div>
  );
};

// 공유용 그림 한 장
const ifCard = async (app, o, by) => {
    await document.fonts.ready;
    const W = 1080,
      H = 1350,
      cv = document.createElement('canvas'),
      mp = document.createElement('canvas'),
      m = ifMap(
        app,
        mp,
        1000,
        600,
        ifShape([
          {
            ...o,
            y: {
              n: 0,
            },
          },
        ]),
        0,
        false,
        2,
      ),
      F = (w, z) => `${w} ${z}px "Pretendard Variable", "Malgun Gothic", sans-serif`;
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d'),
      tx = (t, x, y, f, c, al?) => {
        g.font = f;
        g.fillStyle = c;
        g.textAlign = al || 'left';
        g.fillText(t, x, y);
      },
      rr = (x, y, w, h2, r, c) => {
        g.fillStyle = c;
        g.beginPath();
        g.roundRect(x, y, w, h2, r);
        g.fill();
      };
    const fit = (t, w, f, z) => {
        let n = z;
        g.font = F(f, n);
        while (g.measureText(t).width > w && n > 20) g.font = F(f, --n);
        return F(f, n);
      },
      x = o.x;
    rr(0, 0, W, H, 0, '#FFFFFF');
    tx('상상나비게이션', 64, 92, F(750, 30), '#0A4595');
    tx((by ? by + '의 ' : '') + '진로 로드맵', W - 64, 92, F(600, 30), '#5B6178', 'right');
    const hd = x.q.g ? `${x.q.g}${josa(x.q.g, '으로', '로')} 가는 길` : '목적지를 찾는 길';
    tx(hd, 64, 178, fit(hd, W - 128, 800, 66), '#1B2138');
    const rd = [x.q.t1, x.q.t2].filter(Boolean).join(' + ') || '트랙 정하는 중';
    tx(rd, 64, 232, fit(rd, W - 128, 600, 34), '#5B6178');
    g.save();
    g.beginPath();
    g.roundRect(40, 268, 1000, 600, 36);
    g.clip();
    g.drawImage(mp, 40, 268, 1000, 600);
    g.restore();
    g.strokeStyle = '#DCE1EC';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(40, 268, 1000, 600, 36);
    g.stroke();
    m.sems.forEach((q) => {
      rr(q.p[0] + 40 - 37, q.p[1] + 268 - 25, 74, 52, 14, '#FFFFFF');
      g.strokeStyle = '#8A92AB';
      g.lineWidth = 1.5;
      g.stroke();
      tx(q.n, q.p[0] + 40, q.p[1] + 268 - 1, F(800, 23), '#1B2138', 'center');
      tx(q.c + '학점', q.p[0] + 40, q.p[1] + 268 + 20, F(600, 17), '#5B6178', 'center');
    });
    const nw = m.now;
    g.beginPath();
    g.arc(nw[0] + 40, nw[1] + 268, 20, 0, 7);
    g.fillStyle = '#0A4595';
    g.fill();
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 5;
    g.stroke();
    tx('지금 여기', nw[0] + 40, nw[1] + 268 + 54, F(750, 24), '#0A4595', 'center');
    [
      ['도착', x.end + ' 졸업'],
      ['남은 길', x.left + '학점'],
      ['들를 곳', x.stops.length + '곳'],
    ].forEach(([a, b], i) => {
      rr(40 + i * 340, 892, 320, 128, 28, '#F6F7FB');
      tx(a, 66 + i * 340, 940, F(600, 26), '#5B6178');
      tx(b, 66 + i * 340, 992, fit(b, 270, 800, 38), '#1B2138');
    });
    tx(x.stops.length ? '들를 곳' : '들를 곳 없이 바로 가요', 64, 1080, F(800, 32), '#1B2138');
    x.stops.slice(0, 4).forEach((q, i) => {
      const y = 1134 + i * 48;
      g.beginPath();
      g.arc(80, y - 10, 17, 0, 7);
      g.fillStyle = '#1B2138';
      g.fill();
      tx(String(i + 1), 80, y - 2, F(800, 22), '#FFFFFF', 'center');
      const t = `${q.c.n}, ${q.t.map((w) => W0(w)).join(', ')}`;
      tx(t, 114, y, fit(t, W - 180, 600, 29), '#1B2138');
    });
    tx(
      '한성대학교 진로 내비게이션. 졸업 시기와 추천은 예시로 셈한 값이에요',
      64,
      1318,
      F(500, 22),
      '#5B6178',
    );
    return cv;
  },
  W0 = (t) => W[t][1];

// 트랙이 바뀔 때: 지금 트랙과 새 트랙이 무엇이 다른지
const trkJob = (t) => {
  const r = TRACK.find((q) => q[0] === t),
    a = r && r[3] ? r[3].split(',') : Object.keys(JT).filter((j) => JT[j].split(',').includes(t));
  return a.slice(0, 5).join(', ') || '아직 자료가 없어요';
};
const TrkDiff = ({ app, a, b }: any) => {
  const of = (t, k) =>
      Object.values(C)
        .filter((c) => c.cat === k && trOf(c) === t)
        .map((c) => c.n)
        .join(', '),
    R9 = [
      ['배우는 일', (t) => (TRW[t] || []).map(W0).join(', ')],
      ['이어지는 직업', trkJob],
      [
        '꼭 들을 수업',
        (t) =>
          HASD.includes(t) ? of(t, '전공필수') : '전공기초 1과목, 전공필수 5과목. 과목 이름은 아직 없어요',
      ],
      [
        '골라 들을 수업',
        (t) => (HASD.includes(t) ? of(t, '전공선택') : '전공선택 7과목. 과목 이름은 아직 없어요'),
      ],
      [
        '졸업요건',
        (t) =>
          RQ[t]
            ? RQ[t].g
                .map((g) => `${g[2].map((q) => q[1]).join(', ')}${g[0] === 'one' ? ' 중 하나' : ''}`)
                .join('. ')
            : '학과에 확인해야 해요',
      ],
    ];
  return (
    <section className="if-b">
      <h2 className="h2">{`${sh0(a)}에서 ${sh0(b)}${josa(sh0(b), '으로', '로')} 바꾸면 배우는 것`}</h2>
      <div className="td9">
        <div className="hd">
          <span />
          <b>
            <small>지금</small>
            {sh0(a)}
          </b>
          <b className="n">
            <small>바꾸면</small>
            {sh0(b)}
          </b>
        </div>
        {R9.map(([k, f]) => (
          <div key={k as any}>
            <span>{k as any}</span>
            <p>{(f as any)(a)}</p>
            <p className="n">{(f as any)(b)}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
export const IfRoute = ({ v }: any) => {
  const app = v.app,
    s = app.state,
    dk = v.dk,
    cur = ifCur(s),
    [d, setD] = React.useState(
      s.ifd
        ? {
            ...cur,
            ...s.ifd,
          }
        : cur,
    ),
    [id, setId] = React.useState(''),
    [cd, setCd] = React.useState(''),
    [shr, setShr] = React.useState(false),
    [nmO, setNm] = React.useState(true),
    [img, setImg] = React.useState(''),
    dref = React.useRef(null);
  const saved = s.ifs || [],
    gC = d.g !== cur.g,
    tC = d.t1 !== cur.t1 || d.t2 !== cur.t2,
    two = s.ut !== 'bac';
  const list = React.useMemo(() => {
    const road = (q) => [q.t1, q.t2].filter(Boolean).map(sh0).join(' · ') || '트랙 미정',
      b = ifCalc(app, {
        ...cur,
      }),
      lbl = (q) => {
        const l = [q.t1, q.t2].filter((t) => t && t !== cur.t1 && t !== cur.t2).map(sh0);
        return l.length
          ? l.join(' · ') + josa(l[l.length - 1], '으로', '로') + ' 바꾸면'
          : (q.t1 === cur.t1 && q.t2 === cur.t2) || (q.t1 === cur.t2 && q.t2 === cur.t1)
            ? '트랙 그대로'
            : road(q);
      },
      mk = (i, q, nm, ex?) => {
        const x = ifCalc(app, q);
        return {
          id: i,
          nm,
          lb: lbl(q),
          road: road(q),
          x,
          y: ifSay(x, b),
          ...ex,
        };
      },
      out = [
        {
          id: 'cur',
          nm: '지금 길',
          lb: '지금 길',
          road: road(cur),
          x: b,
          y: ifSay(b, b),
        },
      ];
    if (gC || tC)
      out.push(mk('a', d, gC && tC ? '둘 다 바꾼 길' : gC ? '목적지만 바꾼 길' : '트랙만 바꾼 길'));
    // 트랙까지 바꾸면 더 나은 길이 있는지: 목적지와 이어지는 트랙 가운데 가장 덜 돌아가는 것
    if ((gC || tC) && two && d.g && s.dept !== '예술학부') {
      const c = JT[d.g]
        .split(',')
        .filter((t) => t !== d.t1 && t !== d.t2 && /트랙$/.test(t))
        .map((t) => ({
          ...d,
          t2: t,
        }))
        .filter((q) => !ifSame(q, cur))
        .map((q) => mk('b', q, `2트랙을 ${sh0(q.t2)}${josa(sh0(q.t2), '으로', '로')}`))
        .sort((p, q) => p.y.late - q.y.late || p.y.a - q.y.a || p.y.n - q.y.n)[0];
      if (c && ((gC && !tC) || c.y.n < out[1].y.n)) out.push(c);
    }
    const al = out
      .slice(1)
      .sort((p, q) => p.y.late - q.y.late || p.y.a - q.y.a || p.y.n - q.y.n || (p.id > q.id ? 1 : -1))[0];
    if (al && out.length > 2) (al as any).best = true;
    saved.forEach((q) =>
      out.push(
        mk(q.id, q, q.nm, {
          sv: q,
        }),
      ),
    );
    return out;
  }, [s.rows, s.lv, s.goal, s.tr1, s.tr2, s.ifs, d]);
  const si = Math.max(
      0,
      list.findIndex((o) => o.id === (id || (gC || tC ? 'a' : 'cur'))),
    ),
    o = list[si],
    b = list[0],
    x = o.x,
    y = o.y,
    isC = o.id === 'cur',
    dup = saved.some((q) => ifSame(q, x.q) && !!q.keep === !!x.q.keep);
  const vis = React.useMemo(
      () => ifShape(list.filter((q) => q.id === 'cur' || q.id === 'a' || q.id === 'b' || q === o)),
      [list, o],
    ),
    pick = (i) => setId(i),
    change = (q) => {
      setD({
        ...d,
        ...q,
      });
      setId('');
    };
  const save = () => {
      if (saved.length > 5) return app.say('여섯 개까지 저장해요. 하나를 지우고 저장해 주세요');
      const n = {
        ...x.q,
        id: 'r' + Date.now(),
        nm: `${x.q.g || '목적지 미정'}, ${o.road}`,
      };
      app.setState({
        ifs: [...saved, n],
      });
      setId(n.id);
      setD(cur);
      app.say('길을 저장했어요');
    },
    del = () =>
      app.ask({
        t: '저장한 길을 지울까요?',
        d: '지우면 다시 볼 수 없어요',
        ok: '지우기',
        go: () => {
          app.setState({
            ifs: saved.filter((q) => q.id !== o.id),
          });
          setId('');
        },
      });
  const load = (e) => {
    e.preventDefault();
    const q = codeIn(cd);
    if (!q) return app.say('코드를 읽지 못했어요. 처음부터 끝까지 붙여 넣어 주세요');
    if (saved.length > 5) return app.say('여섯 개까지 저장해요. 하나를 지우고 불러와 주세요');
    if (q.t1 && !T1.includes(q.t1)) {
      const w = q.t1;
      if (T1.includes(q.t2)) {
        q.t1 = q.t2;
        q.t2 = w;
      } else {
        q.t1 = s.tr1;
        q.t2 = w === s.tr1 ? q.t2 : w;
      }
    }
    const n = {
      ...q,
      id: 'r' + Date.now(),
      nm: q.by + '의 길',
    };
    app.setState({
      ifs: [...saved, n],
    });
    setCd('');
    setId(n.id);
    app.say(`${q.by}의 길을 내 자리에서 다시 계산했어요`);
  };
  // 길 안내: 지금 길에는 없고 이 길에만 있는 것
  const have = new Set(b.x.fut.flat().map((c) => c.n)),
    grp = (l) => {
      const m = {};
      l.filter((c) => c.ph && c.cat !== '자유선택').forEach((c) => {
        const k = `${sh0(c.tr)} ${c.cat}`;
        m[k] = (m[k] || 0) + 1;
      });
      return [...l.filter((c) => !c.ph).map((c) => c.n), ...Object.keys(m).map((k) => `${k} ${m[k]}개`)];
    };
  const turns = x.fut
      .map((l, i) => {
        const n = l.filter((c) => isC || !have.has(c.n)),
          must = n.filter(needC),
          m = {};
        must.forEach((c) => {
          const k = c.ph ? `${sh0(c.tr)} ${c.cat}` : c.n;
          m[k] = m[k] || {
            k,
            cat: c.cat,
            n: 0,
          };
          m[k].n++;
        });
        return {
          i,
          s: x.r.st[i].vac ? x.r.st[i].f : x.r.st[i].s,
          cr: x.load[i],
          must: Object.values(m),
          n: must.length,
        };
      })
      .filter((q) => q.n),
    needN = turns.reduce((q, t) => q + t.n, 0),
    nc = new Set(x.fut.flat().map((c) => c.n)),
    gone = isC ? [] : grp(b.x.fut.flat().filter((c) => needC(c) && !nc.has(c.n))),
    first = isC ? null : turns[0];
  // 졸업과 상관없는 것은 뒤로: 목적지에 도움이 되는 활동과 자유로운 수업
  const extra = x.fut.flatMap((l, i) =>
    l
      .filter((c) => !needC(c) && !c.ph && (x.stops.some((q) => q.c.n === c.n) || (!isC && !have.has(c.n))))
      .map((c) => {
        const q = x.stops.find((y9) => y9.c.n === c.n);
        return {
          n: c.n,
          s: x.r.st[i].vac ? x.r.st[i].f : x.r.st[i].s,
          w: q ? q.t.map(W0).join(', ') : c.cat,
        };
      }),
  );
  // 트랙을 고른다. 다른 칸에 있던 트랙을 고르면 두 칸을 서로 바꾼다
  const pickT = (k, q) => {
          change(
            k === 't1' && q && q === d.t2
              ? {
                  t1: q,
                  t2: d.t1,
                }
              : k === 't2' && q && q === d.t1
                ? d.t2 && !T1.includes(d.t2)
                  ? (app.say(`1트랙은 ${collOf(s.dept)} 안에서만 고를 수 있어서 바꿀 수 없어요`), {})
                  : {
                      t1: d.t2,
                      t2: q,
                    }
                : {
                    [k]: q,
                  },
          );
  };
  const [tpk, setTpk] = React.useState<'' | 't1' | 't2'>('');
  const sel0 = (k, l, i, dis?) => (
    <label className="if-s">
      <span>{l}</span>
      <select
        id={'if-' + k}
        value={d[k]}
        disabled={dis}
        onChange={(e) => pickT(k, e.target.value)}
      >
        {i}
      </select>
    </label>
  );
  const T1 = t1Of(s.dept),
    lim1 = !!collOf(s.dept) && s.dept !== '상상력인재학부',
    T2x = s.dept === '예술학부' ? TRK0 : TR2,
    gw0 = d.g ? J[d.g].split(' ') : [],
    trCard = (k: 't1' | 't2') => {
      const t = d[k],
        n = t ? ((TRACK.find((r) => r[0] === t) || [])[2] || '').split(' ').filter((w) => gw0.includes(w)).length : 0;
      return (
        <button className="if-tk" aria-haspopup="dialog" onClick={() => setTpk(k)} aria-label={`${k === 't1' ? '1트랙' : '2트랙'} ${t || '아직 안 정함'}, 바꾸기`}>
          <small>
            {k === 't1' ? '1트랙' : '2트랙'}
            <i>{k === 't1' ? (lim1 ? '내 단과대학에서' : '모든 트랙에서') : '모든 트랙에서'}</i>
          </small>
          <b>{t || '아직 안 정함'}</b>
          {d.g && t ? <span>{n ? `목적지와 맞는 일 ${n}개` : '목적지와 겹치는 일이 적어요'}</span> : null}
          <u>바꾸기</u>
        </button>
      );
    },
    near = cur.g
      ? JOB0.filter((j) => j !== cur.g)
          .map((j) => ({
            j,
            n:
              J[j].split(' ').filter((t) => b.x.G.includes(t)).length +
              JT[j].split(',').filter((t) => JT[cur.g].split(',').includes(t)).length * 0.8,
          }))
          .sort((p, q) => q.n - p.n)
          .slice(0, 3)
          .map((q) => q.j)
      : JOB0.slice(0, 3),
    ntr =
      two && cur.t2
        ? (cur.g ? JT[cur.g].split(',') : TR2)
            .filter((t) => t !== cur.t1 && t !== cur.t2 && /트랙$/.test(t))
            .slice(0, 2)
        : [];
  const newOf = (q) => q.x.fut.flat().filter((c) => needC(c) && !have.has(c.n)).length;
  const ROWS = [
    [
      '돌아가는 거리',
      (q) => (q.id === 'cur' ? '기준' : q.y.n > 0 ? `+${q.y.n}` : String(q.y.n)),
      (q) => q.y.n,
    ],
    ['졸업', (q) => q.x.end, (q) => q.x.delay],
    ['남은 학점', (q) => q.x.left + '학점', (q) => q.x.left],
    ['더 들어야 할 필수 수업', (q) => newOf(q) + '개', newOf],
    ['전공에서 빠지는 수업', (q) => q.x.off.length + '개', (q) => q.x.off.length],
    ['정체 구간 (18학점 학기)', (q) => q.x.hard + '번', (q) => q.x.hard],
    [
      '목적지의 일, 경험한 것',
      (q) => (q.x.G.length ? `${q.x.G.length}개 중 ${q.x.did.length}개` : '목적지 없음'),
      (q) => -q.x.did.length,
    ],
    ['목적지와 이어지는 트랙', (q) => q.x.link.map(sh0).join(', ') || '없음', (q) => -q.x.link.length],
    ['활동으로 해 볼 일', (q) => q.x.need + '가지', (q) => q.x.need],
  ];
  const cmp =
      list.length > 4 ? [...list.filter((q) => !(q as any).sv), ...list.filter((q) => (q as any).sv)] : list,
    tag = (q) => (
      <span className={'if-v l' + (q.id === 'cur' ? 'c' : q.y.lv)}>
        {ifBend(q.y, q.id === 'cur')}
        {q.id === 'cur' ? '안내 중' : q.y.t}
      </span>
    ),
    who = nmO ? s.nm : '';
  React.useEffect(() => {
    let on = true;
    if (shr) {
      setImg('');
      ifCard(app, o, who).then((c) => on && setImg(c.toDataURL('image/png')));
      if (dref.current) dref.current.focus();
    }
    return () => {
      on = false;
    };
  }, [shr, nmO]);
  const code = shr ? codeOf(x, who) : '',
    copy = (t, m) => {
      const no = () => app.say('복사하지 못했어요. 글자를 길게 눌러 복사해 주세요');
      try {
        navigator.clipboard.writeText(t).then(() => app.say(m), no);
      } catch (e) {
        no();
      }
    },
    shot = async () => {
      try {
        const c = await ifCard(app, o, who);
        await app.saveFile({
          filename: '진로 로드맵.png',
          data: await new Promise((r) => c.toBlob(r, 'image/png')),
        });
      } catch (e) {
        app.say('저장하지 못했어요. 다시 눌러 주세요');
      }
    };
  const pk = 'p:' + pairKey(s.tr1, s.tr2),
    canR = Number(s.gr) > 1 && s.tr1 && s.tr2,
    room = () => {
      const a = (s.rmp || {})[pk] || {
          anon: true,
          nick: nickOf(s.nm + pk),
        },
        old = s.rmm || {};
      app.setState({
        rmp: {
          ...(s.rmp || {}),
          [pk]: a,
        },
        rm: 'p',
        rmm: {
          ...old,
          [pk]: [
            ...(old[pk] || []),
            {
              id: 'm' + Date.now(),
              k: 'plan',
              t: `${x.q.g || '목적지 미정'}, ${o.road} 길이에요. 어떻게 생각하세요?`,
              d: '방금',
              tag: [
                `${s.gr}학년`,
                `1트랙 ${sh0(s.tr1)} · 2트랙 ${sh0(s.tr2)}`,
                a.anon ? a.nick + '(익명)' : s.nm,
              ],
              y: null,
              sec: '',
              pl: {
                n: `${x.q.g || '목적지 미정'} 길`,
                l: x.fut
                  .flat()
                  .filter((c) => !c.ph)
                  .map((c) => c.n),
              },
            },
          ],
        },
      });
      app.visit('board');
      app.say('트랙방에 올렸어요');
    };
  return (
    <section className="pad if" aria-label="다른 길 비교">
      <div className="if-h">
        <button className="bk" onClick={() => app.visit('navi')}>
          {tgI(BCK)}내비
        </button>
        <h1>다른 길 비교</h1>
        <p>목적지나 트랙을 바꾸면 졸업까지 무엇이 달라지는지 보여 줘요</p>
      </div>
      <div className="if-q">
        {sel0('g', '목적지', [
          <option key="" value="">
            아직 모르겠어요
          </option>,
          ...JOB0.map((j) => (
            <option key={j} value={j}>
              {j}
            </option>
          )),
        ])}
        {trCard('t1')}
        {two && trCard('t2')}
        <button
          className="bt"
          disabled={!gC && !tC}
          onClick={() => {
            setD(cur);
            setId('');
          }}
        >
          되돌리기
        </button>
      </div>
      {lim1 && (
        <p className="if-rule">
          {`1트랙은 내 단과대학(${collOf(s.dept)}) 트랙 중에서${two ? ', 2트랙은 모든 트랙 중에서' : ''} 골라요. 다른 단과대학 트랙이 궁금하면 ${two ? '2트랙으로 골라 보세요' : '학과에 물어보세요'}`}
        </p>
      )}
      {tpk && (
        <TrackPick
          k={tpk}
          d={d}
          T1={T1.includes(d.t1) || !d.t1 ? T1 : [d.t1, ...T1]}
          T2={T2x}
          coll={lim1 ? collOf(s.dept) : ''}
          two={two}
          pick={pickT}
          close={() => setTpk('')}
        />
      )}
      {!gC && !tC && (
        <div className="if-i">
          <b>만약에</b>
          {near.map((j) => (
            <button
              key={j}
              onClick={() =>
                change({
                  g: j,
                })
              }
            >{`${j}${josa(j, '이라면', '라면')}?`}</button>
          ))}
          {ntr.map((t) => (
            <button
              key={t}
              onClick={() =>
                change({
                  t2: t,
                })
              }
            >{`2트랙이 ${sh0(t)}${josa(sh0(t), '이라면', '라면')}?`}</button>
          ))}
        </div>
      )}
      <div className="if-g">
        <div className="if-l">
          <IfMap app={app} list={vis} sel={vis.findIndex((q) => q.id === o.id)} pick={pick} dk={dk} />
          <div className="if-c" role="group" aria-label="길 고르기">
            {list.map((q) => (
              <button key={q.id} aria-pressed={q === o} onClick={() => pick(q.id)}>
                <span className="if-ct">
                  {(q as any).sv &&
                    tgI(
                      'M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700L12 17l-5.100 2.700 1-5.700-4.100-4 5.700-.8z',
                      16,
                    )}
                  {q.nm}
                  {(q as any).best && <em>추천</em>}
                </span>
                <b>
                  {q.id === 'cur' ? '안내 중' : q.y.t}
                  {ifBend(q.y, q.id === 'cur')}
                </b>
                <span>
                  {q.x.q.g || '목적지 미정'}
                  <br />
                  {`${q.x.end} 졸업`}
                </span>
                <small>
                  {q.id === 'cur' ? `남은 ${q.x.left}학점` : `남은 ${q.x.left}학점 · 새 수업 ${newOf(q)}개`}
                </small>
              </button>
            ))}
          </div>
        </div>
        <aside className="if-d" aria-live="polite">
          <div className="if-dh">
            {tag(o)}
            <h2>
              {isC
                ? '지금 가는 길'
                : x.q.g
                  ? `${x.q.g}${josa(x.q.g, '으로', '로')} 가는 길`
                  : '목적지를 찾는 길'}
            </h2>
            <p>{o.road}</p>
          </div>
          {!isC && (
            <ul className="if-w">
              {ifWhy(y, x).map((t) => (
                <li key={t}>{t}</li>
              ))}
              {x.cls.length > 0 && (
                <li>{`${x.cls.map(W0).join(', ')} 일은 트랙 수업에서 해 볼 수 있어요`}</li>
              )}
            </ul>
          )}
          {(() => {
            const w = whyItems(x, b.x, isC).flatMap((q) => q.l),
              ns = w.filter((i) => i.lv === 'stop').length,
              nt = w.filter((i) => i.lv === 'turn').length;
            return (
              <button
                className={'iw-go' + (ns ? ' hot' : '')}
                onClick={() => document.getElementById('if-why')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                <span>
                  <b>{isC ? '지금 길에서 챙길 곳' : '막히는 곳과 돌아가는 이유'}</b>
                  <small>{ns || nt ? `막힘 ${ns} · 돌아감 ${nt} · 과목 이름과 졸업요건으로 보기` : '막히는 곳이 없어요 · 졸업요건 보기'}</small>
                </span>
                {tgI('M6 9l6 6 6-6', 18)}
              </button>
            );
          })()}
          <div className="if-n">
            <h3>
              {isC
                ? '졸업까지 남은 필수 수업'
                : needN
                  ? '졸업하려면 더 들어야 해요'
                  : '졸업에 더 필요한 수업은 없어요'}
              {needN > 0 && <b>{`${needN}개`}</b>}
            </h3>
          </div>
          <ol className="if-t">
            <li className="go0">
              <i>{tgI('M12 4l6.500 15L12 15.500 5.500 19z', 15)}</i>
              <div>
                <b>지금 여기</b>
                <p>
                  {isC
                    ? '이 길 그대로 가고 있어요'
                    : `들은 수업 ${
                        x.r.rows
                          .slice(0, x.cu + 1)
                          .flat()
                          .filter((c) => c.c).length
                      }개는 졸업 학점에 그대로 남아요`}
                </p>
              </div>
            </li>
            {turns.map((q) => (
              <li key={q.i}>
                <i>
                  {tgI(q === first ? 'M7 20V11a4 4 0 0 1 4-4h7M14 3l4 4-4 4' : 'M12 20V5M6 11l6-6 6 6', 15)}
                </i>
                <div>
                  <b>
                    {q.s}
                    {q === first && ' 여기서 갈라져요'}
                    {q.cr > 0 && (
                      <small
                        className={'c' + traf(q.cr)}
                      >{`${q.cr}학점${traf(q.cr) ? ', ' + TRAF[traf(q.cr)][0] : ''}`}</small>
                    )}
                  </b>
                  <ul className="if-hs">
                    {q.must.map((c) => (
                      <li key={c.k}>
                        {ifHouse(c.cat)}
                        <span>{c.k + (c.n > 1 ? ` ${c.n}개` : '')}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
            <li className="go1">
              <i>{tgI('M7 21V4h11l-2.500 4 2.500 4H7', 15)}</i>
              <div>
                <b>{x.q.g || '목적지 미정'}</b>
                <p>{`${x.end} 졸업`}</p>
              </div>
            </li>
          </ol>
          {gone.length > 0 && (
            <details className="if-x">
              <summary>{`이 길에서는 안 들어도 되는 필수 수업 ${gone.length}가지`}</summary>
              <p>{gone.join(', ')}</p>
            </details>
          )}
          {extra.length > 0 && (
            <details className="if-x">
              <summary>{`여유가 되면 하기 좋은 것 ${extra.length}가지`}</summary>
              <p>졸업 요건은 아니고 포트폴리오에 도움이 돼요</p>
              <ul>
                {extra.map((q) => (
                  <li key={q.n}>{`${q.s} ${q.n}, ${q.w}`}</li>
                ))}
              </ul>
            </details>
          )}
          <div className="if-a">
            {!isC && (
              <button className="bp" onClick={() => ifGo(app, x, o.nm)}>
                이 길로 안내 시작
              </button>
            )}
            {!isC &&
              ((o as any).sv ? (
                <button className="bt" onClick={del}>
                  지우기
                </button>
              ) : (
                <button className="bt" disabled={dup} onClick={save}>
                  {dup ? '저장함' : '저장'}
                </button>
              ))}
            <button className="bt" onClick={() => setShr(true)}>
              공유
            </button>
          </div>
        </aside>
      </div>
      {list.length > 1 && <MoreDown />}
      <div id="if-more">
        <IfDetail x={x} b={b.x} isC={isC} />
        {((p, n) => p.length > 0 && n.length > 0 && <TrkDiff app={app} a={p[0]} b={n[0]} />)(
          [cur.t1, cur.t2].filter((t) => t && t !== x.q.t1 && t !== x.q.t2),
          [x.q.t1, x.q.t2].filter((t) => t && t !== cur.t1 && t !== cur.t2),
        )}
        {list.length > 1 && (
          <div className="if-b">
            <h2 className="h2">나란히 비교</h2>
            <div className="if-tb" tabIndex={0} role="region" aria-label="길 비교표">
              <table>
                <thead>
                  <tr>
                    <td />
                    {cmp.map((q) => (
                      <th key={q.id} scope="col" className={q === o ? 'on' : ''}>
                        <button onClick={() => pick(q.id)}>{q.nm}</button>
                        <small>{q.x.q.g || '목적지 미정'}</small>
                        {tag(q)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map(([n, f, g]: any) => {
                    const mn = Math.min(...cmp.map<number>(g)),
                      mx = Math.max(...cmp.map<number>(g));
                    return (
                      <tr key={n}>
                        <th scope="row">{n}</th>
                        {cmp.map((q) => (
                          <td
                            key={q.id}
                            className={
                              (q === o ? 'on ' : '') +
                              (mn !== mx && g(q) === mn && !(q.id === 'cur' && n === '돌아가는 거리')
                                ? 'top'
                                : '')
                            }
                          >
                            {f(q)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      <div className="if-f">
        <details className="if-x">
          <summary>길을 재는 기준</summary>
          <p>
            목적지를 바꾸면 해 볼 일이 바뀌고, 트랙을 바꾸면 들을 수업이 바뀌어요. 둘 다 아래 세 가지를 더한
            ‘돌아가는 거리’로 재요.
          </p>
          <ul>
            <li>
              전공에서 빠지는 수업: 이미 들었지만 새 트랙의 전공으로 못 세는 수업의 수. 새로 전공이 되는
              수업은 빼요. 빠진 수업도 졸업 학점에는 들어가요
            </li>
            <li>
              활동으로 해 볼 일: 목적지의 일 가운데 경험한 적 없고 트랙 수업에서도 못 해 보는 일의 수. 한
              활동에서 여러 가지를 해 볼 수도 있어요
            </li>
            <li>이어지는 트랙: 두 트랙이 모두 목적지와 이어지지 않으면 2를 더해요</li>
          </ul>
          <p>
            지금 길보다 1에서 3이 늘면 조금, 4부터 또는 졸업이 늦어지면 많이 돌아가는 길이에요. 추천은 졸업
            요건을 먼저 봐요. 졸업이 안 늦어지고, 전공에서 빠지는 수업이 적고, 그다음 이 거리가 짧은 길에
            붙어요. 합격 가능성은 아니에요. 빈 학기는 추천 수업으로 채워 셈했고, 과목 자료가 없는 트랙은
            전공필수 같은 자리로 표시해요.
          </p>
        </details>
        <form className="if-in" onSubmit={load}>
          <label htmlFor="if-cd">받은 길 불러오기</label>
          <div className="fx">
            <input
              id="if-cd"
              className="ip"
              value={cd}
              placeholder="NAVI-로 시작하는 코드"
              onChange={(e) => setCd(e.target.value)}
            />
            <button className="bt" type="submit" disabled={!cd.trim()}>
              불러오기
            </button>
          </div>
          <p className="sm">친구가 가는 길을 지금 내 학기와 들은 수업에 맞춰 다시 계산해요</p>
        </form>
      </div>
      {shr && (
        <div
          className="if-o"
          onClick={(e) => e.target === e.currentTarget && setShr(false)}
          onKeyDown={(e) => e.key === 'Escape' && setShr(false)}
        >
          <div className="if-sh" role="dialog" aria-modal aria-label="로드맵 공유" tabIndex={-1} ref={dref}>
            <div className="if-im">
              {img ? (
                <img src={img} alt={`${o.road}, ${x.q.g || '목적지 미정'} 로드맵 그림`} />
              ) : (
                <span>그림을 그리는 중</span>
              )}
            </div>
            <div className="if-so">
              <h2 className="h2">로드맵 공유</h2>
              <p className="sm">성적과 지난 기록은 들어가지 않아요. 앞으로 갈 길만 보여요</p>
              <label className="sr-ck">
                <input type="checkbox" checked={nmO} onChange={(e) => setNm(e.target.checked)} />내 이름 넣기
              </label>
              <button className="if-w1" onClick={shot}>
                <b>그림으로 저장</b>
                <span>메신저나 SNS에 올려요</span>
              </button>
              <button
                className="if-w1"
                onClick={() =>
                  copy(
                    `${who ? who + '의 ' : ''}진로 로드맵\n목적지: ${x.q.g || '아직 찾는 중'}\n트랙: ${o.road}\n도착: ${x.end} 졸업\n들를 곳: ${x.stops.map((q) => q.c.n).join(', ') || '없음'}\n\n내 자리에서 이 길을 계산해 보기 (상상나비게이션 > 다른 길 비교)\n${code}`,
                    '코드를 복사했어요',
                  )
                }
              >
                <b>코드로 보내기</b>
                <span>친구가 자기 학기에 맞춰 비교해 봐요</span>
                <code>{code}</code>
              </button>
              {canR && (
                <button className="if-w1" onClick={room}>
                  <b>트랙방에 올리기</b>
                  <span>같은 트랙 사람들에게 의견을 받아요</span>
                </button>
              )}
              <button className="bt" onClick={() => setShr(false)}>
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
