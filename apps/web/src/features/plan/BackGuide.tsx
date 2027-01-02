import * as React from 'react';
import { BK_SRC, OFFICE, gapOf, geOf, rnList, rnMine } from '../../lib/back';
import { collOf } from '../../lib/terms';
import { tgI } from '../together/Together';

// 복학 안내: 쉬는 동안 바뀐 학과·트랙 이름, 내 학번의 졸업 기준, 돌아와서 할 일을 한 창에 모은다.
// 학교가 정하지 않은 것(복학생에게 어떤 교육과정을 적용하는지 등)은 짐작하지 않고 학과에 물어보라고 안내한다
const NOW = 2027;
export const BackBox = ({ app, fix }: any) => {
  const s = app.state,
    bk = s.bk9 || {},
    no = () => app.setState({ bkO: false }),
    [all, setAll] = React.useState(false),
    mine = rnMine([s.dept, collOf(s.dept), s.tr1, s.tr2]),
    rest = rnList().filter((r) => !mine.includes(r)),
    ge = bk.yr ? geOf(bk.yr) : '',
    gap = bk.last ? gapOf(bk.last, NOW) : gapOf(2026, NOW),
    office = OFFICE[s.dept],
    YRS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017],
    setBk = (o) => app.setState({ bk9: o && { on: 1, yr: 0, last: 0, ...bk, ...o } }),
    sm = { margin: 0, fontSize: '14px', lineHeight: '21px', color: 'var(--sub)' } as React.CSSProperties;
  const rn = (r) => (
    <li key={r.join()}>
      <small style={{ fontSize: '13px', color: 'var(--sub)', fontWeight: 700 }}>{r[0]}</small>
      <div
        style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px 8px', fontSize: '16px' }}
      >
        <span style={{ color: 'var(--sub)', textDecoration: 'line-through' }}>{r[1]}</span>
        <span aria-label="에서">{tgI('M5 12h14M13 6l6 6-6 6', 16)}</span>
        <b style={{ margin: 0 }}>{r[2]}</b>
      </div>
      {r[3] && <p style={{ ...sm, marginTop: '2px' }}>{r[3]}</p>}
    </li>
  );
  const todo = [
    '학사 일정에서 복학 신청 기간을 확인하고 신청해요',
    mine.length
      ? '내 학과·트랙 이름이 바뀌어요. 수강신청 전에 학과 사무실에 내 졸업 기준과 대체 과목을 물어봐요'
      : '쉬는 동안 바뀐 과목이 있는지 학과 교육과정표에서 확인해요',
    '종합정보시스템 졸업가사정에서 지금까지 딴 학점이 어떻게 인정되는지 확인해요',
    '트랙을 바꾸고 싶다면 트랙 선택 기간을 확인해요',
  ];
  return (
    <div
      className="dd"
      style={{ position: fix }}
      onClick={(e) => {
        if (e.target === e.currentTarget) no();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') no();
      }}
    >
      <div className="dd-w" role="dialog" aria-modal="true" aria-labelledby="bk-t" tabIndex={-1}>
        <header>
          <div>
            <small>{bk.on ? '복학 안내' : '학과·트랙 이름 안내'}</small>
            <h2 id="bk-t">{bk.on ? '다시 돌아왔어요' : '바뀌는 이름을 확인해요'}</h2>
            <p>
              {bk.on
                ? `${bk.yr ? (bk.yr % 100) + '학번 · ' : ''}${bk.last ? `${bk.last}년까지 다녔어요. ` : ''}쉬는 동안 바뀐 것을 모았어요`
                : '2027학년도부터 단과대학·학부·학과와 일부 트랙 이름이 바뀌어요'}
            </p>
          </div>
          <button className="dd-x" aria-label="닫기" onClick={no}>
            {tgI('M6 6l12 12M18 6 6 18', 20)}
          </button>
        </header>
        <div className="dd-l">
          {gap.length > 0 && (
            <>
              <h3>{bk.on ? '쉬는 동안 바뀐 것' : '올해 바뀌는 것'}</h3>
              <ul>
                {gap.map((t) => (
                  <li key={t} style={{ fontSize: '15px', lineHeight: '23px' }}>
                    {t}
                  </li>
                ))}
              </ul>
            </>
          )}
          <h3>{mine.length ? '내 소속·트랙에서 바뀌는 이름' : '내 소속·트랙'}</h3>
          {mine.length ? (
            <ul>{mine.map(rn)}</ul>
          ) : (
            <p style={{ ...sm, padding: '8px 0 12px' }}>
              {`${[s.dept, s.tr1, s.tr2].filter(Boolean).join(', ') || '소속'}은 바뀌는 이름 목록에 없어요`}
            </p>
          )}
          {rest.length > 0 && (
            <>
              <button
                className="dd-m"
                aria-expanded={all}
                onClick={() => setAll(!all)}
                style={{ margin: '4px 0 6px' }}
              >
                {all ? '다른 곳 접기' : `다른 곳도 보기 (${rest.length}곳)`}
              </button>
              {all && <ul>{rest.map(rn)}</ul>}
            </>
          )}
          {bk.on ? (
            <div className="s-g2" style={{ margin: '12px 0 4px' }}>
              <label className="s-in">
                <span className="s-lb">입학한 해</span>
                <select id="bk-yr" value={bk.yr || ''} onChange={(e) => setBk({ yr: +e.target.value })}>
                  <option value="">고르기</option>
                  {YRS.map((y) => (
                    <option key={y} value={y}>{`${y}년 (${y % 100}학번)`}</option>
                  ))}
                </select>
              </label>
              <label className="s-in">
                <span className="s-lb">마지막으로 다닌 해</span>
                <select id="bk-last" value={bk.last || ''} onChange={(e) => setBk({ last: +e.target.value })}>
                  <option value="">고르기</option>
                  {YRS.map((y) => (
                    <option key={y} value={y}>{`${y}년`}</option>
                  ))}
                </select>
              </label>
            </div>
          ) : (
            <button className="dd-m" onClick={() => setBk({})} style={{ margin: '10px 0 6px' }}>
              휴학했다가 돌아왔다면 복학 안내 보기
            </button>
          )}
          {bk.on && (
            <>
              <h3>내 졸업 기준</h3>
              <ul>
                <li style={{ fontSize: '15px', lineHeight: '23px' }}>
                  학교 안내에는 복학생에게 어떤 교육과정을 적용하는지 따로 나와 있지 않아요. 내 졸업 기준과
                  대체 과목은 학과 사무실에 꼭 물어보세요{office ? ` (${s.dept} ${office})` : ''}
                </li>
                {ge && <li style={{ fontSize: '15px', lineHeight: '23px' }}>{ge}</li>}
              </ul>
              <h3>돌아와서 할 일</h3>
              <ul>
                {todo.map((t) => (
                  <li key={t} style={{ fontSize: '15px', lineHeight: '23px' }}>
                    {t}
                  </li>
                ))}
              </ul>
              <button className="dd-m" onClick={() => setBk(null)} style={{ margin: '2px 0 6px' }}>
                복학생이 아니에요
              </button>
            </>
          )}
          <p style={{ ...sm, padding: '10px 0 14px' }}>
            {'출처: '}
            {BK_SRC.map(([t, u], i) => (
              <React.Fragment key={u}>
                {i ? ', ' : ''}
                <a href={u} target="_blank" rel="noreferrer" style={{ color: 'var(--rt)' }}>
                  {`한성대 ${t}`}
                </a>
              </React.Fragment>
            ))}
          </p>
        </div>
        <footer>
          <button className="bp" onClick={no}>
            알겠어요
          </button>
        </footer>
      </div>
    </div>
  );
};
