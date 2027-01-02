import * as React from 'react';
import { DP } from '../../mock/data';
import { NTC_ALL, NTC_AT, NTC_B, NTC_D } from '../../mock/notices';
import { FLD } from '../../mock/start-data';
import { mobOn } from '../mobile/Mobile';
import { spanOf, winTx } from '../../lib/trackTime';
import { TrackCmp } from './TrackCmp';

// 트랙 게시판: 공지를 내 소속, 목적지, 학년, 관심에 맞춰 고른다
const dayOf = (s) => {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  },
  today0 = () => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  },
  dLeft = (e) => (e ? Math.round(((dayOf(e) as any) - (today0() as any)) / 864e5) : null),
  mdOf = (s) => {
    const d = dayOf(s);
    return `${d.getMonth() + 1}월 ${d.getDate()}일`;
  };
export const boardsOf = (s) =>
  [
    [s.tr1, '1트랙'],
    [s.tr2, '2트랙'],
    [s.dept, '소속'],
  ]
    .filter(([t]) => t)
    .map(([t, k]) => {
      const dp = DP.find((q) => q.n === t || q.t.includes(t));
      return {
        t,
        k,
        dp: dp ? dp.n : '',
        b: dp ? NTC_D[dp.n] || '' : '',
      };
    });
