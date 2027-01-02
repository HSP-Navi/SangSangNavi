import * as React from 'react';
import { spanOf } from '../../lib/trackTime';

// 트랙 비교표: 고른 트랙 2~4개를 한 줄씩 나란히 본다.
// 한성대는 1·2트랙을 고르고 방학마다 바꿀 수 있어서, 바꾸기 전에 무엇이 달라지는지 보여 준다
const MAX = 4;

type Info = {
  n: string;
  col: string;
  k: string;
  ws: string[];
  goal: string[] | null;
  did: string[];
  jobs: string;
  t1: boolean;
  snr: number;
  cs: string[];
};

export const TrackCmp = ({ v }: { v: any }) => {
  const [sel, setSel] = React.useState<string[]>(v.def),
    box = React.useRef<HTMLElement>(null),
    l: Info[] = sel.map((n) => v.info(n)).filter(Boolean),
    best = Math.max(0, ...l.map((x) => (x.goal ? x.goal.length : 0))),
    cols = [...new Set(v.trs.map((t) => t.col))] as string[],
    add = (n: string) => n && !sel.includes(n) && sel.length < MAX && setSel([...sel, n]),
    rm = (n: string) => setSel(sel.filter((x) => x !== n)),
    list = (a: string[], none: string) => (a.length ? a.join(', ') : <span className="tc-no">{none}</span>);
  // 알림에서 왔으면 비교표로 내려간다
  React.useEffect(() => {
    const e = box.current;
    if (e && v.tcOn) setTimeout(() => e.scrollIntoView({ block: 'start', behavior: 'smooth' }), 120);
  }, [v.tcOn]);
  const rows: [string, (x: Info) => React.ReactNode][] = [
    ['단과대학', (x) => x.col || '-'],
    ['주로 하는 일', (x) => x.ws.join(', ')],
    [
      '내 목적지와 맞는 일',
      (x) =>
        x.goal === null ? (
          <span className="tc-no">목적지를 정하면 보여요</span>
        ) : (
          <span className={x.goal.length && x.goal.length === best ? 'tc-best' : undefined}>
            <b>{`${x.goal.length}개`}</b>
            {x.goal.length ? ' · ' + x.goal.join(', ') : ''}
          </span>
        ),
    ],
    ['이미 해 본 일', (x) => list(x.did, '아직 없어요')],
    ['이어지는 직업', (x) => x.jobs || <span className="tc-no">학과에 물어보세요</span>],
    ['1트랙으로', (x) => (x.t1 ? '고를 수 있어요' : <span className="tc-no">2트랙으로만 고를 수 있어요</span>)],
    ['먼저 걸어간 선배', (x) => (x.snr ? `${x.snr}명` : <span className="tc-no">아직 없어요</span>)],
    ['대표 수업', (x) => list(x.cs, '학과 교육과정에서 확인해요')],
  ];
  return (
    <section className="tc" ref={box} aria-labelledby="tc-h">
      <div className="tc-hd">
        <div>
          <h2 id="tc-h" className="h2">
            트랙 비교표
          </h2>
          <p className="sm">
            {v.tw
              ? `${v.tw.on ? '지금 트랙 변경 신청 기간이에요' : '다음 트랙 변경 신청'} · ${spanOf(v.tw)}${v.tw.ex ? ' (예시 일정)' : ''}`
              : '트랙은 방학마다 바꿀 수 있어요. 바꾸기 전에 나란히 놓고 비교해 봐요'}
          </p>
        </div>
        <button className="bt" onClick={() => v.tcSet(false)}>
          접기
        </button>
      </div>
      <div className="tc-add">
        <label>
          <span>비교할 트랙 더하기</span>
          <select
            className="ip"
            value=""
            disabled={sel.length >= MAX}
            onChange={(e) => add(e.target.value)}
            aria-label="비교할 트랙 더하기"
          >
            <option value="">{sel.length >= MAX ? `${MAX}개까지 비교할 수 있어요` : '트랙 고르기'}</option>
            {cols.map((c) => (
              <optgroup key={c} label={c}>
                {v.trs
                  .filter((t) => t.col === c && !sel.includes(t.n))
                  .map((t) => (
                    <option key={t.n} value={t.n}>
                      {t.n}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>
      {l.length ? (
        <div className="tc-sc" role="region" aria-label="트랙 비교표, 옆으로 밀어서 더 보기" tabIndex={0}>
          <table className="tc-t">
            <thead>
              <tr>
                <td />
                {l.map((x) => (
                  <th key={x.n} scope="col">
                    {x.k && <small>{x.k}</small>}
                    <b>{x.n}</b>
                    <button className="tc-x" onClick={() => rm(x.n)} aria-label={`${x.n} 비교에서 빼기`}>
                      빼기
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([h, f]) => (
                <tr key={h}>
                  <th scope="row">{h}</th>
                  {l.map((x) => (
                    <td key={x.n}>{f(x)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="sm tc-em">비교할 트랙을 위에서 골라 주세요</p>
      )}
      <p className="sm tc-ft">
        트랙마다 전공 39학점을 채워야 해요. 1트랙은 내 단과대학 안에서만 고를 수 있어요.
      </p>
      <button className="bt b2" onClick={v.sw}>
        트랙을 바꾸면 졸업까지 무엇이 달라질까요?
      </button>
    </section>
  );
};
