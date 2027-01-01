import * as React from 'react';
import { GRP, W, tk } from '../../mock/data';
import { tgI } from '../together/Together';
import { DT, KS, T } from '@sangsang/ui';

// 맡은 일 한 번에 확인하기. 성적을 넣으면 이어서 뜨고, 미루면 다음 학기를 짜기 전에 먼저 묻는다
// 과목에서 주로 하는 일을 미리 골라 두지만, 학생이 확인을 눌러야 나비에 칠한다
export const didDue = (s, i, x) => !x.did.length && !(s.dskip || []).includes(x.n);
export const DidBox = ({ app, fix }: any) => {
  const s = app.state,
    dk = !!s.dark,
    gate = !!s.didO.gate,
    l = React.useMemo(() => app.dueDid(), []),
    [pick, setPick] = React.useState(() => Object.fromEntries(l.map((x) => [x.n, x.ts.slice(0, 3)]))),
    [more, setMore] = React.useState(''),
    key = (x) => x.i + x.n,
    sems = [...new Set(l.map((x) => x.i))].sort((a, b) => (b as any) - (a as any)),
    two = !!s.didO.two;
  const tog = (n, t) =>
      setPick({
        ...pick,
        [n]: pick[n].includes(t) ? pick[n].filter((q) => q !== t) : [...pick[n], t],
      }),
    chip = (n, t) => {
      const k = tk(t),
        on = pick[n].includes(t);
      return (
        <button
          key={t}
          className="dd-c"
          aria-pressed={on}
          onClick={() => tog(n, t)}
          style={
            on
              ? {
                  background: dk ? DT[k] : T[k][3],
                  color: T[k][dk ? 4 : 2],
                }
              : undefined
          }
        >
          {on && (
            <svg
              width={14}
              height={14}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M5 12.500l4.500 4.500L19 7.500" />
            </svg>
          )}
          {W[t][1]}
        </button>
      );
    };
  const no = () => app.shutDid(),
    none = l.filter((x) => !pick[x.n].length).length;
  return (
    <div
      className="dd"
      style={{
        position: fix,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) no();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') no();
      }}
    >
      <div
        className="dd-w"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dd-t"
        tabIndex={-1}
        ref={app.popRef}
      >
        <header>
          <div>
            <small>{two ? '2 / 2 맡은 일' : gate ? '계획을 짜기 전에' : '안 적은 경험'}</small>
            <h2 id="dd-t">{gate && !two ? '지난 학기에 맡은 일부터 확인해요' : '맡은 일을 확인해요'}</h2>
            <p>과목에서 주로 하는 일을 미리 골라 뒀어요. 안 한 일은 눌러서 빼 주세요</p>
          </div>
          <button className="dd-x" aria-label="닫기" onClick={no}>
            {tgI('M6 6l12 12M18 6 6 18', 20)}
          </button>
        </header>
        <div className="dd-l">
          {sems.map((i) => (
            <section key={i as any}>
              <h3>{app.ST[i as any].f}</h3>
              <ul>
                {l
                  .filter((x) => x.i === i)
                  .map((x) => {
                    const o = more === key(x),
                      base = [...new Set([...x.ts, ...pick[x.n]])];
                    return (
                      <li key={x.n}>
                        <b>{x.n}</b>
                        <div className="dd-g">
                          {base.map((t) => chip(x.n, t))}
                          <button className="dd-m" aria-expanded={o} onClick={() => setMore(o ? '' : key(x))}>
                            {o ? '접기' : '+ 다른 일'}
                          </button>
                        </div>
                        {o && (
                          <div className="dd-o">
                            {KS.map((k) => (
                              <div key={k}>
                                <span>{GRP[k]}</span>
                                {Object.keys(W)
                                  .filter((t) => W[t][0] === k && !base.includes(t))
                                  .map((t) => chip(x.n, t))}
                              </div>
                            ))}
                          </div>
                        )}
                      </li>
                    );
                  })}
              </ul>
            </section>
          ))}
        </div>
        <footer>
          {none > 0 && <p>{`맡은 일이 없는 ${none}개는 다시 묻지 않아요`}</p>}
          <button className="bp" onClick={() => app.saveDid(pick)}>
            {gate ? '확인하고 계획 짜기' : `${l.length}개 모두 맞아요`}
          </button>
          {!gate && (
            <button className="gh" onClick={no}>
              나중에 할게요
            </button>
          )}
          {!gate && <p>지금 안 하면 다음 학기를 짤 때 먼저 물어봐요</p>}
        </footer>
      </div>
    </div>
  );
};
