import * as React from 'react';
import { areaOf, seqOf } from '../../lib/roadmap';
import { openOf, shutAt } from '../../lib/terms';
import { coreW } from '../../lib/fit';
import { C, DUAL, HASD, J, PRE, W, Y4, josa, putC, tk } from '../../mock/data';
import { SNR } from '../../mock/people-data';
import { TRW } from '../../mock/start-data';
import { likeOf } from '../together/Together';

// ===== 추천 규칙: 모든 화면이 이 순서 하나를 쓴다 =====
// 먼저 거른다: 이미 담음 / 이 학기에 안 열림 / 내 학년보다 높은 과목 / 먼저 들을 수업을 안 들음 / 내 트랙이 아님
// 그다음 순서: 1 졸업에 꼭 필요 → 2 졸업 학점과 영역 → 3 목적지에 필요한 일 → 4 이 학기 수업과 같이 들으면 좋음 → 5 비슷한 선배가 들음
const RECN = [
  ['꼭 들어야 하는 수업', '교양필수, 전공기초, 전공필수. 미뤄진 과목과 1년에 한 번만 열리는 과목이 먼저예요'],
  ['졸업 학점과 영역', '트랙마다 39학점, 선택필수교양의 빈 영역을 채워요'],
  ['목적지에 필요한 일', '목적지 직업이 하는 일 가운데 아직 경험하지 않은 것부터예요'],
  ['같이 들으면 좋은 수업', '이 학기에 담은 수업과 하는 일이 이어지거나 선배들이 함께 들었어요'],
  ['비슷한 선배가 들은 수업', '경험한 일과 트랙이 나와 닮은 선배 세 명을 봐요'],
];
// 권장 학년(예시). 4학년 과목은 Y4
const RY = Object.fromEntries(
  [
    [
      1,
      '사고와 표현,영어 독해·작문,AI와 SW 기초,역사 속 사람들,통계로 보는 세상,정보미디어와 리터러시,한성 이마기난스,영어 청취·회화,사진과 이야기,심리학 첫걸음,발표와 토론,컴퓨터프로그래밍,미디어 글쓰기,창업과 아이디어,디자인 사고,데이터와 사회',
    ],
    [
      2,
      '지식의 세계,정보학의 이해,지식정보서비스,자료구조,객체지향언어1,공동체 아카이빙,서지정보의 이해,기록관리의 이해,빅데이터기초,알고리즘',
    ],
    [
      3,
      '지식문화경영,데이터마이닝,출판과 책 생태계,도서관과 지식자원 관리,데이터베이스설계,프로그램 기획과 평가,이용자 인터페이스,도서관과 마을공동체,정보시스템 설계와 평가,카테고리와 태그,어린이청소년 북 큐레이션,문화콘텐츠와 저작권',
    ],
  ].flatMap(([y, l]) => (l as any).split(',').map((n) => [n, y])),
);
export const ryOf = (c) => {
  if (RY[c.n]) return RY[c.n];
  if (Y4.includes(c.n)) return 4;
  const m = /전공(필수|선택) (\d)$/.exec(c.n);
  return m
    ? (m[1] === '필수' ? [2, 2, 3, 3, 4] : [2, 2, 3, 3, 3, 4, 4])[(m[2] as any) - 1] || 3
    : /교양|기초/.test(c.cat)
      ? 1
      : 2;
};
const semTx = (c) => {
  const o = openOf(c);
  return o === '1' || o === '2' ? `${o}학기에만 열려요` : o.length > 2 ? '방학에도 열려요' : '매 학기 열려요';
};
// 닮은 선배 몇 명 중 몇 명이 이 과목·활동을 거쳤는지: 한 명이 아니라 비율로 보여 준다
const snrN = (near, n) => near.filter((q) => q.r.p.some(([, l]) => l.includes(n))).length;
const snrTx = (near, n, v) => `나와 비슷한 선배 ${near.length}명 중 ${snrN(near, n)}명이 ${v}`;
// 사람을 보고: 나와 닮은 선배 셋
const nearSnr = (app) => {
  const s = app.state,
    did = new Set(),
    six = {};
  s.rows.forEach((r) =>
    r.forEach((x) =>
      x.did.forEach((t) => {
        did.add(t);
        six[tk(t)] = (six[tk(t)] || 0) + 1;
      }),
    ),
  );
  const trs = [s.tr1, s.tr2].filter(Boolean);
  return {
    did,
    l: SNR.map((r) => ({
      r,
      v: likeOf(r, six, did, trs),
    }))
      .sort((a, b) => b.v - a.v)
      .slice(0, 3),
  };
};
// 수업을 보고: 두 수업이 얼마나 이어지나
export const linkOf = (a, b) => {
  if (a.n === b.n) return null;
  const sh = a.ts.filter((t) => b.ts.includes(t)),
    co = SNR.filter((r) => r.p.some(([, l]) => l.includes(a.n) && l.includes(b.n))).length,
    v = sh.length / Math.sqrt(a.ts.length * b.ts.length) + co * 0.9;
  return v < 0.34
    ? null
    : {
        v,
        why: co ? '선배들이 같은 학기에 함께 들었어요' : `둘 다 '${W[sh[0]][1]}' 일을 해 봐요`,
      };
};
const poolOf = (app) => {
  const s = app.state;
  return [
    ...Object.values(C).filter((c) => c.c),
    ...[s.tr1, s.tr2].filter((t) => t && !HASD.includes(t) && TRW[t]).flatMap(seqOf),
  ];
};
// 목적지 직업의 일은 앞에 올수록 중심 일이다. 빠진 중심 일을 채우는 수업을 먼저 올린다
const gw = (G, t) => coreW(G.indexOf(t));
const gSum = (G, ts) => ts.reduce((q, t) => q + gw(G, t), 0);
// 들으면 목적지 일을 몇 개까지 해 보게 되는지. 예: (4개 중 2개 → 3개)
const upTx = (G, did, fresh) => {
  if (!G.length || !fresh.length) return '';
  const n = G.filter((t) => did.has(t)).length;
  return ` (4개 중 ${n}개 → ${Math.min(G.length, n + fresh.length)}개)`;
};
const byCore = (G) => (a, b) => G.indexOf(a) - G.indexOf(b);

