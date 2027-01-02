import * as React from 'react';
import { keyOf } from '../../lib/terms';
import { C, josa, putC, trOf } from '../../mock/data';

// 트랙 졸업요건. 학교 누리집에서 확인한 것만 넣고(2026-12-31), 나머지는 학생이 직접 적는다
// g: 모두 해야 하는 묶음(all)과 하나만 하면 되는 묶음(one). c: 1이면 수업
const RQ_CSE = {
  src: '컴퓨터공학부 졸업 요건',
  url: 'https://hansung.ac.kr/CSE/1564/subview.do',
  note: '17학번부터 캡스톤디자인 수강과 작품 출품이 모두 필요해요. 산학협력 조건은 2028년 2월 졸업예정자 기준으로 안내돼 있어서 이후 졸업생은 학부 공지를 확인하세요',
  g: [
    [
      'all',
      '모두 해야 해요',
      [
        ['cap', '캡스톤디자인 수강', '트랙 이름이 붙은 캡스톤디자인', 1],
        ['work', '캡스톤디자인 작품 출품', '발표회에 낸 작품을 졸업요건 제출 기간에 내요'],
      ],
    ],
    [
      'one',
      '2028년 2월 졸업예정자 조건, 이 중 하나',
      [
        ['ind', '산학협력 수업 듣기', '기업연계 SW캡스톤, 온캠퍼스 인턴십, 현장실습 같은 수업'],
        ['prj', '기업연계형 캡스톤이나 공동연구 참여', '기업이 낸 주제로 하는 프로젝트'],
        ['job', '재학 중 취업', '건강보험자격득실확인서로 증명해요'],
      ],
      (y) => y >= 2028,
    ],
  ],
};
const RQ_IE = {
  src: '산업시스템공학부 트랙졸업요건',
  url: 'https://www.hansung.ac.kr/Engineering/7666/subview.do',
  note: '졸업 바로 앞 학기에 증빙 서류를 학과에 내요',
  g: [
    [
      'one',
      '이 중 하나만 하면 돼요',
      [
        ['lic', '트랙이 인정하는 자격증 따기', 'CPIM, SAP 국제공인자격증 등'],
        ['con', '교외 공모전 입상', '대학생 이상이 참여하는 전국 규모 공모전'],
        ['pap', '학회 발표나 논문 게재', '전국 규모 학술대회 구두 발표 등'],
        ['the', '졸업 논문이나 작품 제출', '프로젝트도 돼요. 기준은 학기 초에 알려 줘요'],
      ],
    ],
  ],
};
const RQ_ECO = {
  src: '경제 관련 트랙 졸업요건 공지 (2024학년도 1학기)',
  url: 'https://www.hansung.edu/bbs/SclScn/70/260225/artclView.do',
  note: '2024년 공지라 지금 기준은 트랙에 확인하세요',
  g: [
    [
      'one',
      '이 중 하나만 하면 돼요',
      [
        ['eng', '어학 성적 내기', '토익 600점이나 토익스피킹 110점'],
        ['lic', '인정 자격증 따기', '인정되는 자격증은 공지에서 확인'],
      ],
    ],
  ],
};
const RQ_LIT = {
  src: '문학문화콘텐츠 졸업요건',
  url: 'https://hansung.ac.kr/HmnArt/5596/subview.do',
  note: '4년 동안 20점을 모아요. 점수는 활동마다 달라서 여기서는 했는지만 표시해요',
  g: [
    [
      'all',
      '꼭 해야 해요',
      [['abl', '직무 수행 능력 검증', '포트폴리오, 졸업시험, 졸업 논문 중 하나로 3점 이상']],
    ],
    [
      'etc',
      '20점을 채우는 활동',
      [
        ['adv', '지도교수 상담', '학기마다 1점, 6점까지'],
        ['cul', '문화자원 콘텐츠 프로젝트', '6점까지'],
        ['vol', '봉사 활동', '5시간에 1점, 5점까지'],
        ['lic', '국가공인 자격증', '하나에 2점, 5점까지'],
        ['con', '공모전 입상', '5점까지'],
      ],
    ],
  ],
};
const RQ_LIS = {
  src: '문헌정보전공 소식지 (2024)',
  url: '',
  note: '2024년 소식지에서 본 내용이라 지금 기준은 트랙에 확인하세요',
  g: [['all', '모두 해야 해요', [['exam', '졸업시험 보기', '2학기에 한 번 열리고 세 과목을 골라 봐요']]]],
};
export const RQ = {
  모바일소프트웨어트랙: RQ_CSE,
  빅데이터트랙: RQ_CSE,
  '디지털콘텐츠·가상현실트랙': RQ_CSE,
  웹공학트랙: RQ_CSE,
  산업공학트랙: RQ_IE,
  응용산업데이터공학트랙: RQ_IE,
  '기업·경제분석트랙': RQ_ECO,
  경제금융투자트랙: RQ_ECO,
  문학문화콘텐츠학과: RQ_LIT,
  지식정보문화트랙: RQ_LIS,
};
const RQT = {
    cap: 'm1 l1',
    work: 'm1 l2',
    ind: 'm3 w3',
    prj: 'm2 w3',
    job: 'w3 o3',
    lic: 'd1 o3',
    con: 'l1 l2',
    pap: 'd1 l2',
    the: 'd1 s2',
    eng: 'l2 w1',
    exam: 'd1 o3',
    abl: 's2 l2',
    adv: 'w1 l1',
    cul: 's2 s3',
    vol: 'w2 w3',
  },
  RQN = {
    exam: '2',
  };
