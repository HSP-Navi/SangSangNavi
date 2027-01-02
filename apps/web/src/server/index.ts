/* 화면과 서버를 잇는 중심. 화면 파일은 여기서 NAVI만 불러 쓴다.
   - boot.ts   서버와 주고받기, 앱이 켜지기 전에 받는 자료
   - index.ts  화면의 상수를 실제 자료로 채우기, 내 트랙에서 본 과목, 추천 순위에 쓰는 값
   - save.ts   학생 기록 불러오기와 저장
   - time.ts   실제 분반으로 짜는 시간표
   - talk.ts   꿀수다, 친구, 멘토링
   - ai.ts     AI가 거드는 두 곳
   data.ts가 읽히는 도중에 이 파일을 쓰므로, 여기서는 앱의 다른 파일을 불러오지 않는다(서로 부르면 순서가 꼬인다).
   화면의 상수는 각 파일이 NAVI.fill('data', { C, W, ... })처럼 넘겨준다. 나머지 네 파일은 setup.ts가 부른다. */
import { S, api, box, keepToken, me } from './boot';

let C, BASE, DUAL, Y4, J, JT, ROAD; // data.ts가 넘겨준다
const N: any = { S, api, app: null, me, keepToken, box };
export const NAVI = N;
(window as any).NAVI = N; // 브라우저 콘솔에서 점검할 때 쓴다

// ===== 이름과 번호 =====
const [now, next] = [S.terms.now, S.terms.next],
  termKey = (y, s) => `${y}-${s}`,
  K0 = now[0] * 2 + now[1] - 1; // K0: 학기를 한 줄로 센 번호. 2로 나눈 나머지가 1이면 2학기
const trackName = Object.fromEntries(S.tracks),
  trackId = Object.fromEntries(S.tracks.map(([i, n]) => [n, i])),
  jobName = Object.fromEntries(Object.entries(S.jobIds).map(([n, i]) => [i, n])),
  chipCode = Object.fromEntries(Object.entries(S.chipIds).map(([c, i]) => [i, c]));
const words = (s) => s.split(' ').filter(Boolean),
  cats = S.categories,
  TN = S.tracks.map((t) => t[1]);
const courses = S.courses.map(([id, n, cr, cat, term, ts, ar, pre, tr, g]) => ({
  id,
  n,
  cr,
  cat: cats[cat],
  term,
  ts: words(ts),
  ar: ar < 0 ? undefined : S.areas[ar],
  pre,
  g,
  tr: tr.map(([t, c, y]) => [TN[t], cats[c], y]),
}));
const byId = Object.fromEntries(courses.map((c) => [c.id, c])),
  names = new Map();
courses.forEach((c) => names.set(c.n, [...(names.get(c.n) || []), c]));
const WHEN = { 0: '12여겨', 1: '1여', 2: '2겨' }; // 비교과는 학기 뒤 방학까지 이어서 연다
const things = Object.fromEntries(
  [
    ...S.programs.map(([id, n, term, ts, pt]) => ({
      id,
      n,
      cr: 0,
      cat: '비교과',
      term,
      ts: words(ts),
      pt,
      c: false,
      op: WHEN[term],
    })),
    ...S.outside.map(([id, n, cat, ts, leave]) => ({
      id,
      n,
      cr: 0,
      cat,
      term: 0,
      ts: words(ts),
      pt: 0,
      c: false,
      op: WHEN[0],
      leave,
    })),
    ...S.system.map(([id, n, ts]) => ({
      id,
      n,
      cr: 0,
      cat: '학사제도',
      term: 0,
      ts: words(ts),
      pt: 0,
      c: false,
      sc: true,
      op: '12',
    })),
  ].map((x) => [x.id, x]),
);
const live = new Set(courses.flatMap((c) => c.tr.map((t) => t[0]))); // 과목 자료가 있는 트랙
const PREN = Object.fromEntries(
  courses.filter((c) => c.pre.length).map((c) => [c.n, c.pre.map((i) => byId[i].n)]),
);