export const recSem = (app, i, not = []) => {
  const s = app.state,
    st = app.ST[i],
    R = app.RU,
    mine = [s.tr1, s.tr2].filter(Boolean),
    own = new Set(s.rows.flatMap((r) => r.map((x) => x.n)).concat(not)),
    here = s.rows[i].map((x) => C[x.n]).filter((c) => c && c.c),
    all = s.rows.flatMap((r) => r.map((x) => C[x.n])).filter((c) => c && c.c),
    G = s.goal ? J[s.goal].split(' ') : [],
    { did, l: near } = nearSnr(app),
    pool = poolOf(app),
    sum = (f) => all.filter(f).reduce((q, c) => q + c.cr, 0);
  const trCr = Object.fromEntries(
      mine.map((t, n) => [
        t,
        sum((c) => /^전공/.test(c.cat) && app.trk(c) === t) + (n ? 0 : (s.inc || {}).m || 0),
      ]),
    ),
    mustCr = sum((c) => c.cat === '교양필수') + ((s.inc || {}).must || 0),
    pickCr = sum((c) => c.cat === '선택필수교양') + ((s.inc || {}).pick || 0),
    areas = new Set(all.map(areaOf).filter(Boolean)),
    later = app.ST.map((v, k) => [v, k]).filter(([, k]) => k > i);
  const out = [];
  pool.forEach((c) => {
    if (own.has(c.n) || c.cat === '다른 트랙' || shutAt(c, st)) return;
    const ry = ryOf(c),
      major = /^전공/.test(c.cat),
      t = major ? app.trk(c) : '';
    if (ry > st.y || (major && !mine.includes(t)) || app.pre(c.n, i).length) return;
    const need = major ? /기초|필수/.test(app.catT(c)) : c.cat === '교양필수' && mustCr < R.must,
      late = st.y - ry,
      once = /^[12]$/.test(openOf(c)),
      last = !later.some(([v]) => !shutAt(c, v)),
      blocks = Object.keys(PRE).filter(
        (n) => PRE[n].includes(c.n) && !own.has(n) && C[n] && mine.includes(app.trk(C[n])),
      ),
      fresh = c.ts.filter((q) => G.includes(q) && !did.has(q)).sort(byCore(G)),
      any = c.ts.filter((q) => G.includes(q)),
      both = mine.length > 1 && DUAL.includes(c.n),
      lk = here
        .map((d) => ({
          d,
          k: linkOf(c, d),
        }))
        .filter((q) => q.k)
        .sort((a, b) => b.k.v - a.k.v)[0],
      sn = near.find((q) => q.r.p.some(([, l]) => l.includes(c.n))),
      ar = areaOf(c),
      why = [];
    let tier = 0;
    if (need) {
      tier = 1;
      why.push(
        last
          ? ry === 4 && once
            ? `4학년 ${openOf(c)}학기에만 들을 수 있어요`
            : '들을 수 있는 마지막 학기예요'
          : late > 0
            ? `${ry}학년 과목이라 더 미루지 않는 게 좋아요`
            : blocks.length
              ? `${blocks[0]}보다 먼저 들어야 해요`
              : once
                ? `졸업에 꼭 필요하고 ${openOf(c)}학기에만 열려요`
                : '졸업에 꼭 필요해요',
      );
    } else if (
      c.cat === '선택필수교양' &&
      (pickCr < R.pick || areas.size < R.area) &&
      (!areas.has(ar) || pickCr < R.pick)
    ) {
      tier = 2;
      why.push(
        !areas.has(ar) && ar ? `${ar} 영역이 비어 있어요` : `선택필수교양이 ${R.pick - pickCr}학점 모자라요`,
      );
    } else if (major && (trCr[t] || 0) < 39) {
      tier = 2;
      why.push(`${t.replace(/트랙$/, '')} 39학점까지 ${39 - (trCr[t] || 0)}학점 남았어요`);
    }
    if (any.length) {
      if (!tier) tier = 3;
      why.push(
        fresh.length
          ? `목적지에 필요한 '${W[fresh[0]][1]}' 일을 해 봐요${upTx(G, did, fresh)}`
          : `목적지와 이어져요`,
      );
    }
    if (both) why.push('두 트랙 어느 쪽으로도 인정받을 수 있어요');
    if (lk) {
      if (!tier) tier = 4;
      why.push(`${lk.d.n}${josa(lk.d.n, '과', '와')} 같이 들으면 좋아요`);
    }
    if (sn) {
      if (!tier) tier = 5;
      why.push(snrTx(near, c.n, '들었어요'));
    }
    if (!tier) return;
    const v =
      (last ? 60 : 0) +
      late * (need ? 22 : 2) +
      (once && need ? 40 : 0) +
      blocks.length * 6 +
      gSum(G, fresh) * 6 +
      gSum(G, any) * 3 +
      (both ? 3 : 0) +
      (lk ? lk.k.v * 5 : 0) +
      (sn ? sn.v / 25 : 0) +
      (tier === 2 && major && st.y > 1 ? 7 : 0) +
      (tier === 2 && !major && !areas.has(ar) ? 6 : 0);
    out.push({
      c,
      tier,
      why,
      v,
    });
  });
  out.sort((a, b) => a.tier - b.tier || b.v - a.v || ryOf(b.c) - ryOf(a.c));
  let ge = 0;
  return out.filter((q) => q.tier === 1 || !/교양/.test(q.c.cat) || ++ge <= 2);
};
export const recActs = (app, i, not = []) => {
  const s = app.state,
    st = app.ST[i],
    R = app.RU,
    own = new Set(s.rows.flatMap((r) => r.map((x) => x.n)).concat(not)),
    all = s.rows.flatMap((r) => r.map((x) => C[x.n])).filter(Boolean),
    here = s.rows[i].map((x) => C[x.n]).filter(Boolean),
    G = s.goal ? J[s.goal].split(' ') : [],
    { did, l: near } = nearSnr(app),
    short = R.pt - all.reduce((q, c) => q + (c.pt || 0), 0),
    full = here.reduce((q, c) => q + (c.pt || 0), 0) >= 200;
  return Object.values(C)
    .filter((c) => !c.c && !own.has(c.n) && !shutAt(c, st))
    .map((c) => {
      const fresh = c.ts.filter((t) => G.includes(t) && !did.has(t)).sort(byCore(G)),
        any = c.ts.filter((t) => G.includes(t)),
        lk = here
          .map((d) => ({
            d,
            k: linkOf(c, d),
          }))
          .filter((q) => q.k)
          .sort((a, b) => b.k.v - a.k.v)[0],
        sn = near.find((q) => q.r.p.some(([, l]) => l.includes(c.n))),
        pt = short > 0 && c.pt > 0 && !full,
        why = [];
      if (pt) why.push(`비교과가 ${short}점 모자라요`);
      if (fresh.length) why.push(`목적지에 필요한 '${W[fresh[0]][1]}' 일을 해 봐요${upTx(G, did, fresh)}`);
      else if (any.length) why.push('목적지와 이어져요');
      if (lk) why.push(`${lk.d.n}${josa(lk.d.n, '과', '와')} 이어져요`);
      if (sn) why.push(snrTx(near, c.n, '했어요'));
      return {
        c,
        why,
        tier: pt ? 2 : any.length ? 3 : lk ? 4 : 5,
        v:
          (pt ? 8 + c.pt / 60 : 0) +
          gSum(G, fresh) * 6 +
          gSum(G, any) * 3 +
          (lk ? lk.k.v * 4 : 0) +
          (sn ? 2.5 : 0),
      };
    })
    .filter((q) => q.why.length)
    .sort((a, b) => b.v - a.v);
};
export const recPut = (app, i, c) =>
  app.gate(i, () => {
    if (!C[c.n]) putC(c);
    if (c.c && app.cr(i) + c.cr > app.capX(i)) return app.openAdd(i, c.c ? '전공' : '비교과', '', c.n);
    app.edit((r) =>
      r[i].push({
        n: c.n,
        did: [],
      }),
    );
  });
