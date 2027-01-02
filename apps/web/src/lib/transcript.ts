import { NAVI } from '../server';
import { C, DEPT, DP, GRD, trOf } from '../mock/data';
import { TRW } from '../mock/start-data';
import { readImage } from './ocr';
import { areaOf, isMaj } from './roadmap';

// 종정시 누적성적 불러오기. 파일은 이 브라우저 안에서만 읽고, 이름과 학번은 꺼내지 않는다
export const JJS = 'https://info.hansung.ac.kr';
export const normC = (s) =>
  String(s)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s·ㆍ・,./\-_()[\]:&]/g, '');
const AREA = NAVI.areas;
export const HSP = 'https://hsportal.hansung.ac.kr',
  NOWT = NAVI.now;
// 이수구분 고르기. [값, 이름]
export const CATS = [
  ['mu', '교양필수'],
  ...AREA.map((a) => ['pi|' + a, '선택필수: ' + a]),
  ['pi|', '선택필수: 영역 모름'],
  ['ge', '일반교양'],
  ...[1, 2].flatMap((r) => [
    [r + '기', r + '트랙 전공기초'],
    [r + '필', r + '트랙 전공필수'],
    [r + '선', r + '트랙 전공선택'],
  ]),
  ['fr', '일반선택'],
  ['?', '골라 주세요'],
];
const CTX = [
  [/^(교필|교양필수|필수교양|기초교양)/, 'mu'],
  [/^(선필교?|선택필수교양|선택필수|핵심교양|배분이수|교선|교양선택)/, 'pi'],
  [/^(일교|일반교양|자율교양|자유교양|교양)$/, 'ge'],
  [/^(전기|전공기초|계열기초|학부기초)/, '기'],
  [/^(전필|전공필수|전지|전공지정)/, '필'],
  [/^(전선|전공선택|전공$)/, '선'],
  [/^(일선|일반선택|자선|자유선택|자율선택|타전공|교직)/, 'fr'],
];
const GRX = /^(A\+|A0|A°|Aº|AO|A|B\+|B0|B°|Bº|BO|B|C\+|C0|C°|Cº|CO|C|D\+|D0|D°|Dº|DO|D|F|FA|P|NP|S|U|N|W)$/i,
  FAILX = /^(F|FA|NP|U|N|W)$/;
const termIn = (s, whole?) => {
  const t = s.replace(/\s+/g, ' ').trim(),
    m = whole
      ? t.match(/^(20\d\d)\s?[-./]\s?(1|2|여름|겨울|하계|동계|S|W)$/i)
      : t.match(/(20\d\d)\s?(?:학년도|년도|년|[-./])?\s?(?:제\s?)?(1|2|여름|겨울|하계|동계)\s?(?:학기|계절)/);
  return m ? [+m[1], /1/.test(m[2]) ? 1 : /여름|하계|S/i.test(m[2]) ? 1.5 : m[2] === '2' ? 2 : 2.5] : null;
};
const areaIn = (s) =>
  /인문/.test(s)
    ? AREA[0]
    : /사회/.test(s)
      ? AREA[1]
      : /자연|과학|공학/.test(s)
        ? AREA[2]
        : /예술|체육|스포츠/.test(s)
          ? AREA[3]
          : /융합/.test(s)
            ? AREA[4]
            : '';
// 이름으로 짐작한 하는 일. 지도와 나비의 색에만 쓰고, 학생이 맡은 일을 적으면 그것이 우선한다
const GUESS = [
  [/프로그래|코딩|소프트웨어|웹|앱|알고리즘|언어[0-9]/, 'm1'],
  [/데이터|통계|수학|회계|재무/, 'd2'],
  [/디자인|그래픽|색채|드로잉/, 's1'],
  [/영상|스토리|서사|애니/, 's3'],
  [/글쓰기|작문|표현|번역/, 's2'],
  [/발표|토론|회화|협상/, 'l2'],
  [/경영|기획|창업|마케팅|이마기난스/, 'l1'],
  [/법|행정|정책|문서/, 'o3'],
  [/정보|기록|자료|분류/, 'o1'],
  [/캡스톤|프로젝트|팀/, 'w3'],
  [/실습|기계|전자|회로/, 'm3'],
  [/교육|지도/, 'w2'],
  [/심리|상담/, 'w1'],
];
export const guessW = (n, tr) => {
  const g = GUESS.filter(([r]) => (r as any).test(n))
    .map((q) => q[1])
    .slice(0, 2);
  return g.length ? g : tr && TRW[tr] ? [TRW[tr][0]] : ['d1'];
};