// ===== 내 트랙에서 본 과목 =====
// 같은 과목도 트랙마다 이수구분이 다르다. 두 트랙을 정하면 그 눈으로 본 과목으로 C를 바꿔 넣는다
const chosen = {}; // 이름이 같은 과목 가운데 학생이 실제로 들은 것
const choose = (l, t1, t2) => {
  const has = (t) => t && l.find((c) => c.tr.some((q) => q[0] === t));
  return l.find((c) => c.id === chosen[c.n]) || has(t1) || has(t2) || l.find((c) => !c.tr.length) || l[0];
};
let views = new Map(),
  pair = ['', ''],
  on = null,
  set = null;
function view(t1, t2) {
  const key = t1 + '|' + t2;
  if (views.has(key)) return views.get(key);
  const v = { list: [], dual: new Set(), y4: new Set() };
  names.forEach((l, n) => {
    const c = choose(l, t1, t2),
      at = (t) => t && c.tr.find((q) => q[0] === t),
      a = at(t1),
      b = at(t2),
      m = a || b || c.tr[0],
      major = c.tr.length > 0;
    const o: any = {
      n,
      cr: c.cr,
      cat: !major ? c.cat : a || b ? m[1] : '다른 트랙',
      term: c.term,
      ts: c.ts,
      pt: 0,
      c: true,
      id: c.id,
      g: major ? m[2] : c.g,
    };
    if (major) o.tr = m[0];
    else if (!c.term) o.op = WHEN[0]; // 교양은 계절학기에도 열린다
    if (c.ar) o.ar = c.ar;
    if (a && b) {
      o.c2 = b[1];
      v.dual.add(n);
    }
    if (major && (a || b) && o.g === 4) v.y4.add(n);
    v.list.push(o);
  });
  if (views.size > 60) views = new Map();
  views.set(key, v);
  return v;
}
function use(t1, t2) {
  const was = pair;
  pair = [t1 || '', t2 || ''];
  const v = view(pair[0], pair[1]);
  if (v === set) return was;
  set = on = v;
  v.list.forEach((o) => {
    if (C[o.n] && C[o.n].my) {
      if (BASE[o.n]) BASE[o.n] = o;
    } else C[o.n] = o;
  });
  DUAL.splice(0, DUAL.length, ...v.dual);
  Y4.splice(0, Y4.length, ...v.y4);
  const road = (f) =>
      Object.keys(J)
        .filter((j) => f(JT[j].split(',')))
        .slice(0, 5),
    [a, b] = pair;
  ROAD.splice(
    0,
    ROAD.length,
    ['1트랙', a, a ? road((l) => l.includes(a) && !(b && l.includes(b))) : []],
    ['두 트랙 모두', '함께 이어지는 길', a && b ? road((l) => l.includes(a) && l.includes(b)) : []],
    ['2트랙', b, b ? road((l) => l.includes(b) && !l.includes(a)) : []],
  );
  return was;
}
const withPair = (t1, t2, f) => {
  const was = use(t1, t2);
  try {
    return f();
  } finally {
    use(was[0], was[1]);
  }
};
N.again = () => {
  set = null;
  use(pair[0], pair[1]);
}; // 직접 적은 과목을 되돌렸을 때
N.choose = (list) => {
  list.forEach((i) => {
    if (byId[i]) chosen[byId[i].n] = i;
  });
  views = new Map();
  set = null;
};
N.ver = 0;
N.touch = () => {
  N.ver += 1;
};
// 화면은 움직일 때마다 전부 다시 셈한다. 계획이 그대로면 앞에서 셈한 추천을 다시 쓴다
let seen = [],
  kept = new Map();
N.memo = (kind, app, args, f) => {
  const s = app.state,
    refs = [s.rows, s.lv, s.goal, s.tr1, s.tr2, s.inc, s.asg, s.ut, s.cu, s.ph, N.ver, pair[0], pair[1]],
    key = [kind, ...args].join('|');
  if (refs.some((v, i) => v !== seen[i])) {
    seen = refs;
    kept = new Map();
  }
  if (!kept.has(key)) kept.set(key, f());
  return kept.get(key);
};

