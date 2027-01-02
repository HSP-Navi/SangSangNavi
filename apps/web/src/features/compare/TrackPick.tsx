import * as React from 'react';
import { DEPT, J, JT, TRACK, W, josa } from '../../mock/data';

// 다른 길 비교의 트랙 고르기 창.
// 1트랙은 내 단과대학 트랙 중에서만 고를 수 있으므로, 다른 단과대학 트랙도 숨기지 않고 보여 주고
// '2트랙으로 고르기'로 바로 이어 준다. 목적지와 이어지는 트랙은 맨 위에 모은다
const collOfT = (t: string) => (DEPT.find((c) => c.d.some((x) => x.t.includes(t))) || ({} as any)).c || '그 밖의 트랙';
const worksOf = (t: string) => ((TRACK.find((r) => r[0] === t) || [])[2] || '').split(' ').filter(Boolean);

type Props = {
  k: 't1' | 't2';
  d: { g: string; t1: string; t2: string };
  /** 1트랙으로 고를 수 있는 트랙 */
  T1: string[];
  /** 2트랙으로 고를 수 있는 트랙 */
  T2: string[];
  /** 내 단과대학. 없으면 1트랙도 모두 열려 있다 */
  coll: string;
  two: boolean;
  pick: (k: 't1' | 't2', t: string) => void;
  close: () => void;
};

export const TrackPick = ({ k, d, T1, T2, coll, two, pick, close }: Props) => {
  const [q, setQ] = React.useState(''),
    box = React.useRef<HTMLDivElement>(null),
    inp = React.useRef<HTMLInputElement>(null),
    is1 = k === 't1',
    ok = is1 ? T1 : T2,
    lim = is1 && !!coll,
    gw = d.g ? J[d.g].split(' ') : [],
    js = d.g ? JT[d.g].split(',') : [],
    all = [...new Set([...T1, ...T2])],
    hit = (t: string) => !q.trim() || t.replace(/\s/g, '').includes(q.replace(/\s/g, '')),
    fit = (t: string) => worksOf(t).filter((w) => gw.includes(w)).length,
    mine = is1 ? d.t1 : d.t2,
    other = is1 ? d.t2 : d.t1;
  React.useEffect(() => {
    const f = document.activeElement as HTMLElement | null;
    // 휴대폰에서 키보드가 바로 올라와 목록을 가리지 않게, 검색 칸 대신 창에 초점을 둔다
    box.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      // 창 밖으로 초점이 나가지 않게
      if (e.key === 'Tab' && box.current) {
        const l = [...box.current.querySelectorAll<HTMLElement>('button,input')].filter((x) => !x.hasAttribute('disabled'));
        if (!l.length) return;
        if (e.shiftKey && document.activeElement === l[0]) (e.preventDefault(), l[l.length - 1].focus());
        else if (!e.shiftKey && document.activeElement === l[l.length - 1]) (e.preventDefault(), l[0].focus());
      }
    };
    addEventListener('keydown', key);
    return () => {
      removeEventListener('keydown', key);
      f?.focus?.();
    };
  }, []);
  const row = (t: string) => {
    const can = ok.includes(t),
      to2 = is1 && !can && two && T2.includes(t),
      n = fit(t),
      ws = worksOf(t);
    return (
      <li key={t} className={can ? undefined : 'no'}>
        <button
          className="tp-r"
          aria-pressed={t === mine}
          disabled={!can && !to2}
          onClick={() => {
            pick(to2 ? 't2' : k, t);
            close();
          }}
        >
          <span className="tp-n">
            <b>{t}</b>
            <small>{[collOfT(t), ws.slice(0, 3).map((w) => W[w][1]).join(', ')].filter(Boolean).join(' · ')}</small>
          </span>
          <span className="tp-tg">
            {t === mine && <em className="cur">{is1 ? '지금 1트랙' : '지금 2트랙'}</em>}
            {t === other && <em>{is1 ? '지금 2트랙 · 서로 바꿔요' : '지금 1트랙 · 서로 바꿔요'}</em>}
            {d.g && n > 0 && <em className="fit">{`목적지와 맞는 일 ${n}`}</em>}
            {to2 && <em className="to2">2트랙으로 고르기</em>}
          </span>
        </button>
      </li>
    );
  };
  const link = js.filter((t) => all.includes(t) && hit(t)),
    cols = [...new Set(all.map(collOfT))].sort((a, b) => (a === coll ? -1 : b === coll ? 1 : 0)),
    inC = (c: string) => all.filter((t) => collOfT(t) === c && !link.includes(t) && hit(t)),
    none = !link.length && !cols.some((c) => inC(c).length);
  return (
    <div className="tp-bk" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="tp" role="dialog" aria-modal="true" aria-labelledby="tp-h" ref={box} tabIndex={-1}>
        <div className="tp-hd">
          <h2 id="tp-h">{is1 ? '1트랙 고르기' : '2트랙 고르기'}</h2>
          <button className="tp-c" onClick={close} aria-label="닫기">
            ×
          </button>
        </div>
        <p className="tp-rule">
          {is1
            ? lim
              ? `1트랙은 내 단과대학인 ${coll} 트랙 중에서 골라요. 다른 단과대학 트랙은 2트랙으로 고를 수 있어요.`
              : '아직 소속을 고르기 전이라 모든 트랙을 1트랙으로 고를 수 있어요.'
            : '2트랙은 단과대학과 상관없이 모든 트랙 중에서 골라요.'}
        </p>
        <input
          ref={inp}
          className="ip tp-q"
          type="search"
          placeholder="트랙 이름으로 찾기"
          aria-label="트랙 이름으로 찾기"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="tp-l">
          {!q && (
            <ul>
              <li>
                <button
                  className="tp-r"
                  aria-pressed={!mine}
                  onClick={() => {
                    pick(k, '');
                    close();
                  }}
                >
                  <span className="tp-n">
                    <b>아직 안 정함</b>
                    <small>트랙 없이 졸업 학점만 먼저 볼게요</small>
                  </span>
                </button>
              </li>
            </ul>
          )}
          {link.length > 0 && (
            <section>
              <h3>{`${d.g}${josa(d.g, '과', '와')} 이어지는 트랙`}</h3>
              <ul>{link.map(row)}</ul>
            </section>
          )}
          {cols.map((c) => {
            const l = inC(c);
            if (!l.length) return null;
            const off = lim && c !== coll;
            return (
              <section key={c}>
                <h3>
                  {c}
                  {lim && c === coll && <small>내 단과대학</small>}
                  {off && <small>{two ? '2트랙으로 고를 수 있어요' : '1트랙으로는 고를 수 없어요'}</small>}
                </h3>
                <ul>{l.map(row)}</ul>
              </section>
            );
          })}
          {none && <p className="tp-none">찾는 트랙이 없어요</p>}
        </div>
      </div>
    </div>
  );
};
