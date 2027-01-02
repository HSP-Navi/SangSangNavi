import { NAVI } from '../../server';
import { DAY } from '../../mock/data';
import { tgI } from '../together/Together';

// 추천 시간표 조정. 분반마다 요일, 교수님, 수업 방식이 다르다. 셈은 server/time.ts가 실제 분반으로 한다
export const TU0 = { off: [], ty: '', pf: '' };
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
    by = NAVI.time.teachers(tb);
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
            ['대면', '대면 위주'],
            ['온라인', '온라인 섞인 수업'],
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
          {NAVI.time.said(tb, to).join(', ')}
        </p>
      )}
      <div className="tu-f">
        <span>학교가 올린 분반에서 골라요</span>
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
