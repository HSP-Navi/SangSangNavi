import { NAVI } from '../server';
import { VIAS } from '../features/compare/Compare';
import {
  C,
  CJ,
  CR0,
  CR1,
  DEPT,
  DP,
  DUAL,
  FIELD,
  GRP,
  HASD,
  J,
  JT,
  PRE,
  RULES,
  W,
  Y4,
  josa,
  semOf,
  tk,
  trOf,
} from '../mock/data';
import { COMMON, FLD, MUSTC, PAIR, TRW } from '../mock/start-data';
import { shutAt, t1Of } from './terms';
import { actRows, impRows } from './transcript';
import { KS, T, butterfly } from '@sangsang/ui';

// 로드맵 계산: 답을 모아 트랙을 추천하고, 졸업 요건을 먼저 채운 뒤 남는 자리를 진로, 성향, 관심으로 고른다
export const isMaj = (c) => /^전공/.test(c.cat),
  areaOf = (c) =>
    c.ar !== undefined ? c.ar : Object.keys(FIELD).find((k) => k !== '자율교양' && FIELD[k].includes(c.n)),
  sumCr = (l) => l.reduce((q, c) => q + c.cr, 0);
// 답 → 여섯 유형 점수, 하는 일마다의 무게
export const profOf = (d) => {
  const full = d.ab.length === PAIR.length,
    six = Object.fromEntries(
      KS.map((k) => {
        const l = full ? d.ab.filter((v, i) => v !== null && PAIR[i][0] === k) : [];
        return [k, l.length ? l.reduce((q, v) => q + v, 0) / l.length : 0];
      }),
    ); // 유형마다 평균(0~4)
  const fl = FLD.filter((f) => d.fi.includes(f.k)).sort((a, b) => d.fi.indexOf(a.k) - d.fi.indexOf(b.k)),
    tp = fl.flatMap((f) => f.p.filter((p) => d.tp.includes(f.k + '|' + p.n)));
  const tie = (k) => six[k] + (fl.some((f) => f.c === k) ? 0.01 : 0),
    rank = KS.slice().sort((a, b) => tie(b) - tie(a)),
    G = d.job ? J[d.job].split(' ') : [],
    done = full && d.ab.some((v) => v !== null);
  const weak = COMMON.filter((_, i) => d.nc[i] !== null && d.nc[i] <= 1),
    good = COMMON.filter((_, i) => d.nc[i] >= 3);
  const why = {},
    tw = {};
  Object.keys(W).forEach((t) => {
    const a = G.includes(t) ? 3 : 0,
      b = done ? (six[tk(t)] / 4) * 1.6 : 0,
      c = tp.some((p) => p.w.includes(t)) ? 2 : fl.some((f) => f.p.some((p) => p.w.includes(t))) ? 0.8 : 0,
      e = weak.some((q) => q.w.includes(t)) ? 0.7 : 0;
    tw[t] = a + b + c + e;
    why[t] = [a, b, c, e];
  });
  return {
    six,
    rank,
    G,
    tw,
    why,
    fl,
    tp,
    weak,
    good,
    done,
  };
};
// 맡은 일을 적기 전에 나비에 먼저 칠할 색: 흥미 검사에서 높은 세 유형. 검사를 건너뛰었으면 관심 분야, 목표 직업 순
export const seedOf = (d) => {
  if (!d || !d.ab) return [];
  const p = profOf(d);
  return p.done
    ? p.rank.filter((k) => p.six[k] > 0).slice(0, 3)
    : [...new Set(p.fl.length ? p.fl.map((f) => f.c) : p.G.map(tk))].filter((k) => T[k as any]).slice(0, 3);
};
export const seedD = (l, a = 1, w = '') =>
  a > 0
    ? l.flatMap((k, i) =>
        [...Array(3 - i)].map((_, n) => ({
          k,
          n: 'seed' + w + k + n,
          a,
        })),
      )
    : [];
const flat9 = (b) => ({
  fi: b.f.img,
  hi: b.h.img,
  fd: b.f.d,
  hd: b.h.d,
  ln: b.ln,
  sw: b.sw,
});
export const seedFly = (l, dk, s) =>
  flat9(
    butterfly(seedD(l), seedD(l, 1, 'h'), {
      dk,
      s,
    }),
  );
export const scoreP = (p, c) =>
  ((NAVI.general(c) ? 0.3 : 1) * c.ts.reduce((q, t) => q + p.tw[t], 0)) / Math.sqrt(c.ts.length);
