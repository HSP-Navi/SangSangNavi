import * as React from 'react';
import { collOf, t1Of } from '../../lib/terms';
import { C, DEPT, F7, FME, JD, josa, putC } from '../../mock/data';
import { AdminBox } from '../../components/AdminBox';
import { FLD } from '../../mock/start-data';
import { ifCalc, ifCur, ifSame, ifSay, ifWhy } from '../compare/Compare';
import { svg9 } from '../map/MapHome';
import { FlyPic } from '../nabi/Look';
import { tgI } from '../together/Together';

// ===== 포트폴리오: 한 장씩 고르고 적는다 =====
const foPages = (s) =>
  [
    {
      k: 'me',
      n: '표지',
      F: FME,
    },
    {
      k: 'sum',
      n: '한눈에 보기',
      F: [],
    },
    ...s.prs
      .filter((n) => s.rows.some((l) => l.some((x) => x.n === n && x.did.length)))
      .map((n) => ({
        k: n,
        n,
        F: F7,
      })),
  ].map((p) => {
    const F = p.F.filter((f) => !s.pno.includes(p.k + '|' + f[0]));
    return {
      ...p,
      all: F.length,
      got: F.filter((f) => (s.pf[p.k + '|' + f[0]] || '').trim()).length,
    };
  });
export const foCur = (s) =>
  Math.max(
    0,
    foPages(s).findIndex((p) => p.k === s.pe),
  );
const foGo = (app, k) =>
  app.setState({
    pe: k,
    prO: false,
  });
