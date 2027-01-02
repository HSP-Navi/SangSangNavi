import * as React from 'react';
import { C, CERT, CJ, J, W, josa, putC } from '../../mock/data';
import { MWAY, MWHEN, SNC, SNR } from '../../mock/people-data';
import { badSay, badWord, roadById } from '../../lib/adminOps';
import { svg9 } from '../map/MapHome';
import { recActs, recPut, recSem } from '../plan/recommend';
import { clkOf } from './Friend';
import { BCK, SND, TEL, shortT, tgI, wingSvg } from './Together';

// ===== 멘토링 대화 =====
// 선배의 답은 서버가 없어서 예시다. 답은 그 선배의 예시 자료(들은 순서, 한마디, 하는 일)에서만 만든다
const mnAct = (n) => (C[n] ? !C[n].c : !SNC[n]),
  mnOf = (r) =>
    r.p.flatMap(([t, l]) =>
      l.map((n) => ({
        t,
        n,
      })),
    ),
  mnL = (l, k = 3) => l.slice(0, k).join(', '),
  und = (w, a, b) => w + josa(w, a, b);
// 내 계획에 아직 없고 앞으로 담을 수 있는 것만
const mnCan = (app, l) => {
  const own = new Set(app.state.rows.flat().map((x) => x.n));
  return [...new Set(l)]
    .filter((n) => C[n as any] && !own.has(n) && C[n as any].cat !== '다른 트랙' && app.slot(n) >= 0)
    .slice(0, 2);
};
export const mnBank = (app, r) => {
  const s = app.state,
    all = mnOf(r),
    acts = all.filter((q) => mnAct(q.n)),
    cls = all.filter((q) => !mnAct(q.n)),
    G = s.goal ? J[s.goal].split(' ') : [],
    did = new Set(s.rows.flat().flatMap((x) => x.did)),
    lack = G.find((t) => !did.has(t)),
    t1 = shortT(r.tr[0]),
    t2 = shortT(r.tr[1]),
    job = r.jt || r.j,
    vac = app.ST.findIndex((v, i) => i > app.nowI && v.vac && !v.lv),
    ct = (CJ[r.j] || '')
      .split(' ')
      .filter(Boolean)
      .map((q) => CERT[q.replace('!', '')])
      .filter(Boolean),
    con = all.filter((q) => /공모전/.test(q.n)),
    lk =
      lack &&
      Object.values(C)
        .filter((c) => c.ts.includes(lack) && c.cat !== '다른 트랙')
        .map((c) => c.n),
    last = cls.slice(-2).map((q) => q.n);
  return [
    {
      id: 'vac',
      re: /방학|여름|겨울|시간을 어떻게|시간 관리/,
      q: '방학은 어떻게 보냈어요?',
      a: [
        [
          acts.length
            ? `저는 학기 중에 못 하는 것을 하나만 골라서 했어요. ${acts[0].t} 무렵에는 ${und(acts[0].n, '을', '를')} 했고요`
            : '저는 방학마다 하나만 정해서 했어요',
          '여러 개를 벌이는 것보다 끝까지 해낸 하나가 남더라고요',
        ],
        [
          vac >= 0
            ? `${app.ST[vac].f}이라면 앞 절반은 하나를 끝내고, 뒤 절반은 다음 학기 수업을 미리 보는 순서를 권해요`
            : '앞 절반은 하나를 끝내고, 뒤 절반은 쉬면서 정리하는 순서를 권해요',
          '학기 계획에 비어 있는 방학이 있으면 이런 것부터 추가해 봐요',
        ],
      ],
      c: [
        acts.map((q) => q.n),
        vac >= 0
          ? recActs(app, vac)
              .slice(0, 2)
              .map((q) => q.c.n)
          : [],
      ],
    },
    {
      id: 'order',
      t: '수업 듣는 순서',
      re: /수업|과목|순서|수강|학기/,
      q: '수업은 어떤 순서로 들었어요?',
      a: [
        [
          `${r.p
            .slice(0, 3)
            .map(([t, l]) => `${t}에 ${l.filter((n) => !mnAct(n))[0] || l[0]}`)
            .join(', ')} 순서로 들었어요`,
          '기초를 먼저 들어 두면 뒤의 프로젝트 수업이 훨씬 편해요',
        ],
        [
          last.length
            ? `고학년에는 ${und(mnL(last), '을', '를')} 들었어요. 앞에서 배운 걸 모아서 결과물로 만드는 수업이에요`
            : '고학년에는 결과물을 만드는 수업을 골랐어요',
        ],
      ],
      c: [
        cls.map((q) => q.n),
        cls
          .slice()
          .reverse()
          .map((q) => q.n),
      ],
    },
    {
      id: 'prep',
      t: '취업 준비',
      re: /취업|면접|자소서|자기소개서|입사|회사|스펙/,
      q: '취업 준비는 무엇부터 했어요?',
      a: [
        [r.say, `그래서 ${r.org}에 지원할 때도 학교에서 경험한 일을 그대로 이야기했어요`],
        [
          '지원할 곳의 일을 먼저 적고, 그 옆에 내가 경험한 일을 하나씩 붙여 봤어요. 비는 칸이 다음에 할 일이에요',
        ],
      ],
      c: [[], lk || []],
    },
    {
      id: 'job',
      re: /하루|하는 일|업무|직무|일은 어때|직장/,
      q: '지금은 어떤 일을 해요?',
      a: [
        [
          `${r.jd}. ${r.tm}에서 일하고 있어요`,
          `학교에서 경험한 일 가운데 ${mnL(
            r.w.slice(0, 2).map((t) => W[t][1]),
            2,
          )} 경험을 가장 많이 써요`,
        ],
      ],
    },
    {
      id: 'track',
      t: '트랙 선택',
      t2: '드문 트랙 조합',
      re: /트랙|전공|조합/,
      q: `${t1}, ${t2} 조합은 어땠어요?`,
      a: [
        [
          `${und(t1, '과', '와')} ${und(t2, '을', '를')} 같이 들으니 같은 주제를 두 가지 방식으로 볼 수 있었어요`,
          '이 조합을 고른 이유를 한 문장으로 말할 수 있으면 면접에서 설명하기 쉬워요',
        ],
        [
          '트랙을 바꿀까 고민되면 지금까지 들은 전공이 어떻게 되는지부터 확인해 봐요. 다른 길 비교에서 볼 수 있어요',
        ],
      ],
    },
    {
      id: 'contest',
      t: '공모전',
      re: /공모전|대회|입상|수상/,
      q: '공모전은 어떻게 준비했어요?',
      a: [
        [
          con.length
            ? `저는 ${con[0].t}에 ${und(con[0].n, '을', '를')} 나갔어요. 그 학기에 듣던 수업 주제를 그대로 가져갔고요`
            : '저는 듣던 수업의 과제를 다듬어서 냈어요',
          '처음이라면 상보다 끝까지 내 보는 걸 목표로 잡아요. 맡은 일을 적어 두면 포트폴리오가 돼요',
        ],
      ],
      c: [
        [
          ...con.map((q) => q.n),
          ...Object.values(C)
            .filter((c) => /공모전/.test(c.n))
            .map((c) => c.n),
        ],
      ],
    },
    {
      id: 'cert',
      t: '자격증',
      re: /자격증|시험|토익|어학/,
      q: '자격증은 꼭 있어야 해요?',
      a: [
        [
          ct.length
            ? `${job} 쪽이라면 ${und(ct[0][0], '을', '를')} 먼저 봐요. ${ct[0][1]}이에요`
            : `${job} 쪽은 꼭 있어야 하는 자격증은 없었어요. 결과물이 더 중요했어요`,
          '시험 날짜가 정해져 있어서 방학 시작 전에 접수일부터 확인하면 좋아요',
        ],
      ],
      c: [['자격증 준비']],
    },
    {
      id: 'pf',
      t: '포트폴리오',
      re: /포트폴리오|포폴|결과물|정리/,
      q: '포트폴리오에는 무엇을 넣었어요?',
      a: [
        [
          last.length
            ? `${last[0]}에서 만든 결과물을 맨 앞에 뒀어요. 무엇을 만들었는지보다 내가 맡은 일을 먼저 적었고요`
            : '대표 활동 두세 개만 골라서 내가 맡은 일을 먼저 적었어요',
          '학기가 끝날 때마다 한 줄씩 적어 두면 나중에 하루 만에 만들 수 있어요',
        ],
      ],
    },
    {
      id: 'grad',
      t: '대학원',
      re: /대학원|석사|연구/,
      q: '대학원은 언제부터 생각했어요?',
      a: [
        [
          '3학년 때 관심 있는 주제가 생기고 나서 생각했어요. 교수님께 먼저 여쭤보는 게 가장 빨랐어요',
          '자격이나 입학 조건은 학교마다 달라서 꼭 직접 확인해야 해요',
        ],
      ],
    },
    {
      id: 'change',
      t: '진로 바꾸기',
      re: /진로|바꾸|바꿀|모르겠|방향/,
      q: '진로를 바꿔도 괜찮을까요?',
      a: [
        [
          '괜찮아요. 경험한 일은 그대로 남거든요. 저도 처음에 생각한 길 그대로 오지는 않았어요',
          '바꾸기 전에 지금 길과 새 길에서 겹치는 일이 몇 개인지 세어 봐요',
        ],
      ],
    },
    {
      id: 'move',
      t: '편입 적응',
      re: /편입/,
      q: '편입하고 첫 학기는 어땠어요?',
      a: [
        [
          '인정받은 학점부터 확인하고, 남은 전공필수를 학기마다 나눠 적었어요. 그것만 해도 마음이 편해졌어요',
          '첫 학기에는 수업을 꽉 채우지 않는 걸 권해요',
        ],
      ],
    },
    ...(lack
      ? [
          {
            id: 'lack',
            re: /못 해|경험이 없|해 볼 만한/,
            q: `‘${W[lack][1]}’ 일은 어디서 해 볼 수 있어요?`,
            a: [
              [
                `‘${W[lack][1]}’ 일은 작은 활동에서 먼저 해 보는 게 좋아요. 역할을 정할 때 먼저 맡겠다고 말해 봐요`,
              ],
            ],
            c: [lk],
          },
        ]
      : []),
    {
      id: 'hard',
      re: /힘들|어려|고민|걱정|불안|지치|막막/,
      q: '가장 힘들었던 때는 언제예요?',
      a: [
        [
          '과제와 활동이 한꺼번에 몰린 학기가 가장 힘들었어요. 그 뒤로는 바쁜 학기에는 활동을 하나로 줄였어요',
          '지금 가장 부담되는 것 하나만 알려 주면 같이 줄여 볼게요',
        ],
        ['그럴 수 있어요. 이번 주에 할 일을 하나만 정하고, 나머지는 다음 학기 칸으로 옮겨 봐요'],
      ],
    },
  ]
    .filter((q) => q.id !== 'move' || r.mv)
    .filter((q) => q.id !== 'grad' || (r.t || []).includes('대학원'));
};
// 예전 저장 모양도 함께 읽는다
export const mnLg = (m) =>
  m.lg || [
    {
      me: 1,
      t: m.q,
    },
    ...(m.st === 'wait'
      ? []
      : [
          {
            t: `안녕하세요! 질문 잘 읽었어요. ${m.t} 이야기부터 해 볼게요`,
          },
        ]),
    ...(m.l || []).map((t) => ({
      me: 1,
      t,
    })),
  ];