// 직업을 못 정했을 때 보여 줄 직업
export const jobsFor = (p, jf, n) =>
  Object.keys(J)
    .map((j) => ({
      j,
      v:
        J[j].split(' ').reduce((q, t) => q + p.tw[t], 0) +
        (p.fl.some((f) => f.j.includes(j)) ? 4 : 0) +
        (jf && FLD.find((f) => f.k === jf).j.includes(j) ? 7 : 0),
    }))
    .sort((a, b) => b.v - a.v)
    .slice(0, n)
    .map((q) => q.j);
const trkBits = (p, d, t) => {
  const js = d.job ? JT[d.job].split(',') : [],
    ix = js.indexOf(t);
  return {
    j: ix < 0 ? 0 : [6, 4.5, 3.5][ix] || 3,
    k: p.done ? TRW[t].reduce((q, w) => q + p.six[tk(w)], 0) / TRW[t].length : 0,
    i:
      p.fl.reduce((q, f, n) => q + (f.t.includes(t) ? [4, 3, 2.5][n] : 0), 0) +
      (d.jf && FLD.find((f) => f.k === d.jf).t.includes(t) ? 3 : 0) +
      TRW[t].filter((w) => p.tp.some((q) => q.w.includes(w))).length * 0.6,
  };
};
const trkWhy = (p, d, t) => {
  const b = trkBits(p, d, t),
    o = [];
  if (b.j) o.push(`${d.job}${josa(d.job, '과', '와')} 이어짐`);
  const f = p.fl.find((q) => q.t.includes(t));
  if (f) o.push(`관심 분야 ${f.n}`);
  const k = p.done && p.rank.slice(0, 2).find((q) => TRW[t].some((w) => tk(w) === q));
  if (k) o.push(`${GRP[k]} 성향`);
  return o.length
    ? o
    : [
        TRW[t]
          .slice(0, 2)
          .map((w) => W[w][1])
          .join(', ') + ' 경험',
      ];
};
// 트랙 조합 셋. 1트랙은 입학한 학부 안에서, 2트랙은 학교 전체에서
export const combosOf = (p, d) => {
  const dep = DP.find((q) => q.n === d.dept),
    all = DEPT.flatMap((q) => q.d),
    art = all.find((q) => q.n === '예술학부').t,
    any = all.filter((q) => q.n !== '예술학부').flatMap((q) => q.t),
    one = d.t1 ? [d.t1] : d.dept === '상상력인재학부' ? any.filter((t) => /트랙$/.test(t)) : t1Of(d.dept);
  const two =
      d.ut === 'bac'
        ? ['']
        : d.t2
          ? [d.t2]
          : (d.dept === '예술학부' ? [...any, ...art] : any).filter((t) => /(트랙|전공)$/.test(t)),
    out = [];
  const best = (a, b, c, k, s) => {
    const v = (t) => {
        if (!t) return 0;
        const q = trkBits(p, d, t);
        return q.j * a + q.k * b + q.i * c;
      },
      l = one
        .flatMap((x) =>
          two
            .filter((y) => y !== x)
            .map((y) => ({
              t1: x,
              t2: y,
              v: v(x) + v(y),
            })),
        )
        .filter((q) => !out.some((o) => (o.t1 === q.t1 && o.t2 === q.t2) || (o.t1 === q.t2 && o.t2 === q.t1)))
        .sort((x, y) => y.v - x.v)[0];
    if (l)
      out.push({
        ...l,
        k,
        s,
      });
  };
  if (d.t1 && (d.t2 || d.ut === 'bac'))
    return [
      {
        t1: d.t1,
        t2: d.t2,
        k: '지금 내 트랙',
        s: '정해 둔 트랙으로 만들었어요',
      },
    ];
  best(
    1.2,
    0.7,
    0.8,
    d.job ? '진로에 맞춘 길' : '두루 맞춘 길',
    d.job ? '목적지와 가장 많이 이어져요' : '성향과 관심을 함께 봤어요',
  );
  best(0.5, 2.4, 0.5, '성향을 살린 길', '좋아하는 방식으로 일하는 트랙이에요');
  best(0.5, 0.4, 2.4, '관심을 넓힌 길', '고른 관심 분야를 더 넓게 배워요');
  return out;
};

