import * as React from 'react';
import { JD, josa } from '../../mock/data';
import { tgI } from '../together/Together';
import { BODY, DT, T } from '@sangsang/ui';

// ===== 글 대신 나비로 보기, 길 비교 알림 =====
export const FlyPic = ({ b, w }: any) => {
  const one = (n) => (
    <g key={n} transform={n ? 'scale(-1 1)' : undefined}>
      <image href={b.hi} x={0} y={-6} width={232} height={246} preserveAspectRatio="none" />
      <path d={b.hd} fill="none" stroke={b.ln} strokeWidth={b.sw} strokeLinejoin="round" />
      <image href={b.fi} x={0} y={-214} width={280} height={236} preserveAspectRatio="none" />
      <path d={b.fd} fill="none" stroke={b.ln} strokeWidth={b.sw} strokeLinejoin="round" />
    </g>
  );
  return (
    <span
      className="flp"
      style={{
        width: w,
      }}
    >
      <svg viewBox="-300 -235 600 480" aria-hidden>
        {one(0)}
        {one(1)}
        <path d={BODY} fill="var(--ink)" />
      </svg>
    </span>
  );
};
// 카드에 커서나 초점이 오면 역량이 한 번에 뜬다. 휴대폰에서는 나비를 누른다
const useTip = () => {
  const [t, setT] = React.useState(''),
    put = (e) => {
      const c = e.currentTarget.closest('.tp9');
      setT(c.getBoundingClientRect().top < 250 ? 'dwn' : 'up');
    };
  React.useEffect(() => {
    if (!t) return;
    const f = (e) => {
      if (!e.target.closest || !e.target.closest('.tp9')) setT('');
    };
    addEventListener('pointerdown', f);
    return () => removeEventListener('pointerdown', f);
  }, [t]);
  return [
    t,
    {
      onPointerEnter: (e) => {
        if (e.pointerType === 'mouse') put(e);
      },
      onPointerLeave: (e) => {
        if (e.pointerType === 'mouse') setT('');
      },
      onFocus: (e) => {
        if (e.target.matches(':focus-visible')) put(e);
      },
      onBlur: () => setT(''),
    },
    {
      onPointerDown: (e) => {
        e.currentTarget.dataset.p = e.pointerType;
      },
      onClick: (e) => {
        if (e.currentTarget.dataset.p === 'mouse') return;
        e.stopPropagation();
        e.preventDefault();
        if (t) setT('');
        else put(e);
      },
    },
  ];
};
const TipBox = ({ t, d, dk, l }: any) => {
  return (
    <span className={'ft-b ' + t} aria-hidden>
      <b>{d}</b>
      {l.map((q, i) => (
        <span key={i} className="ft-l">
          <i
            style={{
              background: dk ? DT[q.k] : T[q.k][3],
              color: T[q.k][dk ? 4 : 2],
            }}
          >
            {tgI(T[q.k][7], 15)}
          </i>
          <span>{q.t}</span>
          {q.w !== undefined && (
            <u aria-hidden>
              <u
                style={{
                  width: q.w + '%',
                  background: T[q.k][1],
                }}
              />
            </u>
          )}
          <small className={q.on ? 'on' : ''}>{q.s}</small>
        </span>
      ))}
    </span>
  );
};
// 트랙마다 가장 가까운 직업 하나를 크게, 나머지는 한 줄로
const nextOf = (j) => {
  const m = j.ts.filter((t) => !t.on),
    w = m.find((t) => /예정/.test(t.s));
  return !m.length
    ? '하는 일을 모두 해 봤어요'
    : w
      ? `${w.n}${josa(w.n, '은', '는')} ${w.s.replace(' 예정', '에')} 해 볼 예정이에요`
      : m.length === 1
        ? `${m[0].n}만 해 보면 다 채워요`
        : `${m[0].n}부터 해 보면 좋아요`;
};
const JobBox = ({ j, dk, big }: any) => {
  const n = j.ts.filter((t) => t.on).length,
    [t, card, pic] = useTip(),
    k = j.ts[0].q;
  return (
    <div className={'tp9 ' + (big ? 'jb-t' : 'jb-r')} {...(card as any)}>
      <button
        onClick={j.go}
        aria-haspopup="dialog"
        aria-label={`${j.n}, 하는 일 4개 중 ${n}개 해 봄. ${j.ts.map((q) => q.n + ' ' + q.s).join(', ')}`}
        style={
          big
            ? {
                background: `linear-gradient(${dk ? DT[k] : T[k][3]}, transparent 74%)`,
              }
            : undefined
        }
      >
        <span className="jc-f" {...(pic as any)}>
          <FlyPic b={j.b} w={big ? 188 : 66} />
        </span>
        <span className="jb-x">
          {j.tag && <small>{j.tag}</small>}
          <b>{j.n}</b>
          {big && <span className="jb-d">{JD[j.n]}</span>}
          <span className="jb-n">{nextOf(j)}</span>
        </span>
        <span className="jc-p" aria-hidden>
          {j.ts.map((q, i) => (
            <i key={i} className={i < n ? 'on' : ''} />
          ))}
        </span>
      </button>
      {t && (
        <TipBox
          t={t}
          dk={dk}
          d="필요한 역량"
          l={j.ts.map((q) => ({
            k: q.q,
            t: q.n,
            s: q.s,
            on: q.on,
          }))}
        />
      )}
    </div>
  );
};
export const JobCol = ({ d, dk }: any) => {
  const v = (j) => j.ts.filter((t) => t.on).length + (j.tag === '내 목적지' ? 0.5 : 0),
    l = d.js.slice().sort((a, b) => v(b) - v(a));
  return (
    <section className="jb9">
      <h3>
        <small>{d.a}</small>
        {d.b}
      </h3>
      {l.map((j, i) => (
        <JobBox key={j.n} j={j} dk={dk} big={!i} />
      ))}
    </section>
  );
};
// 언제의 나비를 볼지 고르는 줄
export const GrowBar = ({ l, calm }: any) => {
  const cur = l.findIndex((q) => q.on),
    box = React.useRef(null);
  React.useEffect(() => {
    const b = box.current,
      e = b && b.children[cur];
    if (e)
      b.scrollTo({
        left: e.offsetLeft - b.clientWidth / 2 + e.offsetWidth / 2,
        behavior: calm() ? 'auto' : 'smooth',
      });
  }, [cur]);
  return (
    <div className="gr9" ref={box} role="group" aria-label="언제의 나비를 볼지 고르기">
      {l.map((q, i) => (
        <button key={q.i} aria-pressed={q.on} className={i < cur ? 'was' : ''} onClick={q.go}>
          {q.n}
        </button>
      ))}
    </div>
  );
};
export const SeniorCard = ({ dk, d, l, pic: P, children }: any) => {
  const [t, card, pic] = useTip();
  return (
    <li className="bx sr-c tp9" {...(card as any)}>
      <div className="sc-f">
        <span className="sc-i" {...(pic as any)}>
          {P}
        </span>
      </div>
      {children}
      {t && <TipBox t={t} dk={dk} d={d} l={l} />}
    </li>
  );
};
// 새로고침하거나 다른 화면, 다른 창에 다녀오면 5초 동안 길 비교를 알려 준다. 한 번 뜨면 2분 30초는 쉰다
export const CmpBtn = ({ app, go }: any) => {
  const [on, setOn] = React.useState(false),
    [hv, setHv] = React.useState(false);
  const home = app.state.sub === 'navi';
  React.useEffect(() => {
    if (!home) return;
    let a, b;
    const run = (w) => {
        if (document.hidden || (app.cmpT && Date.now() - app.cmpT < 150000)) return;
        clearTimeout(a);
        clearTimeout(b);
        a = setTimeout(() => {
          app.cmpT = Date.now();
          setOn(true);
        }, w);
        b = setTimeout(() => setOn(false), w + 5200);
      },
      vis = () => run(900);
    run(800);
    document.addEventListener('visibilitychange', vis);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
      setOn(false);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [home]);
  return (
    <span
      className={'cmp' + (on ? ' glow' : '')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHv(true)}
      onPointerLeave={() => setHv(false)}
    >
      {(on || hv) && (
        <span className="cmp-b" role="status">
          <b>목적지나 트랙을 바꾸면 길이 어떻게 달라질까요?</b>
          <span>바꾸기 전에 두 길을 나란히 볼 수 있어요</span>
        </span>
      )}
      <button
        className="if-op"
        onClick={() => {
          app.setState({
            ifU: 1,
          });
          go();
        }}
      >
        {tgI('M6 21V13a4 4 0 0 1 4-4h8M14 5l4 4-4 4M6 13V4', 19)}다른 길 비교
      </button>
    </span>
  );
};