export const FolioTabs = ({ app }: any) => {
  const s = app.state,
    l = foPages(s),
    c = foCur(s);
  return (
    <div className="fo-t" role="group" aria-label="고칠 장 고르기">
      {l.map((p, i) => (
        <button key={p.k} aria-pressed={!s.prO && i === c} onClick={() => foGo(app, p.k)}>
          <small>{i + 1}</small>
          <b>{p.n}</b>
          <span className={p.all && p.got < p.all ? '' : 'ok'}>
            {!p.all ? '자동' : p.got < p.all ? `${p.all - p.got}칸 남음` : '다 채움'}
          </span>
        </button>
      ))}
      <button
        className="add"
        aria-pressed={!!s.prO}
        onClick={() =>
          app.setState({
            prO: !s.prO,
          })
        }
      >
        {svg9('M4 7h11M4 12h7M4 17h7M15 15l2.500 2.500L22 12')}
        <b>활동 고르기</b>
      </button>
    </div>
  );
};
export const FolioEdit = ({ app, po }: any) => {
  const s = app.state,
    l = foPages(s),
    c = foCur(s),
    p = l[c],
    id = (f) => p.k + '|' + f[0],
    put = (f, v) => {
      const pf = {
        ...s.pf,
      };
      if (v) pf[id(f)] = v;
      else delete pf[id(f)];
      app.setState({
        pf,
        pno: s.pno.filter((q) => q !== id(f)),
      });
    },
    next = l
      .slice(c + 1)
      .concat(l.slice(0, c))
      .find((q) => q.all > q.got);
  if (s.prO)
    return (
      <div className="bx fo-e">
        <h2>어떤 활동을 보여 줄까요?</h2>
        <p className="sm">맡은 일을 적은 경험에서 네 개까지 골라요</p>
        <div className="fo-k">
          {po.pks.map((r, i) => (
            <button key={i} role="checkbox" aria-checked={r.on} onClick={r.go}>
              <i>{r.on && svg9('M5 12.500l4.500 4.500L19 7.500')}</i>
              <span>
                <b>{r.n}</b>
                <small>{r.m}</small>
              </span>
            </button>
          ))}
        </div>
        <button
          className="bp"
          onClick={() =>
            app.setState({
              prO: false,
            })
          }
        >
          다 골랐어요
        </button>
      </div>
    );
  if (p.k === 'sum') {
    const rows = (po.P[1] || {}).rows || [];
    return (
      <div className="bx fo-e">
        <h2>한눈에 보기</h2>
        <p className="sm">맡은 일과 계획에서 저절로 채워지는 장이에요</p>
        <ul className="fo-s">
          {rows.map((r) => (
            <li key={r.n} className={r.on ? 'on' : ''}>
              <i>{r.on && svg9('M5 12.500l4.500 4.500L19 7.500')}</i>
              <span>
                <b>{r.n}</b>
                <small>{r.on ? r.w : r.v}</small>
              </span>
            </li>
          ))}
        </ul>
        {po.tip && (
          <div className="fo-n">
            <span>
              <b>{po.tip.t}</b>
              <small>{po.tip.s}</small>
            </span>
            <button className="bt" onClick={po.tip.go}>
              {po.tip.a}
            </button>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="bx fo-e" key={p.k}>
      <h2>{p.k === 'me' ? '표지와 내 정보' : p.n}</h2>
      <p className="sm">적는 대로 미리보기에 바로 들어가요. 비워 둔 칸은 파일에 나오지 않아요</p>
      <div className="fo-f">
        {p.F.map((f) => {
          const v = s.pf[id(f)] || '',
            no = s.pno.includes(id(f));
          return (
            <div key={f[0]} className={(v.trim() ? 'on' : '') + (no ? ' no' : '')}>
              <label htmlFor={'fo-' + f[0]}>{f[1]}</label>
              {!v && (
                <button
                  onClick={() =>
                    app.setState({
                      pno: no ? s.pno.filter((q) => q !== id(f)) : [...s.pno, id(f)],
                    })
                  }
                >
                  {no ? '다시 적기' : '해당 없음'}
                </button>
              )}
              {!no && (
                <textarea
                  id={'fo-' + f[0]}
                  rows={v.length > 24 ? 2 : 1}
                  maxLength={120}
                  value={v}
                  placeholder={f[2]}
                  onChange={(e) => put(f, e.target.value.replace(/\n/g, ' '))}
                />
              )}
            </div>
          );
        })}
      </div>
      {next && (
        <button
          className="bt"
          onClick={() => {
            foGo(app, next.k);
            app.glide(app.pfE);
          }}
        >
          {`다음은 ${next.n}`}
          {svg9('M9 5l7 7-7 7')}
        </button>
      )}
    </div>
  );
};
export const FolioPager = ({ app, n }: any) => {
  const l = foPages(app.state),
    c = foCur(app.state);
  return (
    <div className="fo-p">
      <button aria-label="앞 장" disabled={c <= 0} onClick={() => foGo(app, l[c - 1].k)}>
        {svg9('M15 5l-7 7 7 7')}
      </button>
      <span>{`${c + 1} / ${n}`}</span>
      <button aria-label="다음 장" disabled={c >= n - 1} onClick={() => foGo(app, l[c + 1].k)}>
        {svg9('M9 5l7 7-7 7')}
      </button>
    </div>
  );
};

// ===== 설정 =====
const SetSeg = ({ l, v, go, n }: any) => (
  <span className="se-g" role="group" aria-label={n}>
    {l.map(([k, t]) => (
      <button key={t} aria-pressed={v === k} onClick={() => go(k)}>
        {t}
      </button>
    ))}
  </span>
);
const SetRow = ({ p, t, v, d, go, kid }: any) => {
  const body = [
    <i key={0}>{tgI(p, 20)}</i>,
    <span key={1}>
      <b>{t}</b>
      {d && <small>{d}</small>}
    </span>,
    v !== undefined && <em key={2}>{v}</em>,
    kid && <React.Fragment key={3}>{kid}</React.Fragment>,
    go && <u key={4}>{svg9('M9 5l7 7-7 7')}</u>,
  ];
  return go ? (
    <button className="se-r" onClick={go}>
      {body}
    </button>
  ) : (
    <div className="se-r">{body}</div>
  );
};
// 설정에서 목적지와 트랙을 바로 바꾼다. 저장하면 지도, 학기 계획, 졸업, 공지에 모두 반영된다
const PICKN = {
  goal: '목적지',
  t1: '1트랙',
  t2: '2트랙',
};
const setPick = (app, k, v, re) => {
  const s = app.state,
    q = {
      g: k === 'goal' ? v : s.goal,
      t1: k === 't1' ? v : s.tr1,
      t2: k === 't2' ? v : s.tr2,
    },
    maj = (a, b) => '한성대학교 ' + ([a, b].filter(Boolean).join(', ') || s.dept),
    base = {
      goal: q.g,
      tr1: q.t1,
      tr2: q.t2,
      item: '',
      view: '',
      light: '',
      card: false,
      bj: '',
      rqO: '',
      ...(s.pf && s.pf['me|maj'] === maj(s.tr1, s.tr2)
        ? {
            pf: {
              ...s.pf,
              'me|maj': maj(q.t1, q.t2),
            },
          }
        : {}),
    };
  if (k !== 'goal' && re) {
    const x = ifCalc(app, q),
      rows = s.rows.slice(),
      old = {
        ...ifCur(s),
        id: 'r' + Date.now(),
        nm: '전에 가던 길',
        keep: s.rows.flatMap((r, i) => (i > s.cu ? r.map((y) => y.n) : [])).filter((n) => !C[n].ph),
      };
    x.fut.flat().forEach((c) => {
      if (c.ph || !C[c.n]) putC(c);
    });
    x.fut.forEach((l, i) => {
      if (i > x.cu)
        rows[x.ix[i]] = l.map((c) => ({
          n: c.n,
          did: [],
        }));
    });
    Object.assign(base, {
      rows,
      asg: x.r.asg,
      ifs: [old, ...s.ifs.filter((y) => !ifSame(y, q) && y.nm !== '전에 가던 길')].slice(0, 6),
    });
  }
  app.setState(base);
  app.say(
    `${PICKN[k]}${josa(PICKN[k], '을', '를')} ${v ? v + josa(v, '으로', '로') + ' 바꿨어요' : '비웠어요'}${k !== 'goal' && re ? '. 다음 학기부터의 계획도 새로 짰어요' : ''}`,
  );
};
const SetPick = ({ app, k, no }: any) => {
  const s = app.state,
    cur =
      {
        goal: s.goal,
        t1: s.tr1,
        t2: s.tr2,
      }[k] || '',
    [v, setV] = React.useState(cur),
    [q, setQ] = React.useState(''),
    [re, setRe] = React.useState(true),
    box = React.useRef(null),
    back = React.useRef(document.activeElement),
    isT = k !== 'goal',
    oth = k === 't1' ? s.tr2 : s.tr1,
    key = q.replace(/\s/g, '').toLowerCase();
  React.useEffect(() => {
    if (box.current)
      box.current.focus({
        preventScroll: true,
      });
    const e = box.current && box.current.querySelector('[aria-checked=true]');
    if (e)
      e.scrollIntoView({
        block: 'center',
      });
    return () => {
      if (back.current && back.current.isConnected)
        (back.current as any).focus({
          preventScroll: true,
        });
    };
  }, []);
  const gs =
      k === 'goal'
        ? FLD.map((f) => [f.n, f.j])
        : k === 't1'
          ? [['', t1Of(s.dept)]]
          : DEPT.map((c) => [c.c, c.d.flatMap((x) => x.t).filter((t) => /트랙$/.test(t))]),
    seen = new Set(),
    l = gs
      .map(([n, a]) => [
        n,
        a.filter(
          (t) =>
            t !== oth &&
            !seen.has(t) &&
            (!key || t.replace(/\s/g, '').toLowerCase().includes(key)) &&
            seen.add(t),
        ),
      ])
      .filter((g) => g[1].length);
  const say = React.useMemo(() => {
    if (!isT || v === cur) return null;
    const x = ifCalc(app, {
        g: s.goal,
        t1: k === 't1' ? v : s.tr1,
        t2: k === 't2' ? v : s.tr2,
      }),
      b = ifCalc(app, ifCur(s));
    return ifWhy(ifSay(x, b), x).slice(0, 3);
  }, [v]);
  const row = (t, n, d?) => (
    <button key={t || '-'} role="radio" aria-checked={v === t} onClick={() => setV(t)}>
      <i aria-hidden />
      <span>
        {n || t}
        {d && <small>{d}</small>}
      </span>
      {t && t === cur && <em>지금</em>}
    </button>
  );
  return (
    <div
      className="dd sp9"
      style={{
        position: 'fixed',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) no();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          no();
        }
        if (e.key === 'Tab') {
          const a = [...box.current.querySelectorAll('button,input')].filter((x) => !x.disabled),
            n = a.indexOf(document.activeElement);
          if (e.shiftKey ? n <= 0 : n === a.length - 1) {
            e.preventDefault();
            a[e.shiftKey ? a.length - 1 : 0].focus();
          }
        }
      }}
    >
      <div className="dd-w" role="dialog" aria-modal="true" aria-labelledby="sp-t" tabIndex={-1} ref={box}>
        <header>
          <div>
            <h2 id="sp-t">{`${PICKN[k]} 바꾸기`}</h2>
            <p>
              {k === 't1'
                ? `${collOf(s.dept) || '우리 단과대'} 안에서 고를 수 있어요`
                : k === 't2'
                  ? '학교 전체 트랙에서 고를 수 있어요'
                  : '바꿔도 추가한 계획은 그대로예요. 추천이 새 목적지에 맞춰져요'}
            </p>
          </div>
          <button className="dd-x" aria-label="닫기" onClick={no}>
            {tgI('M6 6l12 12M18 6 6 18', 20)}
          </button>
        </header>
        <div className="dd-l">
          {k !== 't1' && (
            <input
              className="ip"
              aria-label={`${PICKN[k]} 찾기`}
              placeholder={isT ? '트랙 이름으로 찾기' : '직업 이름으로 찾기'}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          )}
          <div role="radiogroup" aria-label={PICKN[k]}>
            {!key && row('', isT ? '아직 안 정했어요' : '아직 모르겠어요')}
            {l.map(([n, a]) => (
              <section key={n || 'a'}>
                {n && <h3>{n}</h3>}
                {a.map((t) => row(t, t, isT ? '' : JD[t]))}
              </section>
            ))}
          </div>
          {!l.length && <p className="sm">찾는 이름이 없어요</p>}
        </div>
        <footer>
          {say && (
            <div className="sp-y" aria-live="polite">
              <b>이렇게 달라져요</b>
              <ul>
                {say.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <label>
                <input type="checkbox" checked={re} onChange={(e) => setRe(e.target.checked)} />
                다음 학기부터의 계획도 새 트랙에 맞게 다시 짜기
              </label>
            </div>
          )}
          <div className="sp-b">
            <button className="bt" onClick={no}>
              취소
            </button>
            <button
              className="bp"
              disabled={v === cur}
              onClick={() => {
                setPick(app, k, v, re);
                no();
              }}
            >
              {v ? '바꾸기' : '비우기'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
export const SetPage = ({ app, me, dk }: any) => {
  const s = app.state,
    [ed, setEd] = React.useState(null),
    [pk, setPk] = React.useState(''),
    box = (t, ...k) => (
      <section className="bx se-b">
        <h2>{t}</h2>
        {k}
      </section>
    ),
    save = () => {
      const n = ed.trim().slice(0, 12);
      if (n)
        app.setState({
          nm: n,
          pf: {
            ...s.pf,
            'me|name': n,
          },
        });
      setEd(null);
    },
    tr = (t) => t || '아직 안 정했어요';
  return (
    <section className="pad pg se" aria-label="설정">
      <div className="ph">
        <h1>설정</h1>
      </div>
      <div className="bx se-m">
        <FlyPic b={me.b} w={148} />
        <div>
          {ed === null ? (
            <h2>
              {s.nm}
              <button onClick={() => setEd(s.nm)}>이름 바꾸기</button>
            </h2>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <input
                className="ip"
                autoFocus
                aria-label="이름"
                maxLength={12}
                value={ed}
                onChange={(e) => setEd(e.target.value)}
              />
              <button className="bp">저장</button>
            </form>
          )}
          <p>{me.t}</p>
          <p className="sm">{[app.ST[app.nowI].f, app.RU.nm, s.dept].join(' · ')}</p>
        </div>
        <div className="fx">
          <button className="bt" onClick={() => app.visit('bmap')}>
            내 나비 보기
          </button>
          <button
            className="bt"
            onClick={() => {
              app.visit('bmap');
              app.setState({
                shOn: true,
              });
            }}
          >
            날개 모양 바꾸기
          </button>
        </div>
      </div>
      <div className="se-c">
        <div>
          {box(
            '진로',
            <SetRow
              key={1}
              p="M6 21V4h12l-2.500 4 2.500 4H6"
              t="목적지"
              v={s.goal || '아직 찾는 중'}
              go={() => setPk('goal')}
            />,
            <SetRow
              key={2}
              p="M12 21v-8M12 13 5 5M12 13l7-8"
              t="1트랙"
              v={tr(s.tr1)}
              go={() => setPk('t1')}
            />,
            (s.ut !== 'bac' || s.tr2) && (
              <SetRow
                key={3}
                p="M12 21v-8M12 13 5 5M12 13l7-8"
                t="2트랙"
                v={tr(s.tr2)}
                go={() => setPk('t2')}
              />
            ),
            <SetRow
              key={4}
              p="M20 11a8 8 0 1 0-2.300 5.700M20 5v6h-6"
              t="진로 설정 다시 하기"
              d="진로, 성향, 관심 분야에 다시 답하고 로드맵을 새로 만들어요"
              go={me.restart}
            />,
            <SetRow
              key={5}
              p="M4 7h13l-3-3M20 17H7l3 3"
              t="복학 안내와 바뀐 이름"
              d="휴학 뒤 돌아왔거나, 학과·트랙 이름이 바뀌었는지 볼 때"
              go={() => app.bkOpen()}
            />,
          )}
          {box(
            '학업 기록',
            <SetRow
              key={1}
              p="M6 3h9l4 4v14H6zM9 12h7M9 16h7"
              t="성적과 맡은 일 넣기"
              d="이번 학기 성적을 직접 적거나 파일로 불러와요"
              go={() => app.fnOpen()}
            />,
            <SetRow
              key={2}
              p="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4"
              t="휴학 계획 넣기"
              d="뒤 학기가 한 칸씩 밀려요"
              go={() => app.lvOpen()}
            />,
            <SetRow
              key={3}
              p="M4 6h16M4 12h16M4 18h16"
              t="전체 계획과 내 기록 보기"
              go={() => app.openOver()}
            />,
          )}
        </div>
        <div>
          {box(
            '화면과 알림',
            <SetRow
              key={1}
              p="M12 3.500a8.500 8.500 0 1 0 0 17zM12 3.500a8.500 8.500 0 0 1 0 17"
              t="밝기"
              kid={
                <SetSeg
                  n="화면 밝기"
                  v={dk}
                  go={(q) =>
                    app.setState({
                      dark: q,
                    })
                  }
                  l={[
                    [false, '밝게'],
                    [true, '어둡게'],
                  ]}
                />
              }
            />,
            <SetRow
              key={2}
              p="M18 9.500a6 6 0 1 0-12 0c0 5-2 6.500-2 6.500h16s-2-1.500-2-6.500M10 19.500a2.200 2.200 0 0 0 4 0"
              t="새 공지 알림"
              d="목적지와 학과에 맞는 공지를 홈에서 알려 줘요"
              kid={
                <SetSeg
                  n="새 공지 알림"
                  v={!s.ntX}
                  go={(q) =>
                    app.setState({
                      ntX: !q,
                    })
                  }
                  l={[
                    [true, '켜기'],
                    [false, '끄기'],
                  ]}
                />
              }
            />,
            app.ph9 && (
              <SetRow
                key={3}
                p="M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17M12 8v4.500l3 2"
                t="처음 안내 다시 보기"
                go={() => {
                  app.setState({
                    obM: 0,
                  });
                  app.visit('navi');
                }}
              />
            ),
          )}
          {box(
            '공개와 저장',
            <SetRow
              key={1}
              p="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 14.800a2.800 2.800 0 1 0 0-5.600 2.800 2.800 0 0 0 0 5.600"
              t="내 계획 공개"
              d={
                {
                  나만: '다른 사람에게 보이지 않아요',
                  친구만: '친구에게 학기 계획이 보여요. 성적은 빼요',
                  모두: '모두에게 학기 계획이 보여요. 성적은 빼요',
                }[s.pub]
              }
              kid={
                <SetSeg
                  n="내 계획 공개"
                  v={s.pub}
                  go={(q) =>
                    app.setState({
                      pub: q,
                    })
                  }
                  l={['나만', '친구만', '모두'].map((q) => [q, q])}
                />
              }
            />,
            <SetRow
              key={2}
              p="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"
              t="저장되는 곳"
              d="이 브라우저에만 저장돼요. 성적표 파일은 밖으로 보내지 않아요"
            />,
            <button key={4} className="se-x se-o" onClick={() => app.logOut()}>
              로그아웃
            </button>,
            <button key={3} className="se-x" onClick={me.reset}>
              모두 지우고 처음 예시로 되돌리기
            </button>,
          )}
          {box('학교 담당자용', <AdminBox key={1} Row={SetRow} />)}
        </div>
      </div>
      <p className="ft2">
        한성대 학생들이 만든 공모전 출품작이에요. 상상부기와 학교 색은 한성대학교의 공식 자료를 따랐고, 학생과
        선배, 활동 내용은 지어낸 예시예요
      </p>
      {pk && <SetPick app={app} k={pk} no={() => setPk('')} />}
    </section>
  );
};
