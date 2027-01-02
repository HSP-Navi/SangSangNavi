import { NAVI } from '../../server';
import * as React from 'react';
import { profOf } from '../../lib/roadmap';
import { NOWT, normC } from '../../lib/transcript';
import { C, GRP, J, kOf6 } from '../../mock/data';
import { ICAT, RKIND, SNC, SNR, nickOf } from '../../mock/people-data';
import { svg9 } from '../map/MapHome';
import { mobOn } from '../mobile/Mobile';
import { FlyPic, SeniorCard } from '../nabi/Look';
import { MentorChat, mnBank, mnLg } from './Mentor';
import { FlyI } from './live';
import { BODY, DT, KS, T } from '@sangsang/ui';

// 함께: 선배(닮은 정도, 계획 가져오기, 멘토링)와 꿀수다(트랙방, 수업방)
export const roomN = (n) => NAVI.talk.people('c:' + n),
  shortT = (t) => String(t || '').replace(/트랙$/, ''),
  pairKey = (a, b) => [a, b].filter(Boolean).sort().join('+'),
  TEL = /01[016-9][-.\s]?\d{3,4}[-.\s]?\d{4}|@[a-z0-9-]+\.[a-z]{2,}|open\.kakao/i;
export const tgI = (p, s = 18, c?) => (
  <svg
    width={s}
    height={s}
    viewBox="0 0 24 24"
    fill="none"
    stroke={c || 'currentColor'}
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
export const PIN =
    'M12 21c4-4.500 6.500-7.800 6.500-11a6.500 6.500 0 1 0-13 0c0 3.200 2.500 6.500 6.500 11zM12 12.300a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600',
  CAP = 'M12 5L2.500 9.500 12 14l9.500-4.500zM6.500 11.500V16c3 2.300 8 2.300 11 0v-4.500',
  BLD = 'M5 20V5h9v15M14 10h5v10M3 20h18M8 9h3M8 13h3',
  OKI = 'M5 12.500l4.500 4.500L19 7.500',
  ARR = 'M5 12h14M13 6l6 6-6 6',
  BCK = 'M15 5l-7 7 7 7',
  SND = 'M4 12l16-8-6 16-3-6.500z';
// 나와 닮음: 해 본 일의 여섯 비율 55, 맡은 일 30, 트랙 15
export const likeOf = (r, six, did, trs) => {
  const dot = KS.reduce((q, k) => q + (six[k] || 0) * (r.six[k] || 0), 0),
    len = (o) => Math.sqrt(KS.reduce((q, k) => q + (o[k] || 0) ** 2, 0)) || 1;
  return Math.round(
    100 *
      ((0.55 * dot) / len(six) / len(r.six) +
        (0.3 * r.w.filter((t) => did.has(t)).length) / r.w.length +
        (0.15 * r.tr.filter((t) => trs.includes(t)).length) / 2),
  );
};
export const wingSvg = (b, w) => {
  const one = (k) => (
    <g key={k} transform={k ? 'scale(-1 1)' : undefined}>
      <image href={b.hi} x={0} y={-6} width={232} height={246} preserveAspectRatio="none" />
      <path d={b.hd} fill="none" stroke={b.ln} strokeWidth={b.sw} />
      <image href={b.fi} x={0} y={-214} width={280} height={236} preserveAspectRatio="none" />
      <path d={b.fd} fill="none" stroke={b.ln} strokeWidth={b.sw} />
    </g>
  );
  return (
    <svg
      width={w}
      height={w * 0.84}
      viewBox="-285 -222 570 470"
      aria-hidden
      style={{
        flex: 'none',
      }}
    >
      {one(0)}
      {one(1)}
      <path d={BODY} fill="var(--ink)" />
    </svg>
  );
};
export const Senior = ({ v }: any) => {
  const a = v.app,
    s = a.state,
    dk = v.dk,
    trs = [s.tr1, s.tr2].filter(Boolean),
    men = s.men || [],
    [all9, setAll] = React.useState(false),
    [f, setF] = React.useState('near'),
    [q, setQ] = React.useState(''),
    [off, setOff] = React.useState([]),
    [fm, setFm] = React.useState(null);
  const six = v.any ? v.all6 : s.prof ? profOf(s.prof).six : v.all6,
    list = SNR.map((r) => ({
      ...r,
      v: likeOf(r, six, v.did, trs),
      both: kOf6(r.six)
        .slice(0, 3)
        .filter((k) => six[k]),
      same: r.tr.filter((t) => trs.includes(t)),
    })),
    id = s.sid,
    cur = list.find((r) => r.id === id);
  const typ = (r) => {
      const l = kOf6(r.six);
      return r.six[l[1]] >= r.six[l[0]] * 0.75 ? `${GRP[l[0]]} + ${GRP[l[1]]}형` : GRP[l[0]] + '형';
    },
    col = (k) => T[k][dk ? 4 : 1],
    tip = (k) => (
      <span
        key={k}
        className="sr-k"
        style={{
          background: dk ? DT[k] : T[k][3],
          color: T[k][dk ? 4 : 2],
        }}
      >
        {GRP[k]}
      </span>
    );
  const ring = (n, big?) => (
    <div className={'sr-ring' + (big ? ' big' : '')} role="img" aria-label={`나와 닮음 ${n}%`}>
      <svg viewBox="0 0 44 44" aria-hidden>
        <circle cx={22} cy={22} r={18.5} fill="none" stroke="var(--rti)" strokeWidth={4.5} />
        <circle
          cx={22}
          cy={22}
          r={18.5}
          fill="none"
          stroke="var(--rt)"
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeDasharray={`${n * 1.162} 117`}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <b>{n + '%'}</b>
      <small>나와 닮음</small>
    </div>
  );
  const open = (x, chat?) => {
      a.setState({
        sid: x,
        mnO: !!chat,
      });
      setOff([]);
      setFm(null);
      if (typeof scrollTo === 'function') scrollTo(0, 0);
    },
    wing = (r, i, w) => wingSvg(v.wing(r, i), w),
    yrs = (r) => `${r.yr}년 졸업 · ${NOWT[0] - r.yr + 1}년차`;
  const work = (r) =>
    r.c ? (
      <div className="sr-o ctr">
        <b>{tgI(BLD, 18)}학생경력개발센터 추천 경로</b>
        <p>{r.jd}</p>
      </div>
    ) : (
      <div
        className="sr-o"
        style={
          {
            '--k': col(kOf6(r.six)[0]),
          } as any
        }
      >
        <div className="sr-on">
          <b>
            {tgI(BLD, 18)}
            {r.org}
          </b>
          <b className="nm">{r.nm + ' 선배'}</b>
        </div>
        <div className="sr-on">
          <span>{r.tm}</span>
          <span
            className="jb"
            style={{
              color: T[kOf6(r.six)[0]][dk ? 4 : 2],
            }}
          >
            {r.jt || r.j}
          </span>
        </div>
        <p>{r.jd}</p>
        <div className="sr-pl">
          <span>
            {tgI(PIN, 15)}
            {r.at}
          </span>
          <span>
            {tgI(CAP, 15)}
            {yrs(r)}
          </span>
        </div>
      </div>
    );
  const head = (r, i, big) => (
    <div className="sr-h">
      {wing(r, i, big ? 130 : 78)}
      <div>
        <small>{r.c ? '추천 경로 성향' : '선배 진로 성향'}</small>
        <b>{typ(r)}</b>
        {(r.bd || r.c) && <span className="sr-b">{r.c ? '센터 추천' : r.bd}</span>}
      </div>
      {ring(r.v, big)}
    </div>
  );
  // 역량: 성향의 비율과 그 안에서 맡은 일
  const abil = (r) => {
    const tot = KS.reduce((q, k) => q + (r.six[k] || 0), 0);
    return kOf6(r.six).map((k) => ({
      k,
      t: GRP[k],
      w: Math.round((r.six[k] / tot) * 100),
      s: six[k] ? '나도 해 봄' : '나는 아직',
      on: !!six[k],
    }));
  };
  const why = (r) => (
    <div className="sr-w">
      {r.both.length > 0 && (
        <p>
          {tgI(OKI, 15, 'var(--rt)')}둘 다 많이 한 일{r.both.map(tip)}
        </p>
      )}
      {r.same.length > 0 && (
        <p>
          {tgI(OKI, 15, 'var(--rt)')}
          {(pairKey as any)(...r.tr) === (pairKey as any)(...trs) ? '트랙 조합이 같음' : '같은 트랙'}
          <b>{r.same.join(', ')}</b>
        </p>
      )}
    </div>
  );
  // 자세히: 계획 가져오기와 멘토링
  if (cur && s.mnO && men.some((x) => x.s === cur.id)) return <MentorChat v={v} />;
  if (cur) {
    const r = cur,
      i = SNR.findIndex((x) => x.id === r.id),
      names = r.p.flatMap((x) => x[1]),
      st = (n) => v.where(n),
      neo = names.filter((n) => !st(n)),
      pick = neo.filter((n) => !off.includes(n)),
      m = men.find((x) => x.s === r.id),
      upd = (o) =>
        a.setState({
          men: men.map((x) =>
            x === m
              ? {
                  ...x,
                  ...o,
                }
              : x,
          ),
        });
    const F = fm || {
        t: r.t && r.t[0],
        q: '',
        qi: '',
        pl: true,
      },
      setX = (o) =>
        setFm({
          ...F,
          ...o,
        }),
      bank = r.c ? [] : mnBank(a, r),
      sug = [
        ...bank.filter((x) => x.t === F.t || x.t2 === F.t),
        ...bank.filter((x) => /vac|lack|job/.test(x.id)),
      ].slice(0, 3);
    const send = () => {
      const t = F.q.trim();
      if (t.length < 5) return a.say('궁금한 것을 조금 더 적어 주세요');
      if (TEL.test(t)) return a.say('연락처는 적을 수 없어요. 대화는 여기서만 해요');
      const hit = bank.find((x) => x.q === t);
      NAVI.talk.ask(r, { t, topic: F.t, pl: F.pl, q: hit && hit.id }).then((ok) => {
        if (!ok) return;
        a.setState({ mnO: true });
        setFm(null);
        scrollTo(0, 0);
      });
    };
    return (
      <section className="pad pg" aria-label="선배 계획">
        <button className="bk" onClick={() => open('')}>
          {tgI(BCK)}선배
        </button>
        <div className="sr-d">
          <div className="sr-m">
            <div className="bx sr-c">
              {head(r, i, 1)}
              {work(r)}
              {why(r)}
              {!r.c && (
                <button
                  className="bp mn-go"
                  onClick={() =>
                    m
                      ? open(r.id, 1)
                      : document.getElementById('mn-f').scrollIntoView({
                          block: 'center',
                          behavior: 'smooth',
                        })
                  }
                >
                  {m ? '대화 이어 가기' : '선배에게 물어보기'}
                </button>
              )}
            </div>
            <div>
              <h1>{r.h}</h1>
              <p className="sm">{r.tr.join(' + ') + (r.mv ? ', 일반편입' : '')}</p>
            </div>
            {r.say && <blockquote>{r.say}</blockquote>}
            <div className="sr-ph">
              <h2 className="h2">{r.c ? '추천 순서' : '이렇게 들었어요'}</h2>
              <p className="sm">{`${names.length}개 중 나도 했거나 담은 것 ${names.length - neo.length}개, 새로운 것 ${neo.length}개`}</p>
            </div>
            <ol className="sr-p">
              {r.p.map(([t, l]) => (
                <li key={t as any}>
                  <b>{t}</b>
                  <div>
                    {(l as any).map((n) => {
                      const w = st(n),
                        on = !w && !off.includes(n),
                        out = !C[n] || C[n].my;
                      return w ? (
                        <span key={n} className="sr-i has">
                          {tgI(OKI, 15)}
                          {n}
                          <small>{w}</small>
                        </span>
                      ) : (
                        <button
                          key={n}
                          className="sr-i"
                          aria-pressed={on}
                          onClick={() => setOff(on ? [...off, n] : off.filter((x) => x !== n))}
                        >
                          {n}
                          <small>
                            {out ? shortT(SNC[n]) || '활동' : C[n].c ? C[n].cr + '학점' : C[n].cat}
                          </small>
                        </button>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ol>
            <div className="sr-g">
              <div>
                <b>
                  {pick.length
                    ? `고른 ${pick.length}개를 내 계획으로 가져와요`
                    : neo.length
                      ? '가져올 것을 골라 주세요'
                      : '모두 내 계획에 있어요'}
                </b>
                <p className="sm">
                  열리는 학기와 18학점 한도를 지켜 앞으로의 학기에 나눠 담아요. 다른 트랙 수업은 자유선택으로
                  들어가요
                </p>
              </div>
              <button className="bp" disabled={!pick.length} onClick={() => v.take(pick)}>
                계획 가져오기
              </button>
            </div>
          </div>
          <aside className="sr-a">
            {r.c ? (
              <div className="bx">
                <h2 className="h2">센터 상담</h2>
                <p className="sm">
                  이 경로가 나에게 맞는지 학생경력개발센터에서 상담할 수 있어요. 상담용 한 장은 포트폴리오에서
                  만들어요
                </p>
                <button
                  className="bt"
                  onClick={() => {
                    a.setState({
                      pm: 'ask',
                    });
                    a.visit('port');
                  }}
                >
                  상담용 한 장 만들기
                </button>
              </div>
            ) : !m ? (
              <form
                id="mn-f"
                className="bx sr-f"
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
              >
                <h2 className="h2">선배에게 물어보기</h2>
                <div className="tg-c" role="group" aria-label="무엇이 궁금한지 고르기">
                  {r.t.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={F.t === t}
                      onClick={() =>
                        setX({
                          t,
                        })
                      }
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="sr-sg">
                  {sug.map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      aria-pressed={F.q === x.q}
                      onClick={() =>
                        setX({
                          q: F.q === x.q ? '' : x.q,
                        })
                      }
                    >
                      {x.q}
                    </button>
                  ))}
                </div>
                <label>
                  <textarea
                    id="sr-q"
                    className="ip"
                    rows={3}
                    maxLength={400}
                    value={F.q}
                    aria-label="물어볼 것"
                    placeholder="위에서 고르거나 직접 적어요"
                    onChange={(e) =>
                      setX({
                        q: e.target.value,
                      })
                    }
                  />
                </label>
                <label className="sr-ck">
                  <input
                    id="sr-pl"
                    type="checkbox"
                    checked={F.pl}
                    onChange={(e) =>
                      setX({
                        pl: e.target.checked,
                      })
                    }
                  />
                  내 학기 계획도 보여주기
                </label>
                <button className="bp" type="submit" disabled={!F.q.trim()}>
                  물어보기
                </button>
                <p className="sm">이름과 연락처는 서로 보이지 않아요</p>
              </form>
            ) : (
              <div id="mn-f" className="bx sr-f">
                <h2 className="h2">나눈 이야기</h2>
                <p className="mn-pv">{((x) => (x.me ? '나: ' : '') + x.t)(mnLg(m).slice(-1)[0])}</p>
                <button className="bp" onClick={() => open(r.id, 1)}>
                  대화 이어 가기
                </button>
                <button
                  className="tg-t"
                  onClick={() =>
                    a.ask({
                      t: `${r.nm} 선배와 나눈 대화를 지울까요?`,
                      d: '내 기록에 남긴 이야기는 그대로 있어요',
                      ok: '지우기',
                      go: () => NAVI.talk.forget(m),
                    })
                  }
                >
                  대화 지우기
                </button>
              </div>
            )}
          </aside>
        </div>
        <p className="ft2">
          예시 화면. 선배, 회사, 과목 순서는 지어낸 것이고 실제 졸업생이나 회사와 관계없어요
        </p>
      </section>
    );
  }
  const pair = (pairKey as any)(...trs),
    rare = trs.length === 2 && !SNR.some((r) => !r.c && (pairKey as any)(...r.tr) === pair),
    FS = [
      ['near', '나와 닮은 순'],
      ['goal', '같은 목적지'],
      ['pair', '트랙 조합이 같은'],
      ['track', '한 트랙이 같은'],
      ['rare', '드문 조합'],
      ['move', '편입생'],
      ['ctr', '센터 추천'],
    ];
  const ok = {
      near: () => 1,
      goal: (r) => s.goal && (r.j === s.goal || J[r.j].split(' ').filter((t) => v.G.includes(t)).length > 1),
      pair: (r) => !r.c && trs.length === 2 && (pairKey as any)(...r.tr) === pair,
      track: (r) => r.same.length > 0,
      rare: (r) => (r.t || []).includes('드문 트랙 조합'),
      move: (r) => r.mv,
      ctr: (r) => r.c,
    }[f],
    l = list
      .filter(
        (r) => ok(r) && (!q.trim() || normC([r.org, r.j, r.jt, r.h, ...r.tr].join()).includes(normC(q))),
      )
      .sort((x, y) => y.v - x.v),
    half = list.filter((r) => !r.c && r.same.length).length;
  return (
    <section className="pad pg" aria-label="선배">
      <div className="ph">
        <div>
          <h1>선배</h1>
          <p>나와 닮은 길을 간 선배의 계획을 가져오고, 직접 물어봐요</p>
        </div>
        <button className="bt" onClick={v.pubGo}>{`내 계획 공개: ${s.pub}`}</button>
      </div>
      {men.length > 0 && (
        <div className="sr-my">
          <b>내 멘토링</b>
          {men.map((m) => {
            const r = SNR.find((x) => x.id === m.s);
            return (
              r && (
                <button key={m.s} onClick={() => open(m.s, 1)}>
                  {`${r.nm} 선배`}
                  <small>대화 이어 가기</small>
                </button>
              )
            );
          })}
        </div>
      )}
      <div className="tg-c">
        {FS.map(([k, n]) => (
          <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>
            {n}
          </button>
        ))}
      </div>
      <input
        id="sr-s"
        className="ip"
        type="search"
        aria-label="선배 찾기"
        placeholder="회사, 직업, 트랙으로 찾기"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <p
        className="ft2"
        style={{
          margin: 0,
        }}
      >
        예시 화면. 선배와 회사 이야기는 지어낸 것이고 실제 졸업생이나 회사와 관계없어요
      </p>
      {rare && /near|pair|track|rare/.test(f) && (
        <div className="sr-r">
          <div>
            <b>{`${trs.map(shortT).join(' + ')} 조합 선배는 아직 없어요`}</b>
            <p className="sm">
              {half
                ? `한 트랙이 같은 선배가 ${half}명 있어요. 양쪽 트랙에 한 명씩 물어보세요`
                : '트랙마다 선배에게 물어보거나 꿀수다의 트랙방에서 이야기해 보세요'}
            </p>
          </div>
          <div className="fx">
            {half > 0 && f !== 'track' && (
              <button className="bt" onClick={() => setF('track')}>
                한 트랙이 같은 선배
              </button>
            )}
            <button className="bt" onClick={() => v.room('p')}>
              트랙방 가기
            </button>
          </div>
        </div>
      )}
      {l.length ? (
        <ul className="sr-l">
          {(mobOn() && !all9 ? l.slice(0, 5) : l).map((r) => (
            <SeniorCard
              key={r.id}
              dk={dk}
              d={r.c ? '이 길에서 쌓는 역량' : '선배가 쌓은 역량'}
              l={abil(r)}
              pic={
                <FlyPic
                  b={v.wing(
                    r,
                    SNR.findIndex((x) => x.id === r.id),
                  )}
                  w={190}
                />
              }
            >
              <div className="sc-r">{ring(r.v)}</div>
              {(r.bd || r.c) && <span className="sr-b">{r.c ? '센터 추천' : r.bd}</span>}
              {work(r)}
              <div className="sr-e">
                <div>
                  <h2>
                    <button onClick={() => open(r.id)}>{r.h}</button>
                  </h2>
                  <p className="sm">{r.tr.join(' · ')}</p>
                </div>
                <span className="go" aria-hidden>
                  {r.c ? '계획 보기' : '계획 보고 물어보기'}
                  {tgI(ARR, 16)}
                </span>
              </div>
            </SeniorCard>
          ))}
        </ul>
      ) : (
        <p
          className="sm"
          style={{
            padding: '24px 0',
          }}
        >
          {trs.length < 2 && f === 'pair'
            ? '트랙을 두 개 정하면 같은 조합의 선배를 볼 수 있어요'
            : !s.goal && f === 'goal'
              ? '목적지를 정하면 같은 곳으로 간 선배를 볼 수 있어요'
              : '맞는 선배가 아직 없어요. 다른 조건으로 찾아보세요'}
        </p>
      )}
      {mobOn() && !all9 && l.length > 5 && (
        <button className="mm9" onClick={() => setAll(true)}>
          {`${l.length - 5}개 더 보기`}
          {svg9('M6 9l6 6 6-6')}
        </button>
      )}
      <p className="nt">나와 닮음은 해 본 일의 비율, 맡은 일, 트랙을 견줘 셈했어요. 합격 가능성이 아니에요</p>
    </section>
  );
};

// 꿀수다. 방 열쇠: p 트랙방, x 드문 조합, f 트랙 고민, m 편입생, c:과목 수업방
export const Lounge = ({ v }: any) => {
  const a = v.app,
    s = a.state,
    trs = [s.tr1, s.tr2].filter(Boolean),
    pk = (pairKey as any)(...trs),
    mem = NAVI.talk.people('p:' + pk),
    y1 = Number(s.gr) === 1;
  const [kd, setKd] = React.useState('talk'),
    [tx, setTx] = React.useState(''),
    [ask, setAsk] = React.useState(false),
    [plus, setPlus] = React.useState(false),
    [act1, setAct] = React.useState(''),
    [ic, setIc] = React.useState(ICAT[0]),
    [re, setRe] = React.useState(''),
    [gt, setGt] = React.useState(''),
    [fq, setFq] = React.useState(''),
    end = React.useRef(null),
    [nInfo, setInfo] = React.useState(false),
    [far, setFar] = React.useState(0),
    stay = React.useRef(true);
  const pr = NAVI.talk.mine();
  const cs = v.courses,
    extra = [
      ...new Set([
        ...(s.rmj || []),
        ...Object.keys(pr)
          .filter((k) => k.startsWith('c:'))
          .map((k) => k.slice(2)),
      ]),
    ]
      .filter((n) => !cs.some((c) => c.n === n))
      .map((n) => ({
        n,
        g: 'join',
        y: '관심 있어요',
      })),
    all = [...cs, ...extra];
  const base = [
    !y1 &&
      trs.length === 2 && {
        k: 'p',
        n: trs.map(shortT).join(' + '),
        d: `${mem ? mem + '명, ' : ''}트랙 조합이 같은 사람만`,
      },
    !y1 &&
      trs.length === 1 && {
        k: 'p',
        n: shortT(trs[0]),
        d: '이 트랙을 고른 사람만',
      },
    (y1 || !trs.length) && {
      k: 'f',
      n: '트랙 고민방',
      d: y1 ? '트랙방은 2학년부터 열려요' : '트랙을 정하면 트랙방이 열려요',
    },
    s.ut !== 'new' && {
      k: 'm',
      n: '편입생 모임방',
      d: '편입하고 적응하는 이야기',
    },
  ].filter(Boolean);
  const [wide, setWide] = React.useState(innerWidth > 900);
  React.useEffect(() => {
    const f = () => setWide(innerWidth > 900);
    addEventListener('resize', f);
    return () => removeEventListener('resize', f);
  }, []);
  const inR = (k) => !!pr[k] && typeof pr[k] === 'object';
  const rm = s.rm && (s.rm.startsWith('c:') || base.some((b) => b.k === s.rm)) ? s.rm : wide ? base[0].k : '',
    isC = rm.startsWith('c:'),
    cname = isC ? rm.slice(2) : '',
    co =
      all.find((c) => c.n === cname) ||
      (isC
        ? {
            n: cname,
            g: 'join',
            y: '관심 있어요',
          }
        : null),
    room = isC
      ? {
          n: cname,
          d: '',
        }
      : base.find((b) => b.k === rm),
    go = (k) => {
      a.setState({
        rm: k,
      });
      setKd('talk');
      setTx('');
      setRe('');
      setAct('');
      setPlus(false);
      setAsk(!!k && !inR(k === 'p' ? 'p:' + pk : k));
    },
    key = rm === 'p' ? 'p:' + pk : rm;
  // 분반과 교수님은 내 시간표에서 서버가 채운다. 학생은 익명과 이름만 고른다
  const rd = NAVI.talk.room(key, s.nm),
    joined = inR(key),
    me = { anon: !joined || pr[key].anon, nick: (joined && pr[key].nick) || rd.nick || nickOf(s.nm + key) },
    mine = isC ? [cname, ...rd.tags] : rd.tags,
    leave = () =>
      a.ask({
        t: `${room.n} 방에서 나갈까요?`,
        d: '다시 들어올 때 익명과 이름을 새로 고를 수 있어요',
        ok: '나가기',
        go: () => {
          NAVI.talk.leave(key);
          setAsk(false);
        },
      }),
    join = async (anon) => {
      if (!(await NAVI.talk.join(key, anon))) return;
      setAsk(false);
      stay.current = true;
      setTimeout(down, 60);
      setTimeout(() => {
        const q = document.getElementById('lg-t');
        if (q) q.focus({ preventScroll: true });
      }, 80);
    };
  // 카톡처럼 답글도 따로 한 줄로 놓고, 무엇에 답했는지는 말풍선 안에 보여 준다
  const nameOf9 = (m) => m.tag[m.tag.length - 1],
    flat = rd.flat,
    info = rd.info,
    took = rd.took;
  const ty = rd.typing && { w: rd.typing },
    nLive = flat.length,
    busy = React.useRef(false);
  React.useEffect(() => {
    NAVI.talk.watch(key);
    return () => NAVI.talk.watch('');
  }, [key]);
  const down = () => {
    const e = end.current;
    if (e) e.scrollTop = e.scrollHeight;
    stay.current = true;
    setFar(0);
  };
  React.useEffect(() => {
    setInfo(false);
    setTimeout(down, 30);
  }, [rm]);
  React.useEffect(() => {
    if (stay.current) setTimeout(down, 30);
    else setFar((x) => x + 1);
  }, [nLive]);
  React.useEffect(() => {
    if (stay.current && ty) setTimeout(down, 30);
  }, [!!ty]);
  const post = async (e) => {
    e.preventDefault();
    const t = tx.trim();
    if (!t || busy.current) return;
    if (TEL.test(t)) return a.say('전화번호나 링크로 연락처를 올릴 수 없어요');
    const k = re ? 'talk' : kd,
      plan = k === 'plan' ? NAVI.talk.plan(v.myPlan) : null;
    if (plan && !plan.items.length) return a.say('다음 학기 계획에 수업이나 활동을 먼저 담아 주세요');
    busy.current = true;
    stay.current = true;
    const ok = await NAVI.talk.say(key, {
      body: t,
      kind: k,
      ...(re ? { replyTo: re } : {}),
      ...(k === 'info' ? { category: ic } : {}),
      ...(plan ? { plan } : {}),
    });
    busy.current = false;
    if (!ok) return;
    setTx('');
    setRe('');
    setKd('talk');
    setPlus(false);
    if (k === 'info') {
      setInfo(true);
      a.say('수업 정보에 올렸어요');
    }
  };
  const del = (m) =>
      a.ask({
        t: '이 메시지를 지울까요?',
        d: '다른 사람에게도 안 보이게 돼요',
        ok: '지우기',
        go: () => NAVI.talk.drop(key, m),
      }),
    rep = (m) =>
      a.ask({
        t: '이 메시지를 신고할까요?',
        d: '신고하면 나에게는 더 이상 보이지 않아요',
        ok: '신고하기',
        go: () => NAVI.talk.report(key, m),
      });
  // 프로필을 누르면 친구 추가 창이 뜬다
  const prof = (m) => {
    const full = nameOf9(m),
      n = full.replace('(익명)', '');
    a.setState({
      prf: {
        id: m.id,
        friend: m.friend,
        asked: m.asked,
        n,
        full,
        d: [isC ? cname : room.n, subOf(m)].filter(Boolean).join(' · '),
        me: joined ? (me.anon ? me.nick + '(익명)' : s.nm) : '',
      },
    });
  };
  const subOf = (m) =>
      isC
        ? m.tag.slice(0, -1).join(' ')
        : m.tag
            .slice(0, -1)
            .join(' · ')
            .replace(/ · 2트랙.*$/, ''),
    like = (m) => NAVI.talk.like(key, m),
    nLike = (m) => m.n || 0,
    drop9 = (
      <svg width={13} height={15} viewBox="0 0 14 16" aria-hidden>
        <path
          d="M7 1c3 4 5.500 6.500 5.500 9.300A5.300 5.300 0 0 1 7 15.500a5.300 5.300 0 0 1-5.500-5.200C1.500 7.500 4 5 7 1z"
          fill="currentColor"
        />
      </svg>
    ),
    focusT = () =>
      setTimeout(() => {
        const q = document.getElementById('lg-t');
        if (q) q.focus();
      }, 30);
  const lastOf = (k) => {
      const l = (pr[k] || {}).last;
      return l && `${String(l.author).replace('(익명)', '')}: ${l.body}`;
    },
    li = (c) => {
      const k = c.k === 'p' ? 'p:' + pk : c.k,
        my = inR(k),
        un = my ? pr[k].unread || 0 : 0,
        l = my && lastOf(k),
        cl = c.k.startsWith('c:');
      return (
        <button
          key={c.k}
          className={'lg-r' + (un ? ' un' : '') + (my ? ' my' : '')}
          aria-current={c.k === rm ? 'true' : undefined}
          onClick={() => go(c.k)}
        >
          <i aria-hidden>
            {tgI(
              cl
                ? 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11'
                : 'M12 21v-8M12 13 5 5M12 13l7-8',
              20,
            )}
          </i>
          <span className="lg-n9">
            <b>{c.n}</b>
            <span>{l || c.d}</span>
          </span>
          {un > 0 ? <em aria-label={`새 이야기 ${un}개`}>{un}</em> : c.m ? <small>{c.m + '명'}</small> : null}
        </button>
      );
    },
    q9 = fq.trim() ? normC(fq) : '',
    cl9 = all.map((c) => ({
      k: 'c:' + c.n,
      n: c.n,
      m: roomN(c.n),
      g: c.g,
      y: c.y || '수강 중',
      d: c.g === 'now' ? '지금 듣고 있어요' : c.y,
    })),
    mine9 = cl9.filter((c) => inR(c.k)),
    gl = [
      ['now', '이번 학기'],
      ['past', '들은 수업'],
      ['next', '다음 학기'],
      ['join', '찾은 방'],
    ]
      .map(([g, t]) => [g, t, cl9.filter((c) => c.g === g)])
      .filter((x) => x[2].length),
    gcur = gl.find((x) => x[0] === gt) || gl[0],
    terms = gcur ? [...new Set((gcur[2] as any).map((c) => c.y))] : [];
  const kinds = isC ? ['talk', 'ask', ...(took ? ['info'] : [])] : ['talk', 'ask', 'crew', 'plan'],
    tgt = flat.find((m) => m.id === re),
    hits = fq.trim()
      ? v.catalog.filter((n) => normC(n).includes(normC(fq)) && !all.some((c) => c.n === n)).slice(0, 5)
      : [];
  const hot = NAVI.talk.hot(rm ? key : '');
  const PH = {
    talk: '편하게 이야기해요',
    ask: isC ? '들었던 사람에게도 보여요. 무엇이 궁금한가요?' : '무엇이 궁금한가요?',
    info: '시험 방식, 과제, 공부 방법을 알려 주세요',
    crew: '무엇을 같이 할지, 몇 명을 찾는지 적어요',
    plan: '내 다음 학기 계획이 같이 올라가요. 한마디 적어요',
  };
  return (
    <section className="pad pg lg-p" aria-label="꿀수다">
      <div className={'ph' + (rm && !wide ? ' lg-hide' : '')}>
        <div>
          <h1>꿀수다</h1>
          <p>비슷한 나비들과 달콤한 꿀수다를 떨어 보세요!</p>
        </div>
        {hot && (
          <button key={hot.m.id} className="lg-hot" onClick={() => go(hot.k)}>
            <i />
            <b>방금 올라왔어요</b>
            <span>{hot.m.t}</span>
          </button>
        )}
      </div>
      <div className="lg">
        {(!rm || wide) && (
          <nav className="lg-l" aria-label="방 고르기">
            <div className="lg-f9">
              {tgI('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4.500 4.500', 18)}
              <input
                id="lg-f"
                className="ip"
                type="search"
                aria-label="수업방 찾기"
                placeholder="수업방 찾기"
                value={fq}
                onChange={(e) => setFq(e.target.value)}
              />
            </div>
            <div className="lg-sc">
              {q9 ? (
                <>
                  {cl9.filter((c) => normC(c.n).includes(q9)).map(li)}
                  {hits.map((n) => (
                    <button
                      key={n}
                      className="lg-r"
                      onClick={() => {
                        a.setState({
                          rmj: [...(s.rmj || []), n],
                          rm: 'c:' + n,
                        });
                        setFq('');
                      }}
                    >
                      <i aria-hidden>{tgI('M12 5v14M5 12h14', 20)}</i>
                      <span className="lg-n9">
                        <b>{n}</b>
                        <span>미리 물어보러 가기</span>
                      </span>
                    </button>
                  ))}
                  {!hits.length && !cl9.some((c) => normC(c.n).includes(q9)) && (
                    <p className="sm">찾는 수업방이 없어요</p>
                  )}
                </>
              ) : (
                <>
                  <h2>트랙방</h2>
                  {base.map(li)}
                  {mine9.length > 0 && (
                    <>
                      <h2>참여한 수업방</h2>
                      {mine9.map(li)}
                    </>
                  )}
                  <h2>수업방</h2>
                  {gl.length > 1 && (
                    <div className="lg-g9" role="group" aria-label="언제 듣는 수업인지 고르기">
                      {gl.map(([g, t, l]) => (
                        <button key={g as any} aria-pressed={gcur[0] === g} onClick={() => setGt(g as any)}>
                          {t as any}
                          <small>{l.length}</small>
                        </button>
                      ))}
                    </div>
                  )}
                  {terms.map((y) => {
                    const l = (gcur[2] as any).filter((c) => c.y === y && !inR(c.k));
                    return (
                      l.length > 0 && (
                        <React.Fragment key={y as any}>
                          {terms.length > 1 && <h3>{y as any}</h3>}
                          {l.map((c) =>
                            li({
                              ...c,
                              d:
                                [c.m ? c.m + '명' : '', c.g === 'next' ? '미리 물어보기' : '']
                                  .filter(Boolean)
                                  .join(' · ') || '첫 이야기를 남겨 보세요',
                              m: 0,
                            }),
                          )}
                        </React.Fragment>
                      )
                    );
                  })}
                  {!all.length && <p className="sm">학기 계획에 수업을 담으면 방이 생겨요</p>}
                </>
              )}
            </div>
          </nav>
        )}
        {room && (
          <div className="lg-m">
            <header>
              {!wide && (
                <button className="nb-i" aria-label="방 목록" onClick={() => go('')}>
                  {tgI(BCK, 22)}
                </button>
              )}
              <div>
                <h2>{room.n}</h2>
                <p className="lg-on">
                  <span className="lg-st">
                    {[...new Set(flat.filter((m) => !m.sys && !m.me).map(nameOf9))].slice(-4).map((n) => (
                      <FlyI key={n} n={n} z={24} />
                    ))}
                  </span>
                  <i />
                  <b>{rd.here ? `${rd.here}명이 지금 보고 있어요` : '지금은 조용해요'}</b>
                  <span>{rd.people ? `모두 ${rd.people}명` : ''}</span>
                </p>
              </div>
              {joined && (
                <button className="gh" onClick={leave}>
                  나가기
                </button>
              )}
            </header>
            <div
              className="lg-b"
              ref={end}
              onScroll={(e) => {
                const q = e.currentTarget;
                stay.current = q.scrollHeight - q.scrollTop - q.clientHeight < 90;
                if (stay.current && far) setFar(0);
              }}
            >
              {isC && info.length > 0 && (
                <section className="lg-i">
                  <button className="lg-ih" aria-expanded={nInfo} onClick={() => setInfo(!nInfo)}>
                    <b>{`들었던 사람이 알려 준 수업 정보 ${info.length}개`}</b>
                    <span>{nInfo ? '접기' : '보기'}</span>
                  </button>
                  {nInfo && (
                    <ul>
                      {ICAT.flatMap((c) => info.filter((m) => m.c === c)).map((m) => {
                        const on = m.on;
                        return (
                          <li key={m.id}>
                            <b>{m.c}</b>
                            <div>
                              <p>{m.t}</p>
                              <small>{[m.y || '이번 학기', ...m.tags].join(' · ')}</small>
                            </div>
                            {m.me ? (
                              <button onClick={() => del(m)}>지우기</button>
                            ) : (
                              <button
                                aria-pressed={on}
                                disabled={!joined}
                                onClick={() => like(m)}
                              >{`맞아요 ${m.n}`}</button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              )}
              {flat.map((m, i) => {
                const p = flat[i - 1],
                  nx = flat[i + 1],
                  who9 = (x) => (x.me ? 'me' : nameOf9(x)),
                  nd = !p || p.day !== m.day,
                  day = nd && (
                    <p className="kt-d">
                      <span>{m.day}</span>
                    </p>
                  );
                if (m.sys)
                  return (
                    <React.Fragment key={m.id}>
                      {day}
                      <p className="kt-d">
                        <span>{m.t}</span>
                      </p>
                    </React.Fragment>
                  );
                const cont = !nd && !p.sys && who9(p) === who9(m) && !m.q,
                  last = !nx || nx.sys || nx.day !== m.day || who9(nx) !== who9(m) || nx.at !== m.at || nx.q,
                  n = nLike(m),
                  on = m.on,
                  op = act1 === m.id;
                return (
                  <React.Fragment key={m.id}>
                    {day}
                    <article
                      className={'kt' + (m.me ? ' me' : '') + (cont ? ' ct' : '') + (m.live ? ' new' : '')}
                    >
                      {!m.me &&
                        (cont ? (
                          <span className="kt-s" />
                        ) : (
                          <button
                            className="kt-f"
                            aria-label={`${nameOf9(m)} 프로필 보기`}
                            onClick={() => prof(m)}
                          >
                            <FlyI n={nameOf9(m)} z={38} />
                          </button>
                        ))}
                      <div className="kt-m">
                        {!m.me && !cont && (
                          <p className="kt-n">
                            <b>{nameOf9(m)}</b>
                            <span>{subOf(m)}</span>
                            {m.y && <em>{/예정|관심/.test(m.y) ? m.y : m.y + ' 수강'}</em>}
                          </p>
                        )}
                        <div className="kt-l">
                          <div className="kt-b">
                            {m.q && (
                              <div className="kt-q">
                                <b>{`${m.q.n}에게 답장`}</b>
                                <span>{m.q.t}</span>
                              </div>
                            )}
                            <p>
                              {m.k && m.k !== 'talk' && <strong>{RKIND[m.k]}</strong>}
                              {m.t}
                            </p>
                            {m.pl && m.pl.l.length > 0 && (
                              <div className="kt-p">
                                <b>{m.pl.n}</b>
                                <p>{m.pl.l.join(', ')}</p>
                                {!m.me && (
                                  <button onClick={() => v.take(m.pl.l)}>내 계획으로 가져오기</button>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="kt-t">
                            {joined && (
                              <button
                                aria-label="답장, 달콤해요 더 보기"
                                aria-expanded={op}
                                onClick={() => setAct(op ? '' : m.id)}
                              >
                                ⋯
                              </button>
                            )}
                            {last && <time>{m.at}</time>}
                          </div>
                        </div>
                        {n > 0 && !op && (
                          <button
                            className="kt-h"
                            aria-pressed={on}
                            disabled={!!m.me || !joined}
                            aria-label={`달콤해요 ${n}`}
                            onClick={() => like(m)}
                          >
                            {drop9}
                            {n}
                          </button>
                        )}
                        {op && (
                          <div className="kt-a">
                            <button
                              onClick={() => {
                                setRe(m.id);
                                setAct('');
                                focusT();
                              }}
                            >
                              답장
                            </button>
                            {!m.me && (
                              <button
                                aria-pressed={on}
                                onClick={() => {
                                  like(m);
                                  setAct('');
                                }}
                              >
                                {on ? '달콤해요 취소' : '달콤해요'}
                              </button>
                            )}
                            {m.me ? (
                              !m.fix && (
                                <button
                                  onClick={() => {
                                    setAct('');
                                    del(m);
                                  }}
                                >
                                  지우기
                                </button>
                              )
                            ) : (
                              <button
                                onClick={() => {
                                  setAct('');
                                  rep(m);
                                }}
                              >
                                신고
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  </React.Fragment>
                );
              })}
              {ty && (
                <div className="lg-ty" role="status">
                  <FlyI n={ty.w + '(익명)'} z={28} />
                  <span>
                    <i />
                    <i />
                    <i />
                  </span>
                  {`${ty.w} 나비가 쓰는 중`}
                </div>
              )}
              {!flat.length && <p className="lg-e">아직 조용해요. 첫 이야기를 남겨 보세요</p>}
            </div>
            {far > 0 && <button className="lg-dn" onClick={down}>{`새 이야기 ${far}개 보기`}</button>}
            {!joined ? (
              <div className="lg-w kt-j">
                {ask ? (
                  <>
                    <b>어떻게 참여할까요?</b>
                    <div className="kt-o">
                      {[
                        [true, '익명으로', me.nick + '(익명)'],
                        [false, '이름으로', s.nm],
                      ].map(([k, n, d]) => (
                        <button key={n} onClick={() => join(k)}>
                          <FlyI n={d} z={40} />
                          <span>
                            <b>{n}</b>
                            <small>{d}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <button className="bp" onClick={() => setAsk(true)}>
                    참여하기
                  </button>
                )}
                <p className="lg-u">{`${isC && mine.length > 1 ? mine.slice(1).join(', ') + '은' : isC ? '수업 정보는' : '학년과 트랙은'} 내 기록에서 자동으로 보여요`}</p>
              </div>
            ) : (
              <form className="lg-w" onSubmit={post}>
                {tgt && (
                  <div className="lg-to">
                    <span>{`${tgt.me ? '나' : nameOf9(tgt)}에게 답장: ${tgt.t.slice(0, 34)}${tgt.t.length > 34 ? '…' : ''}`}</span>
                    <button type="button" onClick={() => setRe('')}>
                      취소
                    </button>
                  </div>
                )}
                {!tgt && kd !== 'talk' && (
                  <div className="lg-to">
                    <span>{`${RKIND[kd]} 올리는 중`}</span>
                    <button type="button" onClick={() => setKd('talk')}>
                      취소
                    </button>
                  </div>
                )}
                {kd === 'info' && !tgt && (
                  <div className="tg-c sm2" role="group" aria-label="어떤 정보">
                    {ICAT.map((c) => (
                      <button key={c} type="button" aria-pressed={ic === c} onClick={() => setIc(c)}>
                        {c}
                      </button>
                    ))}
                  </div>
                )}
                {plus && (
                  <div className="tg-c" role="group" aria-label="무엇을 올릴까요">
                    {kinds
                      .filter((k) => k !== 'talk')
                      .map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setKd(k);
                            setRe('');
                            setPlus(false);
                            focusT();
                          }}
                        >
                          {RKIND[k]}
                        </button>
                      ))}
                  </div>
                )}
                <div className="tg-s">
                  <button
                    type="button"
                    className="kt-x"
                    aria-label="질문, 모집, 계획 올리기"
                    aria-expanded={plus}
                    onClick={() => setPlus(!plus)}
                  >
                    {tgI('M12 5v14M5 12h14', 24)}
                  </button>
                  <textarea
                    id="lg-t"
                    className="ip"
                    rows={1}
                    maxLength={500}
                    aria-label="메시지 입력"
                    value={tx}
                    placeholder={tgt ? '답장을 적어요' : kd === 'talk' ? '메시지 입력' : PH[kd]}
                    onChange={(e) => {
                      setTx(e.target.value);
                      NAVI.talk.typing(key);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) post(e);
                    }}
                  />
                  <button className="bp" type="submit" disabled={!tx.trim()} aria-label="보내기">
                    {tgI(SND, 20)}
                  </button>
                </div>
                <p className="lg-u">{`${isC ? '시험 문제와 답은 올리지 않아요. ' : ''}${NAVI.talk.example() ? '예시 나비의 답은 자동으로 와요. ' : ''}신고가 모이면 글이 가려져요`}</p>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