export const noticeOf = (s, n, G) => {
  const m = n.m,
    why = [],
    bs = boardsOf(s),
    mb = bs.find((q) => q.b === n.b),
    left = dLeft(n.e),
    old = Math.round(((today0() as any) - (dayOf(n.d) as any)) / 864e5),
    fi = (s.prof && s.prof.fi) || [];
  let v = 0;
  if (mb) {
    v += 5;
    why.push(mb.k === '소속' ? mb.t : mb.t + ' 학과');
  }
  if (s.goal && m.j && m.j.split(',').includes(s.goal)) {
    v += 6;
    why.push('목적지 ' + s.goal);
  } else if (m.ts && G.some((t) => m.ts.split(' ').includes(t))) {
    v += 2;
    why.push('목적지와 이어짐');
  }
  const f = m.f && fi.find((k) => m.f.split(' ').includes(k));
  if (f) {
    v += 3;
    why.push('관심 ' + FLD.find((q) => q.k === f).n);
  }
  if (m.y && m.y.length < 4) {
    if (m.y.includes(s.gr)) {
      v += 4;
      why.push(s.gr + '학년');
    } else v -= 5;
  }
  if (m.all) {
    v += 2;
    if (!why.length) why.push('재학생 모두');
  }
  const end = left !== null && left < 0;
  if (left !== null && !end && left <= 14) v += 3;
  if (old <= 7) v += 1;
  if (old > 60) v -= m.pin ? 2 : 4;
  if (end) v -= 30;
  return {
    ...n,
    v,
    why,
    left,
    end,
    isNew: old >= 0 && old <= 3,
    mine: !!mb,
  };
};
const NTK = ['전체', '내 학과', '학사', '졸업', '장학', '채용·인턴', '교육·행사', '저장함'];
export const Board = ({ v }: any) => {
  const [k, setK] = React.useState('전체'),
    [q, setQ] = React.useState(''),
    [end, setEnd] = React.useState(false),
    [more, setMore] = React.useState(mobOn() ? 5 : 10);
  const ico = (p, s = 18, f?) => (
    <svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill={f || 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{
        flex: 'none',
      }}
    >
      <path d={p} />
    </svg>
  );
  const OUT = 'M14 5h5v5M19 5l-8 8M10 6H5v13h13v-5',
    STAR = 'M12 4l2.500 5.200 5.700.800-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.800z',
    all = v.nt,
    rec = all
      .filter((n) => n.v >= 5 && !n.end)
      .sort((a, b) => b.v - a.v)
      .slice(0, 3);
  const l = all.filter(
      (n) =>
        (k === '전체' || (k === '내 학과' ? n.mine : k === '저장함' ? v.st.includes(n.i) : n.k === k)) &&
        (!q.trim() ||
          (n.t + n.o + n.k).replace(/\s/g, '').toLowerCase().includes(q.replace(/\s/g, '').toLowerCase())),
    ),
    open = l.filter((n) => !n.end),
    shut = l.filter((n) => n.end),
    show = [...open, ...(end || k === '저장함' ? shut : [])];
  const due = (n) =>
      n.left === null ? null : (
        <span className={'nb-d' + (n.end ? ' end' : n.left <= 7 ? ' hot' : '')}>
          {n.end ? '마감' : n.left === 0 ? '오늘 마감' : `D-${n.left}`}
        </span>
      ),
    star = (n) => {
      const on = v.st.includes(n.i);
      return (
        <button
          className={'nb-i' + (on ? ' on' : '')}
          aria-pressed={on}
          aria-label={n.t + ' 저장'}
          onClick={() => v.star(n.i)}
        >
          {ico(STAR, 20, on ? 'currentColor' : 'none')}
        </button>
      );
    };
  const link = (n) => (
      <a href={n.u} target="_blank" rel="noreferrer" onClick={() => v.read(n.i)}>
        {n.t}
      </a>
    ),
    can = (n) => !n.end && /교육|채용/.test(n.k);
  return (
    <section className="pad pg" aria-label="트랙 게시판">
      <div className="ph">
        <div>
          <h1>트랙 게시판</h1>
          <p>{`한성대 누리집에서 ${mdOf(NTC_AT)}까지 모은 공지예요`}</p>
        </div>
        <a className="bt nb-a" href={NTC_ALL} target="_blank" rel="noreferrer">
          학교 공지 모두 보기{ico(OUT, 16)}
        </a>
      </div>
      <div className="nbd">
        <div className="nb-m">
          {/* 휴대폰에서는 옆 칸(내 트랙)이 숨으므로, 트랙 변경 기간과 비교표 입구를 위에 둔다 */}
          <button className={'tc-m' + (v.tw && (v.tw.on || v.tw.left <= 7) ? ' hot' : '')} aria-expanded={v.tcOn} onClick={() => v.tcSet(!v.tcOn)}>
            <span>
              <b>{v.tw ? winTx(v.tw) : '트랙 비교표'}</b>
              <small>{v.tw ? `${spanOf(v.tw)}${v.tw.ex ? ' · 예시 일정' : ''}` : '트랙을 나란히 놓고 비교해 봐요'}</small>
            </span>
            <em>{v.tcOn ? '비교표 접기' : '비교표 보기'}</em>
          </button>
          <section className="nb-r" aria-labelledby="nb-h">
            <h2 id="nb-h" className="h2">{`${v.nm}님에게 맞는 공지`}</h2>
            {rec.length ? (
              <ul>
                {rec.map((n) => (
                  <li
                    key={n.i}
                    className={v.foc === n.i ? 'nb-f' : undefined}
                    ref={
                      v.foc === n.i
                        ? (e) => {
                            if (e && !e.dataset.s) {
                              e.dataset.s = '1';
                              setTimeout(
                                () =>
                                  e.scrollIntoView({
                                    block: 'center',
                                    behavior: 'smooth',
                                  }),
                                120,
                              );
                            }
                          }
                        : undefined
                    }
                  >
                    <div className="nb-w">
                      {due(n)}
                      {n.why.slice(0, 2).map((w) => (
                        <span key={w}>{w}</span>
                      ))}
                    </div>
                    <h3>{link(n)}</h3>
                    {n.s && <p>{n.s}</p>}
                    <div className="nb-c">
                      <small>{`${NTC_B[n.b].n} · ${mdOf(n.d)}`}</small>
                      {can(n) && (
                        <button className="bt b2" onClick={() => v.plan(n)}>
                          계획에 추가
                        </button>
                      )}
                      {star(n)}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="sm">지금은 딱 맞는 공지가 없어요. 아래에서 전체 공지를 볼 수 있어요</p>
            )}
          </section>
          <div className="nb-t" role="group" aria-label="공지 갈래">
            {NTK.map((t) => (
              <button
                key={t}
                aria-pressed={t === k}
                onClick={() => {
                  setK(t);
                  setMore(mobOn() ? 5 : 10);
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <input
            id="nb-q"
            className="ip"
            type="search"
            aria-label="공지 찾기"
            placeholder="공지 찾기"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setMore(mobOn() ? 5 : 10);
            }}
          />
          {k === '내 학과' && !v.bs.some((b) => b.b) && (
            <p className="nt">
              내 학과 게시판은 아직 모으지 못했어요. 지금은 컴퓨터공학부, 기계전자공학부, 산업시스템공학부
              게시판이 이어져 있어요
            </p>
          )}
          <ul className="nb-l">
            {show.slice(0, more).map((n) => (
              <li key={n.i} className={(v.rd.includes(n.i) ? 'rd' : '') + (n.end ? ' end' : '')}>
                <div>
                  <div className="nb-k">
                    <span>{n.k}</span>
                    <span>{NTC_B[n.b].n}</span>
                    <span>{mdOf(n.d)}</span>
                    {n.isNew && !v.rd.includes(n.i) && <b>새 글</b>}
                  </div>
                  <h3>{link(n)}</h3>
                  {n.s && <p>{n.s}</p>}
                </div>
                {due(n)}
                {star(n)}
              </li>
            ))}
          </ul>
          {!show.length && !(k === '내 학과' && !v.bs.some((b) => b.b)) && (
            <p
              className="sm"
              style={{
                padding: '18px 0',
              }}
            >
              {k === '저장함' ? '별을 누른 공지가 여기에 모여요' : '맞는 공지가 없어요'}
            </p>
          )}
          <div className="fx">
            {show.length > more && (
              <button
                className="bt"
                onClick={() => setMore(more + 10)}
              >{`더 보기 (${show.length - more})`}</button>
            )}
            {shut.length > 0 && k !== '저장함' && (
              <button className="bt" aria-pressed={end} onClick={() => setEnd(!end)}>
                {end ? '마감한 공지 숨기기' : `마감한 공지 ${shut.length}개 보기`}
              </button>
            )}
          </div>
        </div>
        <aside className="nb-s" aria-label="내 트랙">
          <h2 className="h2">내 트랙</h2>
          {v.mine.map((t) => (
            <div key={t.k} className="nb-x">
              <small>{t.k}</small>
              <b>{t.n || '아직 안 정함'}</b>
              {t.n && (
                <div className="nb-g" role="img" aria-label={`전공 39학점 중 ${t.g}학점 들음`}>
                  <i
                    style={{
                      width: Math.min(100, (t.g / 39) * 100) + '%',
                    }}
                  />
                </div>
              )}
              {t.n && <span>{`전공 ${t.g} / 39학점`}</span>}
              {t.u && (
                <a href={t.u} target="_blank" rel="noreferrer">
                  {`${t.b} 게시판`}
                  {ico(OUT, 15)}
                </a>
              )}
            </div>
          ))}
          {v.tw ? (
            <div className={'tc-w' + (v.tw.on || v.tw.left <= 7 ? ' hot' : '')}>
              <b>{winTx(v.tw)}</b>
              <span>{`${spanOf(v.tw)}${v.tw.ex ? ' · 예시 일정' : ''}`}</span>
            </div>
          ) : (
            <p className="sm">트랙 변경은 여름방학, 겨울방학에 신청해요. 날짜는 학사 공지를 확인하세요</p>
          )}
          <button className="bt b2" aria-expanded={v.tcOn} onClick={() => v.tcSet(!v.tcOn)}>
            {v.tcOn ? '트랙 비교표 접기' : '트랙 비교표 보기'}
          </button>
          <button className="bt" onClick={v.sw}>
            2트랙을 바꾸면 어떻게 될까요?
          </button>
        </aside>
      </div>
      {v.tcOn && <TrackCmp v={v} />}
    </section>
  );
};