// PDF의 글자 조각 → 줄과 칸
export const rowsOf = (its) => {
  const l = its.filter((q) => q.s.trim()).sort((a, b) => b.y - a.y || a.x - b.x),
    out = [];
  l.forEach((q) => {
    const r = out.find((o) => Math.abs(o.y - q.y) < Math.max(2, Math.min(o.h, q.h) * 0.5));
    if (r) r.c.push(q);
    else
      out.push({
        y: q.y,
        h: q.h,
        c: [q],
      });
  });
  return out.map((r) => {
    const c = [];
    r.c
      .sort((a, b) => a.x - b.x)
      .forEach((q) => {
        const p = c[c.length - 1],
          g = p ? q.x - p.e : 99;
        if (p && g < q.h * 0.75) {
          p.s += (g > (q.sp || q.h * 0.2) ? ' ' : '') + q.s;
          p.e = Math.max(p.e, q.x + q.w);
        } else
          c.push({
            s: q.s,
            x: q.x,
            y: q.y,
            h: q.h,
            e: q.x + q.w,
          });
      });
    return c
      .map((q) => ({
        s: q.s.normalize('NFKC').trim(),
        x: q.x,
        y: q.y,
        h: q.h,
        e: q.e,
        m: (q.x + q.e) / 2,
      }))
      .filter((q) => q.s);
  });
};
const HEAD = [
  ['name', /^(교과목명?|과목명?|교과목명칭|이수과목)$/],
  ['cr', /^(학점|이수학점|취득학점|신청학점)$/],
  ['g', /^(성적|등급|성적등급|평가)$/],
  ['cat', /^(이수구분|구분|이수|이수영역|영역)$/],
  ['yr', /^(년도|학년도|이수년도|수강년도|연도)$/],
  ['tm', /^(학기|이수학기|수강학기)$/],
  ['', /^(번호|no|순번|교과목코드|과목코드|학수번호|코드|교수|담당교수|평점|비고|재수강|점수|트랙|전공)$/],
];
// 사진은 글자가 한둘 틀리므로 가장 가까운 말로 고쳐 읽는다. 둘 이상과 똑같이 가까우면 고치지 않는다
const lev = (a, b) => {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++)
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
};
const nearW = (c, list, tol, len?) => {
  const l = [c.s, c.alt || '']
    .map(normC)
    .filter(Boolean)
    .flatMap((s) =>
      list.map((w) => ({
        w,
        v: lev(s, normC(w)),
        n: normC(w).length,
        l: s.length,
      })),
    )
    .filter((q) => q.v <= tol(q.n) && (!len || Math.abs(q.l - q.n) <= len))
    .sort((a, b) => a.v - b.v);
  return l.length && (l[0].v === 0 || !l.some((q) => q.w !== l[0].w && q.v === l[0].v)) ? l[0].w : '';
};
const CANH = [
    '교과목명',
    '과목명',
    '교과목코드',
    '학점',
    '성적',
    '등급',
    '이수구분',
    '년도',
    '학기',
    '번호',
    '평점',
  ],
  CANC = [
    '교양필수',
    '선택필수교양',
    '일반교양',
    '전공기초',
    '전공필수',
    '전공선택',
    '일반선택',
    '교필',
    '선필교',
    '일교',
    '전기',
    '전필',
    '전선',
    '일선',
  ],
  tolC = (n) => (n > 4 ? 2 : 1);
