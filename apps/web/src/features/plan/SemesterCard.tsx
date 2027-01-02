import { whyOf } from '../../lib/course';
import { still9 } from '../../lib/smooth';
import { openOf, openTx } from '../../lib/terms';
import { JJS } from '../../lib/transcript';
import { C, PRE, SEC } from '../../mock/data';
import { CRM } from '../../mock/people-data';
import { svg9 } from '../map/MapHome';
import { MentorNote } from '../together/Mentor';
import { roomN, tgI } from '../together/Together';
import { secInfo } from './Tune';
import { CourseHelp, linkOf, recActs, recPut, recSem, ryOf } from './recommend';
import { hash } from '@sangsang/ui';

// ===== 학기 카드: 들은 수업과 들을 수업을 타일로 한눈에 =====
export const TIERN = ['', '졸업 필수', '학점 채우기', '목적지에 도움', '함께 듣기 좋아요', '추천'];
export const SemCard = ({ app, c, i }: any) => {
  const s = app.state,
    v = app.ST[i],
    past = i < app.nowI || (i === app.CU && s.ph === 'end'),
    now = i === app.nowI && !past,
    items = c.cols.flatMap((g) => g.gs.flatMap((q) => q.items)),
    cls = items.filter((x) => C[x.n].c),
    act = items.filter((x) => !C[x.n].c),
    here = c.inert === undefined,
    cr = app.cr(i),
    cap = cr > app.cap(i) ? Math.max(cr, app.capX(i)) : app.cap(i),
    pt = act.reduce((q, x) => q + (C[x.n].pt || 0), 0),
    room = cap - cr >= 2;
  const rc = here && !past && !v.lv && !v.vac && !now ? recSem(app, i) : [],
    must = rc.filter((q) => q.tier === 1),
    gh = room ? (must.length ? must.slice(0, Math.min(4, Math.floor((cap - cr) / 3))) : rc.slice(0, 2)) : [],
    ga = here && !past ? (v.lv ? [] : recActs(app, i).slice(0, gh.length % 2 ? 1 : 2)) : [];
  const ico9 = (p, z = 18) => (
    <svg
      width={z}
      height={z}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={p} />
    </svg>
  );
  const kd = (x) => {
      const k = C[x.n];
      return k.c
        ? /^전공/.test(app.catT(k))
          ? app.catT(k)
          : /교양/.test(k.cat)
            ? k.cat.replace('선택필수교양', '선택교양')
            : '자유선택'
        : k.cat;
    },
    bad = (t) => t && !/^(적음|적기|목적지)$/.test(t);
  const tile = (x) => {
    const k = C[x.n],
      tm = (/([월화수목금] \d+–\d+시)/.exec(x.m) || [])[1],
      sub = [tm || (k.c ? k.cr + '학점' : k.pt ? k.pt + '점' : ''), past && s.grd[x.n]]
        .filter(Boolean)
        .join(' · ');
    return (
      <button
        key={x.n}
        className={'sm9 ' + (k.c ? '' : 'a ') + (x.ls === 'dashed' ? 'pl' : 'dn9') + (x.on ? ' on' : '')}
        style={
          {
            '--k': x.bd,
          } as any
        }
        onClick={x.go}
        draggable={x.drag}
        onDragStart={x.ds}
        title={past ? undefined : whyOf(app, s.rows[i].find((y) => y.n === x.n) || x, i).t}
      >
        <b>{x.n}</b>
        <i aria-hidden>{ico9(x.p, 16)}</i>
        <span className="m">
          {bad(x.tag) ? (
            <em className={x.tag === '방금 추가함' ? 'new9' : ''}>{x.tag}</em>
          ) : (
            [kd(x), sub].filter(Boolean).join(' · ')
          )}
        </span>
      </button>
    );
  };
  // 추천은 담은 것과 섞이지 않게 아래 상자에 따로 모은다
  const recRow = (q) => {
      const k = q.c;
      return (
        <li key={k.n} title={q.why[0]}>
          <span className={'k' + (q.tier === 1 ? ' must' : '')}>
            {!k.c && q.tier === 2 ? '점수 채우기' : !k.c && q.tier === 4 ? '함께 하기 좋아요' : TIERN[q.tier]}
          </span>
          <b>{k.n}</b>
          <small>{k.c ? k.cr + '학점' : k.pt ? k.pt + '점' : k.cat}</small>
          <button onClick={() => recPut(app, i, k)} aria-label={`${k.n} 추가`}>
            +추가
          </button>
        </li>
      );
    },
    sg = (c.sug || []).slice(0, 4),
    nr = gh.length + ga.length + sg.length;
  const plus = (t, k) => (
      <button key="+" className={'sm9 ad' + (k === '전공' ? '' : ' a')} onClick={() => app.openAdd(i, k)}>
        {ico9('M12 5v14M5 12h14', 20)}
        {t}
      </button>
    ),
    T9 = past
      ? ['수강 완료한 수업', '참여 완료한 활동']
      : now
        ? s.reg === false
          ? ['신청할 수업', '참여할 활동']
          : ['수강 중인 수업', '참여 중인 활동']
        : ['수강할 수업', '참여할 활동'];
  const sec = (t, r, l, a, add) => (
    <section className={a ? 'act' : ''}>
      <header>
        <h4>{t}</h4>
        {l.length > 0 && add && (
          <button className="add9" onClick={() => app.openAdd(i, add[1])} aria-label={add[0]}>
            {ico9('M12 5v14M5 12h14', 17)}추가
          </button>
        )}
        {r}
      </header>
      <div className={'smg' + (l.length ? '' : ' no')}>
        {l.length ? l : add ? (plus as any)(...add) : null}
      </div>
    </section>
  );
  return (
    <div className="sc9">
      {here && now && s.reg === false && (
        <div className="dd-o" style={{ marginTop: 0 }}>
          <p style={{ margin: 0, fontSize: '14px', lineHeight: '21px' }}>
            아직 수강신청 전이에요. 아래 수업은 신청할 때 참고하도록 코스에서 골라 둔 거예요. 신청을 마치면 실제로 신청한
            대로 빼고 추가해 주세요
          </p>
          <div>
            <button className="dd-m" style={{ color: 'var(--rt)' }} onClick={() => app.setState({ reg: true })}>
              수강신청을 마쳤어요
            </button>
          </div>
        </div>
      )}
      {nr > 0 && (
        <section className="rec9">
          <h4>{must.length ? '이 학기에 꼭 챙겨요' : '이 학기에 추천해요'}</h4>
          <ul>
            {[...gh, ...ga].map(recRow)}
            {sg.map((q) => (
              <li key={q.n}>
                <span className="k">추천</span>
                <b>{q.n}</b>
                <small>{q.m.split(', ')[0]}</small>
                <button onClick={q.go} aria-label={q.aria}>
                  +추가
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(!v.vac || cls.length > 0) &&
        !v.lv &&
        sec(
          v.vac ? '계절학기' : T9[0],
          <span className="bar">
            <i aria-hidden>
              <i
                style={{
                  width: Math.min(100, (cr / cap) * 100) + '%',
                }}
              />
            </i>
            <b>{cr}</b>
            {` / ${cap}학점`}
          </span>,
          cls.map(tile),
          0,
          room && ['수업 추가', v.vac ? '교양' : '전공'],
        )}
      {sec(
        v.lv ? '휴학 때 할 일' : T9[1],
        pt > 0 && (
          <span>
            {'비교과 '}
            <b>{pt}</b>점
          </span>
        ),
        act.map(tile),
        1,
        ['활동 추가', '비교과'],
      )}
      {here && !past && items.length > 0 && (
        <button
          className="dd-m"
          style={{ justifySelf: 'start', color: 'var(--rt)', fontSize: '14px' }}
          onClick={() => app.cgOpen(i)}
        >
          왜 이렇게 짰나요? 코스 안내 보기
        </button>
      )}
    </div>
  );
};
// ===== 수업 하나: 강의평처럼 짧은 정보표 =====
const cInfo = (n, t) => {
  const q = secInfo(n, t),
    r = (k, l) => l[Math.floor(hash(n + k) * l.length) % l.length];
  return {
    ...q,
    l: [
      ['시험', q.y === '필기시험' ? '두 번' : r('e', ['한 번', '두 번'])],
      ['과제', q.y === '과제' ? '많음' : r('a', ['보통', '적음'])],
      ['팀플', q.y === '팀플' ? '있음' : r('t', ['없음', '없음', '적음'])],
      ['출석', r('c', ['전자출결', '전자출결', '직접 부름'])],
    ],
  };
};
export const CourseInfo = ({ app, pn, i }: any) => {
  const s = app.state,
    n = pn.t,
    c = C[n];
  if (!c) return null;
  const x = pn.x9 || {},
    past = i < app.nowI || (i === app.CU && s.ph === 'end'),
    cur = i === app.nowI && !past,
    t = pn.ts0 !== undefined && pn.ts0 !== null ? pn.ts0 : SEC[n] ? SEC[n][0] : 0,
    f = c.c && SEC[n] && !/^자유선택/.test(n) ? cInfo(n, t) : null,
    rv = CRM[n]
      ? CRM[n].info
          .slice()
          .sort((a, b) => b[5] - a[5])
          .slice(0, 2)
      : [],
    pre = (PRE[n] || []).filter((p) => C[p]),
    op = openOf(c),
    has = new Set(s.rows.flat().map((y) => y.n)),
    late = app.pre(n, i).length > 0 && !past;
  const mates =
    c.c && !past
      ? recSem(app, i)
          .map((q) => ({
            q,
            k: linkOf(c, q.c),
          }))
          .filter((q) => q.k && C[q.q.c.n])
          .slice(0, 2)
          .map((q) => q.q.c)
      : [];
  const row = (k, v, w?) => (
      <div key={k} className={w ? 'w' : ''}>
        <dt>{k}</dt>
        <dd>{v}</dd>
      </div>
    ),
    star = (r) => (
      <span className="cst" role="img" aria-label={`평점 5점 만점에 ${r.toFixed(1)}`}>
        <span aria-hidden>
          ★★★★★
          <i
            style={{
              width: (r / 5) * 100 + '%',
            }}
          >
            ★★★★★
          </i>
        </span>
        <b>{r.toFixed(1)}</b>
      </span>
    );
  return (
    <div className="ci9">
      <div className="ci-h">
        <div>
          <h4>{n}</h4>
          <p>
            {[c.c ? app.catT(c) : c.cat, c.cr ? c.cr + '학점' : c.pt ? c.pt + '점' : '', past && s.grd[n]]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        {f && star(f.r)}
      </div>
      {pn.mn && <MentorNote app={app} n={pn.mn} />}
      <dl>
        {f && row('교수님', f.p)}
        {pn.tm && row('시간', pn.tm)}
        {c.c && row('학년', `${ryOf(c)}학년`)}
        {(c.c || op.length < 3) && row(c.c ? '열리는 학기' : '하는 때', openTx(c))}
        {pre.length > 0 && row('먼저 들을 수업', pre.join(', '), late)}
      </dl>
      {f && (
        <ul className="ci-f">
          {f.l.map(([k, v]) => (
            <li key={k}>
              <span>{k}</span>
              <b>{v}</b>
            </li>
          ))}
        </ul>
      )}
      {rv.length > 0 && (
        <div className="ci-r">
          {rv.map((q, k) => (
            <p key={k}>
              <b>{q[0]}</b>
              {q[1]}
            </p>
          ))}
        </div>
      )}
      <div className="ci-w" role="group" aria-label={pn.chipT}>
        <span>{past ? '맡은 일' : '해 볼 일'}</span>
        {(pn.chips || []).map((q, k) => (
          <button
            key={k}
            onClick={q.go}
            aria-pressed={q.on}
            disabled={q.no}
            style={{
              border: `2px ${q.ls} ${q.bd}`,
              background: q.bg,
              color: q.fg,
            }}
          >
            {tgI(q.p, 16)}
            {q.n}
          </button>
        ))}
      </div>
      {pn.dual && pn.dual.length > 0 && (
        <div className="ci-w">
          <span>인정받을 트랙</span>
          <div className="sg s3" role="group" aria-label="인정받을 트랙">
            {pn.dual.map((g, k) => (
              <button
                key={k}
                onClick={g.go}
                aria-pressed={g.on}
                style={{
                  background: g.bg,
                  color: g.fg,
                }}
              >
                {g.n}
              </button>
            ))}
          </div>
        </div>
      )}
      {mates.length > 0 && (
        <div className="ci-w">
          <span>함께 듣기 좋아요</span>
          {mates.map((q) => (
            <button key={q.n} className="pl" onClick={() => recPut(app, i, q)} aria-label={`${q.n} 추가`}>
              {tgI('M12 5v14M5 12h14', 15)}
              {q.n}
            </button>
          ))}
        </div>
      )}
      {pn.main && (
        <button className="bp" onClick={pn.mainGo}>
          {pn.main}
        </button>
      )}
      {c.c && !c.ph && (
        <div className="ci-b">
          <a className="bt" href={JJS} target="_blank" rel="noreferrer">
            수업 계획서
            {tgI('M14 5h5v5M19 5l-8 8M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4', 16)}
          </a>
          {has.has(n) && (
            <button
              className="bt"
              onClick={() => {
                app.visit('board');
                app.setState({
                  rm: 'c:' + n,
                });
              }}
            >{`수업방 ${roomN(n)}명`}</button>
          )}
          {pn.miss && !pn.edit && (
            <button className="bt" onClick={pn.missGo} aria-haspopup="dialog">
              {pn.miss}
            </button>
          )}
        </div>
      )}
      {pn.edit && pn.x9 && <CourseHelp app={app} x={pn.x9} del={pn.del} alt={pn.miss && pn.missGo} />}
      {f && <p className="ci-n">교수님과 강의 정보는 예시예요. 계획서는 종정시에 로그인하면 볼 수 있어요</p>}
    </div>
  );
};
// 다른 길 비교: 아래에 더 있다는 표시.
export const MoreDown = () => (
  <button
    className="if-dn"
    onClick={() => {
      const e = document.getElementById('if-more');
      if (e)
        e.scrollIntoView({
          behavior: still9() ? 'auto' : 'smooth',
          block: 'start',
        });
    }}
  >
    아래에서 더 자세히 비교하기{svg9('M12 5v14M6 13l6 6 6-6')}
  </button>
);
