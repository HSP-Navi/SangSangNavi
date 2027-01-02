import * as React from 'react';
import {
  combosOf,
  isMaj,
  jobsFor,
  planOf,
  profOf,
  scoreP,
  seedFly,
  seedOf,
  sumCr,
  usual,
} from '../../lib/roadmap';
import { collOf, isColl, t1Of } from '../../lib/terms';
import {
  AKD,
  CATS,
  HSP,
  JJS,
  NOWT,
  PDFERR,
  SAMPLE,
  SAMPLE2,
  ptSum,
  readActs,
  readRows,
  rowsFrom,
  textRows,
} from '../../lib/transcript';
import { C, DEPT, DP, GRP, HASD, J, JD, KIND6, RULES, W, josa, maxCr, tk, trOf } from '../../mock/data';
import { AG5, ALIAS, COMMON, FLD, LK5, PAIR, RIA } from '../../mock/start-data';
import { FlyPic } from '../nabi/Look';
import { ANT, BODY, KS, Logo, T } from '@sangsang/ui';

// 시작하기 화면: 진로 → 성향 → 관심 → 학교 → 로드맵
export const START = 'ssnavi-start2';
export const ST0 = {
  step: -1,
  imp: null,
  act: null,
  atot: 0,
  gpa: '',
  doc: null,
  how: '',
  chk: false,
  bk: 0,
  paste: '',
  paste2: '',
  job: '',
  wish: '',
  jf: '',
  un: false,
  q: '',
  pi: 0,
  ab: PAIR.map(() => null),
  nc: COMMON.map(() => null),
  fi: [],
  tp: [],
  nm: '',
  ut: 'new',
  sem: 1,
  dept: '',
  t1: '',
  t2: '',
  inc: {
    m: 0,
    must: 0,
    pick: 0,
  },
  took: [],
  a: 0,
  b: 0,
  x: 0,
  p: 0,
  pick: 0,
  ret: false,
  // 이번 학기 수강신청을 했는지. false면 이번 학기 칸은 추천 코스로 채운다
  reg: true,
  // 휴학했다가 돌아온 학생: 입학한 해와 마지막으로 다닌 해
  back: false,
  byr: 0,
  blast: 0,
};
// 지어낸 활동 내역을 캡처처럼 그린 사진. 사진 읽기를 바로 해 볼 때 쓴다
const samplePic = () =>
  new Promise((ok) => {
    const rows = SAMPLE2.split('\n').map((l) => l.split('\t')),
      c = document.createElement('canvas'),
      x = [30, 520, 800, 1290];
    c.width = 1500;
    c.height = rows.length * 58 + 60;
    const g = c.getContext('2d');
    g.fillStyle = '#FFF';
    g.fillRect(0, 0, c.width, c.height);
    g.translate(6, 14);
    g.rotate(-0.008);
    rows.forEach((r, i) => {
      const hd = r.length === 1 || /명$/.test(r[0]);
      g.fillStyle = '#222';
      g.font = `${hd ? 700 : 500} 28px 'Pretendard Variable', sans-serif`;
      r.forEach((t, j) => g.fillText(t, x[j], i * 58 + 62));
      if (r.length > 1) {
        g.strokeStyle = '#999';
        g.strokeRect(14, i * 58 + 24, 1440, 58);
      }
    });
    c.toBlob(
      (b) =>
        ok(
          new File([b], 'sample.png', {
            type: 'image/png',
          }),
        ),
      'image/png',
    );
  });