// 수업 하나를 볼 때: 언제 듣는 과목인지, 같이 들으면 좋은 수업, 그래도 바꿔야 할 때
export const CourseHelp = ({ app, x, del, alt }: any) => {
  const s = app.state,
    c = C[x.n],
    i = x.i,
    st = app.ST[i],
    [mv, setMv] = React.useState(false),
    ry = ryOf(c),
    need = /기초|필수/.test(app.catT(c)) && !/선택필수/.test(c.cat);
  const opts = app.ST.map((v, k) => ({
      v,
      k,
    }))
      .filter(
        (o) =>
          (o.k > app.nowI || (o.k === app.nowI && !c.c && s.ph !== 'end')) && o.k !== i && !app.why(x.n, o.k),
      )
      .map((o) => {
        const w = [],
          d = o.v.y - ry,
          pre = app.pre(x.n, o.k),
          dep = s.rows
            .flatMap((r, k) => r.filter((q) => (PRE[q.n] || []).includes(x.n) && k <= o.k && k >= app.nowI))
            .map((q) => q.n);
        if (c.c && d > 0) w.push(`권장 학년보다 ${d}년 늦어요`);
        if (c.c && d < 0) w.push(`${ry}학년 과목이라 일러요`);
        if (pre.length) w.push(`${pre[0]}${josa(pre[0], '을', '를')} 먼저 들어야 해요`);
        if (dep.length) w.push(`${dep[0]}보다 늦어져요`);
        return {
          ...o,
          w,
        };
      }),
    ok = opts.filter((o) => !o.w.length),
    bad = opts.filter((o) => o.w.length);
  const go = (o) =>
      app.ask({
        t: `${o.v.f}에 들을까요?`,
        d: o.w.length
          ? o.w.join('. ') + (need ? '. 졸업에 꼭 필요한 과목이라 밀리면 졸업이 늦어질 수 있어요' : '')
          : '권장 학년과 먼저 들을 수업에 문제가 없어요',
        ok: '바꾸기',
        go: () => app.move(x.n, o.k),
      }),
    row = (o) => (
      <button key={o.k} onClick={() => go(o)}>
        <b>{o.v.f}</b>
        <small className={o.w.length ? 'w' : ''}>{o.w[0] || '괜찮아요'}</small>
      </button>
    );
  return (
    <div className="ch9">
      <div className="ch-b">
        {(opts.length > 0 || alt) && (
          <button
            aria-expanded={mv}
            onClick={() => {
              setMv(!mv);
              if (!mv)
                setTimeout(() => {
                  const e = document.querySelector('.cf:not([inert]) .ch-m');
                  if (e)
                    e.scrollIntoView({
                      block: 'nearest',
                      behavior: 'smooth',
                    });
                }, 60);
            }}
          >
            {c.c ? '이 학기에 못 들어요' : '다른 때에 할래요'}
          </button>
        )}
        <button onClick={del}>계획에서 빼기</button>
      </div>
      {mv && (
        <div className="ch-m">
          <p>{c.c ? '되도록 지금 학기에 듣는 게 좋아요' : '할 수 있는 때만 보여요'}</p>
          {alt && (
            <button onClick={alt} aria-haspopup="dialog">
              <b>대신 들을 수업 찾기</b>
              <small>이번에 신청하지 못했을 때</small>
            </button>
          )}
          {ok.map(row)}
          {bad.map(row)}
        </div>
      )}
    </div>
  );
};
// 로드맵 한 장: 파일로 저장할 때만 쓴다
export const RoadSheet = ({ app }: any) => {
  const s = app.state,
    ys = [...new Set(app.ST.map((v) => v.y))],
    tot = app.RU.base + s.rows.flat().reduce((q, x) => q + C[x.n].cr, 0),
    pt = s.rows.flat().reduce((q, x) => q + (C[x.n].pt || 0), 0);
  return (
    <div className="rmx" aria-hidden>
      <article className="sl">
        <div
          style={{
            aspectRatio: 'auto',
          }}
        >
          <span className="k">{`${s.nm} | ${[s.tr1, s.tr2].filter(Boolean).join(', ')}`}</span>
          <h3>{s.goal ? `${s.goal}${josa(s.goal, '으로', '로')} 가는 4년` : '나의 4년 로드맵'}</h3>
          <span className="d">{`${tot} / ${app.RU.need}학점, 비교과 ${pt} / ${app.RU.pt}점, ${app.line0.end} 졸업 예정`}</span>
          {ys.map((y) => (
            <div key={y as any} className="rm-y">
              <b>{y + '학년'}</b>
              <div>
                {app.ST.map((v, i) => ({
                  v,
                  i,
                }))
                  .filter((q) => q.v.y === y && (s.rows[q.i].length || !q.v.vac))
                  .map(({ v, i }: any) => (
                    <section key={i}>
                      <strong>
                        {v.lv ? '휴학' : v.vac ? v.s : v.s + (i === app.nowI ? ' (지금)' : '')}
                      </strong>
                      {s.rows[i].map((x) => (
                        <span key={x.n}>
                          <u className={C[x.n].c ? '' : 'a'} />
                          {x.n}
                          {C[x.n].cat === '전공필수' && <i>필수</i>}
                        </span>
                      ))}
                      {!s.rows[i].length && <span className="d">아직 없음</span>}
                    </section>
                  ))}
              </div>
            </div>
          ))}
          <div className="f">
            <span>파란 점은 수업, 하늘색 점은 활동</span>
            <span>상상나비게이션</span>
          </div>
        </div>
      </article>
    </div>
  );
};
