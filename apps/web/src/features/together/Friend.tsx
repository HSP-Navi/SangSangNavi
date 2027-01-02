import * as React from 'react';
import { FRIEND } from '../../mock/data';
import { badSay, badWord } from '../../lib/adminOps';
import { BCK, SND, TEL, tgI } from './Together';
import { FlyI, LIVE } from './live';

// ===== 친구와 1:1 대화. 상대의 답은 서버가 없어서 예시로 흘려보낸다 =====
export const DM0 = {
    모카: [
      ['오늘 서지정보 과제 했어요?', 42],
      ['저는 아직이에요. 내일 같이 할래요?', 41],
    ],
    구름: [['안녕하세요! 시간표 같이 봐요', 1500]],
  },
  DMR = [
    '좋아요! 언제가 편해요?',
    '저도 그렇게 생각했어요',
    '오 그럼 수업 끝나고 상상파크에서 봐요',
    '고마워요. 덕분에 정했어요',
    '다음 학기에도 같이 들으면 좋겠어요',
  ];
export const dmOf = (s, n) => [
    ...(DM0[n] || []).map(([t, m]) => ({
      t,
      ts: (LIVE as any).t0a - m * 60000,
    })),
    ...((s.dms || {})[n] || []),
  ],
  clkOf = (t) => {
    const d = new Date(t),
      q = d.getHours();
    return `${q < 12 ? '오전' : '오후'} ${q % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
  },
  dayTx = (t) => {
    const d = new Date(t).toDateString();
    return d === new Date().toDateString()
      ? '오늘'
      : d === new Date(Date.now() - 864e5).toDateString()
        ? '어제'
        : `${new Date(t).getMonth() + 1}월 ${new Date(t).getDate()}일`;
  };
(LIVE as any).t0a = Date.now();
// 꿀수다에서 프로필을 누르면 뜨는 작은 창
export const ProfBox = ({ app, fix }: any) => {
  const s = app.state,
    p = s.prf,
    fr = s.frs.includes(p.n),
    wait = (s.frp || []).some((q) => q.n === p.n),
    no = () =>
      app.setState({
        prf: null,
      });
  const r = React.useRef(null);
  React.useEffect(() => {
    if (r.current)
      r.current.focus({
        preventScroll: true,
      });
  }, []);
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
        className="dd-w pf-w"
        role="dialog"
        aria-modal="true"
        aria-label={`${p.n} 프로필`}
        tabIndex={-1}
        ref={r}
      >
        <button className="dd-x" aria-label="닫기" onClick={no}>
          {tgI('M6 6l12 12M18 6 6 18', 20)}
        </button>
        <FlyI n={p.full} z={88} />
        <h2>{p.full}</h2>
        <p>{p.d}</p>
        {fr ? (
          <button className="bp" onClick={() => app.dmOpen(p.n)}>
            1:1 대화하기
          </button>
        ) : wait ? (
          <button className="bp" disabled>
            수락을 기다리는 중
          </button>
        ) : (
          <button className="bp" disabled={!p.me} onClick={() => app.addFr(p)}>
            친구 추가
          </button>
        )}
        <p className="pf-s">
          {fr
            ? '친구 탭에서도 대화를 이어 갈 수 있어요'
            : p.me
              ? `친구가 되면 1:1 대화를 할 수 있어요. 상대에게는 ‘${p.me}’으로 보여요`
              : '이 방에 참여하면 친구를 추가할 수 있어요'}
        </p>
      </div>
    </div>
  );
};
export const Friends = ({ v }: any) => {
  const a = v.app,
    s = a.state,
    [wide, setWide] = React.useState(innerWidth > 900),
    [tx, setTx] = React.useState(''),
    [plan, setPlan] = React.useState(false),
    end = React.useRef(null);
  React.useEffect(() => {
    const f = () => setWide(innerWidth > 900);
    addEventListener('resize', f);
    return () => removeEventListener('resize', f);
  }, []);
  const cur = s.frs.includes(s.fcur) ? s.fcur : wide ? s.frs[0] || '' : '',
    meta = (n) => FRIEND[n] || (s.fmt || {})[n] || {},
    msgs = cur ? dmOf(s, cur) : [],
    ty = s.dmt === cur && cur,
    un = (n) => (s.dmu || {})[n] || 0,
    open = (n) => {
      a.setState({
        fcur: n,
      });
      setTx('');
      setPlan(false);
    },
    f = meta(cur),
    on = s.fsh.includes(cur),
    full = f.full || cur;
  React.useEffect(() => {
    a.dmSee = cur;
    if (cur && un(cur))
      a.setState({
        dmu: {
          ...s.dmu,
          [cur]: 0,
        },
      });
    const e = end.current;
    if (e) e.scrollTop = e.scrollHeight;
    return () => {
      a.dmSee = '';
    };
  }, [cur, msgs.length, ty]);
  const send = (e) => {
    e.preventDefault();
    const t = tx.trim();
    if (!t) return;
    if (TEL.test(t)) return a.say('전화번호나 링크로 연락처를 올릴 수 없어요');
    if (badWord(t)) return a.say(badSay(badWord(t)));
    a.dmSend(cur, t);
    setTx('');
  };
  const li = (n) => {
    const l = dmOf(s, n).slice(-1)[0],
      k = un(n);
    return (
      <button
        key={n}
        className={'lg-r fr-r' + (k ? ' un' : '')}
        aria-current={n === cur ? 'true' : undefined}
        onClick={() => open(n)}
      >
        <FlyI n={meta(n).full || n + '(익명)'} z={40} />
        <span className="fr-n">
          <b>{meta(n).full || n}</b>
          <span>{l ? (l.me ? '나: ' : '') + l.t : '대화를 시작해 보세요'}</span>
        </span>
        {k > 0 && <em aria-label={`새 메시지 ${k}개`}>{k}</em>}
      </button>
    );
  };
  return (
    <section className="pad pg lg-p" aria-label="친구">
      <div className={'ph' + (cur && !wide ? ' lg-hide' : '')}>
        <div>
          <h1>친구</h1>
          <p>꿀수다에서 만난 나비와 1:1로 이야기하고 계획을 나눠요</p>
        </div>
      </div>
      <div className="lg">
        {(!cur || wide) && (
          <nav className="lg-l" aria-label="친구 목록">
            {(s.frq || (s.frp || []).length > 0) && (
              <>
                <h2>요청</h2>
                {s.frq && (
                  <div className="fr-q">
                    <FlyI n="보리(익명)" z={40} />
                    <span className="fr-n">
                      <b>보리</b>
                      <span>친구가 되고 싶어 해요</span>
                    </span>
                    <div>
                      <button className="bp" onClick={v.yes}>
                        수락
                      </button>
                      <button
                        className="bt"
                        onClick={() =>
                          a.ask({
                            t: '보리의 요청을 거절할까요?',
                            ok: '거절하기',
                            go: v.no,
                          })
                        }
                      >
                        거절
                      </button>
                    </div>
                  </div>
                )}
                {(s.frp || []).map((q) => (
                  <div key={q.n} className="fr-q">
                    <FlyI n={q.full} z={40} />
                    <span className="fr-n">
                      <b>{q.full}</b>
                      <span>수락을 기다리는 중</span>
                    </span>
                  </div>
                ))}
              </>
            )}
            <h2>{`내 친구 ${s.frs.length}`}</h2>
            {s.frs.map(li)}
            {!s.frs.length && <p className="sm">꿀수다에서 프로필을 눌러 친구를 추가해 보세요</p>}
            <button className="bt fr-g" onClick={() => a.visit('board')}>
              꿀수다에서 친구 찾기
            </button>
            <form
              className="fr-c"
              onSubmit={(e) => {
                e.preventDefault();
                v.ask();
              }}
            >
              <label htmlFor="fr-code">
                코드로 추가<small>내 코드 NABI-1206</small>
              </label>
              <div>
                <input id="fr-code" className="ip" value={v.v} onChange={v.set} placeholder="NABI-0000" />
                <button className="bt" type="submit">
                  요청
                </button>
              </div>
            </form>
          </nav>
        )}
        {cur ? (
          <div className="lg-m">
            <header>
              {!wide && (
                <button className="nb-i" aria-label="친구 목록" onClick={() => open('')}>
                  {tgI(BCK, 22)}
                </button>
              )}
              <FlyI n={f.full || cur + '(익명)'} z={40} />
              <div>
                <h2>{full}</h2>
                <p className="fr-d">{f.d || ''}</p>
              </div>
              <button className="gh" aria-expanded={plan} onClick={() => setPlan(!plan)}>
                {plan ? '접기' : '계획과 설정'}
              </button>
            </header>
            {plan && (
              <div className="fr-p">
                {f.c ? (
                  <div>
                    <b>{`${cur}의 계획`}</b>
                    <ul>
                      {f.c.split(',').map((q) => (
                        <li key={q}>
                          {q}
                          {s.rows.some((r) => r.some((x) => x.n === q)) && <em>나도 들어요</em>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p>아직 계획을 보여주지 않았어요</p>
                )}
                <button
                  role="switch"
                  aria-checked={on}
                  className="fr-s"
                  onClick={() =>
                    a.setState({
                      fsh: on ? s.fsh.filter((q) => q !== cur) : [...s.fsh, cur],
                    })
                  }
                >
                  <i />내 계획 보여주기
                </button>
                <button
                  className="gh"
                  onClick={() =>
                    a.ask({
                      t: `${cur} 나비와 친구를 끊을까요?`,
                      d: '나눈 대화도 함께 사라져요',
                      ok: '친구 끊기',
                      go: () => a.cutFr(cur),
                    })
                  }
                >
                  친구 끊기
                </button>
                <p className="lg-u">친구에게도 학번, 성적, 인정학점은 보이지 않아요</p>
              </div>
            )}
            <div className="lg-b" ref={end}>
              {msgs.map((m, i) => {
                const p = msgs[i - 1],
                  nx = msgs[i + 1],
                  nd = !p || dayTx(p.ts) !== dayTx(m.ts),
                  ct = !nd && !!p.me === !!m.me,
                  last = !nx || !!nx.me !== !!m.me || clkOf(nx.ts) !== clkOf(m.ts);
                return (
                  <React.Fragment key={i}>
                    {nd && (
                      <p className="kt-d">
                        <span>{dayTx(m.ts)}</span>
                      </p>
                    )}
                    <article className={'kt' + (m.me ? ' me' : '') + (ct ? ' ct' : '')}>
                      {!m.me &&
                        (ct ? <span className="kt-s" /> : <FlyI n={f.full || cur + '(익명)'} z={38} />)}
                      <div className="kt-m">
                        {!m.me && !ct && (
                          <p className="kt-n">
                            <b>{full}</b>
                          </p>
                        )}
                        <div className="kt-l">
                          <div className="kt-b">
                            <p>{m.t}</p>
                          </div>
                          <div className="kt-t">{last && <time>{clkOf(m.ts)}</time>}</div>
                        </div>
                      </div>
                    </article>
                  </React.Fragment>
                );
              })}
              {!msgs.length && <p className="lg-e">아직 나눈 대화가 없어요</p>}
              {ty && (
                <div className="lg-ty" role="status">
                  <FlyI n={f.full || cur + '(익명)'} z={28} />
                  <span>
                    <i />
                    <i />
                    <i />
                  </span>
                  {`${cur} 나비가 쓰는 중`}
                </div>
              )}
            </div>
            <form className="lg-w" onSubmit={send}>
              <div className="tg-s">
                <textarea
                  id="dm-t"
                  className="ip"
                  rows={1}
                  maxLength={500}
                  aria-label="메시지 입력"
                  placeholder="메시지 입력"
                  value={tx}
                  onChange={(e) => setTx(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e);
                  }}
                />
                <button className="bp" type="submit" disabled={!tx.trim()} aria-label="보내기">
                  {tgI(SND, 20)}
                </button>
              </div>
              <p className="lg-u">친구의 답은 예시이고, 내 글은 이 브라우저에만 남아요</p>
            </form>
          </div>
        ) : (
          wide && (
            <div className="lg-m fr-e">
              <p>친구를 추가하면 여기서 대화할 수 있어요</p>
            </div>
          )
        )}
      </div>
    </section>
  );
};