const normG = (s) => String(s || '').replace(/\s/g, ''),
  OCG = [
    [/^(A|4|싸|써|사|\^)\+?$|^(싸|써)/, 'A+'],
    [/^(A|4|\^|4\^)[0OQD]$/, 'A0'],
    [/^(8|2|B)\+$/, 'B+'],
    [/^(8|B)[0OQ]$/, 'B0'],
    [/^(C|6|\()\+$/, 'C+'],
    [/^(C|6)[0OQ]$/, 'C0'],
    [/^[pP『]$/, 'P'],
    [/^[fF]$/, 'F'],
  ];
const headOf = (row) => {
  const h = row
    .map((c) => {
      const w = c.o ? nearW(c, CANH, (n) => (n > 2 ? 1 : 0)) || c.s : c.s,
        k = HEAD.find((q) => (q[1] as any).test(normC(w)));
      return k
        ? {
            ...c,
            k: k[0] || normC(w),
          }
        : null;
    })
    .filter(Boolean);
  if (!h.some((q) => q.k === 'name') || !h.some((q) => q.k === 'cr')) return null;
  const bl = [[]];
  h.forEach((q) => {
    if (bl[bl.length - 1].some((o) => o.k === q.k)) bl.push([]);
    bl[bl.length - 1].push(q);
  });
  return bl.filter((b) => b.some((q) => q.k === 'name'));
};

// 칸 안에서 두 줄이 된 긴 이름을 한 줄로 잇는다
const foldRows = (rows) => {
  const o = rows.map((r) =>
      r.map((c) => ({
        ...c,
      })),
    ),
    Y = (r) => r[0].y,
    no = (r) => {
      const l = r.map((c) => c.s).join(' ');
      return (
        r.length > 2 ||
        r[0].y === undefined ||
        termIn(l) ||
        dateIn(l) ||
        /합\s*계|학점|평점|포인트|내역|번호/.test(l) ||
        r.some((c) => /^\d{2,}$/.test(c.s))
      );
    };
  o.forEach((r, i) => {
    if (!r.length || no(r)) return;
    const near = [i - 1, i + 1]
      .map((j) => ({
        j,
        q: o[j],
      }))
      .filter(
        ({ q }: any) =>
          q && q.length > 2 && Math.abs(Y(q) - Y(r)) < r[0].h * (r[0].o ? 2 : 1.7) && !headOf(q),
      )
      .sort((a, b) => Math.abs(Y(a.q) - Y(r)) - Math.abs(Y(b.q) - Y(r)))[0];
    if (!near) return;
    const up = near.j > i;
    r.forEach((c) => {
      const t = near.q.find(
        (q) => Math.min(q.e, c.e) - Math.max(q.x, c.x) > Math.min(q.e - q.x, c.e - c.x) * 0.4,
      );
      if (t) {
        t.s = up ? c.s + t.s : t.s + c.s;
        if (t.alt !== undefined) t.alt = up ? c.alt + t.alt : t.alt + c.alt;
        t.x = Math.min(t.x, c.x);
        t.e = Math.max(t.e, c.e);
        t.m = (t.x + t.e) / 2;
      } else {
        near.q.push({
          ...c,
          y: Y(near.q),
        });
        near.q.sort((a, b) => a.x - b.x);
      }
    });
    r.length = 0;
  });
  return o.filter((r) => r.length);
};
// 사진에서 한 글자씩 떨어진 말을 붙인다
const glue = (s) =>
  s
    .split(' ')
    .reduce((o, w) => {
      const one = (q) => /^[가-힣]\d?$/.test(q) && !/^[팀및등]$/.test(q),
        p = o[o.length - 1];
      if (p && (one(w) || (o.length === 1 && one(p)))) o[o.length - 1] = p + w;
      else o.push(w);
      return o;
    }, [])
    .join(' ');
// 줄과 칸 → 과목. pages: [[줄]]
export const readRows = (pages0) => {
  const pages = pages0.map(foldRows);
  const cat = new Map(
      Object.values(C)
        .filter((c) => c.c)
        .map((c) => [normC(c.n), c]),
    ),
    got = [],
    text = pages
      .flat()
      .map((r) => r.map((c) => c.s).join(' '))
      .join('\n'),
    flat = normC(text);
  const inc = {
    m: 0,
    must: 0,
    pick: 0,
  };
  let hd = null,
    term = null;
  pages.forEach((rows) => {
    const first = rows
      .map(headOf)
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)[0];
    if (first) hd = first; // 단이 가장 많은 제목 줄로 단을 나눈다
    const bl = hd && hd.length ? hd : [null];
    bl.forEach((b, bi) => {
      let H = b;
      const side = (i) => {
          const p = bl[i - 1][bl[i - 1].length - 1];
          return p.e + (bl[i][0].x - p.e) * 0.3;
        },
        from = bi ? side(bi) : -1e9,
        to = bl[bi + 1] ? side(bi + 1) : 1e9;
      rows.forEach((r) => {
        const cs = r
          .filter((c) => c.m >= from && c.m < to)
          .map((c) => ({
            ...c,
          }));
        if (!cs.length) return;
        const own = headOf(cs);
        if (own) {
          H = own[0];
          return;
        }
        const line = cs.map((c) => c.s).join(' '),
          at = (k) => H && H.find((q) => q.k === k),
          near = (l, k) => {
            const q = at(k);
            return q ? l.slice().sort((a, c) => Math.abs(a.m - q.m) - Math.abs(c.m - q.m))[0] : l[0];
          };
        if (cs[0].o) {
          const g = at('g'),
            gw =
              g && H.length > 1
                ? Math.min(...H.filter((q) => q !== g).map((q) => Math.abs(q.m - g.m))) * 0.6
                : 0; // 사진: 성적 칸과 이수구분 칸을 바로잡는다
          cs.slice().forEach((c) => {
            const m = `${c.alt} ${c.s}`.match(/^([A-D][+0OoD]?|[PF])\s*(\d\.?\d)?\s/);
            if (g && m && c.e > g.m - gw * 0.5 && c.x < g.m + gw * 0.5) {
              c.s = m[1].replace(/^([A-D])[OoD]$/, '$10');
              return;
            }
            if (g && Math.abs(c.m - g.m) < Math.max(gw, (g.e - g.x) * 0.6)) {
              const z = OCG.find(([r]) => (r as any).test(normG(c.alt)) || (r as any).test(normG(c.s)));
              if (z) {
                c.s = z[1];
                return;
              }
            }
            const w = nearW(c, CANC, tolC);
            if (w && (!at('cat') || Math.abs(c.m - at('cat').m) < Math.abs(c.m - at('name').m))) c.s = w;
          });
          const nh = at('name');
          if (nh) {
            const lo = Math.max(-1e9, ...H.filter((q) => q.m < nh.m).map((q) => (q.e * 2 + nh.x) / 3)),
              hi = Math.min(1e9, ...H.filter((q) => q.m > nh.m).map((q) => q.x - 4)),
              l = cs.filter(
                (c) => c.m > lo && c.m < hi && !CANC.includes(c.s) && !/^[VW\\/]?\d{5,}$/i.test(c.s),
              );
            if (l.length > 1) {
              l[0].s = l.map((c) => c.s).join(' ');
              l[0].alt = l.map((c) => c.alt).join(' ');
              l[0].e = l[l.length - 1].e;
              l[0].m = (l[0].x + l[0].e) / 2;
              l.slice(1).forEach((c) => cs.splice(cs.indexOf(c), 1));
            }
            if (l[0]) {
              const c = l[0],
                w = nearW(
                  c,
                  Object.values(C)
                    .filter((q) => q.c)
                    .map((q) => q.n),
                  (n) => Math.max(1, Math.floor(n * 0.25)),
                  1,
                );
              if (w) c.s = w;
              else if (
                /[A-Z]{2,}/.test(c.alt) &&
                /[가-힣]/.test(c.alt) &&
                /[^가-힣A-Za-z0-9 ·&()]|\d\d/.test(c.s)
              )
                c.s = c.alt;
              if (!w) c.s = glue(c.s);
            }
          }
        }
        const used = new Set(),
          take = (c) => {
            if (c) used.add(c);
            return c;
          };
        let tRow = null;
        cs.forEach((c) => {
          const t = termIn(c.s, true) || (c.s.length < 14 && termIn(c.s));
          if (t) {
            tRow = t;
            used.add(c);
          }
        });
        const yc = cs.find((c) => /^20\d\d$/.test(c.s));
        if (yc && at('tm')) {
          used.add(yc);
          const tc = near(
            cs.filter(
              (c) => /^(1|2|여름|겨울|하계|동계|계절)(학기|계절)?$/.test(c.s.replace(/\s/g, '')) && c !== yc,
            ),
            'tm',
          );
          if (tc) {
            used.add(tc);
            tRow = termIn(`${yc.s}-${tc.s.replace(/\s|학기|계절$/g, '')}`, true);
          } else if (yc.o && got.length && got[got.length - 1].t && got[got.length - 1].t[0] === +yc.s) {
            const t = got[got.length - 1].t;
            tRow = [t[0], Number.isInteger(t[1]) ? t[1] + 0.5 : t[1]];
          }
        }
        const gc = take(
          near(
            cs.filter((c) => !used.has(c) && GRX.test(c.s.replace(/\s/g, ''))),
            'g',
          ),
        );
        const pc =
            at('평점') && !gc
              ? near(
                  cs.filter((c) => !used.has(c) && /^[0-4]\.?[05]$/.test(c.s)),
                  '평점',
                )
              : null,
          gp =
            pc && Math.abs(pc.m - at('평점').m) < Math.abs(pc.m - (at('cr') || pc).m)
              ? {
                  '4.5': 'A+',
                  '4.0': 'A0',
                  '3.5': 'B+',
                  '3.0': 'B0',
                  '2.5': 'C+',
                  '2.0': 'C0',
                  '1.5': 'D+',
                  '1.0': 'D0',
                }[pc.s.replace(/^(\d)\.?(\d)$/, '$1.$2')] || ''
              : '';
        if (pc && gp) used.add(pc);
        let kind = '',
          role = 0,
          ar = '';
        cs.forEach((c) => {
          const s = c.s.replace(/\s/g, '');
          if (used.has(c) || cat.has(normC(s))) return;
          const k = CTX.find((q) => (q[0] as RegExp).test(s));
          if (k && s.length < 13) {
            kind = k[1] as string;
            if (/제?1트랙/.test(s)) role = 1;
            if (/제?2트랙/.test(s)) role = 2;
            ar = areaIn(s.replace(/^선택필수교양|^교양/, '')) || ar;
            used.add(c);
          } else if (/^제?[12]트랙$/.test(s)) {
            role = +s.match(/[12]/)[0];
            used.add(c);
          } else if (
            s.length < 14 &&
            /^(인문|사회과학|자연과학|과학기술|예술|융합)[가-힣·]*(상상력|교양|체육|공학|과학|인문학)?$/.test(
              s,
            ) &&
            at('cat') &&
            Math.abs(c.m - at('cat').m) < Math.abs(c.m - at('name').m)
          ) {
            ar = areaIn(s);
            used.add(c);
          }
        });
        const nameL = cs.filter(
            (c) => !used.has(c) && /[가-힣]{2}|[A-Za-z]{3}/.test(c.s) && !/^[A-Z]{1,4}\d{3,}/i.test(c.s),
          ),
          hit = nameL.find((c) => cat.has(normC(c.s))),
          nm =
            hit ||
            (at('name') ? near(nameL, 'name') : nameL.slice().sort((a, c) => c.s.length - a.s.length)[0]);
        const nums = nm
            ? cs.filter(
                (c) =>
                  !used.has(c) &&
                  c !== nm &&
                  /^\d{1,2}(\.\d)?$/.test(c.s) &&
                  +c.s > 0 &&
                  (+c.s <= 21 || (c.o && +c.s <= 60)) &&
                  (at('cr') || (c.x > nm.x && +c.s <= 6)),
              )
            : [],
          cc = near(nums, 'cr');
        if (cc && cc.o && +cc.s >= 10 && +cc.s % 10 === 0) cc.s = String(+cc.s / 10);
        const sum =
          nm && cat.has(normC(nm.s))
            ? false
            : /합\s*계|소\s*계|총\s*계|평점|평균|신청\s*학점|취득\s*학점|이수\s*학점|석차|학사경고/.test(
                line,
              );
        if (/편입\s*인정|전적\s*대|인정\s*학점/.test(line) && !gc) {
          const v = nums.length ? +cc.s : +((line.match(/(\d{1,2})\s*(학점)?\s*$/) || [])[1] || 0);
          const k = /전공/.test(line)
            ? 'm'
            : /교양\s*필수|교필/.test(line)
              ? 'must'
              : /선택\s*필수|선필교/.test(line)
                ? 'pick'
                : '';
          if (k && v) inc[k] += v;
        } else if (nm && cc && !sum && (gc || kind || at('g'))) {
          const s = nm.s
              .replace(/^[A-Z]{1,4}\d{3,}\s*/i, '')
              .replace(/\s*\((재|재수강|R)\)$/, '')
              .trim(),
            k = cat.get(normC(s));
          got.push({
            n: k ? k.n : s,
            cr: +cc.s,
            g: gc
              ? gc.s
                  .replace(/\s/g, '')
                  .toUpperCase()
                  .replace(/[°ºO]$/, '0')
                  .replace(/^([A-D])$/, '$10')
              : gp,
            t: tRow || term,
            kind,
            role,
            ar,
          });
        } else {
          const t = tRow || termIn(line);
          if (t) term = t;
        }
      });
    });
  });
  // 재수강은 마지막에 통과한 것만, 못 들은 과목은 뺀다
  const tv = (q) => (q.t ? q.t[0] * 10 + q.t[1] : 0),
    key = (q) => normC(q.n),
    srt = got
      .map((q, i) => ({
        ...q,
        i,
      }))
      .sort((a, b) => tv(a) - tv(b) || a.i - b.i),
    pass = srt.filter((q) => !FAILX.test(q.g)),
    last = new Map(pass.map((q) => [key(q), q.i])),
    l = pass.filter((q) => last.get(key(q)) === q.i),
    again = pass.filter(
      (q) => last.get(key(q)) !== q.i && !l.some((o) => key(o) === key(q) && tv(o) === tv(q)),
    ).length,
    fail = srt.filter((q) => FAILX.test(q.g) && !last.has(key(q)));
  // 트랙과 소속은 이름이 그대로 적혀 있을 때만 채운다
  const trs = DEPT.flatMap((c) =>
      c.d.flatMap((d) =>
        d.t.map((t) => ({
          t,
          d: d.n,
          i: flat.indexOf(normC(t)),
        })),
      ),
    )
      .filter((q) => q.i >= 0)
      .sort((a, b) => a.i - b.i),
    dp = DP.filter((q) => flat.includes(normC(q.n))).sort(
      (a, b) => flat.indexOf(normC(a.n)) - flat.indexOf(normC(b.n)),
    )[0],
    t1 = trs[0],
    t2 = trs.find((q) => q.t !== (t1 || {}).t);
  const totL = [
      ...text.matchAll(/(?:총|누적|누계)\s*(?:취득|이수)\s*학점\s*(?:합계|계)?\s*[:：]?\s*(\d{2,3})/g),
    ]
      .map((m) => +m[1])
      .filter((v) => v < 220),
    gl = [...l, ...fail].filter((q) => GRD[q.g] !== undefined),
    gc = gl.reduce((q, x) => q + x.cr, 0);
  const list = l.map((q) => {
    const k = C[q.n] && !C[q.n].my ? C[q.n] : null;
    let v = q.kind,
      guess = false;
    if (!v && k) {
      v =
        k.cat === '교양필수'
          ? 'mu'
          : k.cat === '선택필수교양'
            ? 'pi'
            : k.cat === '자율교양'
              ? 'ge'
              : k.cat === '전공기초'
                ? '기'
                : k.cat === '전공필수'
                  ? '필'
                  : k.cat === '전공선택'
                    ? '선'
                    : 'fr';
      guess = true;
    }
    if (/^[기필선]$/.test(v)) {
      const r = q.role || (k && isMaj(k) && t2 && trOf(k) === t2.t ? 2 : 1);
      v = r + v;
    }
    if (v === 'pi') v = 'pi|' + (q.ar || (k && areaOf(k)) || '');
    return {
      n: q.n,
      cr: q.cr,
      g: q.g,
      t: q.t,
      v: v || '?',
      guess,
    };
  });
  return {
    list,
    inc,
    again,
    fail: fail.map((q) => q.n),
    tot: totL.length ? Math.max(...totL) : 0,
    gpa: gc ? (gl.reduce((q, x) => q + GRD[x.g] * x.cr, 0) / gc).toFixed(2) : '',
    t1: t1 ? t1.t : '',
    t2: t2 ? t2.t : '',
    dept: t1 ? t1.d : dp ? dp.n : '',
    gen: /일반편입/.test(text),
    bac: /학사편입/.test(text),
  };
};
// 스마트자기관리시스템 포트폴리오(종합활동증명서) → 활동
export const AKD = ['비교과', '수상', '봉사', '자격증', '어학', '교외활동'],
  ASEC = [
    [/수상|입상|상장/, '수상'],
    [/봉사/, '봉사'],
    [/어학|외국어/, '어학'],
    [/자격/, '자격증'],
    [/교외|대외|현장실습|인턴|동아리|해외/, '교외활동'],
    [/비교과|프로그램|교육이수|이수내역|상담|진단/, '비교과'],
    [/성적|교과목|학적|인적/, '-'],
  ];