// 한 트랙의 요건 상태. done 통과, plan 계획에 있음, 없으면 빈 글자
export const reqOf = (app, t) => {
  const s = app.state,
    my = (s.rq || {})[t] || {},
    ok = my.ok || {},
    base = RQ[t],
    yr = +(/^(\d+)/.exec(app.line0.end) || [0, 0])[1],
    raw = s.rows.flatMap((r, i) =>
      r.map((x) => ({
        n: x.n,
        i,
        c: C[x.n],
      })),
    ),
    past = (i) => i < app.nowI || (i === app.CU && s.ph === 'end');
  const it = ([id, n, d, isC]) => {
    const at = isC
        ? raw.filter((y) => y.c.c && /캡스톤/.test(y.n) && app.trk(y.c) === t).sort((a, b) => a.i - b.i)[0]
        : raw.find((y) => y.n === n),
      st = ok[id] ? 'done' : isC && at && past(at.i) ? 'done' : at ? 'plan' : '';
    return {
      id,
      n,
      d,
      isC,
      st,
      auto: isC && at && past(at.i),
      at: at ? app.ST[at.i].f : '',
      i: at ? at.i : -1,
      w: ok[id] || '',
    };
  };
  const gs = [
      ...(base
        ? base.g
            .filter((g) => !g[3] || g[3](yr))
            .map(([k, h, l]) => ({
              k,
              h,
              l: l.map(it),
            }))
        : []),
      ...((my.add || []).length
        ? [
            {
              k: 'all',
              h: '내가 적은 요건',
              mine: 1,
              l: my.add.map((q) => it([q.id, q.n, ''] as any)),
            },
          ]
        : []),
    ],
    need = gs.flatMap((g) =>
      g.k === 'one'
        ? [g.l.some((q) => q.st === 'done') ? 'done' : g.l.some((q) => q.st === 'plan') ? 'plan' : '']
        : g.k === 'etc'
          ? []
          : g.l.map((q) => q.st),
    );
  return {
    t,
    src: base,
    gs,
    n: need.length,
    done: need.filter((q) => q === 'done').length,
    plan: need.filter((q) => q === 'plan').length,
    pass: need.length > 0 && need.every((q) => q === 'done'),
  };
};
export const ReqBox = ({ app, t, k }: any) => {
  const s = app.state,
    r = reqOf(app, t),
    [nw, setNw] = React.useState(''),
    [pl, setPl] = React.useState(''),
    ref = React.useRef(null),
    rq = s.rq || {},
    my = rq[t] || {},
    put = (o) =>
      app.setState({
        rq: {
          ...rq,
          [t]: {
            ...my,
            ...o,
          },
        },
      }),
    shut = () =>
      app.setState({
        rqO: '',
      }),
    all = r.gs.flatMap((g) => g.l),
    did = all.filter((q) => q.st === 'done'),
    sh = String(t).replace(/트랙$/, '');
  React.useEffect(() => {
    const o = document.activeElement;
    if (ref.current) ref.current.focus();
    return () =>
      o &&
      (o as any).focus &&
      (o as any).focus({
        preventScroll: true,
      });
  }, []);
  const sems = (q) =>
    app.ST.map((v, i) => ({
      v,
      i,
    })).filter(
      ({ v, i }: any) =>
        i > app.nowI &&
        !v.lv &&
        (q.isC ? !v.vac && v.y > 3 && app.cr(i) + 3 <= 18 : !RQN[q.id] || keyOf(v) === RQN[q.id]),
    );
  const plan = (q, i) => {
    const own = Object.values(C).find(
        (c) => c.c && /캡스톤/.test(c.n) && trOf(c) === t && !s.rows.some((l) => l.some((x) => x.n === c.n)),
      ),
      n = q.isC ? (own ? own.n : sh + ' 캡스톤디자인') : q.n;
    if (!C[n])
      putC(
        q.isC
          ? {
              n,
              cr: 3,
              cat: '전공필수',
              c: true,
              tr: t,
              ts: RQT.cap.split(' '),
            }
          : {
              n,
              cat: '졸업요건',
              ts: (RQT[q.id] || 'o3').split(' '),
            },
      );
    const w = app.why(n, i);
    if (w) return app.say(w);
    app.setState({
      rqO: '',
    });
    app.edit(
      (l) =>
        l[i].push({
          n,
          did: [],
        }),
      `${n}${josa(n, '을', '를')} ${app.ST[i].f} 계획에 넣었어요`,
    );
  };
  const row = (q) => (
    <li key={q.id} className={q.st}>
      <span className="rq-i" aria-hidden>
        {q.st === 'done' ? '✓' : ''}
      </span>
      <div>
        <b>{q.n}</b>
        <small>
          {q.st === 'done'
            ? q.auto
              ? `${q.at}에 들었어요`
              : '통과했어요'
            : q.st === 'plan'
              ? `${q.at} 계획에 있어요`
              : q.d}
        </small>
      </div>
      <div className="rq-b">
        {q.st === 'done' ? (
          !q.auto && (
            <button
              className="gh"
              onClick={() => {
                const o = {
                  ...my.ok,
                };
                delete o[q.id];
                put({
                  ok: o,
                });
              }}
            >
              취소
            </button>
          )
        ) : (
          <>
            {q.st === 'plan' ? (
              <button
                className="bt"
                onClick={() => {
                  shut();
                  app.openCard(q.i, q.isC ? s.rows[q.i].find((x) => /캡스톤/.test(x.n)).n : q.n);
                }}
              >
                계획 보기
              </button>
            ) : (
              <button
                className="bt"
                aria-expanded={pl === q.id}
                onClick={() => setPl(pl === q.id ? '' : q.id)}
              >
                계획에 넣기
              </button>
            )}
            <button
              className="bt"
              onClick={() =>
                put({
                  ok: {
                    ...my.ok,
                    [q.id]: 1,
                  },
                })
              }
            >
              통과했어요
            </button>
          </>
        )}
      </div>
      {pl === q.id && q.st === '' && (
        <div className="rq-s">
          <span>{sems(q).length ? '언제 할까요?' : '넣을 수 있는 학기가 없어요'}</span>
          {sems(q).map(({ v, i }: any) => (
            <button key={i} onClick={() => plan(q, i)}>
              {v.f}
            </button>
          ))}
        </div>
      )}
    </li>
  );
  return (
    <div
      className="if-o"
      onClick={(e) => e.target === e.currentTarget && shut()}
      onKeyDown={(e) => e.key === 'Escape' && shut()}
    >
      <div className="rq" role="dialog" aria-modal aria-label={`${t} 졸업요건`} tabIndex={-1} ref={ref}>
        <header>
          <div>
            <small>{k}</small>
            <h2 className="h2">{`${t} 졸업요건`}</h2>
          </div>
          <button className="gh" onClick={shut}>
            닫기
          </button>
        </header>
        <div className="rq-m">
          <p className="rq-t">
            {!r.n ? (
              '아직 등록된 요건이 없어요. 학과 안내를 보고 아래에 적어 주세요'
            ) : r.pass ? (
              '모두 통과했어요'
            ) : (
              <>
                <b>{`${r.n}개 중 ${r.done}개 통과`}</b>
                {r.plan > 0 && `, ${r.plan}개는 계획에 있어요`}
              </>
            )}
          </p>
          {did.length > 0 && (
            <section>
              <h3>통과한 요건</h3>
              <ul>{did.map(row)}</ul>
            </section>
          )}
          {r.gs.map((g) => {
            const l = g.l.filter((q) => q.st !== 'done'),
              met = g.k === 'one' && l.length < g.l.length;
            return (
              l.length > 0 &&
              !met && (
                <section key={g.h}>
                  <h3>
                    {g.mine ? '내가 적은 요건' : '앞으로 채울 요건'}
                    {!g.mine && <small>{g.h}</small>}
                  </h3>
                  <ul>{l.map(row)}</ul>
                </section>
              )
            );
          })}
          <form
            className="rq-n"
            onSubmit={(e) => {
              e.preventDefault();
              const n = nw.replace(/[|]/g, ' ').trim();
              if (!n) return;
              if (all.some((q) => q.n === n)) return app.say('이미 있는 요건이에요');
              put({
                add: [
                  ...(my.add || []),
                  {
                    id: 'm' + Date.now(),
                    n,
                  },
                ],
              });
              setNw('');
            }}
          >
            <label htmlFor="rq-n">다른 요건 적기</label>
            <div className="fx">
              <input
                id="rq-n"
                className="ip"
                maxLength={30}
                value={nw}
                placeholder="예: 졸업작품전 참여"
                onChange={(e) => setNw(e.target.value)}
              />
              <button className="bt" type="submit" disabled={!nw.trim()}>
                +추가
              </button>
            </div>
            {!r.n && (
              <div className="fx">
                {['졸업 논문이나 작품', '졸업시험', '어학 성적', '자격증'].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="rq-q"
                    onClick={() =>
                      put({
                        add: [
                          ...(my.add || []),
                          {
                            id: 'm' + n,
                            n,
                          },
                        ],
                      })
                    }
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}
            {(my.add || []).length > 0 && (
              <button
                type="button"
                className="gh"
                onClick={() => {
                  const old = rq;
                  put({
                    add: [],
                  });
                  app.say('적은 요건을 지웠어요', () =>
                    app.setState({
                      rq: old,
                      toast: '',
                      prev: null,
                    }),
                  );
                }}
              >
                적은 요건 모두 지우기
              </button>
            )}
          </form>
          {r.src && (
            <p className="rq-c">
              {r.src.note}
              <br />
              {'출처: '}
              {r.src.url ? (
                <a href={r.src.url} target="_blank" rel="noreferrer">
                  {r.src.src}
                </a>
              ) : (
                r.src.src
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