// ===== 목적지와 얼마나 맞나 =====
// 어느 직업에나 있는 일(자료 조사 등)보다 그 직업다운 일을 더 친다. 과목과 직업 모두 앞에 적힌 일일수록 크게 본다
const general = new Set(S.general || []),
  ranks = [1.25, 1.1, 0.9, 0.75],
  jobsN = Object.keys(S.J).length,
  often = {};
Object.values(S.J).forEach((l) =>
  words(l).forEach((t) => {
    often[t] = (often[t] || 0) + 1;
  }),
);
const rare = (t) => Math.min(2, Math.log(jobsN / (often[t] || 1)) / 1.35);
N.general = (c) => general.has(c.n); // 학습법, 상담받기, 기초 교양처럼 어느 직업과도 따로 이어지지 않는 것
const near = (N.near = (c, job) => {
  const f = (S.fields || {})[c.n],
    j = (S.jobFields || {})[job];
  return !f || !j ? 1 : j.split(' ').some((x) => f.split(' ').includes(x)) ? 1.3 : 0.3;
}); // 도서관 봉사처럼 분야가 정해진 활동은 그 분야 직업에만 앞세운다
N.fit = (c, ts, job) => {
  const G = words(S.J[job] || '');
  return (
    near(c, job) *
    ts.reduce(
      (q, t) =>
        q +
        ranks[Math.min(3, Math.max(0, G.indexOf(t)))] * [1, 0.8, 0.6][Math.min(2, c.ts.indexOf(t))] * rare(t),
      0,
    )
  );
};
// 그 직업의 핵심 과목이면 앞 순서일수록 1에 가깝게, 아니면 0
const best = {};
N.core = (c, job) => {
  const l =
    best[job] ||
    (best[job] = Object.fromEntries(
      ((S.jobCourses || {})[job] || []).map((i, n, a) => [S.courses[i][1], 1 - (n / a.length) * 0.5]),
    ));
  return l[c.n] || 0;
};
// 비슷한 활동만 나란히 나오지 않게, 앞에서 권한 것과 같은 일을 하는 활동은 조금 뒤로 보낸다
N.vary = (l, G) => {
  const key = (q) => q.c.ts.find((t) => G.includes(t)) || q.c.ts[0],
    seen = {},
    rest = l.slice(0, 40),
    out = [];
  while (rest.length && out.length < 12) {
    let b = 0,
      bv = -1e9;
    rest.forEach((q, i) => {
      const v = q.v - 6 * (seen[key(q)] || 0);
      if (v > bv) {
        b = i;
        bv = v;
      }
    });
    const [q] = rest.splice(b, 1);
    seen[key(q)] = (seen[key(q)] || 0) + 1;
    out.push(q);
  }
  return [...out, ...rest, ...l.slice(40)];
};