const AHD = [
  [
    'name',
    /(프로그램|활동|수상|대회|봉사활동|봉사|자격증|자격|시험|상장|교육|프로젝트)명칭?$|^(내용|제목|명칭|활동내용|수상내역|종류|구분명)$/,
  ],
  ['pt', /포인트|^점수$|^배점$|^pt$/],
  ['hr', /시간$/],
  ['dt', /기간|일자|날짜|취득일|수상일|이수일|봉사일|일시|^일$/],
  ['org', /기관|부서|주최|주관|발급|장소|단체/],
  ['tm', /^(학기|년도|학년도|년도학기|이수학기)$/],
  ['', /^(번호|no|순번|상태|비고|구분|분류|영역|등급|결과)$/],
];
const dateIn = (s) => {
    const m = s.match(/(20\d\d)\s?[.\-/년]\s?(\d{1,2})(?!\d)/);
    return m && +m[2] > 0 && +m[2] < 13 ? [+m[1], +m[2]] : null;
  },
  dTerm = ([y, m]) => (m < 3 ? [y - 1, 2.5] : m < 7 ? [y, 1] : m < 9 ? [y, 1.5] : [y, 2]);
const AGS = [
  [/봉사/, 'w1'],
  [/튜터|멘토|지도|교육/, 'w2'],
  [/팀|프로젝트|HSP|협업/i, 'w3'],
  [/공모|경진|대회|기획|창업/, 'l1'],
  [/발표|학술/, 'l2'],
  [/회장|리더|임원/, 'l3'],
  [/데이터|통계/, 'd2'],
  [/자격|활용능력|급$/, 'o3'],
  [/전시|영상/, 's3'],
  [/디자인/, 's1'],
  [/글|독서|에세이|기자/, 's2'],
  [/인턴|실습/, 'm3'],
  [/코딩|개발|프로그래밍/, 'm1'],
];
export const readActs = (pages0) => {
  const pages = pages0.map(foldRows);
  const got = [],
    text = pages
      .flat()
      .map((r) => r.map((c) => c.s).join(' '))
      .join('\n');
  let H = null,
    sec = '';
  pages.flat().forEach((r) => {
    const line = r
        .map((c) => c.s)
        .join(' ')
        .replace(/\s+/g, ' '),
      hs = r
        .map((c) => {
          const k =
            AHD.find((q) => (q[1] as any).test(normC(c.s))) ||
            (c.alt && AHD.find((q) => (q[1] as any).test(normC(c.alt))));
          return k
            ? {
                ...c,
                k: k[0],
              }
            : null;
        })
        .filter(Boolean);
    if (hs.length > 1 && hs.some((q) => q.k === 'name') && !dateIn(line)) {
      H = hs;
      const k = ASEC.find((q) => (q[0] as RegExp).test(normC(hs.find((q) => q.k === 'name').s)));
      if (k && k[1] !== '비교과') sec = k[1] as string;
      else if (!sec) sec = '비교과';
      return;
    }
    const dt = dateIn(line);
    if (!dt && r.length < 3 && line.length < 26 && !/\d/.test(line)) {
      const k = ASEC.find((q) => (q[0] as RegExp).test(normC(line)));
      if (k) {
        sec = k[1] as string;
        H = null;
      }
      return;
    }
    if (sec === '-' || /합\s*계|총\s*계|누적|소\s*계|졸업\s*인정|학번|성명|출력일|발급일/.test(line)) return;
    const at = (k) => H && H.find((q) => q.k === k),
      isT = (c) =>
        /[가-힣]{2}|[A-Za-z]{3}/.test(c.s) && !dateIn(c.s) && !/^\d+\s*(시\s*간|점|pt|포인트)$/i.test(c.s),
      near = (l, q) => l.slice().sort((a, b) => Math.abs(a.m - q.m) - Math.abs(b.m - q.m))[0];
    let l = r.filter(isT),
      nm = '';
    const nh = at('name');
    if (nh) {
      const lo = Math.max(
          -1e9,
          ...H.filter((q) => q.m < nh.m).map((q) => (q.m + nh.m) / 2 - (nh.m - q.m) * 0.15),
        ),
        hi = Math.min(1e9, ...H.filter((q) => q.m > nh.m).map((q) => (q.m + nh.m) / 2)),
        z = l.filter((c) => c.m > lo && c.m < hi);
      l = z.length ? z : [near(l, nh)].filter(Boolean);
    } else l = l.sort((a, b) => b.s.length - a.s.length).slice(0, 1);
    nm = l
      .map((c) =>
        c.o && /[A-Z]{2,}/.test(c.alt) && !/[A-Z]{2,}/.test(c.s) && /[가-힣]/.test(c.alt) ? c.alt : c.s,
      )
      .join(' ')
      .replace(/^\d{1,3}[.)]?\s+/, '')
      .trim();
    if (l[0] && l[0].o) nm = glue(nm);
    if (!nm || (!dt && !at('pt') && !at('tm'))) return;
    const num = r.filter((c) => /^\d{1,3}\s*(점|pt|p|포인트)?$/i.test(c.s)),
      hr = line.match(/(\d{1,4})\s*시\s*간/),
      pm = line.match(/(\d{1,3})\s*(점|pt|포인트)(?![가-힣])/i),
      pc = at('pt')
        ? near(
            num.filter((c) => Math.abs(c.m - at('pt').m) < 90 + (c.o ? 60 : 0)),
            at('pt'),
          )
        : null,
      pt = pc ? parseInt(pc.s, 10) : pm ? +pm[1] : 0,
      tm = termIn(line);
    got.push({
      n: nm.slice(0, 40),
      k: sec || '비교과',
      pt: Math.min(200, pt),
      hr: hr ? +hr[1] : 0,
      t: tm || (dt ? dTerm(dt as any) : null),
      w: '',
    });
  });
  const seen = new Set(),
    list = got.filter((q) => {
      const k = normC(q.n) + (q.t || []).join();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    }),
    g = (re) => {
      const m = [...text.matchAll(re)].map((q) => +q[1]).filter((v) => v < 3000);
      return m.length ? Math.max(...m) : 0;
    };
  return {
    list,
    tot:
      g(/졸업\s*인정[^\d\n]{0,16}(\d{2,4})/g) ||
      g(/(?:총|누적|합계|전체)[^\d\n]{0,16}(\d{2,4})\s*(?:점|pt|포인트|P)/gi),
  };
};
// 학기마다 200점까지만 센 합계
export const ptSum = (l) => {
  const o = {};
  l.forEach((q) => {
    const k = q.t ? q.t[0] + '-' + Math.floor(q.t[1]) : '';
    o[k] = (o[k] || 0) + q.pt;
  });
  return Object.keys(o).reduce((q, k) => q + (k ? Math.min(200, o[k]) : o[k]), 0);
};
export const SAMPLE2 = `비교과 프로그램
프로그램명\t운영부서\t활동기간\t포인트
신입생 대학생활 적응 특강\t학생성공센터\t2025.03.12\t20
학습 튜터링 프로그램\t교수학습센터\t2025.09.15 ~ 2025.12.05\t100
HSP 팀 프로젝트\t학생성공센터\t2026.03.20 ~ 2026.06.19\t120
수상 내역
수상명\t주최기관\t수상일자\t포인트
교내 데이터 분석 경진대회 우수상\t한성대학교\t2025.11.28\t50
봉사활동
봉사활동명\t봉사기관\t봉사기간\t봉사시간
지역아동센터 학습 지도\t자원봉사센터\t2025.07.07 ~ 2025.08.14\t24시간
자격증
자격증명\t발급기관\t취득일\t포인트
컴퓨터활용능력 2급\t대한상공회의소\t2026.01.23\t30
졸업인정 합계 320점`;
// 붙여 넣은 글: 탭이나 두 칸 넘는 띄어쓰기를 칸으로 본다
export const textRows = (s) => [
    s
      .split(/\r?\n/)
      .map((l) =>
        (/\t/.test(l) ? l.split('\t') : l.split(/\s{2,}/))
          .map((c, i) => ({
            s: c.normalize('NFKC').trim(),
            x: i * 100,
            e: i * 100 + 60,
            m: i * 100 + 30,
          }))
          .filter((c) => c.s),
      )
      .filter((r) => r.length),
  ],
  readText = (s) => readRows(textRows(s));