// 과목 자료가 없는 트랙은 이수구분 자리로 채운다: 기초 1, 필수 5, 선택 7 (39학점)
export const seqOf = (t) => {
  const s = t.replace(/트랙$/, ''),
    w = TRW[t];
  return [
    ['전공기초', ''],
    ...[1, 2, 3, 4, 5].map((n) => ['전공필수', ' ' + n]),
    ...[1, 2, 3, 4, 5, 6, 7].map((n) => ['전공선택', ' ' + n]),
  ].map(([k, n], i) => ({
    n: `${s} ${k}${n}`,
    cr: 3,
    cat: k,
    term: 0,
    ts: [w[i % w.length], w[(i + 1) % w.length]],
    pt: 0,
    c: true,
    tr: t,
    ph: true,
  }));
};
const freeOf = (n, cr, ts) => ({
  n: '자유선택 ' + n,
  cr,
  cat: '자유선택',
  term: 0,
  ts,
  pt: 0,
  c: true,
  ph: true,
});

// d: 답, t1·t2: 트랙, from: 여기부터 채운다(없으면 다음 학기). blank면 들은 수업 없이 처음부터
export const planOf = (p, d, t1, t2, blank?) => NAVI.with(t1, t2, () => planIn(p, d, t1, t2, blank)),
  planIn = (p, d, t1, t2, blank?) => {
    const R = RULES[d.ut],
      n0 = R.tot === 4 ? 4 : 0,
      cu = 2 * (d.sem - n0),
      st = semOf([], cu, n0, R.tot).st,
      rows = st.map(() => []),
      inc =
        d.ut === 'gen'
          ? d.inc
          : {
              m: 0,
              must: 0,
              pick: 0,
            },
      mine = [t1, t2].filter(Boolean),
      both = HASD.every((t) => mine.includes(t));
    const trP = (c) => {
        if (c.tr) return c.tr;
        if (!DUAL.includes(c.n)) return trOf(c);
        const m = mine.filter((t) => HASD.includes(t));
        return both ? '빅데이터트랙' : m[0] || trOf(c);
      },
      catP = (c) => (DUAL.includes(c.n) && trP(c) !== trOf(c) ? '전공선택' : c.cat),
      KP = new Set(d.keep || []),
      sc = (c) => scoreP(p, c) * NAVI.near(c, d.job) + NAVI.core(c, d.job) * 5 + (KP.has(c.n) ? 20 : 0),
      load = (i) => sumCr(rows[i]),
      has = new Set(),
      where = {};
    const put = (c, i) => {
        rows[i].push(c);
        has.add(c.n);
        where[c.n] = i;
      },
      fits = (c, i, lim) => !st[i].vac && !shutAt(c, st[i]) && load(i) + c.cr <= lim;
    const even = st.map((_, i) => i).filter((i) => !st[i].vac),
      F = even.filter((i) => blank || i > cu);
    let c0 = cu;
    // 들은 수업을 지난 학기에 나눠 놓는다
    if (d.past) {
      d.past.forEach((l, i) =>
        l.forEach((c) => {
          if (!has.has(c.n)) put(c, i);
        }),
      );
      (d.busy || []).forEach((n) => has.add(n));
    }
    if (!blank && d.imp && !d.past)
      impRows(d, t1, t2, n0, cu).forEach(([c, i]) => {
        if (has.has(c.n)) return;
        const P = even.filter((q) => q <= cu);
        put(c, i >= 0 ? i : P.slice().sort((x, y) => load(x) - load(y))[0]);
      });
    if (!blank && !d.past) {
      const old = d.imp
          ? []
          : [
              ...d.took.map((n) => C[n]),
              ...[
                [d.t1, d.a],
                [d.t2, d.b],
              ].flatMap(([t, n]) => (t && !HASD.includes(t) ? seqOf(t).slice(0, n) : [])),
              ...Array.from(
                {
                  length: d.x,
                },
                (_, i) => freeOf(i + 1, 3, ['d1']),
              ),
            ],
        P = even.filter((i) => i <= cu),
        rk = (c) => (c.cat === '교양필수' ? 0 : /교양/.test(c.cat) ? 1 : 2) + (Y4.includes(c.n) ? 5 : 0);
      old
        .sort((a, b) => rk(a) - rk(b))
        .forEach((c) => {
          const i = P.find((q) =>
            fits(c, q, q === P[0] ? CR0 : Math.max(CR0, Math.min(CR1, Math.ceil(sumCr(old) / P.length)))),
          );
          put(c, i === undefined ? P.slice().sort((a, b) => load(a) - load(b))[0] : i);
        });
      if (d.act)
        actRows(d, cu).forEach(([c, i]) => {
          if (!has.has(c.n)) put(c, i);
        });
      const ptL = d.p - rows.flat().reduce((q, c) => q + c.pt, 0);
      if (ptL > 0)
        put(
          {
            n: '지금까지 쌓은 비교과',
            cr: 0,
            cat: '비교과',
            term: 0,
            ts: ['w3'],
            pt: ptL,
            c: false,
            ph: true,
          },
          cu,
        );
    }
    // 이번 학기 성적이 아직 없으면 이번 학기 수업도 추천으로 채운다
    if (!blank && d.imp && !d.past && !st[cu].vac && !rows[cu].some((c) => c.c)) {
      F.unshift(cu);
      c0 = cu - 1;
    }
    const past = rows.flat().filter((c) => c.c),
      new1 = [],
      own = () => [...past, ...new1],
      add = (c) => {
        if (!has.has(c.n)) {
          new1.push(c);
          has.add(c.n);
        }
      },
      L = Object.values(C);
    const mustGot = () => sumCr(own().filter((c) => c.cat === '교양필수')) + inc.must;
    MUSTC.forEach((n) => {
      if (mustGot() < R.must) add(C[n]);
    });
    const majL = (t) => own().filter((c) => isMaj(c) && trP(c) === t);
    mine.forEach((t, ix) => {
      const ex = ix ? 0 : inc.m,
        need = () => sumCr(majL(t)) + ex < 39;
      if (HASD.includes(t)) {
        const cand = L.filter(
            (c) =>
              isMaj(c) &&
              trP(c) === t &&
              !has.has(c.n) &&
              !(PRE[c.n] || []).some((q) => !has.has(q) && !mine.includes(trP(C[q]))),
          ),
          req = cand.filter((c) => /기초|필수/.test(catP(c)));
        const deep = (c) => {
          (PRE[c.n] || []).forEach((q) => {
            if (!has.has(q) && trP(C[q]) === t) deep(C[q]);
          });
          add(c);
        };
        const got = (k) => sumCr(majL(t).filter((c) => catP(c) === k));
        req
          .sort((a, b) => +/캡스톤/.test(b.n) - +/캡스톤/.test(a.n) || sc(b) - sc(a))
          .forEach((c) => {
            if (got(catP(c)) < (catP(c) === '전공기초' ? 3 : 15)) deep(c);
          });
        cand
          .filter((c) => !req.includes(c))
          .sort((a, b) => sc(b) - sc(a))
          .forEach((c) => {
            if (need()) deep(c);
          });
        seqOf(t)
          .slice(6)
          .forEach((c) => {
            if (need()) add(c);
          });
      } else {
        const got = (k) => sumCr(majL(t).filter((c) => c.cat === k));
        [
          ...seqOf(t),
          ...[8, 9, 10, 11, 12, 13].map((n) => ({
            ...seqOf(t)[6],
            n: (seqOf(t)[6].n.replace as any)(/1$/, n),
          })),
        ].forEach((c) => {
          if (
            need() &&
            !has.has(c.n) &&
            got(c.cat) < (c.cat === '전공기초' ? 3 : c.cat === '전공필수' ? 15 : 99)
          )
            add(c);
        });
      }
    });
    const picks = () => own().filter((c) => c.cat === '선택필수교양'),
      areas = () => new Set(picks().map(areaOf).filter(Boolean));
    while (
      sumCr(picks()) + inc.pick < R.pick ||
      (d.ut === 'new' && !blank && areas().size < R.area && picks().length < 8)
    ) {
      const a = areas(),
        c = L.filter((q) => q.cat === '선택필수교양' && !has.has(q.n)).sort(
          (x, y) =>
            sc(y) +
            (a.has(areaOf(y)) || a.size >= R.area ? 0 : 99) -
            sc(x) -
            (a.has(areaOf(x)) || a.size >= R.area ? 0 : 99),
        )[0];
      if (!c) break;
      add(c);
    }
    const left = () => R.need - R.base - sumCr(own());
    if (d.ut === 'new' && !own().some((c) => c.cat === '자율교양') && left() > 0)
      add(L.filter((c) => c.cat === '자율교양').sort((a, b) => sc(b) - sc(a))[0]);
    // 자유선택은 다른 트랙의 진로 과목 둘, 남은 교양, 빈자리 순서
    L.filter(
      (c) => c.c && !has.has(c.n) && c.cat === '다른 트랙' && !PRE[c.n] && c.ts.some((t) => p.G.includes(t)),
    )
      .sort((a, b) => sc(b) - sc(a))
      .slice(0, 2)
      .forEach((c) => {
        if (left() >= 3 && (blank ? mine.length : 1)) add(c);
      });
    L.filter((c) => /선택필수교양|자율교양/.test(c.cat) && !has.has(c.n))
      .sort((a, b) => sc(b) - sc(a))
      .slice(0, 2)
      .forEach((c) => {
        if (left() >= 3) add(c);
      });
    (d.keep || []).forEach((n) => {
      const c = C[n];
      if (c && c.c && !c.ph && !has.has(n) && left() >= c.cr) add(c);
    });
    const ft = Object.keys(p.tw).sort((a, b) => p.tw[b] - p.tw[a]);
    let fn = blank || d.imp ? 0 : d.x;
    while (left() > 0) {
      fn++;
      add(freeOf(fn, Math.min(3, left()), [ft[fn % 4]]));
    }
    // 놓기: 먼저 들을 과목과 열리는 학기를 지키고, 학기마다 학점을 고르게
    const lim0 = F.length ? Math.min(18, Math.max(15, Math.ceil((sumCr(new1) + 1) / F.length))) : 0,
      dep = (n) => 1 + Math.max(0, ...(PRE[n] || []).map((q) => (new1.some((c) => c.n === q) ? dep(q) : 0))),
      lost = [];
    const tied = (x) => PRE[x.n] || Object.values(PRE).some((l: any) => l.includes(x.n)),
      // 놓을 자리가 없으면 이미 놓은 과목 하나를 다른 학기로 옮겨 자리를 만든다
      make = (c, lo, y0, n?) => {
        for (const i of F) {
          if (i <= lo || st[i].y < y0 || st[i].vac || shutAt(c, st[i])) continue;
          for (const x of rows[i]) {
            if (!new1.includes(x) || tied(x) || load(i) - x.cr + c.cr > 18) continue;
            const j = F.find((q) => q !== i && st[q].y >= (x.g || 1) && fits(x, q, 18));
            if (j === undefined) continue;
            rows[i].splice(rows[i].indexOf(x), 1);
            put(x, j);
            return i;
          }
        }
        return n ? undefined : slip(c, lo, y0);
      },
      // 한 과목을 옮겨서 안 되면, 먼저 다른 학기로 한 과목을 보낸 뒤 다시 본다
      slip = (c, lo, y0) => {
        for (const i of F) {
          if (i <= lo || st[i].y < y0 || st[i].vac || shutAt(c, st[i])) continue;
          for (const x of rows[i].filter((x) => new1.includes(x) && !tied(x) && !x.ph)) {
            const at = make(x, -1, x.g || 1, 1);
            if (at === undefined || at === i) continue;
            if (!rows[i].includes(x) || load(i) - x.cr + c.cr > 18) continue;
            rows[i].splice(rows[i].indexOf(x), 1);
            put(x, at);
            return i;
          }
        }
        return undefined;
      },
      // 그래도 안 되면 같은 이수구분, 같은 영역의 다른 과목으로 바꾼다
      other = (c) => {
        const at = (q) => F.find((i) => st[i].y >= (q.g || 1) && fits(q, i, 18)),
          q = L.filter(
            (q) =>
              q.c &&
              q.cat === c.cat &&
              q.cr === c.cr &&
              q.ar === c.ar &&
              (isMaj(c) || !/필수$/.test(q.cat)) &&
              !has.has(q.n) &&
              !PRE[q.n] &&
              (!isMaj(c) || trP(q) === trP(c)),
          )
            .sort((a, b) => sc(b) - sc(a))
            .find((q) => at(q) !== undefined);
        return q && [q, at(q)];
      };
    const grp = (c) =>
      c.cat === '교양필수'
        ? 0
        : c.cat === '전공기초'
          ? 1
          : isMaj(c) && !c.ph && Y4.includes(c.n)
            ? 3
            : isMaj(c) && !c.ph
              ? 2
              : /기초|필수$/.test(c.cat)
                ? 4
                : /교양/.test(c.cat)
                  ? 5
                  : isMaj(c)
                    ? 6
                    : 7;
    new1
      .sort(
        (a, b) =>
          grp(a) - grp(b) ||
          dep(a.n) - dep(b.n) ||
          (b.term ? 1 : 0) - (a.term ? 1 : 0) ||
          (catP(b) === '전공필수' ? 1 : 0) - (catP(a) === '전공필수' ? 1 : 0),
      )
      .forEach((c) => {
        const lo = Math.max(-1, ...(PRE[c.n] || []).map((q) => (where[q] === undefined ? -1 : where[q]))),
          y0 = Math.max(c.g || 1, d.ut === 'new' && isMaj(c) && c.cat !== '전공기초' ? 2 : 1),
          ok = (lim, free?) => F.find((i) => (free || i > lo) && (free || st[i].y >= y0) && fits(c, i, lim));
        let i = ok(lim0);
        if (i === undefined) i = ok(18);
        if (i === undefined) i = ok(18, 1);
        if (i === undefined) i = make(c, lo, y0);
        if (i === undefined) {
          const q = other(c);
          if (q) {
            c = q[0];
            i = q[1];
          }
        }
        if (i === undefined) lost.push(c);
        else put(c, i);
      });
    let fz = d.past
      ? Math.max(0, ...d.past.flat().map((c) => +(/^자유선택 (\d+)$/.exec(c.n) || [0, 0])[1]))
      : blank || d.imp
        ? 0
        : d.x;
    F.forEach((i) =>
      rows[i].forEach((c, j) => {
        if (c.cat === '자유선택') {
          fz++;
          rows[i][j] = {
            ...c,
            n: '자유선택 ' + fz,
          };
        }
      }),
    );
    // 활동: 비교과 점수를 채우고, 진로와 이어지는 교외활동을 더한다
    const slots = st.map((_, i) => i).filter((i) => blank || i > cu),
      acts = L.filter((c) => !c.c && !has.has(c.n)),
      gotP = () => rows.flat().reduce((q, c) => q + c.pt, 0),
      ptAt = (i) => rows[i].reduce((q, c) => q + c.pt, 0),
      nAt = (i) => rows[i].filter((c) => !c.c).length,
      bVac = (c) => /워크숍|자원|봉사|현장|자격증|공모전/.test(c.n);
    const putA = (c, late?) => {
      if (has.has(c.n)) return;
      const q = slots
        .filter(
          (i) =>
            !shutAt(c, st[i]) && nAt(i) < 3 && ptAt(i) + c.pt <= 200 && (c.n !== '한성튜터링' || st[i].y > 1),
        )
        .sort(
          (a, b) =>
            nAt(a) * 4 + (bVac(c) !== st[a].vac ? 2 : 0) - nAt(b) * 4 - (bVac(c) !== st[b].vac ? 2 : 0) ||
            (late ? b - a : a - b),
        )[0];
      if (q !== undefined) put(c, q);
    };
    // 만약에 길: 담아 둔 활동은 지키고, 아직 안 해 본 일마다 들를 곳을 하나 둔다
    const via = [];
    if (d.past) {
      (d.keep || []).forEach((n) => {
        if (C[n] && !C[n].c && !has.has(n)) putA(C[n]);
      });
      const fut = () => rows.flatMap((l, i) => (i > cu ? l : [])),
        low = p.G.filter((t) => !d.did.has(t) && !mine.some((q) => TRW[q].includes(t)));
      low.forEach((t) => {
        let a = fut().find((c) => !c.c && c.ts.includes(t));
        if (!a) {
          a = [...acts, ...VIAS]
            .filter((c) => !has.has(c.n) && c.ts.includes(t))
            .sort(
              (x, y) =>
                y.ts.filter((q) => low.includes(q)).length - x.ts.filter((q) => low.includes(q)).length ||
                sc(y) - sc(x),
            )[0];
          if (a) putA(a);
        }
        if (a && has.has(a.n) && where[a.n] === undefined) a = null;
        via.push({
          t,
          c: a || null,
          i: a ? where[a.n] : -1,
        });
      });
    }
    if (!blank && slots.length) {
      acts
        .filter((c) => c.cat === '교외활동' && !/자격증|현장실습/.test(c.n))
        .sort((a, b) => sc(b) - sc(a))
        .slice(0, 2)
        .forEach((c) => putA(c));
      if (d.job && CJ[d.job] && !(d.act || []).some((q) => q.k === '자격증')) putA(C['자격증 준비'], 1);
      putA(C['한성현장실습(국내)'], 1);
      acts
        .filter((c) => c.cat === '비교과')
        .sort((a, b) => sc(b) + b.pt / 9 - sc(a) - a.pt / 9)
        .forEach((c) => {
          if (gotP() < R.pt) putA(c);
        });
      for (let n = 1; n < 12 && gotP() < R.pt; n++) {
        const i = slots.filter((q) => !st[q].vac && ptAt(q) < 200).sort((a, b) => ptAt(a) - ptAt(b))[0];
        if (i === undefined) break;
        const nm = '비교과 더 채우기 ' + n;
        if (!has.has(nm))
          put(
            {
              n: nm,
              cr: 0,
              cat: '비교과',
              term: 0,
              ts: [ft[n % 4]],
              pt: Math.min(200 - ptAt(i), 60, R.pt - gotP()),
              c: false,
              ph: true,
            },
            i,
          );
      }
    }
    const whyC = (c) => {
      if (/^(교양필수|전공기초|전공필수)$/.test(isMaj(c) && !mine.includes(trP(c)) ? '' : catP(c)))
        return ['졸업 필수', 0];
      if (c.ph && c.cat === '자유선택') return ['원하는 과목으로', 4];
      const b = [0, 1, 2, 3].map((k) => Math.max(...c.ts.map((t) => p.why[t][k])));
      return b[0]
        ? ['진로', 1]
        : b[2] >= 2
          ? ['관심', 2]
          : b[1] >= 1
            ? ['성향', 3]
            : b[3]
              ? ['키울 능력', 5]
              : b[2]
                ? ['관심', 2]
                : ['졸업 채우기', 4];
    };
    // 졸업 점검
    const cl = (f, i) =>
        sumCr(
          rows
            .flatMap((r, j) => (i === undefined || (i ? j > c0 : j <= c0) ? r : []))
            .filter((c) => c.c && f(c)),
        ),
      mk = (n, f, of, ex) => {
        const a = cl(f, 0) + (ex || 0),
          b = cl(f, 1);
        return {
          n,
          a,
          b,
          of,
          ok: a + b >= of,
        };
      },
      ar = new Set(
        rows
          .flat()
          .filter((c) => c.cat === '선택필수교양')
          .map(areaOf)
          .filter(Boolean),
      ).size;
    const chk = [
      mk('졸업 학점', () => true, R.need, R.base),
      ...mine.map((t, i) => mk(t, (c) => isMaj(c) && trP(c) === t, 39, i ? 0 : inc.m)),
      R.must && mk('교양필수', (c) => c.cat === '교양필수', R.must, inc.must),
      R.pick && {
        ...mk('선택필수교양', (c) => c.cat === '선택필수교양', R.pick, inc.pick),
        x: `${ar}개 영역` + (d.ut === 'new' ? ` / ${R.area}개 이상` : ''),
      },
      {
        n: '비교과',
        a: rows
          .slice(0, cu + 1)
          .flat()
          .reduce((q, c) => q + c.pt, 0),
        b: rows
          .slice(cu + 1)
          .flat()
          .reduce((q, c) => q + c.pt, 0),
        of: R.pt,
        u: '점',
      },
    ]
      .filter(Boolean)
      .map((q) => ({
        ...q,
        ok: q.a + q.b >= q.of && !(q.n === '선택필수교양' && d.ut === 'new' && ar < R.area),
      }));
    return {
      rows,
      st,
      cu,
      c0,
      R,
      lost,
      via,
      chk,
      whyC,
      trP,
      catP,
      asg: both
        ? {
            '정보시스템 설계와 평가': '빅데이터트랙',
          }
        : {},
      end: semOf([], cu, n0, R.tot).end,
      ph: mine.filter((t) => !HASD.includes(t)),
    };
  };
// 보통 순서로 채우기: 처음부터 짠 계획에서 지금 학기까지만 가져온다
export const usual = (p, d) => {
  const q = planOf(p, d, d.t1, d.t2, true),
    l = q.rows.slice(0, q.cu + 1).flat(),
    n = (t) => l.filter((c) => c.ph && c.tr === t).length;
  return {
    took: l.filter((c) => c.c && !c.ph).map((c) => c.n),
    a: d.t1 ? n(d.t1) : 0,
    b: d.t2 ? n(d.t2) : 0,
    x: l.filter((c) => c.cat === '자유선택').length,
  };
};
