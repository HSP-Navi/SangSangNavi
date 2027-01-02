import * as React from 'react';
import { FY_AREA, FY_MUST, FY_SRC, FY_TIP } from '../../lib/first';
import { areaOf, seqOf } from '../../lib/roadmap';
import { isColl, t1Of } from '../../lib/terms';
import { C, FIELD, HASD, RULES, trOf } from '../../mock/data';
import { MUSTC } from '../../mock/start-data';
import { tgI } from '../together/Together';

// 1학년 안내: 신입생이 1학년에 꼭 듣는 수업(교양필수, 전공기초)과 선택필수교양 규칙을, 내 계획에서 어디쯤인지와 함께 보여 준다
export const FirstBox = ({ app, fix }: any) => {
  const s = app.state,
    R = RULES[s.ut] || RULES.new,
    no = () => app.setState({ fyO: false }),
    rows = s.rows,
    at = (n) => rows.findIndex((r) => r.some((x) => x.n === n)),
    past = (i) => i < app.nowI || (i === app.CU && s.ph === 'end'),
    // 담을 수 있는 가장 가까운 학기. 수강신청 전이면 이번 학기부터
    spot = (n) =>
      app.ST.map((v, i) => i).find(
        (i) =>
          (i > app.nowI || (i === app.nowI && s.reg === false && s.ph !== 'end')) &&
          !app.ST[i].lv &&
          !(C[n].c && app.ST[i].vac) &&
          !app.why(n, i),
      ),
    stat = (n) => {
      const i = at(n);
      if (i >= 0)
        return past(i)
          ? { t: '수강 완료', ok: 1 }
          : {
              t: `${app.ST[i].f}에 추가되어 있어요`,
              ok: 1,
              go: () => (no(), app.toSem ? app.toSem(i) : app.go(i)),
            };
      const k = spot(n);
      return {
        t: '아직 계획에 없어요',
        ok: 0,
        add: k === undefined ? null : () => app.put(n, k),
        k,
      };
    },
    // 전공기초를 보여 줄 트랙: 정한 트랙 → 코스를 깐 길 → 단과대학의 트랙 몇 개
    trs = [s.tr1, s.tr2].filter(Boolean).length
      ? [s.tr1, s.tr2].filter(Boolean)
      : s.trTry && s.trTry.length
        ? s.trTry
        : isColl(s.dept)
          ? t1Of(s.dept).slice(0, 3)
          : [],
    base = trs.map((t) => {
      const l = HASD.includes(t)
        ? Object.values(C).filter((c) => c.c && c.cat === '전공기초' && trOf(c) === t)
        : [seqOf(t)[0]];
      return { t, l };
    }),
    picks = rows.flat().filter((x) => C[x.n] && C[x.n].cat === '선택필수교양'),
    areas = new Set(picks.map((x) => areaOf(C[x.n])).filter(Boolean)),
    pickCr = picks.reduce((q, x) => q + C[x.n].cr, 0),
    free = s.dept === '상상력인재학부';
  const sm = { margin: 0, fontSize: '14px', lineHeight: '21px', color: 'var(--sub)' } as React.CSSProperties,
    mark = (ok) => (
      <span
        aria-hidden
        style={{
          flex: 'none',
          display: 'grid',
          placeItems: 'center',
          width: '24px',
          height: '24px',
          borderRadius: '50%',
          background: ok ? 'var(--rt)' : 'var(--soft)',
          color: ok ? 'var(--on)' : 'var(--sub)',
        }}
      >
        {tgI(ok ? 'M6 12.500l4 4 8-9' : 'M7 12h10', 14)}
      </span>
    ),
    row = (n, what, more, key?) => {
      const q = C[n] ? stat(n) : null;
      return (
        <li key={key || n}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {q && mark(q.ok)}
            <b style={{ margin: 0 }}>{n}</b>
            {C[n] && <small style={{ fontSize: '13px', color: 'var(--sub)' }}>{C[n].cr}학점</small>}
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '15px', lineHeight: '23px' }}>{what}</p>
          {more && <p style={{ ...sm, marginTop: '2px' }}>{more}</p>}
          {q && (
            <div className="dd-g" style={{ marginTop: '6px' }}>
              <span style={{ fontSize: '14px', color: q.ok ? 'var(--rt)' : 'var(--wr)', fontWeight: 650 }}>
                {q.t}
              </span>
              {q.add && (
                <button className="dd-c" onClick={q.add}>
                  {`${app.ST[q.k].f}에 추가`}
                </button>
              )}
            </div>
          )}
        </li>
      );
    };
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
      <div className="dd-w" role="dialog" aria-modal="true" aria-labelledby="fy-t" tabIndex={-1}>
        <header>
          <div>
            <small>1학년 안내 · 24학번 이후 기준</small>
            <h2 id="fy-t">1학년에 꼭 듣는 수업</h2>
            <p>무엇을 배우는지, 내 계획에서는 어디쯤인지 함께 보여 줄게요</p>
          </div>
          <button className="dd-x" aria-label="닫기" onClick={no}>
            {tgI('M6 6l12 12M18 6 6 18', 20)}
          </button>
        </header>
        <div className="dd-l">
          <h3>{`교양필수 · ${R.must || 13}학점`}</h3>
          <p style={{ ...sm, margin: '0 0 4px' }}>
            졸업하려면 누구나 들어야 하고, 1학년 때 듣도록 짜여 있어요
          </p>
          <ul>
            {MUSTC.filter((n) => FY_MUST[n]).map((n) =>
              row(
                n === '한성 이마기난스' && free ? '창의융합 전공탐색' : n,
                FY_MUST[n][0],
                [FY_MUST[n][1] + ' 영역', n === '한성 이마기난스' && free ? '' : FY_MUST[n][2]]
                  .filter(Boolean)
                  .join(' · '),
                n,
              ),
            )}
          </ul>
          <h3>전공기초</h3>
          <p style={{ ...sm, margin: '0 0 4px' }}>
            트랙 수업을 듣기 전에 바탕이 되는 수업이에요. 트랙마다 다르고, 전공 학점으로 들어가요
          </p>
          {base.length ? (
            <ul>
              {base.flatMap(({ t, l }) =>
                l.map((c) =>
                  row(
                    c.n,
                    `${t} 전공기초예요`,
                    c.ph ? '과목 이름은 학과 교육과정표에서 확인하세요' : '',
                    t + c.n,
                  ),
                ),
              )}
            </ul>
          ) : (
            <p style={{ ...sm, padding: '8px 0 12px' }}>
              소속이나 트랙을 고르면 들어야 할 전공기초를 보여 줄게요
            </p>
          )}
          {R.pick > 0 && (
            <>
              <h3>{`선택필수교양 · ${R.pick}학점, ${R.area}개 영역 이상`}</h3>
              <p style={{ ...sm, margin: '0 0 4px' }}>
                {`아래 영역 중 ${R.area}개 이상에서 한 과목씩, 모두 ${R.pick}학점을 들어요. 지금 계획은 ${areas.size}개 영역 ${pickCr}학점이에요`}
              </p>
              <ul>
                {Object.keys(FY_AREA).map((k) => {
                  const on = areas.has(k),
                    ex = (FIELD[k] || []).filter((n) => C[n]);
                  return (
                    <li key={k} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {mark(on)}
                      <span>
                        <b style={{ margin: 0, display: 'inline' }}>{FY_AREA[k]}</b>
                        <small style={{ display: 'block', fontSize: '13px', color: 'var(--sub)' }}>
                          {on
                            ? picks
                                .filter((x) => areaOf(C[x.n]) === k)
                                .map((x) => x.n)
                                .join(', ') + ' 추가함'
                            : ex.length
                              ? `예: ${ex.slice(0, 2).join(', ')}`
                              : `${k} 과목`}
                        </small>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <h3>알아 두면 좋아요</h3>
          <ul>
            {FY_TIP.map((t) => (
              <li key={t} style={{ fontSize: '15px', lineHeight: '23px' }}>
                {t}
              </li>
            ))}
          </ul>
          <p style={{ ...sm, padding: '10px 0 14px' }}>
            {'출처: '}
            {FY_SRC.map(([t, u], i) => (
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
