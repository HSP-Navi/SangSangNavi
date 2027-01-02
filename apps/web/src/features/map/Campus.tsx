import * as React from 'react';
import { CAMP_SRC, campOf } from '../../lib/campus';
import { tgI } from '../together/Together';

// 학교 건물 안내: 건물 안 시설, 예약 방법, 예약 링크. 학교 누리집에 나온 것만 보여 준다
export const CampusBox = ({ app, fix }: any) => {
  const n = app.state.camO,
    c = campOf(n),
    no = () => app.setState({ camO: '' });
  if (!c) return null;
  const cell = { fontSize: '15px', lineHeight: '22px' } as React.CSSProperties,
    sub = { fontSize: '13px', color: 'var(--sub)', fontWeight: 650 } as React.CSSProperties;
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
      <div className="dd-w" role="dialog" aria-modal="true" aria-labelledby="cam-t" tabIndex={-1}>
        <header>
          <div>
            <small>학교 건물</small>
            <h2 id="cam-t">{n}</h2>
            <p>{c.d}</p>
            {c.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }} aria-label="이 건물에서 할 수 있는 것">
                {c.tags.map((t) => (
                  <span
                    key={t}
                    style={{
                      padding: '2px 10px',
                      borderRadius: '99px',
                      background: 'var(--rti)',
                      color: 'var(--rt)',
                      fontSize: '13px',
                      fontWeight: 750,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button className="dd-x" aria-label="닫기" onClick={no}>
            {tgI('M6 6l12 12M18 6 6 18', 20)}
          </button>
        </header>
        <div className="dd-l">
          {c.rooms.length > 0 && (
            <>
              <h3>건물 안</h3>
              <ul>
                {c.rooms.map(([fl, nm, how, tel]) => (
                  <li
                    key={fl + nm}
                    style={{ display: 'grid', gridTemplateColumns: '76px 1fr', gap: '2px 10px' }}
                  >
                    <span style={sub}>{fl}</span>
                    <span style={cell}>
                      <b style={{ margin: 0, fontWeight: 650 }}>{nm}</b>
                      {(how || tel) && (
                        <span style={{ display: 'block', ...sub, fontWeight: 550 }}>
                          {[how, tel].filter(Boolean).join(' · ')}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <h3>바로 가기</h3>
          <div style={{ display: 'grid', gap: '8px', padding: '6px 0 12px' }}>
            {c.links.map(([t, u]) => (
              <a
                key={u}
                href={u}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  minHeight: '48px',
                  padding: '0 16px',
                  borderRadius: '12px',
                  border: '1px solid var(--ln)',
                  color: 'var(--ink)',
                  fontSize: '15px',
                  fontWeight: 650,
                  textDecoration: 'none',
                }}
              >
                {t}
                <span aria-label="새 창">{tgI('M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', 18)}</span>
              </a>
            ))}
          </div>
          <p
            style={{
              margin: 0,
              padding: '4px 0 14px',
              fontSize: '13px',
              color: 'var(--sub)',
              lineHeight: '19px',
            }}
          >
            예약은 학교 로그인 뒤에 할 수 있어요. 출처:{' '}
            {CAMP_SRC.map(([t, u], i) => (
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
            닫기
          </button>
        </footer>
      </div>
    </div>
  );
};