let pdfLib = null;
const pdfRows = async (file) => {
  if (file.size > 20e6) throw new Error('big');
  const head = new TextDecoder('latin1').decode(await file.slice(0, 1024).arrayBuffer());
  if (!head.includes('%PDF')) throw new Error('type');
  if (!pdfLib) {
    const at = (f) => new URL('vendor/' + f, document.baseURI).href,
      [lib, cm] = await Promise.all([
        import(/* @vite-ignore */ at('pdf.min.js')),
        import(/* @vite-ignore */ at('pdf-korean-cmaps.js')),
      ]);
    lib.GlobalWorkerOptions.workerSrc = at('pdf.worker.min.js');
    pdfLib = {
      lib,
      F: class {
        async fetch({ name }) {
          const b = cm.default[name];
          if (!b) throw new Error('cmap ' + name);
          return {
            cMapData: Uint8Array.from(atob(b), (c) => c.charCodeAt(0)),
            isCompressed: true,
          };
        }
      },
    };
  }
  const task = pdfLib.lib.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      CMapReaderFactory: pdfLib.F,
      cMapUrl: 'x/',
      cMapPacked: true,
      useWorkerFetch: false,
      isEvalSupported: false,
      disableFontFace: true,
    }),
    pages = [];
  let n = 0;
  try {
    const doc = await task.promise;
    for (let i = 1; i <= Math.min(doc.numPages, 20); i++) {
      const tc = await (await doc.getPage(i)).getTextContent(),
        its = tc.items
          .filter((q) => q.str !== undefined)
          .map((q) => ({
            s: q.str,
            x: q.transform[4],
            y: q.transform[5],
            w: q.width,
            h: Math.hypot(q.transform[2], q.transform[3]) || q.height || 9,
          }));
      n += its.reduce((a, q) => a + q.s.trim().length, 0);
      pages.push(rowsOf(its));
    }
  } finally {
    task.destroy();
  }
  if (n < 20) throw new Error('scan');
  return pages;
};
// PDF와 사진을 섞어 여러 장 올려도 된다
export const rowsFrom = async (files, say) => {
  const o = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i],
      pdf = /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
    if (pdf) o.push(...(await pdfRows(f)));
    else if (/^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif|bmp)$/i.test(f.name)) {
      say(i / files.length);
      o.push(...(await readImage(f, (v) => say((i + v) / files.length))));
    } else throw new Error('type');
  }
  return o;
};
export const PDFERR = {
  big: '파일이 너무 커요. 20MB보다 작은 PDF를 올려 주세요',
  type: 'PDF나 사진(JPG, PNG) 파일을 올려 주세요',
  img: '이 사진 형식은 열 수 없어요. JPG나 PNG로 저장하거나 화면을 캡처해 올려 주세요',
  small: '사진이 너무 작아요. 글자가 잘 보이게 크게 찍어 주세요',
  ocr: '사진 읽기 도구를 불러오지 못했어요. 인터넷 연결을 확인하거나 PDF로 올려 주세요',
  scan: '글자가 없는 그림 PDF예요. ‘PDF로 저장’한 파일을 올리거나 화면을 캡처한 사진으로 올려 주세요',
  none: '과목을 찾지 못했어요. 누적 성적이 맞는지 확인하거나 더 또렷한 사진을 올려 주세요',
  none2: '활동을 찾지 못했어요. 포트폴리오 화면이 맞는지 확인하거나 더 또렷한 사진을 올려 주세요',
  PasswordException: '암호가 걸린 PDF예요. 암호 없이 다시 저장해 주세요',
};
// 심사나 체험 때 쓰는 가짜 성적표
export const SAMPLE = `크리에이티브인문학부  지식정보문화트랙  빅데이터트랙
이수구분\t교과목명\t학점\t성적\t이수영역
2025학년도 1학기
교양필수\t사고와 표현\t3\tA+
교양필수\t영어커뮤니케이션 독해/작문\t2\tB+
교양필수\tAI와 SW 기초\t3\tA0
선택필수교양\t인간관계의 심리학\t3\tB+\t사회과학
선택필수교양\t수학의 이해\t3\tA0\t자연과학
전공기초\t정보미디어와 리터러시\t3\tA+
2025학년도 2학기
교양필수\t한성 이마기난스\t3\tP
교양필수\t영어커뮤니케이션 청취/회화\t2\tA0
선택필수교양\tK-댄스\t3\tA+\t예술체육
선택필수교양\t삶과 꿈\t3\tB0\t인문학
일반교양\t과학기술과 인간사회\t3\tA0
전공기초(2트랙)\t컴퓨터프로그래밍\t3\tB+
2026학년도 1학기
전공필수\t지식의 세계\t3\tA0
전공선택\t정보학의 이해\t3\tA+
전공선택\t지식정보서비스\t3\tA0
전공선택(2트랙)\t자료구조\t3\tF
전공선택(2트랙)\t객체지향언어1\t3\tB0
선택필수교양\t생활속의 빅데이터\t3\tA+\t융합교양
2026학년도 2학기
전공선택\t공동체 아카이빙\t3\tA+
전공필수\t서지정보의 이해\t3\tA0
전공선택\t기록관리의 이해\t3\tA0
전공필수(2트랙)\t빅데이터기초\t3\tB+
전공선택(2트랙)\t자료구조\t3\tB+
총취득학점 64`;
// 달력의 학기 → 학기 줄의 자리. 성적표가 있으면 실제로 다닌 학기를 따라 휴학을 건너뛴다
const slotOf = (d, cu) => {
  const reg = [
      ...new Set(
        (d.imp || []).filter((q) => q.t && Number.isInteger(q.t[1])).map((q) => q.t[0] * 10 + q.t[1]),
      ),
    ].sort((a, b) => (a as any) - (b as any)),
    at = {};
  reg.forEach((v, i) => {
    at[v as any] = Math.min(cu, 2 * i);
  });
  const now = NOWT[0] * 10 + NOWT[1];
  if (at[now] === undefined) at[now] = cu;
  const ks = Object.keys(at)
    .map(Number)
    .sort((a, b) => a - b);
  return (t) => {
    if (!t) return -1;
    const v = t[0] * 10 + t[1],
      f = Math.floor(t[1]);
    if (!reg.length)
      return Math.max(
        0,
        Math.min(cu, cu - 2 * (NOWT[0] * 2 + NOWT[1] - (t[0] * 2 + f)) + (t[1] === f ? 0 : 1)),
      );
    const k = ks.filter((q) => q <= v).pop();
    return k === undefined ? 0 : Math.min(cu, at[k] + (t[1] === f || k !== t[0] * 10 + f ? 0 : 1));
  };
};
// 불러온 과목 → 학기 줄에 놓을 과목. 같은 이름이 보기 자료에 있으면 하는 일과 열리는 학기를 빌려 온다
export const impRows = (d, t1, t2, n0, cu) => {
  const at = slotOf(d, cu),
    CN = {
      기: '전공기초',
      필: '전공필수',
      선: '전공선택',
    };
  return d.imp.map((q) => {
    const m = /^([12])([기필선])$/.exec(q.v),
      tr = m ? (m[1] === '1' ? d.t1 || t1 : d.t2 || t2) : '',
      k = C[q.n] && !C[q.n].my ? C[q.n] : null,
      cat = m
        ? tr
          ? CN[m[2]]
          : '자유선택'
        : q.v === 'mu'
          ? '교양필수'
          : q.v.startsWith('pi')
            ? '선택필수교양'
            : q.v === 'ge'
              ? '자율교양'
              : '자유선택',
      ix = at(q.t);
    return [
      {
        n: q.n,
        cr: q.cr,
        cat,
        term: 0,
        ts: k ? k.ts : guessW(q.n, tr),
        pt: 0,
        c: true,
        imp: true,
        ...(tr
          ? {
              tr,
            }
          : {}),
        ...(q.v.startsWith('pi')
          ? {
              ar: q.v.slice(3),
            }
          : {}),
      },
      ix < 0 ? -1 : Math.min(cu, ix),
    ];
  });
};
// 불러온 활동 → 학기 줄. 인정 점수의 합이 d.p를 넘으면 뒤에서부터 줄인다
export const actRows = (d, cu) => {
  const at = slotOf(d, cu),
    l = d.act.map((q) => {
      const g = AGS.filter(([r]) => (r as any).test(q.n))
        .map((x) => x[1])
        .slice(0, 2);
      return [
        {
          n: q.n,
          cr: 0,
          cat: q.k,
          term: 0,
          ts: [...new Set([...(q.w ? [q.w] : []), ...(g.length ? g : ['d1'])])],
          pt: q.pt,
          c: false,
          imp: true,
          did: q.w ? [q.w] : [],
        },
        Math.max(0, at(q.t)),
      ];
    });
  let over = l.reduce((q, x) => q + x[0].pt, 0) - d.p;
  for (let i = l.length - 1; i >= 0 && over > 0; i--) {
    const v = Math.min(over, l[i][0].pt);
    l[i][0].pt -= v;
    over -= v;
  }
  return l;
};
