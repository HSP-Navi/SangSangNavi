import * as React from 'react';
import { HD, MapHelp, PlanBtn, svg9 } from '../map/MapHome';
import { LOGOW } from '@sangsang/ui';

// ===== 휴대폰: 한 화면에 한 가지. 묶어 두고 필요할 때 펼친다 =====
export const mobOn = () => typeof matchMedia === 'function' && matchMedia('(max-width:760px)').matches;
export const mobCls = (s) =>
  Object.keys(s.mt || {})
    .map((k) => ` mt-${k}${s.mt[k]}`)
    .join('') +
  Object.keys(s.mo || {})
    .filter((k) => s.mo[k])
    .map((k) => ' mo-' + k)
    .join('') +
  ' pg-' +
  (s.mpg || 'map');
const mobTog = (app, k) =>
  app.setState((s) => ({
    mo: {
      ...s.mo,
      [k]: !(s.mo || {})[k],
    },
  }));
// 한 번에 한 묶음만 보는 탭
export const MobTabs = ({ app, k, l, n, d = 0 }: any) => {
  const c = (app.state.mt || {})[k] ?? d;
  return (
    <div
      className="mt9"
      role="group"
      aria-label={n}
      style={
        {
          '--n': l.length,
          '--c': c,
        } as any
      }
    >
      {l.map((t, i) => (
        <button
          key={t}
          aria-pressed={c === i}
          onClick={() =>
            app.setState({
              mt: {
                ...app.state.mt,
                [k]: i,
              },
            })
          }
        >
          {t}
        </button>
      ))}
    </div>
  );
};
export const MobMore = ({ app, k, a, b }: any) => {
  const on = !!(app.state.mo || {})[k];
  return (
    <button className="mm9" aria-expanded={on} onClick={() => mobTog(app, k)}>
      {on ? b : a}
      {svg9(on ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6')}
    </button>
  );
};
// 여러 버튼을 하나로 묶은 메뉴
export const MobMenu = ({ l, n }: any) => {
  const [on, setOn] = React.useState(false),
    box = React.useRef(null);
  React.useEffect(() => {
    if (!on) return;
    const f = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !box.current || !box.current.contains(e.target))
        setOn(false);
    };
    addEventListener('pointerdown', f, true);
    addEventListener('keydown', f);
    return () => {
      removeEventListener('pointerdown', f, true);
      removeEventListener('keydown', f);
    };
  }, [on]);
  return (
    <span className="mu9" ref={box}>
      <button className="bt" aria-label={n} aria-expanded={on} onClick={() => setOn(!on)}>
        <svg width={22} height={22} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          {[5, 12, 19].map((x) => (
            <circle key={x} cx={x} cy={12} r={2} />
          ))}
        </svg>
      </button>
      {on && (
        <span className="mu-l">
          {l.map((q, i) =>
            q.g ? (
              <small key={i}>{q.g}</small>
            ) : (
              <button
                key={i}
                aria-pressed={q.on}
                onClick={() => {
                  setOn(false);
                  q.go();
                }}
              >
                {q.t}
              </button>
            ),
          )}
        </span>
      )}
    </span>
  );
};
// 홈 지도 위: 지금 위치 하나, 묶음 버튼 둘
export const MobHud = ({ app, v, st, doing, svg, pad }: any) => {
  const s = app.state,
    k = v.kit || {},
    pg = v.pg || {},
    [m, setM] = React.useState(''),
    box = React.useRef(null),
    nt = s.ntX ? null : (v.note || [])[0],
    bad = pg.alertN || 0,
    fix = pg.fixN || 0,
    all = bad + fix + (nt ? 1 : 0),
    on = (e) => e.stopPropagation(),
    c = Object.fromEntries((v.ctl || []).map((q) => [q.n, q]));
  React.useEffect(() => {
    if (!m) return;
    const f = (e) => {
      if (box.current && !box.current.contains(e.target)) setM('');
    };
    addEventListener('pointerdown', f, true);
    return () => removeEventListener('pointerdown', f, true);
  }, [m]);
  const go = (f) => () => {
      setM('');
      f();
    },
    row = (p, t, d, f, cl?) => (
      <button key={t} className={cl} onClick={go(f)}>
        <i>{svg(p, 20, 2.2)}</i>
        <span>
          <b>{t}</b>
          {d && <small>{d}</small>}
        </span>
      </button>
    );
  return (
    <>
      <div className="hd-t" onPointerDown={on}>
        <div className="hd-w">
          {svg(HD.pin, 22, 2.2)}
          <div>
            <b>{st.f}</b>
            <span>{doing}</span>
          </div>
        </div>
      </div>
      <div className="mh-r" ref={box} onPointerDown={on} onPointerUp={on}>
        <button
          aria-expanded={m === 'al'}
          onClick={() => setM(m === 'al' ? '' : 'al')}
          aria-label={`알림 ${all}개`}
        >
          {svg('M12 4 2.500 20h19zM12 10v5M12 17.500v.1', 25, 2.2)}알림{all > 0 && <em>{all}</em>}
        </button>
        <button
          aria-expanded={m === 'tl'}
          onClick={() => setM(m === 'tl' ? '' : 'tl')}
          aria-label="지도 도구"
        >
          {svg('M12 3 3 8l9 5 9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5', 25, 2)}도구
        </button>
        {m === 'al' && (
          <div className="mh-m">
            {bad > 0 &&
              row(
                'M12 4 2.500 20h19zM12 10v5M12 17.500v.1',
                `경로 이탈 ${bad}`,
                pg.short ? `졸업까지 ${pg.short}학점이 모자라요` : pg.al[0].t,
                k.open,
                'rd',
              )}
            {fix > 0 &&
              row(
                'M14.500 5.500a4.500 4.500 0 0 0-5.700 5.700L3.500 16.500a2 2 0 0 0 0 2.800l1.200 1.200a2 2 0 0 0 2.800 0l5.300-5.300a4.500 4.500 0 0 0 5.700-5.700l-2.700 2.700-2.700-.700-.700-2.700z',
                `정비하기 ${fix}`,
                k.fixT,
                k.fixGo,
                'yl',
              )}
            {nt &&
              row(
                'M18 9.500a6 6 0 1 0-12 0c0 5-2 6.500-2 6.500h16s-2-1.500-2-6.500M10 19.500a2.200 2.200 0 0 0 4 0',
                '새 공지',
                nt.t.replace(/^(\[[^\]]*\]\s*)+/, ''),
                () => app.toNotice(nt.i),
              )}
            {!all && <p>지금은 챙길 일이 없어요</p>}
          </div>
        )}
        {m === 'tl' && (
          <div className="mh-m">
            <div className="mh-v" role="group" aria-label="지도 시점">
              {[
                [false, '지도'],
                [true, '1인칭'],
              ].map(([q, n]) => (
                <button
                  key={n as any}
                  aria-pressed={!!s.fp === q}
                  onClick={go(() => {
                    if (!!s.fp !== q) app.fpGo(q);
                  })}
                >
                  {n}
                </button>
              ))}
              <button aria-pressed={false} onClick={go(() => app.openOver())}>
                목록
              </button>
            </div>
            {!s.fp && (
              <div className="mh-z">
                {['크게 보기', '작게 보기', '오른쪽으로 돌리기', '지금 여기로'].map(
                  (n) =>
                    c[n] && (
                      <button key={n} aria-label={n} onClick={c[n].go}>
                        {svg(c[n].p, 21, 2.2)}
                      </button>
                    ),
                )}
              </div>
            )}
            {row(
              'M9 9.300a3 3 0 1 1 4.200 2.700c-.8.4-1.200 1-1.200 2M12 17.500v.1',
              '지도 읽는 법',
              '',
              () => setTimeout(() => setM('hp'), 0),
            )}
            {row(
              'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17M12 8v4.500l3 2',
              '처음 안내 다시 보기',
              '',
              () =>
                app.setState({
                  obM: 0,
                }),
            )}
          </div>
        )}
        {m === 'hp' && <MapHelp no={() => setM('')} fp={s.fp} />}
      </div>
      {pad}
      {!s.obM && <MobOnb app={app} />}
    </>
  );
};
// 처음 한 번: 한 장에 한 가지씩
const ONB = [
  [
    '지도에서 학기를 눌러요',
    '길을 따라 1학년부터 졸업까지 이어져 있어요. 땅이나 건물을 누르면 그 학기를 볼 수 있어요',
    'M12 21c4-4.500 6.500-8 6.500-11a6.500 6.500 0 1 0-13 0c0 3 2.500 6.500 6.500 11zM12 12.300a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600',
  ],
  [
    '버튼은 두 개로 묶었어요',
    '알림에는 놓치면 안 되는 일이, 도구에는 1인칭 보기와 크게 보기가 있어요',
    'M12 3 3 8l9 5 9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5',
  ],
  [
    '아래 카드를 올려 보세요',
    '추천 수업과 활동이 나와요. 학기 계획과 졸업은 위쪽 탭에 있어요',
    'M5 19h14M12 15V4M7 9l5-5 5 5',
  ],
];
const MobOnb = ({ app }: any) => {
  const [i, setI] = React.useState(0),
    [t, d, p] = ONB[i],
    end = () =>
      app.setState({
        obM: 1,
      }),
    last = i === ONB.length - 1;
  return (
    <div
      className="ob9"
      role="dialog"
      aria-modal
      aria-label="처음 안내"
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.key === 'Escape' && end()}
    >
      <div key={i}>
        <i aria-hidden>
          <svg
            width={44}
            height={44}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={p} />
          </svg>
        </i>
        <h2>{t}</h2>
        <p>{d}</p>
      </div>
      <span className="ob-d" role="img" aria-label={`3장 중 ${i + 1}장`}>
        {ONB.map((_, n) => (
          <i key={n} className={n === i ? 'on' : ''} />
        ))}
      </span>
      <div className="ob-b">
        {!last && (
          <button className="bt" onClick={end}>
            건너뛰기
          </button>
        )}
        <button className="bp" onClick={() => (last ? end() : setI(i + 1))}>
          {last ? '시작하기' : '다음'}
        </button>
      </div>
    </div>
  );
};
// 아래 카드: 손잡이, 요약 숫자, 두 갈래 버튼
export const MobGrip = ({ app }: any) => {
  const on = !!(app.state.mo || {}).inf,
    y = React.useRef(0),
    sw = React.useRef(false);
  return (
    <button
      className="mg9"
      aria-expanded={on}
      aria-label={on ? '카드 내리기' : '카드 올려 자세히 보기'}
      onPointerDown={(e) => {
        y.current = e.clientY;
        sw.current = false;
      }}
      onPointerMove={(e) => {
        const d = e.clientY - y.current;
        if (y.current && Math.abs(d) > 22 && !sw.current && d < 0 !== on) {
          sw.current = true;
          mobTog(app, 'inf');
        }
      }}
      onClick={() => {
        if (!sw.current) mobTog(app, 'inf');
        y.current = 0;
      }}
    >
      <i />
      <span>{on ? '접기' : '자세히'}</span>
    </button>
  );
};
export const MobActs = ({ app, v }: any) => {
  const s = app.state;
  return (
    <>
      <div className="me9">
        {(v.eta || []).map((e, i) => (
          <button key={i} onClick={e.go} aria-label={`${e.k} ${e.v}. ${e.a}`}>
            {e.k}
            <b>{e.v}</b>
          </button>
        ))}
      </div>
      <div className="ma9">
        <button className="bt" onClick={v.ifGo}>
          다른 길 비교
        </button>
        <PlanBtn
          key={s.item + '|' + s.sel}
          t="학기 계획"
          go={() => (s.item && app.ST[s.sel] ? app.openCard(s.sel, s.item) : app.toSem(s.sel))}
          glow={!!s.item || s.sel !== app.nowI}
        />
      </div>
    </>
  );
};
// 긴 화면의 묶음: 제목을 누르면 펼친다
export const mobFold = (app) => {
  const on = mobOn(),
    root = document.querySelector('.ss'),
    sub = app.state.sub;
  if (!root) return;
  app.mfo = app.mfo || {
    전공: 1,
  };
  const l = !on
    ? []
    : sub === 'grad'
      ? [...root.querySelectorAll('.pg .bx')].filter((b) => b.querySelector('.h2') && !b.closest('.dd'))
      : sub === 'track'
        ? [...root.querySelectorAll('.nb-s')]
        : sub === 'ifs'
          ? [...root.querySelectorAll('.if-d')]
          : [];
  root.querySelectorAll('.mf').forEach((b) => {
    if (!l.includes(b)) {
      b.classList.remove('mf', 'mfo');
      const q = b.querySelector('.mfh');
      if (q) {
        q.classList.remove('mfh');
        ['role', 'tabindex', 'aria-expanded'].forEach((a) => q.removeAttribute(a));
      }
    }
  });
  l.forEach((b) => {
    const q = b.querySelector('.if-n') || b.firstElementChild,
      t = b.querySelector('.if-n')
        ? '남은 수업'
        : (b.querySelector('.h2') || q).textContent.replace(/[\d/ ].*/, '') || q.textContent,
      o = !!app.mfo[t];
    b.classList.add('mf');
    b.classList.toggle('mfo', o);
    q.classList.add('mfh');
    (q as any).dataset.mf = t;
    q.setAttribute('role', 'button');
    q.setAttribute('tabindex', '0');
    q.setAttribute('aria-expanded', o as any);
  });
};
// ===== 휴대폰 위쪽: 큰 메뉴 안의 화면을 탭으로 바로 옮겨 다닌다 =====
const MTAB = {
  home: [
    ['map', '지도'],
    ['plan', '학기 계획'],
    ['grad', '졸업'],
    ['track', '공지'],
  ],
  with: [
    ['board', '꿀수다'],
    ['senior', '선배'],
    ['friend', '친구'],
  ],
  bf: [
    ['bmap', '나비'],
    ['port', '포트폴리오'],
    ['info', '설정'],
  ],
};
export const MobTop = ({ app }: any) => {
  const s = app.state,
    pg = s.sub === 'navi' ? s.mpg || 'map' : s.sub,
    k = Object.keys(MTAB).find((q) => MTAB[q].some((t) => t[0] === pg)),
    row = React.useRef(null),
    go = (q) => (q === 'map' ? app.goMap() : q === 'plan' ? app.goPlan() : app.visit(q));
  React.useEffect(() => {
    const c = row.current && row.current.querySelector('[aria-current]');
    if (c) row.current.scrollLeft = c.offsetLeft - 60;
  }, [pg]);
  if (!k)
    return (
      <header className="hb mtop">
        <button
          className="mt-b"
          onClick={() => (pg === 'rec' ? app.shutOver() : pg === 'many' ? app.visit('bmap') : app.goMap())}
        >
          <svg
            width={24}
            height={24}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="m15 5-7 7 7 7" />
          </svg>
          {{
            rec: '한눈에 보기',
            ifs: '다른 길 비교',
            many: '사람마다 다른 나비',
          }[pg] || '뒤로'}
        </button>
      </header>
    );
  return (
    <header className="hb mtop">
      <span className="mt-l">
        <svg viewBox="166 190 480 326" role="img" aria-label="HSU 상상나비게이션">
          {['d', 'l', 's'].map((q) => (
            <path key={q} className={'lg-' + q + '9'} d={LOGOW[q]} />
          ))}
        </svg>
      </span>
      <nav ref={row} aria-label="화면 고르기">
        {MTAB[k].map(([q, n]) => (
          <button key={q} aria-current={q === pg ? 'page' : undefined} onClick={() => go(q)}>
            {n}
          </button>
        ))}
      </nav>
    </header>
  );
};
// 휴대폰에서는 지도, 학기 계획, 한눈에 보기가 서로 다른 화면이다
export function installMobile(Component: any) {
  if (typeof document !== 'undefined') {
    const tog = (e) => {
      const q = e.target.closest && e.target.closest('.mfh');
      if (
        !q ||
        e.target.closest('button,a,input,select') ||
        (e.type === 'keydown' && !/^(Enter| )$/.test(e.key))
      )
        return;
      if (e.type === 'keydown') e.preventDefault();
      const a = window.__app9;
      if (!a) return;
      a.mfo[q.dataset.mf] = !a.mfo[q.dataset.mf];
      mobFold(a);
    };
    document.addEventListener('click', tog);
    document.addEventListener('keydown', tog);
  }
  {
    const P = Component.prototype,
      plan = P.goPlan,
      map = P.goMap,
      over = P.openOver,
      shut = P.shutOver,
      to = (app, q, o?) =>
        app.setState(
          {
            sub: 'navi',
            sheet: '',
            mpg: q,
            ...o,
          },
          () => {
            scrollTo(0, 0);
            app.size();
            app.lay();
          },
        );
    P.goPlan = function () {
      return mobOn() ? to(this, 'plan') : plan.call(this);
    };
    P.goMap = function () {
      return mobOn() ? to(this, 'map') : map.call(this);
    };
    P.openOver = function () {
      if (!mobOn()) return over.call(this);
      this.goPlan();
      to(this, 'rec', {
        ovO: true,
      });
    };
    P.shutOver = function () {
      return mobOn()
        ? to(this, 'plan', {
            ovO: false,
          })
        : shut.call(this);
    };
  }
}
