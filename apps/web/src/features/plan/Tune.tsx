import { DAY, SEC } from '../../mock/data';
import { CRM } from '../../mock/people-data';
import { tgI } from '../together/Together';
import { hash } from '@sangsang/ui';

// 추천 시간표 조정. 분반마다 교수님, 수업 방식, 수강평이 다르다. 학교 자료와 이어지기 전이라 모두 예시 값이다
export const TUTY = ['팀플', '필기시험', '과제'],
  TUPF = ['김OO', '이OO', '박OO', '최OO', '정OO', '한OO', '조OO', '윤OO'],
  TU0 = {
    off: [],
    ty: '',
    pf: '',
  };
export const secInfo = (n, t) => {
  const j = Math.max(0, SEC[n].indexOf(t)),
    k = CRM[n],
    ps = k ? [...new Set([...k.l.map((x) => x[3]), ...k.info.map((x) => x[3])])] : [],
    p = ps[j] || TUPF[(Math.floor(hash(n) * 8) + j * 3) % 8],
    i = k && k.info.find((x) => x[3] === p && /시험|과제|팀플/.test(x[0]));
  return {
    p,
    y: i ? (i[0] === '시험' ? '필기시험' : i[0]) : TUTY[Math.floor(hash(n + p) * 3) % 3],
    r: 3.4 + Math.round(hash(p + n) * 15) / 10,
  };
};
// 한 분반이 조건에 얼마나 맞나. 비우고 싶은 요일이 가장 먼저다
export const secGain = (n, t, to) => {
  const q = secInfo(n, t);
  return (
    (to.off.includes(t % 5) ? -100 : 0) +
    (to.ty === '평점' ? (q.r - 3.4) * 8 : to.ty && q.y === to.ty ? 10 : 0) +
    (to.pf && q.p === to.pf ? 14 : 0)
  );
};
// 시간이 겹치지 않는 분반 조합 가운데 점수가 가장 높은 것
export const secFit = (list, gain) => {
  let best = null,
    bv = -1e9;
  const go = (k, used, at, v) => {
    if (k === list.length) {
      if (v > bv + 1e-6) {
        bv = v;
        best = {
          ...at,
        };
      }
      return;
    }
    for (const t of SEC[list[k].n]) {
      if (used.has(t)) continue;
      used.add(t);
      at[list[k].n] = t;
      go(k + 1, used, at, v + gain(list[k].n, t));
      used.delete(t);
      delete at[list[k].n];
    }
  };
  go(0, new Set(), {}, 0);
  return best;
};
export const secOk = (list) => {
  const go = (k, used) =>
    k === list.length ||
    SEC[list[k].n].some((t) => {
      if (used.has(t)) return false;
      used.add(t);
      const r = go(k + 1, used);
      used.delete(t);
      return r;
    });
  return go(0, new Set());
};
const TUI =
  'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M9 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5';
