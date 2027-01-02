import * as React from 'react';
import { C, GRP, W, tk } from '../../mock/data';
import { tgI } from '../together/Together';
import { KS, T } from '@sangsang/ui';

// 맡은 일 한 번에 확인하기. 성적을 넣으면 이어서 뜨고, 미루면 다음 학기를 짜기 전에 먼저 묻는다
// 과목에서 주로 하는 일을 미리 골라 두지만, 학생이 확인을 눌러야 나비에 칠한다
export const didDue = (s, i, x) => !x.did.length && !(s.dskip || []).includes(x.n);
// 활동 뒤 돌아보기 3문항. 포트폴리오 칸 이름(one, hard, learn)과 같게 둔다
const REF3 = [
  ['one', '무엇을 했나요?', '예: 학교 옛 사진을 분류하고 설명을 붙임'],
  ['hard', '어려웠던 점과 푼 방법은?', '예: 날짜가 없는 사진은 졸업생에게 물어봄'],
  ['learn', '배운 점 한 줄은?', '예: 나누는 기준부터 정해야 빠르다'],
];
export const DidBox = ({ app, fix }: any) => {
  const s = app.state,
    gate = !!s.didO.gate,
    l = React.useMemo(() => app.dueDid(), []),
    [pick, setPick] = React.useState(() => Object.fromEntries(l.map((x) => [x.n, x.ts.slice(0, 3)]))),
    [more, setMore] = React.useState(''),
    // 또 해 보고 싶은지. 흥미 색을 잴 때 쓴다
    [like, setLike] = React.useState<Record<string, number>>({}),
    // 활동 뒤 돌아보기 3문항. 포트폴리오의 '한 일·문제와 해결·배운 점'에 그대로 들어간다
    [note, setNote] = React.useState<Record<string, string>>({}),
    [ref, setRef] = React.useState(''),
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
          aria-label={`${W[t][1]} (${GRP[k]})`}
          onClick={() => tog(n, t)}
          style={
            on
              ? { background: 'var(--rti)', color: 'var(--rt)', boxShadow: 'inset 0 0 0 1.5px var(--rt)' }
              : { color: 'var(--sub)' }
          }
        >
          <span aria-hidden="true" style={{ display: 'inline-flex' }}>
            {tgI(on ? 'M5 12.500l4.500 4.500L19 7.500' : T[k][7], 14)}
          </span>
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
            <p>수업에서 주로 하는 일을 미리 골라 뒀어요. 안 한 일은 눌러서 빼요</p>
          </div>
          <button className="dd-x" aria-label="닫기" onClick={no}>
            {tgI('M6 6l12 12M18 6 6 18', 20)}
          </button>
        </header>
        <div className="dd-l">
          {sems.map((i) => (
            <section key={i as any}>
              <h3>{app.ST[i as any].f}</h3>
              <ul style={{ padding: 0, margin: 0 }}>
                {l
                  .filter((x) => x.i === i)
                  .map((x) => {
                    const o = more === key(x),
                      base = [...new Set([...x.ts, ...pick[x.n]])];
                    return (
                      <li
                        key={x.n}
                        style={{
                          listStyle: 'none',
                          margin: '0 0 10px',
                          padding: '12px 14px',
                          border: '1px solid var(--ln)',
                          borderRadius: '16px',
                          display: 'grid',
                          gap: '10px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <b style={{ flex: 1, margin: 0, fontSize: '16px' }}>{x.n}</b>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                              fontSize: '13px',
                              color: 'var(--rt)',
                              fontWeight: 700,
                            }}
                          >
                            {tgI('M5 12.500l4.500 4.500L19 7.500', 14)}
                            {C[x.n] && C[x.n].c ? '수강 완료' : '참여 완료'}
                          </span>
                        </div>
                        <div style={{ display: 'grid', gap: '6px' }}>
                          <span style={{ fontSize: '13px', color: 'var(--sub)', fontWeight: 650 }}>
                            한 일
                          </span>
                          <div className="dd-g" style={{ margin: 0 }}>
                            {base.map((t) => chip(x.n, t))}
                            <button
                              className="dd-c"
                              aria-expanded={o}
                              aria-label={o ? '다른 일 접기' : '다른 일 더 고르기'}
                              onClick={() => setMore(o ? '' : key(x))}
                              style={{ color: 'var(--sub)' }}
                            >
                              {tgI(o ? 'M6 15l6-6 6 6' : 'M12 5v14M5 12h14', 14)}
                              {o ? '접기' : '더'}
                            </button>
                          </div>
                        </div>
                        <div
                          role="group"
                          aria-label={`${x.n} 또 하고 싶나요?`}
                          style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}
                        >
                          <span
                            style={{
                              fontSize: '13px',
                              color: 'var(--sub)',
                              fontWeight: 650,
                              marginRight: '4px',
                            }}
                          >
                            또 하고 싶나요?
                          </span>
                          {(
                            [
                              [
                                1,
                                '또 하고 싶어요',
                                'M7 11v9H4v-9zM7 11l4-8c1.700 0 3 1.300 3 3v3h5.500a2 2 0 0 1 2 2.300l-1.200 6.500a2 2 0 0 1-2 1.700H7',
                              ],
                              [
                                -1,
                                '별로였어요',
                                'M7 13V4H4v9zM7 13l4 8c1.700 0 3-1.300 3-3v-3h5.500a2 2 0 0 0 2-2.300l-1.200-6.500a2 2 0 0 0-2-1.700H7',
                              ],
                            ] as const
                          ).map(([v, t, d]) => (
                            <button
                              key={v}
                              className="dd-c"
                              aria-pressed={like[x.n] === v}
                              aria-label={t}
                              title={t}
                              onClick={() => setLike({ ...like, [x.n]: like[x.n] === v ? undefined : v })}
                              style={{
                                minWidth: '52px',
                                justifyContent: 'center',
                                ...(like[x.n] === v
                                  ? {
                                      background: 'var(--rti)',
                                      color: 'var(--rt)',
                                      boxShadow: 'inset 0 0 0 1.5px var(--rt)',
                                    }
                                  : { color: 'var(--sub)' }),
                              }}
                            >
                              {tgI(d, 18)}
                            </button>
                          ))}
                          {C[x.n] && !C[x.n].c && (
                            <button
                              className="dd-m"
                              aria-expanded={ref === key(x)}
                              onClick={() => setRef(ref === key(x) ? '' : key(x))}
                              style={{ marginLeft: 'auto' }}
                            >
                              {ref === key(x) ? '돌아보기 접기' : '돌아보기 적기'}
                            </button>
                          )}
                        </div>
                        {ref === key(x) && (
                          <div className="dd-o" style={{ display: 'grid', gap: '8px' }}>
                            {REF3.map(([f, q, ph]) => {
                              const id = x.n + '|' + f;
                              return (
                                <label key={f} style={{ display: 'grid', gap: '4px', fontSize: '13px' }}>
                                  <span style={{ fontWeight: 650 }}>{q}</span>
                                  <input
                                    className="ip"
                                    value={note[id] ?? s.pf[id] ?? ''}
                                    placeholder={ph}
                                    maxLength={80}
                                    onChange={(e) => setNote({ ...note, [id]: e.target.value })}
                                  />
                                </label>
                              );
                            })}
                          </div>
                        )}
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
          <button className="bp" onClick={() => app.saveDid(pick, like, note)}>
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