export const Start = (() => {
  const STG = ['시작', '진로', '성향', '관심', '학교', '로드맵'],
    ATS = [1, 2, 2, 3, 4, 4, 5],
    PHZ = ['지금', '졸업 전', '지원할 때'];
  const ico = (p, c, s = 20) => (
    <svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill="none"
      stroke={c || 'currentColor'}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={p} />
    </svg>
  );
  const wings = (b, o) => {
    const side = (k) =>
      React.createElement(
        'g',
        {
          key: k,
          transform: k ? 'scale(-1 1)' : undefined,
        },
        ...[
          ['h', 0, -6, 232, 246],
          ['f', 0, -214, 280, 236],
        ].flatMap(([w, x, y, a, c]) => [
          <image key={w + 'i'} href={b[w].img} x={x} y={y} width={a} height={c} preserveAspectRatio="none" />,
          <path
            key={w + 'p'}
            d={b[w].d}
            fill="none"
            stroke={b.ln}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />,
        ]),
      );
    return (
      <svg viewBox="-290 -230 580 480" className="s-bf" role="img" aria-label={o}>
        {side(0)}
        {side(1)}
        <path d={ANT} fill="none" stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
        <path d={BODY} fill="var(--ink)" />
      </svg>
    );
  };
  const CHK = 'M5 12.500l4.500 4.500L19 7.500',
    AR = 'M5 12h14M13 6l6 6-6 6',
    FLAG = 'M6 21V4h12l-2.500 4 2.500 4H6';
  const norm = (s) => s.toLowerCase().replace(/[\s·/]/g, '');
  const find = (q) => {
    const k = norm(q);
    if (!k) return [];
    return Object.keys(J)
      .map((j) => {
        const n = norm(j),
          a = (ALIAS[j] || '').split(' ').map(norm).filter(Boolean);
        return {
          j,
          v:
            n === k
              ? 9
              : n.includes(k) || k.includes(n)
                ? 6
                : a.includes(k)
                  ? 5
                  : a.some((x) => x.length > 1 && k.length > 1 && (x.includes(k) || k.includes(x)))
                    ? 3
                    : k.length > 1 && norm(JD[j]).includes(k)
                      ? 1
                      : 0,
        };
      })
      .filter((x) => x.v)
      .sort((a, b) => b.v - a.v)
      .map((x) => x.j);
  };
  return class Start extends React.Component<any, any> {
    [key: string]: any;
    constructor(p) {
      super(p);
      let d = null;
      try {
        d = JSON.parse(localStorage.getItem(START));
      } catch (e) {
        /* 새로 시작 */
      }
      const ok = d && d.ab && d.ab.length === PAIR.length && d.nc && d.nc.length === COMMON.length;
      this.state = {
        ...ST0,
        ...(ok
          ? d
          : p.prof
            ? {
                ...p.prof,
                step: -1,
                pi: 0,
                ...(p.prof.ab && p.prof.ab.length === PAIR.length
                  ? {}
                  : {
                      ab: PAIR.map(() => null),
                      nc: COMMON.map(() => null),
                    }),
              }
            : {}),
      };
      this.hd = React.createRef();
      this.top = React.createRef();
    }
    componentDidUpdate(_, was) {
      const s = this.state;
      try {
        localStorage.setItem(
          START,
          JSON.stringify({
            ...s,
            busy: '',
            prog: null,
            err: '',
            err2: '',
            over: '',
            paste: '',
            paste2: '',
            skq: false,
          }),
        );
      } catch (e) {
        /* 이번에만 */
      }
      if (was.step !== s.step) {
        if (this.top.current) this.top.current.scrollTop = 0;
        if (this.hd.current)
          this.hd.current.focus({
            preventScroll: true,
          });
      }
    }
    componentWillUnmount() {
      clearTimeout(this.tm);
    }
    go(step) {
      this.setState({
        step,
        ...(step === 6
          ? {
              ret: false,
            }
          : {}),
      });
    }
    next() {
      const s = this.state;
      if (s.step < 0 && s.bk)
        return this.setState({
          step: s.bk,
          bk: 0,
        });
      this.go((s.ret && s.step !== 4) || (s.step === 4 && s.imp) ? 6 : s.step + 1);
    }
    fix(step) {
      this.setState({
        step,
        ret: true,
        ...(step === 1
          ? {
              pi: 0,
            }
          : {}),
      });
    }
    head(t, s) {
      return (
        <header className="s-h">
          <h1 ref={this.hd} tabIndex={-1}>
            {t}
          </h1>
          {s && <p>{s}</p>}
        </header>
      );
    }
    foot(off, back, label, hint?) {
      return (
        <footer className="s-f">
          {back !== null && (
            <button className="s-b" onClick={back || (() => this.go(this.state.step - 1))}>
              이전
            </button>
          )}
          {hint && (
            <p className="s-hint" role="status">
              {hint}
            </p>
          )}
          <button className="s-n" disabled={off} onClick={() => this.next()}>
            {label || (this.state.ret && this.state.step !== 4 ? '로드맵 다시 보기' : '다음')}
          </button>
        </footer>
      );
    }

    // 0. 시작: 신입생은 바로, 재학생은 성적을 불러온다
    async load(k, get) {
      const say = (v) =>
          this.setState({
            prog: v,
          }),
        er = k === 'act' ? 'err2' : 'err';
      this.setState({
        busy: k,
        prog: null,
        [er]: '',
      });
      try {
        const v = await get(say),
          s = this.state;
        if (k === 'act') {
          const r = readActs(v);
          if (!r.list.length) throw new Error('none2');
          this.setState({
            busy: '',
            act: r.list,
            atot: r.tot,
            p: r.tot || ptSum(r.list),
          });
          return;
        }
        const r = readRows(v);
        if (!r.list.length) throw new Error('none');
        const now = NOWT[0] * 10 + NOWT[1],
          reg = [
            ...new Set(
              r.list.filter((q) => q.t && Number.isInteger(q.t[1])).map((q) => q.t[0] * 10 + q.t[1]),
            ),
          ].sort(),
          ut = r.gen ? 'gen' : r.bac ? 'bac' : s.ut,
          n0 = ut === 'new' ? 0 : 4,
          n = Math.max(0, reg.length - (reg[reg.length - 1] >= now ? 1 : 0));
        this.setState({
          busy: '',
          imp: r.list,
          gpa: r.gpa,
          doc: {
            again: r.again,
            fail: r.fail,
            tot: r.tot,
          },
          ut,
          inc: ut === 'gen' && r.inc.m + r.inc.must + r.inc.pick ? r.inc : s.inc,
          sem: Math.max(this.low9(ut, r.list), Math.min(7, n0 + n)),
          dept: r.dept || s.dept,
          t1: r.t1 || s.t1,
          t2: ut === 'bac' ? '' : r.t2 || s.t2,
          took: [],
          a: 0,
          b: 0,
          x: 0,
          pick: 0,
        });
      } catch (e) {
        this.setState({
          busy: '',
          [er]:
            PDFERR[e && e.message] ||
            PDFERR[e && e.name] ||
            '파일을 읽지 못했어요. 다시 저장하거나 화면을 캡처해 올려 주세요',
        });
      }
    }
    begin() {
      const s = this.state;
      return s.how !== 'old' ? this.hello() : s.chk && (s.imp || s.act) ? this.review() : this.bring();
    }
    hello() {
      const s = this.state,
        card = (t, d, a, go) => (
          <button className="s-go2" onClick={go}>
            <b>{t}</b>
            <span>{d}</span>
            <em>
              {a}
              {ico(AR, null, 18)}
            </em>
          </button>
        ),
        setU = (k) =>
          k !== s.ut &&
          this.setState({
            ut: k,
            sem: k === 'new' ? 1 : 5,
            t2: k === 'bac' ? '' : s.t2,
            took: [],
            a: 0,
            b: 0,
            x: 0,
            pick: 0,
          }),
        mv = s.ut !== 'new';
      return (
        <div className="s-w s-mid">
          <img className="s-bg" src="img/boogi-half.png" alt="손을 모으고 서 있는 상상부기" />
          {this.head(
            '한성대 생활, 어디쯤 와 있나요?',
            '몇 가지만 답하면 졸업까지의 진로 로드맵을 그려 줄게요',
          )}
          <div className="s-lb" id="st-utl">
            어떻게 입학했나요?
          </div>
          <div className="s-ut" role="radiogroup" aria-labelledby="st-utl">
            {[
              ['new', '신입생으로 입학'],
              ['gen', '일반편입'],
              ['bac', '학사편입'],
            ].map(([k, n]) => (
              <button key={k} role="radio" aria-checked={s.ut === k} className="s-k" onClick={() => setU(k)}>
                <b>{n}</b>
                <span>{RULES[k].d}</span>
              </button>
            ))}
          </div>
          <div className="s-lb">지금은 어떤가요?</div>
          <div className="s-two">
            {card(
              '이제 시작해요',
              mv ? '막 편입해서 한성대에서 들은 수업이 거의 없어요' : '들은 수업이 아직 거의 없어요',
              '진로부터 정하기',
              () =>
                this.setState({
                  how: 'new',
                  imp: null,
                  act: null,
                  p: 0,
                  step: 0,
                }),
            )}
            {card('다니는 중이에요', '성적과 비교과 내역을 불러와 한 번에 채워요', '내역 불러오기', () =>
              this.setState({
                how: 'old',
                chk: false,
              }),
            )}
          </div>
        </div>
      );
    }
    // 올리는 칸 하나. k: im 교과, act 비교과
    drop(k) {
      const s = this.state,
        act = k === 'act',
        got = act ? s.act : s.imp,
        err = act ? s.err2 : s.err,
        busy = s.busy === k,
        id = 'st-file-' + k,
        pk = act ? 'paste2' : 'paste',
        send = (fl) => {
          const l = [...fl].slice(0, 10);
          if (l.length && !s.busy) this.load(k, (say) => rowsFrom(l, say));
        };
      return (
        <section className="s-imp" aria-labelledby={id + 'h'}>
          <h2 id={id + 'h'}>{act ? '비교과 활동' : '교과 성적'}</h2>
          <p className="s-sub">{act ? '비교과, 수상, 봉사, 자격증' : '들은 수업, 학점, 성적'}</p>
          {got && !busy ? (
            <div className="s-got" role="status">
              {ico(CHK, 'var(--rt)', 26)}
              <div>
                <b>{act ? `활동 ${got.length}개, ${s.p}점` : `수업 ${got.length}개, ${sumCr(got)}학점`}</b>
                <span>다음 화면에서 확인하고 고칠 수 있어요</span>
              </div>
              <button
                className="s-b"
                onClick={() =>
                  this.setState(
                    act
                      ? {
                          act: null,
                          atot: 0,
                          p: 0,
                        }
                      : {
                          imp: null,
                          doc: null,
                          gpa: '',
                        },
                  )
                }
              >
                지우기
              </button>
            </div>
          ) : (
            <label
              className={'s-drop' + (s.over === k ? ' over' : '')}
              aria-busy={busy}
              onDragOver={(e) => {
                e.preventDefault();
                if (s.over !== k)
                  this.setState({
                    over: k,
                  });
              }}
              onDragLeave={() =>
                this.setState({
                  over: '',
                })
              }
              onDrop={(e) => {
                e.preventDefault();
                this.setState({
                  over: '',
                });
                send(e.dataTransfer.files);
              }}
            >
              <input
                id={id}
                type="file"
                multiple
                accept="application/pdf,.pdf,image/*"
                disabled={!!s.busy}
                aria-label={(act ? '비교과 활동' : '교과 성적') + ' PDF나 사진 고르기'}
                onChange={(e) => {
                  const l = [...e.target.files];
                  e.target.value = '';
                  send(l);
                }}
              />
              {ico('M12 16V4M7 9l5-5 5 5M4 15v4h16v-4', null, 32)}
              <b role={busy ? 'status' : undefined}>
                {busy
                  ? s.prog === null
                    ? '읽는 중이에요'
                    : `사진을 읽는 중이에요 ${Math.round(s.prog * 100)}%`
                  : 'PDF나 사진 고르기'}
              </b>
              <span>
                {busy && s.prog !== null
                  ? '사진 한 장에 10초쯤 걸려요. 처음에는 더 걸려요'
                  : '여러 장을 한 번에 골라도 돼요'}
              </span>
            </label>
          )}
          {err && (
            <p className="s-warn" role="alert">
              {err}
            </p>
          )}
          <details className="s-past s-pt">
            <summary>어디서 받나요?</summary>
            <ol className="s-ol">
              {(act
                ? [
                    '스마트자기관리시스템에 로그인해요',
                    '이름을 눌러 마이페이지로 가서 포트폴리오를 열어요',
                    '종합활동증명서를 PDF로 저장하거나 화면을 캡처해요',
                  ]
                : [
                    '종정시(종합정보시스템)에 로그인해요',
                    '성적 메뉴에서 누적 성적 조회를 열어요',
                    '출력에서 ‘PDF로 저장’을 고르거나 화면을 캡처해요',
                  ]
              ).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          </details>
          <a className="s-lk" href={act ? HSP : JJS} target="_blank" rel="noreferrer">
            {act ? '스마트자기관리시스템 열기' : '종정시 열기'}
            {ico('M14 5h5v5M19 5l-8 8M10 6H5v13h13v-5', null, 18)}
          </a>
          <p className="s-ad">{(act ? HSP : JJS).replace('https://', '')}</p>
          <details className="s-past s-pt">
            <summary>표를 복사해 붙여 넣기</summary>
            <textarea
              id={'st-' + pk}
              aria-label="복사한 표"
              rows={5}
              value={s[pk]}
              placeholder="표를 끌어서 복사한 뒤 여기에 붙여 넣으세요"
              onChange={(e) =>
                this.setState({
                  [pk]: e.target.value,
                })
              }
            />
            <button
              className="s-b"
              disabled={!s[pk].trim() || !!s.busy}
              onClick={() => this.load(k, async () => textRows(s[pk]))}
            >
              붙여 넣은 표 읽기
            </button>
          </details>
        </section>
      );
    }
    bring() {
      const s = this.state,
        any = s.imp || s.act;
      return (
        <div className="s-w s-wd">
          {this.head('지금까지의 기록을 불러올게요', '둘 다 올리면 가장 정확하고, 하나만 올려도 돼요')}
          <div className="s-ims">
            {this.drop('im')}
            {this.drop('act')}
          </div>
          <p className="s-src">
            파일과 사진은 이 브라우저 안에서만 읽고 어디로도 보내지 않아요. 이름과 학번은 저장하지 않아요.
            사진은 표가 반듯하고 글자가 또렷할수록 잘 읽혀요
          </p>
          <div className="s-alt">
            <button
              className="s-b"
              disabled={!!s.busy}
              onClick={() =>
                this.setState({
                  step: 0,
                  how: 'hand',
                  imp: null,
                  act: null,
                })
              }
            >
              파일 없이 직접 고를게요
            </button>
            <button
              className="s-b"
              disabled={!!s.busy}
              onClick={async () => {
                await this.load('im', async () => textRows(SAMPLE));
                await this.load('act', async () => textRows(SAMPLE2));
              }}
            >
              예시 기록으로 해 보기
            </button>
            <button
              className="s-b"
              disabled={!!s.busy}
              onClick={() =>
                this.load('act', async (say) => {
                  say(0);
                  return rowsFrom([await samplePic()], say);
                })
              }
            >
              예시 사진으로 해 보기
            </button>
          </div>
          <footer className="s-f">
            <button
              className="s-b"
              onClick={() =>
                this.setState({
                  how: '',
                  err: '',
                  err2: '',
                })
              }
            >
              이전
            </button>
            <p className="s-hint">
              {any && !(s.imp && s.act)
                ? s.imp
                  ? '비교과는 나중에 적어도 돼요'
                  : '수업은 뒤에서 직접 고를 수 있어요'
                : ''}
            </p>
            <button
              className="s-n"
              disabled={!any || !!s.busy}
              onClick={() => {
                this.setState({
                  chk: true,
                });
                if (this.top.current) this.top.current.scrollTop = 0;
              }}
            >
              확인하기
            </button>
          </footer>
        </div>
      );
    }
    review() {
      const s = this.state,
        l = s.imp || [],
        ac = s.act || [],
        dc = s.doc || {
          fail: [],
          again: 0,
          tot: 0,
        },
        cr = sumCr(l),
        ask = l.filter((q) => q.v === '?').length,
        noA = l.filter((q) => q.v === 'pi|').length,
        noG = l.filter((q) => !q.g).length,
        tn = (t) =>
          t
            ? `${t[0]}년 ${
                {
                  1: '1학기',
                  1.5: '여름방학',
                  2: '2학기',
                  2.5: '겨울방학',
                }[t[1]]
              }`
            : '학기 모름',
        gs = [...new Set(l.map((q) => tn(q.t)))],
        set = (i, o) =>
          this.setState({
            imp: l.map((q, j) =>
              j === i
                ? {
                    ...q,
                    ...o,
                    guess: false,
                  }
                : q,
            ),
          }),
        off = dc.tot && dc.tot !== cr;
      const setA = (i, o) => {
          const n = ac.map((q, j) =>
            j === i
              ? {
                  ...q,
                  ...o,
                }
              : q,
          );
          this.setState({
            act: n,
            ...(o.pt !== undefined
              ? {
                  p: ptSum(n),
                  atot: 0,
                }
              : {}),
          });
        },
        X = 'M6 6l12 12M18 6L6 18',
        ps = ptSum(ac);
      return (
        <div className="s-w">
          {this.head('이렇게 읽었어요', '맞는지 보고, 다른 것만 고쳐 주세요. 이름도 눌러서 고칠 수 있어요')}
          {l.length > 0 && (
            <section>
              <div className="s-us">
                <div>
                  <b>{`수업 ${l.length}개, ${cr}학점`}</b>
                  <span>
                    {[
                      s.gpa && `평점 ${s.gpa} (읽은 성적으로 계산)`,
                      dc.tot === cr && '성적표의 총 취득학점과 같아요',
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </div>
              </div>
              {!!off && (
                <p
                  className="s-warn"
                  role="status"
                >{`성적표에는 총 ${dc.tot}학점으로 적혀 있어요. ${Math.abs(dc.tot - cr)}학점 차이가 나니 빠지거나 겹친 수업이 없는지 봐 주세요`}</p>
              )}
              {ask + noA > 0 && (
                <p className="s-warn" role="status">
                  {[ask && `이수구분을 못 읽은 수업 ${ask}개`, noA && `영역을 모르는 선택필수 ${noA}개`]
                    .filter(Boolean)
                    .join(', ') + '를 확인해 주세요. 졸업 점검에 쓰여요'}
                </p>
              )}
              {noG > 0 && noG < l.length && (
                <p className="s-src">{`성적을 못 읽은 수업이 ${noG}개 있어요. 통과하지 못한 수업이면 빼 주세요`}</p>
              )}
              {(dc.again > 0 || dc.fail.length > 0) && (
                <p className="s-src">
                  {[
                    dc.again > 0 && `재수강 ${dc.again}개는 마지막 성적만 남겼어요`,
                    dc.fail.length > 0 &&
                      `통과하지 못한 ${dc.fail.join(', ')}${josa(dc.fail[dc.fail.length - 1], '은', '는')} 뺐어요`,
                  ]
                    .filter(Boolean)
                    .join('. ')}
                </p>
              )}
              {gs.map((g) => (
                <section key={g as any} className="s-tg">
                  <h2>
                    {g as any}
                    <small>{`${sumCr(l.filter((q) => tn(q.t) === g))}학점`}</small>
                  </h2>
                  <ul>
                    {l.map(
                      (q, i) =>
                        tn(q.t) === g && (
                          <li key={i}>
                            <input
                              id={'st-n' + i}
                              aria-label="과목명"
                              value={q.n}
                              maxLength={40}
                              onChange={(e) =>
                                set(i, {
                                  n: e.target.value,
                                })
                              }
                            />
                            <span>
                              {`${q.cr}학점`}
                              {q.g && ` · ${q.g}`}
                            </span>
                            <select
                              id={'st-v' + i}
                              aria-label={q.n + ' 이수구분'}
                              className={q.v === '?' || q.v === 'pi|' ? 'ask' : ''}
                              value={q.v}
                              onChange={(e) =>
                                set(i, {
                                  v: e.target.value,
                                })
                              }
                            >
                              {CATS.map(([v, n]) => (
                                <option key={v} value={v} disabled={v === '?'}>
                                  {n}
                                </option>
                              ))}
                            </select>
                            <button
                              aria-label={q.n + ' 빼기'}
                              onClick={() =>
                                this.setState({
                                  imp: l.length > 1 ? l.filter((_, j) => j !== i) : null,
                                })
                              }
                            >
                              {ico(X, null, 18)}
                            </button>
                          </li>
                        ),
                    )}
                  </ul>
                </section>
              ))}
            </section>
          )}
          {ac.length > 0 && (
            <section className="s-as">
              <div className="s-us">
                <div>
                  <b>{`활동 ${ac.length}개, 비교과 ${s.p}점`}</b>
                  <span>
                    {s.atot ? '적혀 있는 인정 합계를 그대로 썼어요' : '학기마다 200점까지만 더했어요'}
                  </span>
                </div>
                <label className="s-num">
                  <span>인정 점수</span>
                  <input
                    id="st-p3"
                    inputMode="numeric"
                    value={s.p || ''}
                    placeholder="0"
                    onChange={(e) =>
                      this.setState({
                        p: Math.min(3000, +e.target.value.replace(/\D/g, '') || 0),
                      })
                    }
                  />
                </label>
              </div>
              {s.atot > 0 && s.atot !== ps && (
                <p className="s-src">{`읽은 활동의 점수를 더하면 ${ps}점이에요. 빠진 활동이 있거나 인정 한도 때문에 다를 수 있어요`}</p>
              )}
              <p className="s-src">맡은 일을 고르면 나비에 바로 색이 물들어요. 나중에 적어도 돼요</p>
              {AKD.filter((k) => ac.some((q) => q.k === k)).map((k) => (
                <section key={k} className="s-tg">
                  <h2>
                    {k}
                    <small>{`${ac.filter((q) => q.k === k).length}개`}</small>
                  </h2>
                  <ul>
                    {ac.map(
                      (q, i) =>
                        q.k === k && (
                          <li key={i} className="ac">
                            <input
                              id={'st-an' + i}
                              aria-label="활동 이름"
                              value={q.n}
                              maxLength={40}
                              onChange={(e) =>
                                setA(i, {
                                  n: e.target.value,
                                })
                              }
                            />
                            <span>{[tn(q.t), q.hr && `${q.hr}시간`].filter(Boolean).join(' · ')}</span>
                            <label className="s-pp">
                              <input
                                id={'st-ap' + i}
                                aria-label={q.n + ' 포인트'}
                                inputMode="numeric"
                                value={q.pt || ''}
                                placeholder="0"
                                onChange={(e) =>
                                  setA(i, {
                                    pt: Math.min(200, +e.target.value.replace(/\D/g, '') || 0),
                                  })
                                }
                              />
                              점
                            </label>
                            <select
                              id={'st-aw' + i}
                              aria-label={q.n + ' 맡은 일'}
                              value={q.w}
                              onChange={(e) =>
                                setA(i, {
                                  w: e.target.value,
                                })
                              }
                            >
                              <option value="">맡은 일 (선택)</option>
                              {KS.map((t) => (
                                <optgroup key={t} label={GRP[t]}>
                                  {Object.keys(W)
                                    .filter((w) => tk(w) === t)
                                    .map((w) => (
                                      <option key={w} value={w}>
                                        {W[w][1]}
                                      </option>
                                    ))}
                                </optgroup>
                              ))}
                            </select>
                            <button
                              aria-label={q.n + ' 빼기'}
                              onClick={() => {
                                const n = ac.filter((_, j) => j !== i);
                                this.setState({
                                  act: n.length ? n : null,
                                  ...(s.atot
                                    ? {}
                                    : {
                                        p: ptSum(n),
                                      }),
                                });
                              }}
                            >
                              {ico(X, null, 18)}
                            </button>
                          </li>
                        ),
                    )}
                  </ul>
                </section>
              ))}
            </section>
          )}
          {this.foot(
            false,
            () =>
              this.setState({
                chk: false,
              }),
            s.bk ? '돌아가기' : s.ret ? null : '진로 정하기',
            ask ? `확인할 수업 ${ask}개` : '',
          )}
        </div>
      );
    }

    // 1. 진로
    job() {
      const s = this.state,
        q = s.q.trim(),
        hit = q ? find(q) : [],
        f = FLD.find((x) => x.k === s.jf),
        list = q
          ? hit.slice(0, 9)
          : f
            ? f.j
            : [
                '데이터 분석가',
                '콘텐츠 기획자',
                'UX/UI 디자이너',
                '마케터',
                '공무원',
                '웹 개발자',
                '패션 디자이너',
                '기록물관리사',
                '반도체 엔지니어',
              ],
        ok = s.job || s.jf || s.un || s.wish;
      const pick = (j) =>
        this.setState({
          job: s.job === j ? '' : j,
          wish: '',
          un: false,
        });
      return (
        <div className="s-w">
          {this.head(
            '어떤 일을 하고 싶나요?',
            '정하지 않아도 괜찮아요. 직업 이름을 적거나 분야만 골라도 되고, 나중에 언제든 바꿀 수 있어요',
          )}
          <button
            className="s-un"
            aria-pressed={s.un}
            onClick={() =>
              this.setState({
                un: !s.un,
                job: '',
                wish: '',
                jf: '',
                q: '',
              })
            }
          >
            <b>아직 모르겠어요</b>
            <span>
              괜찮아요. 흥미와 관심 분야로 어울리는 길을 먼저 보여 줄게요. 1학년은 수업과 활동을 해 보며
              정하는 때예요
            </span>
          </button>
          {!s.un && (
            <>
              <label className="s-in">
                <span className="s-lb">목표 직업</span>
                <input
                  id="st-job"
                  value={s.q}
                  maxLength={20}
                  autoComplete="off"
                  placeholder="예: 마케터, 큐레이터, 앱 개발"
                  onChange={(e) =>
                    this.setState({
                      q: e.target.value,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing && hit[0]) pick(hit[0]);
                  }}
                />
              </label>
              {!q && <div className="s-lb">분야로 찾기</div>}
              {!q && (
                <div className="s-chips" role="group" aria-label="분야">
                  {FLD.map((x) => (
                    <button
                      key={x.k as any}
                      className="s-c"
                      aria-pressed={s.jf === x.k}
                      onClick={() =>
                        this.setState({
                          jf: s.jf === x.k ? '' : x.k,
                          q: '',
                          un: false,
                          job: '',
                          wish: '',
                        })
                      }
                    >
                      {x.n}
                    </button>
                  ))}
                </div>
              )}
              <div className="s-lb" role="status">
                {q
                  ? hit.length
                    ? `‘${q}’에 가까운 직업`
                    : `‘${q}’${josa(q, '은', '는')} 아직 보기에 없어요`
                  : f
                    ? `${f.n} 직업`
                    : '이런 직업은 어때요?'}
              </div>
              <div className="s-jobs">
                {list.map((j) => (
                  <button key={j} className="s-k" aria-pressed={s.job === j} onClick={() => pick(j)}>
                    <b>{j}</b>
                    <span>{JD[j]}</span>
                  </button>
                ))}
                {q && !hit.includes(q) && (
                  <button
                    className="s-k s-new"
                    aria-pressed={s.wish === q}
                    onClick={() =>
                      this.setState({
                        wish: s.wish === q ? '' : q,
                        job: '',
                        un: false,
                      })
                    }
                  >
                    <b>{`‘${q}’ 그대로 적기`}</b>
                    <span>답을 보고 어울리는 직업을 함께 보여 줄게요</span>
                  </button>
                )}
              </div>
            </>
          )}
          {this.foot(
            !ok,
            undefined,
            null,
            s.job ? `목적지: ${s.job}` : s.wish ? `목적지: ${s.wish}` : f ? `${f.n} 분야만 정했어요` : '',
          )}
        </div>
      );
    }

    // 2. 성향: 둘 중 하나
    // 문항마다 다섯 칸 가운데 하나를 고르는 표
    scale(rows, lab, val, set, off = 0) {
      return (
        <div className="s-lk5">
          <div className="s-lh" aria-hidden>
            <span>문항</span>
            {lab.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          {rows.map((r, n) => (
            <div
              key={r.t}
              className={'s-lr' + (val[off + n] !== null ? ' ok' : '')}
              role="radiogroup"
              aria-label={r.t}
            >
              <p>
                <em>{off + n + 1}</em>
                <span>
                  {r.t}
                  {r.d && <small>{r.d}</small>}
                </span>
              </p>
              <div>
                {lab.map((t, v) => (
                  <button
                    key={v}
                    role="radio"
                    aria-checked={val[off + n] === v}
                    aria-label={t}
                    title={t}
                    onClick={() => set(off + n, v)}
                  >
                    <i />
                  </button>
                ))}
              </div>
              <div className="s-le" aria-hidden>
                <span>{lab[0]}</span>
                <span>{lab[4]}</span>
              </div>
            </div>
          ))}
        </div>
      );
    }
    // 검사 건너뛰기: 시간표·졸업 학점만 챙기고 싶은 사람도 쓸 수 있게. 건너뛰면 추천이 덜 정확하다고 먼저 알린다
    skipBox() {
      const s = this.state;
      if (!s.skq)
        return (
          <button className="s-sk" onClick={() => this.setState({ skq: true })}>
            검사 건너뛰기
          </button>
        );
      return (
        <div className="s-skw" role="alertdialog" aria-labelledby="s-skh" aria-describedby="s-skd">
          <b id="s-skh">검사를 건너뛸까요?</b>
          <p id="s-skd">
            성향을 알 수 없어서 어울리는 직업과 트랙 추천, 나비 색이 정확하지 않을 수 있어요. 시간표와 졸업 학점
            관리는 그대로 쓸 수 있어요. 검사는 나중에 설정의 ‘진로 설정 다시 하기’에서 언제든 할 수 있어요
          </p>
          <div>
            <button className="s-b" autoFocus onClick={() => this.setState({ skq: false })}>
              검사할게요
            </button>
            <button
              className="s-n"
              onClick={() => {
                // 다시 하는 중이면 예전 결과는 그대로 두고 로드맵으로 돌아간다
                this.setState(
                  s.ret ? { skq: false } : { skq: false, pi: 0, ab: PAIR.map(() => null), nc: COMMON.map(() => null) },
                );
                this.go(s.ret ? 6 : 3);
              }}
            >
              건너뛰기
            </button>
          </div>
        </div>
      );
    }
    pair() {
      const s = this.state,
        P = 6,
        pg = Math.min(s.pi, PAIR.length / P),
        top = () => {
          if (this.top.current) this.top.current.scrollTop = 0;
        },
        to = (n) => {
          this.setState({
            pi: n,
          });
          top();
        };
      if (pg === PAIR.length / P) return this.kind(to);
      const l = PAIR.slice(pg * P, pg * P + P),
        left = l.filter((_, n) => s.ab[pg * P + n] === null).length,
        done = s.ab.filter((v) => v !== null).length;
      return (
        <div className="s-w">
          {this.head(
            '직업 흥미 검사',
            pg
              ? ''
              : '잘하는지, 돈을 많이 버는지는 생각하지 말고 얼마나 하고 싶은지만 골라 주세요. 정답은 없고 3분쯤 걸려요',
          )}
          {this.skipBox()}
          <div
            className="s-pg"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={PAIR.length}
            aria-valuenow={done}
            aria-label="답한 문항"
          >
            <i
              style={{
                width: (done / PAIR.length) * 100 + '%',
              }}
            />
          </div>
          {this.scale(
            l.map((q) => ({
              t: q[1],
            })),
            LK5,
            s.ab,
            (i, v) => {
              const ab = s.ab.slice();
              ab[i] = v;
              this.setState({
                ab,
              });
            },
            pg * P,
          )}
          <footer className="s-f">
            <button className="s-b" onClick={() => (pg ? to(pg - 1) : this.go(s.ret ? 6 : 0))}>
              이전
            </button>
            <p className="s-hint" role="status">
              {left ? `이 쪽에 ${left}문항 남았어요` : `${done} / ${PAIR.length}`}
            </p>
            <button className="s-n" disabled={left > 0} onClick={() => to(pg + 1)}>
              {pg === PAIR.length / P - 1 ? '결과 보기' : '다음'}
            </button>
          </footer>
          {!pg && (
            <p className="s-src">
              홀랜드(RIASEC) 이론을 바탕으로 유형마다 5문항씩, 5점 척도로 만든 탐색용 검사예요. 결과는 이
              브라우저에만 저장돼요
            </p>
          )}
        </div>
      );
    }
    // 검사 결과: 여섯 유형의 점수와 코드
    kind(to) {
      const s = this.state,
        pts = RIA.map(([k, c, d]) => ({
          k,
          c,
          d,
          v: s.ab.reduce((q, a, i) => q + (PAIR[i][0] === k ? (a || 0) + 1 : 0), 0),
        })),
        l = pts.slice().sort((a, b) => b.v - a.v),
        [a, b] = l,
        gap = a.v - l[5].v,
        ia = RIA.findIndex((q) => q[0] === a.k),
        ib = RIA.findIndex((q) => q[0] === b.k),
        far = Math.min((ia - ib + 6) % 6, (ib - ia + 6) % 6),
        flat = gap === 0,
        dk = this.props.dk,
        col = (k) => T[k][dk ? 4 : 1];
      const xy = (i, r) => {
          const t = -Math.PI / 2 + (i * Math.PI) / 3;
          return [150 + r * Math.cos(t), 138 + r * Math.sin(t)].map((q) => q.toFixed(1)).join(' ');
        },
        ring = (r) => 'M' + pts.map((_, i) => xy(i, r)).join('L') + 'z';
      const row = (t, v, d) => (
        <div>
          <dt>{t}</dt>
          <dd>
            <b>{v}</b>
            <span>{d}</span>
          </dd>
        </div>
      );
      return (
        <div className="s-w">
          {this.head(
            flat ? '아직 한쪽으로 기울지 않았어요' : `${KIND6[a.k]}·${KIND6[b.k]} 흥미가 가장 높아요`,
            flat
              ? '모든 유형의 점수가 같아요. 다시 해 보거나, 여러 활동을 경험한 뒤에 정해도 좋아요'
              : '점수가 높을수록 그 일을 하고 싶은 마음이 커요. 능력을 뜻하지는 않아요',
          )}
          <section className="s-kd" aria-label="흥미 유형 결과">
            <svg viewBox="0 0 300 280" aria-hidden>
              {[25, 50, 75, 100].map((r) => (
                <path key={r} d={ring(r)} className="g" />
              ))}
              {pts.map((_, i) => (
                <path key={i} d={`M150 138L${xy(i, 100)}`} className="g" />
              ))}
              <path
                d={'M' + pts.map((q, i) => xy(i, ((q.v - 5) / 20) * 100)).join('L') + 'z'}
                className="v"
              />
              {pts.map((q, i) => {
                const [x, y] = xy(i, 119).split(' ');
                return (
                  <text key={q.k} x={x} y={+y + 6} textAnchor="middle">
                    {q.c}
                  </text>
                );
              })}
            </svg>
            <ul>
              {l.map((q, n) => (
                <li key={q.k} className={n < 2 && !flat ? 'on' : ''}>
                  <span>
                    <b>{`${KIND6[q.k]} (${q.c})`}</b>
                    <small>{GRP[q.k]}</small>
                  </span>
                  <i aria-hidden>
                    <i
                      style={{
                        width: ((q.v - 5) / 20) * 100 + '%',
                        background: col(q.k),
                      }}
                    />
                  </i>
                  <em>
                    {q.v}
                    <small>{' / 25'}</small>
                  </em>
                </li>
              ))}
            </ul>
          </section>
          {!flat && (
            <section className="s-fy">
              <FlyPic b={seedFly(seedOf(s), dk, 1)} w={150} />
              <div>
                <b>내 나비의 첫 색이에요</b>
                <p>
                  검사에서 높게 나온 세 유형의 색으로 칠했어요. 나중에 맡은 일을 적으면 실제로 경험한 일의
                  색으로 바뀌어요
                </p>
              </div>
            </section>
          )}
          {!flat && (
            <dl className="s-ki">
              {row(
                '흥미 코드',
                a.c + b.c,
                `${a.d}. ${b.d}${b.v === l[2].v ? `. ${KIND6[l[2].k]}도 같은 점수예요` : ''}`,
              )}
              {row(
                '뚜렷한 정도',
                gap >= 10 ? '뚜렷해요' : gap >= 5 ? '보통이에요' : '고른 편이에요',
                `가장 높은 점수와 낮은 점수가 ${gap}점 차이 나요`,
              )}
              {row(
                '두 유형의 거리',
                far === 1 ? '가까워요' : far === 2 ? '보통이에요' : '멀어요',
                far === 1
                  ? '육각형에서 붙어 있어 함께 쓰이는 일이 많아요'
                  : far === 2
                    ? '함께 쓰이는 일을 찾아 이어 보면 좋아요'
                    : '서로 다른 두 흥미를 잇는 일이나 두 트랙 조합을 살펴봐요',
              )}
            </dl>
          )}
          <p className="s-src">
            {'팀이 만든 탐색용 문항이라 다른 사람과 견준 표준점수는 나오지 않아요. 정식 검사는 '}
            <a href="https://www.work24.go.kr" target="_blank" rel="noreferrer">
              고용24 직업선호도검사
            </a>
            {'나 '}
            <a href="https://www.career.go.kr" target="_blank" rel="noreferrer">
              커리어넷
            </a>
            에서 받을 수 있어요
          </p>
          <footer className="s-f">
            <button className="s-b" onClick={() => to(PAIR.length / 6 - 1)}>
              이전
            </button>
            <button
              className="s-b"
              onClick={() => {
                this.setState({
                  ab: PAIR.map(() => null),
                });
                to(0);
              }}
            >
              다시 하기
            </button>
            {/* 건너뛰었던 직업공통능력 진단이 비어 있으면 그것도 이어서 한다 */}
            <button className="s-n" onClick={() => this.go(s.ret && s.nc.some((v) => v !== null) ? 6 : 2)}>
              {s.ret && s.nc.some((v) => v !== null) ? '로드맵 다시 보기' : '다음'}
            </button>
          </footer>
        </div>
      );
    }
    // 2-2. 직업공통능력
    common() {
      const s = this.state,
        n = s.nc.filter((v) => v !== null).length;
      return (
        <div className="s-w">
          {this.head(
            '직업공통능력 자가 진단',
            '지금의 나와 얼마나 비슷한지 골라 주세요. 낮은 것은 로드맵에서 키울 수 있게 넣어 줄게요',
          )}
          {this.skipBox()}
          {this.scale(
            COMMON.map((c) => ({
              t: c.q,
              d: `${c.n} (${c.s})`,
            })),
            AG5,
            s.nc,
            (i, v) => {
              const nc = s.nc.slice();
              nc[i] = v;
              this.setState({
                nc,
              });
            },
          )}
          <p className="s-src">NCS 직업공통능력 7개 영역(2026년 4월 개편)을 스스로 짚어 보는 문항이에요</p>
          {this.foot(
            n < COMMON.length,
            () =>
              this.setState({
                step: 1,
                pi: PAIR.length / 6,
              }),
            null,
            `${n} / ${COMMON.length}`,
          )}
        </div>
      );
    }

    // 3. 관심
    like() {
      const s = this.state,
        tog = (k) => {
          const on = s.fi.includes(k);
          if (!on && s.fi.length > 2) return;
          this.setState({
            fi: on ? s.fi.filter((x) => x !== k) : [...s.fi, k],
            tp: on ? s.tp.filter((x) => !x.startsWith(k + '|')) : s.tp,
          });
        },
        sel = s.fi.map((k) => FLD.find((f) => f.k === k));
      return (
        <div className="s-w">
          {this.head(
            '관심 있는 분야를 골라 주세요',
            '관심 있는 순서대로 3개까지 고를 수 있어요. 목표 직업과 달라도 돼요',
          )}
          <div className="s-fl">
            {FLD.map((f) => {
              const n = s.fi.indexOf(f.k),
                on = n >= 0;
              return (
                <button
                  key={f.k as any}
                  className="s-fk"
                  aria-pressed={on}
                  disabled={!on && s.fi.length > 2}
                  onClick={() => tog(f.k)}
                >
                  <b>{f.n}</b>
                  <span>
                    {f.t
                      .slice(0, 2)
                      .map((t) => t.replace(/(트랙|전공)$/, ''))
                      .join(', ') + (f.t.length > 2 ? ` 외 ${f.t.length - 2}` : '')}
                  </span>
                  {on && <i>{n + 1}</i>}
                </button>
              );
            })}
          </div>
          {sel.length > 0 && (
            <section className="s-tp">
              <h2>그중에서도 해 보고 싶은 일은?</h2>
              {sel.map((f) => (
                <div key={f.k} className="s-tr">
                  <b>{f.n}</b>
                  <div className="s-chips">
                    {f.p.map((p) => {
                      const id = f.k + '|' + p.n,
                        on = s.tp.includes(id);
                      return (
                        <button
                          key={id}
                          className="s-c"
                          aria-pressed={on}
                          onClick={() =>
                            this.setState({
                              tp: on ? s.tp.filter((x) => x !== id) : [...s.tp, id],
                            })
                          }
                        >
                          {p.n}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </section>
          )}
          {this.foot(!s.fi.length, undefined, null, s.fi.length ? `${s.fi.length} / 3` : '')}
        </div>
      );
    }

    // 불러온 성적이 들어갈 수 있는 가장 이른 학기. 적힌 학기 수와 학기마다 들을 수 있는 학점(첫 학기 18, 그다음 21)으로 센다
    low9(ut = this.state.ut, l = this.state.imp) {
      const n0 = RULES[ut].tot === 4 ? 4 : 0;
      if (!l || !l.length) return n0;
      const t = new Set(l.filter((q) => q.t && Number.isInteger(q.t[1])).map((q) => q.t.join())).size,
        cr = sumCr(l);
      let n = Math.max(1, t);
      while (maxCr(n) < cr && n < RULES[ut].tot) n++;
      return Math.min(7, n0 + n - 1);
    }
    // 4. 학교 정보
    school() {
      const s = this.state,
        R = RULES[s.ut],
        // 1학년은 단과대학까지만 골라도 된다. 그때는 그 단과대학의 트랙을 모두 열어 둔다
        dep = DP.find((x) => x.n === s.dept) || (isColl(s.dept) ? { n: s.dept, t: t1Of(s.dept) } : null),
        fresh = s.ut === 'new' && s.sem <= 1,
        free = s.dept === '상상력인재학부',
        all = DEPT.flatMap((c) => c.d),
        l1 = !dep ? [] : t1Of(s.dept),
        clr = {
          took: [],
          a: 0,
          b: 0,
          x: 0,
          pick: 0,
        };
      const sems = R.tot === 4 ? [4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7],
        low = this.low9(),
        num = (k, n) => (
          <label key={k} className="s-num">
            <span>{n}</span>
            <input
              id={'st-' + k}
              inputMode="numeric"
              value={s.inc[k] || ''}
              placeholder="0"
              onChange={(e) =>
                this.setState({
                  inc: {
                    ...s.inc,
                    [k]: Math.min(65, +e.target.value.replace(/\D/g, '') || 0),
                  },
                })
              }
            />
            학점
          </label>
        );
      const same = s.t1 && s.t1 === s.t2,
        over = s.inc.m + s.inc.must + s.inc.pick > 65;
      const ask9 = s.ret || !!this.props.prof; // 처음 화면에서 이미 물었으면 다시 묻지 않는다
      return (
        <div className="s-w">
          {this.head(
            '졸업 기준을 맞춰 볼게요',
            ask9
              ? '입학 유형과 학기에 따라 들어야 할 학점이 달라요'
              : '학기와 소속에 따라 남은 수업이 달라요',
          )}
          {ask9 && <div className="s-lb">입학 유형</div>}
          {ask9 && (
            <div className="s-ut">
              {Object.keys(RULES).map((k) => (
                <button
                  key={k}
                  className="s-k"
                  aria-pressed={s.ut === k}
                  onClick={() =>
                    s.ut !== k &&
                    this.setState({
                      ut: k,
                      sem: Math.max(this.low9(k), k === 'new' ? 1 : 5),
                      ...clr,
                      t2: k === 'bac' ? '' : s.t2,
                    })
                  }
                >
                  <b>{RULES[k].nm}</b>
                  <span>{RULES[k].d}</span>
                </button>
              ))}
            </div>
          )}
          <div className="s-lb">지금 학기</div>
          <div className="s-chips">
            {sems.map((n) => (
              <button
                key={n}
                className="s-c"
                disabled={n < low}
                aria-pressed={s.sem === n}
                onClick={() =>
                  this.setState({
                    sem: n,
                    ...clr,
                  })
                }
              >{`${(n >> 1) + 1}학년 ${(n % 2) + 1}학기`}</button>
            ))}
          </div>
          {low > sems[0] && (
            <p
              className="sm"
              style={{
                margin: '6px 0 0',
              }}
            >
              {`불러온 ${sumCr(s.imp)}학점을 들으려면 ${(low >> 1) + 1}학년 ${(low % 2) + 1}학기는 돼야 해요`}
            </p>
          )}
          <div className="s-g2">
            <label className="s-in">
              <span className="s-lb">소속</span>
              <select
                id="st-dept"
                value={s.dept}
                onChange={(e) => {
                  const v = e.target.value,
                    x = DP.find((y) => y.n === v) || (isColl(v) ? { n: v, t: t1Of(v) } : null);
                  this.setState({
                    dept: e.target.value,
                    t1:
                      x && x.t.length === 1 && t1Of(x.n).length === 1
                        ? x.t[0]
                        : x && t1Of(x.n).includes(s.t1)
                          ? s.t1
                          : '',
                    ...clr,
                  });
                }}
              >
                <option value="">{fresh ? '단과대학이나 학부 고르기' : '학부나 학과 고르기'}</option>
                {DEPT.map((c) => (
                  <optgroup key={c.c} label={c.c}>
                    {(fresh || s.dept === c.c) && (
                      <option value={c.c}>{`${c.c} (학부는 아직 안 정함)`}</option>
                    )}
                    {c.d.map((x) => (
                      <option key={x.n} value={x.n}>
                        {x.n}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="s-in">
              <span className="s-lb">이름 (선택)</span>
              <input
                id="st-nm"
                value={s.nm}
                maxLength={12}
                placeholder="예: 김한성"
                onChange={(e) =>
                  this.setState({
                    nm: e.target.value,
                  })
                }
              />
            </label>
          </div>
          {!fresh && (
            <>
              <div className="s-chips" style={{ marginTop: '12px' }}>
                <button
                  className="s-c"
                  aria-pressed={!!s.back}
                  onClick={() => this.setState({ back: !s.back })}
                >
                  휴학했다가 돌아왔어요
                </button>
              </div>
              {s.back && (
                <div className="s-g2">
                  <label className="s-in">
                    <span className="s-lb">입학한 해</span>
                    <select
                      id="st-byr"
                      value={s.byr || ''}
                      onChange={(e) => this.setState({ byr: +e.target.value })}
                    >
                      <option value="">고르기</option>
                      {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017].map((y) => (
                        <option key={y} value={y}>{`${y}년 (${y % 100}학번)`}</option>
                      ))}
                    </select>
                  </label>
                  <label className="s-in">
                    <span className="s-lb">마지막으로 다닌 해</span>
                    <select
                      id="st-blast"
                      value={s.blast || ''}
                      onChange={(e) => this.setState({ blast: +e.target.value })}
                    >
                      <option value="">고르기</option>
                      {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017].map((y) => (
                        <option key={y} value={y}>{`${y}년`}</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              {s.back && (
                <p className="sm" style={{ margin: '6px 0 0' }}>
                  소속과 트랙은 지금 이름으로 골라 주세요. 예전 이름이 바뀌었다면 시작한 뒤 복학 안내에서 알려
                  줄게요
                </p>
              )}
            </>
          )}
          {fresh && (
            <p className="sm" style={{ margin: '6px 0 0' }}>
              1학년은 단과대학까지만 골라도 돼요. 학부와 트랙은 1학년 동안 수업을 들어 보고 2학년이 되기 전에
              정해요
            </p>
          )}
          {dep && (
            <div className="s-g2">
              <label className="s-in">
                <span className="s-lb">1트랙</span>
                <select
                  id="st-t1"
                  value={s.t1}
                  onChange={(e) =>
                    this.setState({
                      t1: e.target.value,
                      ...clr,
                    })
                  }
                >
                  <option value="">아직 안 정함</option>
                  {l1.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {dep && !free && <span className="s-lb">{`1트랙은 ${collOf(s.dept)} 안에서 골라요`}</span>}
              </label>
              {s.ut !== 'bac' && (
                <label className="s-in">
                  <span className="s-lb">2트랙</span>
                  <select
                    id="st-t2"
                    value={s.t2}
                    onChange={(e) =>
                      this.setState({
                        t2: e.target.value,
                        ...clr,
                      })
                    }
                  >
                    <option value="">아직 안 정함</option>
                    {DEPT.map((c) => (
                      <optgroup key={c.c} label={c.c}>
                        {c.d
                          .flatMap((x) => x.t)
                          .filter((t) => t !== s.t1)
                          .map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}
          {dep && (
            <p className="s-src">
              {same
                ? '1트랙과 2트랙은 달라야 해요'
                : (free
                    ? '상상력인재학부는 모든 단과대에서 고를 수 있어요(예술학부 제외).'
                    : '1트랙은 입학한 학부 안에서, 2트랙은 학교 전체에서 골라요.') +
                  ' 안 정했으면 비워 두세요. 답에 맞는 트랙을 추천해 줄게요' +
                  (/학과$/.test(s.dept)
                    ? '. 학과로 입학했다면 이수 방법이 다를 수 있으니 학과에도 확인하세요'
                    : '')}
            </p>
          )}
          {s.ut === 'gen' && (
            <div className="s-tp">
              <h2>인정받은 65학점 중에서</h2>
              <div className="s-nums">
                {num('m', '1트랙 전공')}
                {num('must', '교양필수')}
                {num('pick', '선택필수교양')}
              </div>
              {over && <p className="s-warn">합계가 65학점을 넘었어요</p>}
            </div>
          )}
          {s.imp && (
            <div className="s-us s-im">
              <div>
                <b>{`${sumCr(s.imp)}학점 불러옴`}</b>
                <span>
                  {`들은 수업 ${s.imp.length}개` +
                    (s.act ? `와 활동 ${s.act.length}개` : '') +
                    '를 학기마다 넣어 둘게요'}
                </span>
              </div>
              <button
                className="s-b"
                onClick={() =>
                  this.setState({
                    step: -1,
                    how: 'old',
                    chk: true,
                    bk: 4,
                  })
                }
              >
                내역 고치기
              </button>
            </div>
          )}
          {s.imp && (
            <div className="s-sts">
              <label className="s-st">
                <span>
                  {'비교과 점수 '}
                  <small>스마트자기관리시스템의 비교과포인트 내역에서 볼 수 있어요</small>
                </span>
                <input
                  id="st-p2"
                  inputMode="numeric"
                  value={s.p || ''}
                  placeholder="0"
                  onChange={(e) =>
                    this.setState({
                      p: Math.min(1600, +e.target.value.replace(/\D/g, '') || 0),
                    })
                  }
                />
              </label>
            </div>
          )}
          {this.foot(!s.dept || same || over || s.sem < low, undefined, s.imp ? '로드맵 만들기' : null)}
        </div>
      );
    }

    // 4-2. 들은 수업
    took() {
      const s = this.state,
        prof = profOf(s),
        tg = (n) =>
          this.setState({
            took: s.took.includes(n) ? s.took.filter((x) => x !== n) : [...s.took, n],
          }),
        L = Object.values(C).filter((c) => c.c && c.cat !== '다른 트랙'),
        row = (t, l) =>
          l.length > 0 && (
            <div key={t} className="s-tr">
              <b>{t}</b>
              <div className="s-chips">
                {l.map((c) => (
                  <button
                    key={c.n}
                    className="s-c"
                    aria-pressed={s.took.includes(c.n)}
                    disabled={!s.took.includes(c.n) && cr + c.cr > top}
                    onClick={() => tg(c.n)}
                  >
                    {c.n}
                    <small>{c.cr}</small>
                  </button>
                ))}
              </div>
            </div>
          );
      const step = (k, n, of, v) => (
        <div key={k} className="s-st">
          <span>{n}</span>
          <div>
            <button
              aria-label={n + ' 줄이기'}
              disabled={!s[k]}
              onClick={() =>
                this.setState({
                  [k]: Math.max(0, s[k] - 1),
                })
              }
            >
              −
            </button>
            <output>{v}</output>
            <button
              aria-label={n + ' 늘리기'}
              disabled={s[k] >= of || cr + 3 > top}
              onClick={() =>
                this.setState({
                  [k]: s[k] + 1,
                })
              }
            >
              +
            </button>
          </div>
        </div>
      );
      const ts = [
          [s.t1, 'a'],
          [s.t2, 'b'],
        ].filter(([t]) => t),
        cr = sumCr(s.took.map((n) => C[n])) + 3 * (s.a + s.b + s.x),
        sm = this.sems() - (s.reg === false ? 1 : 0),
        top = maxCr(sm),
        warn = cr + 3 > top;
      return (
        <div className="s-w">
          {this.head(
            '지금까지 무엇을 들었나요?',
            s.reg === false
              ? sm
                ? '지난 학기까지 들은 수업만 골라 주세요. 이번 학기는 추천 코스로 채워 둘게요'
                : '아직 들은 수업이 없으면 그대로 넘어가도 돼요. 이번 학기는 추천 코스로 채워 둘게요'
              : '이번 학기에 듣는 수업까지 골라 주세요. 남은 학점을 여기서부터 세요',
          )}
          <div className="s-lb" id="st-regl">
            이번 학기 수강신청을 했나요?
          </div>
          <div className="s-chips" role="radiogroup" aria-labelledby="st-regl">
            {[
              [true, '했어요'],
              [false, '아직 안 했어요'],
            ].map(([v, n]) => (
              <button
                key={n as any}
                role="radio"
                className="s-c"
                aria-checked={s.reg === v}
                aria-pressed={s.reg === v}
                onClick={() => s.reg !== v && this.setState({ reg: v, took: [], a: 0, b: 0, x: 0 })}
              >
                {n}
              </button>
            ))}
          </div>
          {/* 1학년 1학기에 수강신청 전이면 들은 수업이 없으니 고를 것도 없다 */}
          {s.reg === false && !sm ? (
            <div className="s-us">
              <div>
                <b>아직 들은 수업이 없어요</b>
                <span>
                  바로 로드맵을 만들면 돼요. 이번 학기에 신청할 수업은 코스로 골라 두고, 왜 골랐는지도 알려
                  줄게요
                </span>
              </div>
            </div>
          ) : (
            <>
              <div className="s-us">
                <div>
                  <b>{`${cr} / ${top}학점`}</b>
                  <span>{`${sm}학기 동안` + (RULES[s.ut].base ? ', 인정 65학점은 따로 더해요' : '')}</span>
                </div>
                <button className="s-b" onClick={() => this.setState(usual(prof, s))}>
                  보통 순서로 채우기
                </button>
                {cr > 0 && (
                  <button
                    className="s-b"
                    onClick={() =>
                      this.setState({
                        took: [],
                        a: 0,
                        b: 0,
                        x: 0,
                      })
                    }
                  >
                    비우기
                  </button>
                )}
              </div>
              <div className="s-tp s-tk">
                {s.ut !== 'bac' &&
                  row(
                    '교양필수',
                    L.filter((c) => c.cat === '교양필수'),
                  )}
                {s.ut !== 'bac' &&
                  row(
                    '선택필수교양',
                    L.filter((c) => c.cat === '선택필수교양'),
                  )}
                {row(
                  '자율교양',
                  L.filter((c) => c.cat === '자율교양'),
                )}
                {ts
                  .filter(([t]) => HASD.includes(t))
                  .map(([t]) =>
                    row(
                      t,
                      L.filter((c) => isMaj(c) && trOf(c) === t),
                    ),
                  )}
              </div>
              <div className="s-sts">
                {ts
                  .filter(([t]) => !HASD.includes(t))
                  .map(([t, k]) => step(k, t + ' 전공', 13, `${s[k]}과목`))}
                {step('x', '목록에 없는 교양이나 선택', 20, `${s.x}과목`)}
                <label className="s-st">
                  <span>비교과 점수</span>
                  <input
                    id="st-p"
                    inputMode="numeric"
                    value={s.p || ''}
                    placeholder="0"
                    onChange={(e) =>
                      this.setState({
                        p: Math.min(1600, +e.target.value.replace(/\D/g, '') || 0),
                      })
                    }
                  />
                </label>
              </div>
            </>
          )}
          {warn && (
            <p className="s-warn">{`${sm}학기 동안 들을 수 있는 학점은 ${top}학점까지예요${sm > 1 ? '. 첫 학기는 18학점, 그다음부터는 이월을 더해 21학점까지로 계산했어요' : ''}`}</p>
          )}
          {this.foot(false, undefined, '로드맵 만들기')}
        </div>
      );
    }
    sems() {
      const s = this.state;
      return s.sem - (s.ut === 'new' ? 0 : 4) + 1;
    }

    // 5. 로드맵 미리보기: 다음 학기만 또렷하게 보여 주고 나머지는 홈에서 보게 한다
    result() {
      const s = this.state,
        dk = this.props.dk,
        p = profOf(s),
        cs0 = combosOf(p, s),
        // 1학년은 트랙을 아직 정하지 않고 시작할 수 있다. 코스는 가장 잘 맞는 길로 미리 깔아 두고, 트랙 칸은 비워 둔다
        un9 = s.ut === 'new' && s.sem <= 1 && !(s.t1 && s.t2) && cs0.length > 0,
        cs = un9
          ? [
              ...cs0,
              {
                ...cs0[0],
                k: '아직 안 정함',
                s: '1학년 동안 둘러보고 2학년 전에 정해요. 코스는 첫 번째 길로 미리 깔아 둘게요',
                un: 1,
              },
            ]
          : cs0,
        ci = Math.min(s.pick, cs.length - 1),
        c = cs[ci],
        sn = (t) => t.replace(/트랙$/, ''),
        r = planOf(p, s, c.t1, c.t2),
        k1 = p.rank[0],
        k2 = p.rank[1],
        nm = s.nm.trim(),
        fut = r.st
          .map((v, i) => ({
            v,
            i,
          }))
          .filter((q) => q.i > r.c0),
        reg = fut.filter((q) => !q.v.vac),
        all = fut.flatMap((q) => r.rows[q.i]).filter((x) => x.n !== '지금까지 쌓은 비교과'),
        nC = all.filter((x) => x.c).length,
        nA = all.length - nC,
        want = s.wish || '',
        sug = s.job ? [] : jobsFor(p, s.jf, 3),
        bad = r.chk.filter((q) => !q.ok),
        code = p.done ? RIA.find((q) => q[0] === k1)[1] + RIA.find((q) => q[0] === k2)[1] : '';
      const show = reg.length > 4 ? [reg[0], reg[1], reg[2], reg[reg.length - 1]] : reg,
        nm9 = (x) => (x.ph ? x.n.replace(/ \d+$/, '') : x.n),
        uniq = (l) => l.filter((x, n, a) => a.findIndex((y) => nm9(y) === nm9(x)) === n),
        ord = (x) => (x.ph ? 0 : 20) + (/필수|기초/.test(x.cat) ? 10 : 0) + scoreP(p, x),
        of9 = (i, c) =>
          (r.rows[i] || [])
            .filter((x) => !!x.c === c && x.n !== '지금까지 쌓은 비교과')
            .sort((a, b) => ord(b) - ord(a));
      // 학기마다 세 줄: 가장 중요한 수업 둘과 활동 하나. 활동이 없는 학기는 수업 셋
      const sem = (q) => {
        const l = of9(q.i, true),
          ac = [...of9(q.i, false), ...(r.st[q.i + 1] && r.st[q.i + 1].vac ? of9(q.i + 1, false) : [])],
          a0 = uniq(ac.filter((x) => !x.ph)),
          l2 = uniq(l).slice(0, a0.length ? 2 : 3),
          a1 = a0.slice(0, 3 - l2.length),
          more = [
            l.length > l2.length && `수업 ${l.length - l2.length}개`,
            ac.length > a1.length && `활동 ${ac.length - a1.length}개`,
          ]
            .filter(Boolean)
            .join(' · ');
        return (
          <li key={q.i}>
            <b>{q.v.f || q.v.s}</b>
            <ul>
              {[...l2, ...a1].map((x) => (
                <li key={x.n} className={x.c ? '' : 'a'}>
                  <i
                    style={{
                      background: T[tk(x.ts[0])][dk ? 4 : 1],
                    }}
                  />
                  <span>{nm9(x)}</span>
                </li>
              ))}
            </ul>
            {more && <small>{more + ' 더'}</small>}
          </li>
        );
      };
      const goal = s.job || want,
        sd = seedOf(s),
        card = (t, v, d, step, fly?) => (
          <button
            className={'pv-c' + (fly ? ' fy9' : '')}
            onClick={() => this.fix(step)}
            aria-label={`${t} ${v}. 고치기`}
          >
            <span>
              {t}
              {ico('M4 20l1-4.500L16.500 4 20 7.500 8.500 19z', null, 16)}
            </span>
            {fly && <FlyPic b={seedFly(sd, dk, 0.7)} w={92} />}
            <b>{v}</b>
            <small>{d}</small>
          </button>
        );
      return (
        <div className="s-w s-pv">
          {this.head(
            goal
              ? `${goal}까지 가는 길을 찾았어요`
              : `${nm ? nm + '님에게' : '나에게'} 어울리는 길을 찾았어요`,
            `${r.end} 졸업까지 수업 ${nC}개${nA ? `와 활동 ${nA}개` : ''}를 골라 뒀어요. 시작하면 무엇을 왜 넣었는지 학기마다 보여 줄게요`,
          )}
          <section className="pv-m" aria-label="로드맵 미리보기">
            <ol
              style={
                {
                  '--n': show.length,
                } as any
              }
            >
              {show.map(sem)}
            </ol>
            <div className="pv-r" aria-hidden>
              <svg viewBox="0 0 1000 120" preserveAspectRatio="none">
                {[
                  [34, 'e'],
                  [28, 'r'],
                  [7, 'n'],
                ].map(([w, k]) => (
                  <path
                    key={k}
                    className={k as any}
                    d="M-20 84L1020 60"
                    strokeWidth={w}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>
              <img src="img/boogi-side.png" alt="" />
            </div>
          </section>
          {sug.length > 0 && (
            <section className="pv-j">
              <b>
                {want
                  ? `${want}${josa(want, '은', '는')} 아직 자료가 없어요. 비슷한 직업은 어때요?`
                  : '이런 직업이 어울려요'}
              </b>
              <div>
                {sug.map((j) => (
                  <button
                    key={j}
                    className="s-c"
                    onClick={() =>
                      this.setState({
                        job: j,
                        pick: 0,
                      })
                    }
                  >
                    {j}
                  </button>
                ))}
              </div>
            </section>
          )}
          {cs.length > 1 && (
            <section className="pv-k">
              <h2 id="pv-k">추천 트랙</h2>
              <div role="radiogroup" aria-labelledby="pv-k">
                {cs.map((q, n) => (
                  <button
                    key={n}
                    role="radio"
                    aria-checked={n === ci}
                    onClick={() =>
                      this.setState({
                        pick: n,
                      })
                    }
                  >
                    <small>{q.k}</small>
                    <b>{q.un ? '트랙은 나중에' : [q.t1, q.t2].filter(Boolean).map(sn).join(' + ')}</b>
                    <span>{q.s}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
          {!p.done && (
            <div className="s-skn">
              <span>흥미 검사를 건너뛰어서 관심 분야와 목표 직업만으로 골랐어요. 검사를 하면 추천이 더 정확해져요</span>
              <button className="s-b" onClick={() => this.fix(1)}>
                검사하기
              </button>
            </div>
          )}
          <div className="pv-cs">
            {p.done && card('흥미 유형', `${GRP[k1]} (${code})`, `${GRP[k2]}에도 관심이 높아요`, 1, 1)}
            {cs.length < 2 && card('내 트랙', [c.t1, c.t2].filter(Boolean).map(sn).join(' + '), '', 4)}
            {card(
              '졸업까지',
              bad.length ? '채울 것이 남아 있어요' : '이대로면 다 채워요',
              bad.length
                ? bad
                    .slice(0, 2)
                    .map((q) => q.n)
                    .join(', ') + ' 확인이 필요해요'
                : `${r.end} 졸업`,
              4,
            )}
          </div>
          <footer className="s-f pv-f">
            <button className="s-b" onClick={() => this.go(s.imp ? 4 : 5)}>
              이전
            </button>
            <button className="s-n" onClick={() => this.props.done(s, r, c)}>
              진로 안내 받기{ico(AR, null, 22)}
            </button>
          </footer>
          <p className="s-src">
            한성대 안내의 졸업 기준에 맞춰 골랐어요. 열리는 학기와 하는 일은 예시라 수강신청 전에 학사 공지를
            확인하세요
          </p>
        </div>
      );
    }
    render() {
      const s = this.state,
        at = s.step < 0 ? 0 : ATS[s.step],
        dk = this.props.dk,
        body =
          s.step < 0
            ? this.begin
            : [this.job, this.pair, this.common, this.like, this.school, this.took, this.result][s.step];
      return (
        <div className={'ss s-root' + (dk ? ' dk' : '')} ref={this.top}>
          <div className="s-top">
            <div className="s-br">
              <Logo />
            </div>
            <div
              className="s-ln9"
              role="progressbar"
              aria-label={`진행 단계, ${STG[at]}`}
              aria-valuemin={0}
              aria-valuemax={5}
              aria-valuenow={at}
            >
              <i
                style={{
                  width: Math.max(4, (at / 5) * 100) + '%',
                }}
              />
            </div>
            <button className="s-x" onClick={this.props.skip}>
              {this.props.has ? '나가기' : '예시로 둘러보기'}
            </button>
          </div>
          <main key={s.step}>{body.call(this)}</main>
        </div>
      );
    }
  };
})();