// ===== 시안의 상수를 실제 자료로 =====
const put = (o, v) => {
  if (o instanceof Set) {
    o.clear();
    v.forEach((x) => o.add(x));
  } else if (Array.isArray(o)) o.splice(0, o.length, ...v);
  else {
    Object.getOwnPropertyNames(o).forEach((k) => delete o[k]);
    Object.assign(o, v);
  }
};
const hide = (o, c) => {
  o[c.n] = c;
  Object.defineProperty(C, c.n, { value: c, enumerable: false, configurable: true, writable: true });
};
const fills = {
  data(d) {
    ({ C, BASE, DUAL, Y4, J, JT, ROAD } = d);
    const { RULES, HASD } = d;
    [
      'W',
      'EASY',
      'J',
      'JD',
      'JT',
      'CERT',
      'CJ',
      'TRACK',
      'DEPT',
      'RULES',
      'CODE',
      'SITE',
      'RULE',
      'KIND6',
      'PREP',
      'FORM',
    ].forEach((k) => d[k] && put(d[k], S[k]));
    put(C, {});
    put(d.LC, {});
    put(d.SC, {});
    put(
      d.DP,
      d.DEPT.flatMap((c) => c.d),
    );
    put(HASD, [...live]);
    put(d.PRE, PREN);
    put(d.FIELD, {
      ...Object.fromEntries(S.areas.map((a) => [a, []])),
      자율교양: courses.filter((c) => c.cat === '자율교양').map((c) => c.n),
    });
    HASD.includes = (t) => live.has(t);
    DUAL.includes = (n) => on.dual.has(n);
    Y4.includes = (n) => on.y4.has(n); // 과목이 천 개라 찾기를 빠르게
    [d.ROOM, d.TALK, d.FRIEND].forEach((o) => put(o, {}));
    put(
      d.S0,
      d.S0.map(() => []),
    );
    use('', '');
    Object.values(things).forEach((c: any) => {
      if (c.sc) hide(d.SC, c);
      else if (c.leave) hide(d.LC, c);
      else C[c.n] = c;
    });
    N.base = Object.fromEntries(Object.entries(RULES).map(([k, r]: any) => [k, r.base]));
  },
  data2(d) {
    put(d.F7, S.F7);
    put(d.F7N, S.F7N);
    put(d.FME, S.FME);
    put(d.PF0, {});
    put(d.SEC, {});
  },
  terms(d) {
    put(d.OPENS, {});
  },
  start(d) {
    put(
      d.MUSTC,
      courses.filter((c) => c.cat === '교양필수').map((c) => c.n),
    );
  },
  people(d) {
    put(
      d.SNR,
      S.alumni.map((a) => ({ ...a, p: a.p.filter(([, l]) => l.length) })),
    );
    ['CRM', 'SNC'].forEach((k) => put(d[k], {})); // 선배 과목은 모두 편람에 있다
    ['TRM', 'XRM', 'FRM', 'MRM'].forEach((k) => d[k] && put(d[k], []));
  },
  notices(d) {
    put(d.NTC, S.notices);
    d.NTC_B.hsp = { n: '비교과 안내', u: () => d.NTC_ALL, l: 'https://hsportal.hansung.ac.kr' };
  },
};
N.parts = {}; // 넘겨받은 상수. 콘솔에서 점검할 때 쓴다
N.fill = (k, d) => {
  Object.assign(N.parts, d);
  fills[k](d);
};

// ===== 화면이 바로 부르는 작은 것들 =====
const major = (c) => /^전공/.test(c.cat);
Object.assign(N, {
  K0,
  now,
  next,
  termKey,
  byId,
  things,
  trackName,
  trackId,
  jobName,
  chipCode,
  use,
  with: withPair,
  hide,
  areas: S.areas,
  live,
  idOf: (n) =>
    names.has(n)
      ? choose(names.get(n), pair[0], pair[1]).id
      : ((Object.values(things) as any[]).find((x) => x.n === n) || {}).id,
  // 그 과목이 이 트랙들 가운데 하나의 전공인지. 지금 보고 있는 트랙과 상관없이 편람으로 본다
  counts: (c, mine) =>
    byId[c.id] ? byId[c.id].tr.some((q) => mine.includes(q[0])) : !!c.tr && mine.includes(c.tr),
  major: (c) => major(c) || c.cat === '다른 트랙',
  of: (t, kind) =>
    withPair(t, '', () => {
      const l = (Object.values(C) as any[]).filter((c) => c.cat === kind && c.tr === t).map((c) => c.n);
      return l.slice(0, 12).join(', ') + (l.length > 12 ? ` 외 ${l.length - 12}개` : '');
    }),
});

// 휴대폰에 앱으로 설치할 수 있게 한다. 여기까지 오면 load 이벤트는 이미 지나갔으므로 바로 등록한다
if (navigator.serviceWorker && import.meta.env.PROD) navigator.serviceWorker.register('sw.js').catch(() => {});