const mnReply = (app, r, m) => {
  const lg = mnLg(m),
    last = lg[lg.length - 1],
    bank = mnBank(app, r),
    first = !lg.some((x) => !x.me),
    s = app.state,
    out = [];
  if (first)
    out.push({
      t: `안녕하세요, ${r.nm.replace('OO', '')} 선배예요. ${m.pl ? `보내 준 계획 봤어요. ${s.goal ? `${und(s.goal, '을', '를')} 목표로 하고 있네요` : '아직 목적지를 찾는 중이네요'}` : '물어봐 줘서 고마워요'}`,
      hi: 1,
    });
  if (last.w)
    return [
      ...out,
      {
        t: `좋아요, ${last.w}에 만나요. 그 전에 물어볼 것을 세 개만 적어 오면 시간을 알차게 쓸 수 있어요`,
        hi: 1,
      },
    ];
  if (last.plan) {
    const i = app.ST.findIndex((v, k) => k > app.nowI && !v.vac && !v.lv),
      q = i > 0 && recSem(app, i)[0];
    return [
      ...out,
      {
        t: q
          ? `계획 잘 봤어요. ${app.ST[i].f}에는 ${und(q.c.n, '을', '를')} 먼저 챙기면 좋겠어요. ${q.why[0]}`
          : '계획 잘 봤어요. 지금 순서대로 가도 괜찮아 보여요',
        l: q ? mnCan(app, [q.c.n]) : [],
      },
    ];
  }
  const hit =
    bank.find((q) => q.id === last.q) ||
    bank
      .map((q) => ({
        q,
        n: (last.t.match(new RegExp(q.re.source, 'g')) || []).length,
      }))
      .filter((x) => x.n)
      .sort((a, b) => b.n - a.n)
      .map((x) => x.q)[0] ||
    (first && bank.find((q) => q.t === m.t || q.t2 === m.t));
  if (!hit)
    return [
      ...out,
      {
        t: '조금만 더 알려 주면 정확히 답할 수 있어요. 수업, 방학, 취업 준비 가운데 어느 쪽이 가장 궁금해요?',
      },
    ];
  const n = Math.min(hit.a.length - 1, lg.filter((x) => !x.me && x.q === hit.id).length),
    rep = lg.filter((x) => !x.me && x.q === hit.id).length >= hit.a.length;
  if (rep)
    return [
      ...out,
      {
        t: '이 이야기는 위에서 드린 답이 제가 아는 전부예요. 어떤 상황인지 조금 더 자세히 적어 주면 이어서 이야기해 볼게요',
      },
    ];
  return [
    ...out,
    {
      t: hit.a[n].join('. ').replace(/([.?!])\. /g, '$1 '),
      q: hit.id,
      l: hit.c && hit.c[n] ? mnCan(app, hit.c[n]) : [],
    },
  ];
};
const mnNm = (r) => `${r.nm} 선배 멘토링`;
export const MentorChat = ({ v }: any) => {
  const a = v.app,
    s = a.state,
    men = s.men || [],
    m = men.find((x) => x.s === s.sid),
    r = SNR.find((x) => x.id === s.sid) || roadById(s.sid),
    [tx, setTx] = React.useState(''),
    [plus, setPlus] = React.useState(''),
    [pg, setPg] = React.useState(0),
    [sum, setSum] = React.useState(false),
    [ty, setTy] = React.useState(false),
    end = React.useRef(null),
    [wide, setWide] = React.useState(innerWidth > 900);
  React.useEffect(() => {
    const f = () => setWide(innerWidth > 900);
    addEventListener('resize', f);
    return () => removeEventListener('resize', f);
  }, []);
  React.useEffect(() => {
    setTx('');
    setPlus('');
    setPg(0);
    setSum(false);
  }, [s.sid]);
  const lg = mnLg(m),
    last = lg[lg.length - 1],
    put = (id, f) =>
      a.setState((q) => ({
        men: q.men.map((x) => (x.s === id ? f(x) : x)),
      }));
  // 마지막이 내 말이면 선배가 답한다
  React.useEffect(() => {
    if (!last.me) {
      setTy(false);
      return;
    }
    const id = m.s,
      t1 = setTimeout(() => setTy(true), 600),
      t2 = setTimeout(() => {
        setTy(false);
        const now = (a.state.men || []).find((x) => x.s === id);
        if (now) {
          const add = mnReply(a, r, now).map((x) => ({
            ...x,
            ts: Date.now(),
          }));
          put(id, (x) => ({
            ...x,
            st: 'ok',
            lg: [...mnLg(x), ...add],
          }));
        }
      }, 2100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [s.sid, lg.length]);
  React.useEffect(() => {
    const e = end.current;
    if (e) e.scrollTop = e.scrollHeight;
  }, [s.sid, lg.length, ty, sum]);
  const send = (o) => {
    const t = o.t.trim();
    if (!t || last.me) return;
    if (TEL.test(t)) return a.say('전화번호나 링크로 연락처를 올릴 수 없어요');
    if (badWord(t)) return a.say(badSay(badWord(t)));
    put(m.s, (x) => ({
      ...x,
      lg: [
        ...mnLg(x),
        {
          me: 1,
          ts: Date.now(),
          ...o,
          t,
        },
      ],
      ...(o.w
        ? {
            ap: {
              way: o.way,
              w: o.w,
            },
          }
        : {}),
      ...(o.plan
        ? {
            pl: true,
          }
        : {}),
    }));
    setTx('');
    setPlus('');
    setPg(0);
  };
  const asked = new Set(lg.map((x) => x.q).filter(Boolean)),
    bank = mnBank(a, r),
    sug = bank
      .filter((q) => !asked.has(q.id))
      .sort((x, y) => ((y.t === m.t || y.t2 === m.t) as any) - ((x.t === m.t || x.t2 === m.t) as any)),
    view = sug.length > 3 ? [0, 1, 2].map((k) => sug[(pg * 3 + k) % sug.length]) : sug,
    own = new Set(s.rows.flat().map((x) => x.n)),
    kp = m.kp || [],
    keep = (i) =>
      put(m.s, (x) => ({
        ...x,
        kp: kp.includes(i) ? kp.filter((q) => q !== i) : [...kp, i],
      })),
    ans = lg
      .map((x, i) => ({
        ...x,
        i,
      }))
      .filter((x) => !x.me && !x.hi),
    FL = r.jt || r.j;
  const go = (id) =>
      a.setState({
        sid: id,
        mnO: true,
      }),
    face = (q, z) => (
      <span
        className="mn-f"
        style={{
          width: z,
          height: z,
        }}
      >
        {wingSvg(v.wing(q, SNR.indexOf(q)), z * 0.82)}
      </span>
    ),
    add = (n) => {
      const i = a.slot(n),
        own0 = a.state.rows;
      return (
        <div key={n} className="mn-c">
          <div>
            <b>{n}</b>
            <small>{own.has(n) ? '내 계획에 있어요' : i >= 0 ? a.ST[i].f : C[n].cat}</small>
          </div>
          {own.has(n) ? (
            <span>추가함</span>
          ) : (
            i >= 0 && (
              <button onClick={() => recPut(a, i, C[n])} aria-label={`${n} 추가`}>
                +추가
              </button>
            )
          )}
        </div>
      );
    };
  const sit = `저는 ${s.gr}학년이고 ${s.goal ? `${s.goal}${josa(s.goal, '이', '가')} 목표예요` : '아직 진로를 찾는 중이에요'}. `;
  return (
    <section className="pad pg lg-p" aria-label="멘토링">
      <div className={'ph' + (wide ? '' : ' lg-hide')}>
        <div>
          <h1>멘토링</h1>
          <p>궁금한 것을 골라 물어보고, 들은 이야기는 내 기록에 남겨요</p>
        </div>
      </div>
      <div className="lg">
        {wide && (
          <nav className="lg-l" aria-label="멘토링 목록">
            <h2>{`내 멘토링 ${men.length}`}</h2>
            {men.map((x) => {
              const q = SNR.find((y) => y.id === x.s),
                l = mnLg(x).slice(-1)[0];
              return (
                q && (
                  <button
                    key={x.s}
                    className="lg-r fr-r"
                    aria-current={x.s === m.s ? 'true' : undefined}
                    onClick={() => go(x.s)}
                  >
                    {face(q, 42)}
                    <span className="fr-n">
                      <b>{`${q.nm} 선배`}</b>
                      <span>{(l.me ? '나: ' : '') + l.t}</span>
                    </span>
                  </button>
                )
              );
            })}
            <button
              className="bt fr-g"
              onClick={() =>
                a.setState({
                  sid: '',
                  mnO: false,
                })
              }
            >
              다른 선배 찾기
            </button>
          </nav>
        )}
        <div className="lg-m mn">
          <header>
            <button
              className="nb-i"
              aria-label={sum ? '대화로' : '선배로'}
              onClick={() =>
                sum
                  ? setSum(false)
                  : a.setState({
                      sid: wide ? s.sid : '',
                      mnO: false,
                    })
              }
            >
              {tgI(BCK, 22)}
            </button>
            {face(r, 42)}
            <div>
              <h2>{`${r.nm} 선배`}</h2>
              <p className="fr-d">{`${r.org} ${FL}`}</p>
            </div>
            {!sum && (
              <button className="mn-s" disabled={!ans.length} onClick={() => setSum(true)}>
                {svg9('M6 4h12v16l-6-4-6 4z')}정리하기{kp.length > 0 && <em>{kp.length}</em>}
              </button>
            )}
          </header>
          {sum ? (
            <MentorSum key={m.s} a={a} r={r} m={m} ans={ans} add={add} no={() => setSum(false)} put={put} />
          ) : (
            <>
              {m.ap && (
                <p className="mn-ap">
                  {svg9('M5 6h14v14H5zM5 10.500h14M9 3.500V7M15 3.500V7')}
                  <span>
                    <b>{m.ap.way === '캠퍼스에서' ? '캠퍼스' : m.ap.way}</b>
                    {`${m.ap.w}에 만나요`}
                  </span>
                </p>
              )}
              <div className="lg-b" ref={end} aria-live="polite">
                {lg.map((x, i) => {
                  const p = lg[i - 1],
                    ct = p && !!p.me === !!x.me,
                    nx = lg[i + 1],
                    ts = x.ts && (!nx || !!nx.me !== !!x.me);
                  return (
                    <article key={i} className={'kt' + (x.me ? ' me' : '') + (ct ? ' ct' : '')}>
                      {!x.me && (ct ? <span className="kt-s" /> : face(r, 38))}
                      <div className="kt-m">
                        <div className="kt-l">
                          <div className="kt-b">
                            <p>{x.t}</p>
                            {(x.l || []).length > 0 && <div className="mn-l">{x.l.map(add)}</div>}
                          </div>
                          <div className="kt-t">
                            {!x.me && !x.hi && (
                              <button
                                className="mn-k"
                                aria-pressed={kp.includes(i)}
                                aria-label={kp.includes(i) ? '남기기 취소' : '이 말 남기기'}
                                title="이 말 남기기"
                                onClick={() => keep(i)}
                              >
                                {svg9('M6 4h12v16l-6-4-6 4z')}
                              </button>
                            )}
                            {ts && <time>{clkOf(x.ts)}</time>}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
                {ty ? (
                  <div className="lg-ty" role="status">
                    {face(r, 30)}
                    <span>
                      <i />
                      <i />
                      <i />
                    </span>
                    선배가 쓰는 중
                  </div>
                ) : (
                  last.me && <p className="mn-w">선배에게 전했어요</p>
                )}
              </div>
              <div className="lg-w mn-i">
                {view.length > 0 && (
                  <div className="mn-q" role="group" aria-label="이렇게 물어보기">
                    {view.map((q) => (
                      <button
                        key={q.id}
                        disabled={!!last.me}
                        onClick={() =>
                          send({
                            t: q.q,
                            q: q.id,
                          })
                        }
                      >
                        {q.q}
                      </button>
                    ))}
                    {sug.length > 3 && (
                      <button className="o" aria-label="다른 질문 보기" onClick={() => setPg(pg + 1)}>
                        {svg9('M20 11a8 8 0 1 0-2.300 6M20 5v6h-6')}
                      </button>
                    )}
                  </div>
                )}
                {plus && (
                  <div className="mn-p">
                    {plus === '1' ? (
                      [
                        [
                          '내 상황 넣기',
                          '학년과 목적지를 적어 줘요',
                          () => {
                            setTx(sit + tx);
                            setPlus('');
                            setTimeout(() => {
                              const e = document.getElementById('mn-t');
                              if (e) e.focus();
                            }, 30);
                          },
                        ],
                        [
                          '내 계획 보여주기',
                          '앞으로의 계획을 보고 답해 줘요',
                          () =>
                            send({
                              t: '제 학기 계획이에요. 고칠 곳이 있을까요?',
                              plan: 1,
                            }),
                        ],
                        ...r.m
                          .filter((w) => w !== '글로 묻기')
                          .map((w) => [
                            w === '캠퍼스에서' ? '캠퍼스에서 만나기' : '화상으로 만나기',
                            MWAY[w],
                            () => setPlus(w),
                          ]),
                      ].map(([n, d, f]) => (
                        <button key={n} disabled={!!last.me} onClick={f}>
                          <b>{n}</b>
                          <small>{d}</small>
                        </button>
                      ))
                    ) : (
                      <>
                        <p>언제가 좋아요?</p>
                        {MWHEN.map((w) => (
                          <button
                            key={w}
                            className="t"
                            onClick={() =>
                              send({
                                t: `${w}에 ${plus === '캠퍼스에서' ? '캠퍼스에서' : '화상으로'} 만날 수 있을까요?`,
                                way: plus,
                                w,
                              })
                            }
                          >
                            {w}
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                )}
                <form
                  className="tg-s"
                  onSubmit={(e) => {
                    e.preventDefault();
                    send({
                      t: tx,
                    });
                  }}
                >
                  <button
                    type="button"
                    className="kt-x"
                    aria-label="더 하기"
                    aria-expanded={!!plus}
                    onClick={() => setPlus(plus ? '' : '1')}
                  >
                    {tgI('M12 5v14M5 12h14', 22)}
                  </button>
                  <textarea
                    id="mn-t"
                    className="ip"
                    rows={1}
                    maxLength={400}
                    aria-label="선배에게 보낼 말"
                    placeholder={last.me ? '선배의 답을 기다려요' : '직접 물어보기'}
                    value={tx}
                    onChange={(e) => setTx(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        send({
                          t: tx,
                        });
                      }
                    }}
                  />
                  <button className="bp" type="submit" disabled={!tx.trim() || !!last.me} aria-label="보내기">
                    {tgI(SND, 20)}
                  </button>
                </form>
                <p className="lg-u">선배의 답은 예시예요. 실제로는 사흘 안에 답이 와요</p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
// 들은 이야기를 골라 내 기록에 남긴다
const MentorSum = ({ a, r, m, ans, add, no, put }: any) => {
  const s = a.state,
    nm = mnNm(r),
    old = (s.mnt || {})[nm],
    kp = m.kp || [],
    [on, setOn] = React.useState(() => (kp.length ? kp : ans.map((x) => x.i))),
    [me, setMe] = React.useState(old ? old.me : ''),
    todo = [...new Set(ans.flatMap((x) => x.l || []))],
    at = s.rows.findIndex((l) => l.some((x) => x.n === nm)),
    i = at >= 0 ? at : s.ph === 'in' ? a.CU : a.nowI;
  const save = () => {
    const l = ans.filter((x) => on.includes(x.i)).map((x) => x.t);
    if (!C[nm])
      putC({
        n: nm,
        cat: '교외활동',
        ts: ['w1'],
      });
    put(m.s, (x) => ({
      ...x,
      kp: on,
    }));
    a.setState((q) => ({
      mnt: {
        ...(q.mnt || {}),
        [nm]: {
          s: r.id,
          l,
          me: me.trim(),
        },
      },
      rows:
        at >= 0
          ? q.rows
          : q.rows.map((w, k) =>
              k === i
                ? [
                    ...w,
                    {
                      n: nm,
                      did: ['w1'],
                    },
                  ]
                : w,
            ),
    }));
    a.say(`${a.ST[i].f} 기록에 남겼어요`);
    no();
  };
  return (
    <div className="mn-sm">
      <h3>남길 이야기를 골라요</h3>
      <ul>
        {ans.map((x) => (
          <li key={x.i}>
            <label>
              <input
                type="checkbox"
                checked={on.includes(x.i)}
                onChange={() => setOn(on.includes(x.i) ? on.filter((q) => q !== x.i) : [...on, x.i])}
              />
              <span>{x.t}</span>
            </label>
          </li>
        ))}
      </ul>
      {todo.length > 0 && (
        <>
          <h3>선배가 알려 준 수업과 활동</h3>
          <div className="mn-l">{todo.map(add)}</div>
        </>
      )}
      <label className="mn-me">
        <h3>내 생각 한 줄</h3>
        <input
          className="ip"
          value={me}
          maxLength={80}
          placeholder="예: 방학에는 하나만 끝까지 해 보기"
          onChange={(e) => setMe(e.target.value)}
        />
      </label>
      <button className="bp" disabled={!on.length && !me.trim()} onClick={save}>
        {old ? '기록 고치기' : '내 기록에 남기기'}
      </button>
      <p className="sm">{`${a.ST[i].f}의 활동에 남고, 나비에는 ‘${W.w1[1]}’ 경험으로 물들어요`}</p>
    </div>
  );
};
// 학기 카드에서 멘토링 기록을 열었을 때
export const MentorNote = ({ app, n }: any) => {
  const q = (app.state.mnt || {})[n];
  if (!q) return null;
  const has = (app.state.men || []).some((x) => x.s === q.s);
  return (
    <div className="mn-nt">
      <b>선배에게 들은 것</b>
      <ul>
        {q.l.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
      {q.me && (
        <p>
          <small>내 생각</small>
          {q.me}
        </p>
      )}
      {has && (
        <button
          className="bt"
          onClick={() => {
            app.visit('senior');
            app.setState({
              sid: q.s,
              mnO: true,
            });
          }}
        >
          대화 이어 가기
        </button>
      )}
    </div>
  );
};