export const tuneN = (to) => to.off.length + (to.ty ? 1 : 0) + (to.pf ? 1 : 0);
export const TuneBtn = ({ app }: any) => {
  const s = app.state,
    n = tuneN(s.to || TU0);
  return (
    <button
      className="tu-b"
      aria-expanded={!!s.toO}
      onClick={() =>
        app.setState({
          toO: !s.toO,
        })
      }
    >
      {tgI(TUI, 20)}조정{n > 0 && <em aria-label={`조건 ${n}개`}>{n}</em>}
    </button>
  );
};
export const TunePanel = ({ app, tb, goal }: any) => {
  const s = app.state,
    to = s.to || TU0,
    set = (o) =>
      app.setState({
        to: {
          ...to,
          ...o,
        },
      }),
    way = s.tw === 'grad' ? 'grad' : 'goal',
    by = {};
  tb.l.forEach((c) =>
    SEC[c.n].forEach((t) => {
      const p = secInfo(c.n, t).p;
      (by[p] = by[p] || new Set()).add(c.n);
    }),
  );
  const chips = (l, on, go) => (
      <div className="tg-c">
        {l.map(([k, n]) => (
          <button key={String(k)} aria-pressed={on(k)} onClick={() => go(k)}>
            {n}
          </button>
        ))}
      </div>
    ),
    row = (n, d, x) => (
      <div className="tu-r" role="group" aria-label={n}>
        <div>
          <b>{n}</b>
          {d && <small>{d}</small>}
        </div>
        {x}
      </div>
    ),
    ps = Object.keys(by).sort((a, b) => (a < b ? -1 : 1));
  if (to.pf && !by[to.pf]) ps.unshift(to.pf);
  return (
    <div className="tu">
      {row(
        '공강',
        '이틀까지',
        chips(
          [...DAY].map((d, i) => [i, d]),
          (k) => to.off.includes(k),
          (k) =>
            set({
              off: to.off.includes(k) ? to.off.filter((x) => x !== k) : [...to.off, k].slice(-2),
            }),
        ),
      )}
      {row(
        '수업 방식',
        '',
        chips(
          [
            ['', '상관없음'],
            ['팀플', '팀플 위주'],
            ['필기시험', '필기시험 위주'],
            ['과제', '과제 위주'],
            ['평점', '평점 좋은 수업'],
          ],
          (k) => to.ty === k,
          (k) =>
            set({
              ty: k,
            }),
        ),
      )}
      {row(
        '교수님',
        '',
        <select
          id="tu-p"
          className="ip"
          aria-label="원하는 교수님"
          value={to.pf}
          onChange={(e) =>
            set({
              pf: e.target.value,
            })
          }
        >
          <option value="">상관없음</option>
          {ps.map((p) => {
            const l = [...(by[p] || [])];
            return (
              <option
                key={p}
                value={p}
              >{`${p} 교수님${l.length ? ` (${l[0]}${l.length > 1 ? ` 외 ${l.length - 1}개` : ''})` : ''}`}</option>
            );
          })}
        </select>,
      )}
      {row(
        '빈자리',
        '',
        chips(
          [
            ['goal', goal ? '목적지에 맞게' : '두루 해 보기'],
            ['grad', '졸업 요건부터'],
          ],
          (k) => way === k,
          (k) =>
            app.setState({
              tw: k,
            }),
        ),
      )}
      {tuneN(to) > 0 && (
        <p className="tu-t" role="status">
          {tuneTx(tb, to).join(', ')}
        </p>
      )}
      <div className="tu-f">
        <span>교수님, 수업 방식, 평점은 예시예요</span>
        {tuneN(to) > 0 && (
          <button
            className="gh"
            onClick={() =>
              app.setState({
                to: TU0,
              })
            }
          >
            조건 지우기
          </button>
        )}
      </div>
    </div>
  );
};
// 고른 조건이 얼마나 지켜졌는지
export const tuneTx = (tb, to) => {
  const l = tb.l.map((c) => ({
      t: tb.at[c.n],
      ...secInfo(c.n, tb.at[c.n]),
    })),
    n = l.length,
    out = [];
  if (!n) return out;
  if (to.off.length) {
    const bad = to.off.filter((d) => l.some((q) => q.t % 5 === d)),
      ok = to.off.filter((d) => !bad.includes(d)),
      nm = (a) => a.map((d) => DAY[d] + '요일').join(', ');
    out.push(
      [ok.length && `${nm(ok)}을 비웠어요`, bad.length && `${nm(bad)}은 시간이 겹쳐서 못 비웠어요`]
        .filter(Boolean)
        .join('. '),
    );
  }
  if (to.ty === '평점') out.push(`평균 평점 ${(l.reduce((q, x) => q + x.r, 0) / n).toFixed(1)} / 5`);
  else if (to.ty) out.push(`${n}과목 중 ${l.filter((q) => q.y === to.ty).length}과목이 ${to.ty} 위주예요`);
  if (to.pf) {
    const k = l.filter((q) => q.p === to.pf).length;
    out.push(k ? `${to.pf} 교수님 수업 ${k}개` : `${to.pf} 교수님 수업은 시간이 안 맞아요`);
  }
  return out;
};
