import * as React from 'react';
import { TAG, TAGS, TAG_IC, type TagK, semTheme, semWord, whyOf } from '../../lib/course';
import { C, josa } from '../../mock/data';
import { tgI } from '../together/Together';

// 코스 안내: 자동으로 깔린 계획을 로드맵으로 보여 준다.
// 위에는 학기 정류장이 가로로 이어지고, 정류장을 누르면 아래에 그 학기 수업·활동이 아이콘과 짧은 이름으로 나온다.
// 왜 넣었는지와 바꾸기·옮기기·빼기는 항목을 눌러야 펼쳐져서, 처음에는 한눈에 볼 것만 보인다
const CAP = 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
  ACT =
    'M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100',
  // 꼭 들어야 하는 것만 파랑으로, 나머지는 먹색. 색은 하나만 쓴다
  key = (k: TagK) => k === 'must' || k === 'base' || k === 'req';
const ic = (k: TagK, sz = 18) => (
  <span
    aria-hidden="true"
    style={{
      display: 'inline-grid',
      placeItems: 'center',
      flex: 'none',
      width: sz + 14 + 'px',
      height: sz + 14 + 'px',
      borderRadius: '50%',
      background: key(k) ? 'var(--rti)' : 'var(--soft)',
      color: key(k) ? 'var(--rt)' : 'var(--ink)',
    }}
  >
    {tgI(TAG_IC[k], sz)}
  </span>
);
// 담기 창의 분류
const catOf = (c) =>
  c.c ? (/교양/.test(c.cat) ? '교양' : '전공') : c.cat === '교외활동' ? '교외' : '비교과';

export const CourseBox = ({ app, fix }: any) => {
  const s = app.state,
    past = (i) => i < app.nowI || (i === app.CU && s.ph === 'end'),
    // 지금 학기부터 끝까지. 비어 있는 방학과 휴학 학기는 건너뛴다
    sems = app.ST.map((v, i) => i).filter(
      (i) => !past(i) && !app.ST[i].lv && (s.rows[i].length > 0 || !app.ST[i].vac),
    ),
    // cgO: 'i학기번호'면 그 학기, 아니면 지금 학기(없으면 첫 정류장)
    want = typeof s.cgO === 'string' ? +s.cgO.slice(1) : -1,
    i = sems.includes(want) ? want : sems.includes(app.nowI) ? app.nowI : sems[0],
    pick = (k) => app.setState({ cgO: 'i' + k }),
    no = () => app.setState({ cgO: null }),
    [op, setOp] = React.useState(''),
    [leg, setLeg] = React.useState(false),
    road = React.useRef<HTMLOListElement>(null),
    list = React.useRef<HTMLDivElement>(null),
    items = (k) => s.rows[k].filter((x) => C[x.n]).map((x) => ({ x, w: whyOf(app, x, k) })),
    all = sems.flatMap((k) => items(k).map((q) => ({ ...q, i: k }))),
    nAuto = all.filter((q) => q.w.src === 'auto').length;
  React.useEffect(() => {
    setOp('');
    if (list.current) list.current.scrollTop = 0; // 학기를 바꾸면 목록은 맨 위부터
    const b = road.current && (road.current.querySelector('[aria-current="step"]') as HTMLElement);
    if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [i]);
  const del = (x, k) =>
      app.ask({
        t: `${x.n}${josa(x.n, '을', '를')} 뺄까요?`,
        d: `${app.ST[k].f} 계획에서 사라져요. 나중에 다시 추가할 수 있어요`,
        ok: '빼기',
        go: () => app.edit((r) => (r[k] = r[k].filter((y) => y.n !== x.n)), `${x.n} 뺐음`),
      }),
    moveTo = (x, k) =>
      app.ST.map((v, q) => q).filter(
        (q) =>
          (q > app.nowI || (q === app.nowI && !C[x.n].c && s.ph !== 'end')) &&
          q !== k &&
          !app.ST[q].lv &&
          !app.why(x.n, q),
      ),
    swap = (x, k) => {
      app.setState({ cgO: null, swp: { n: x.n, i: k } });
      app.openAdd(k, catOf(C[x.n]));
    },
    clear = () =>
      app.ask({
        t: '자동으로 넣은 코스를 비울까요?',
        d: `자동으로 넣은 ${nAuto}개를 모두 빼요. 내가 추가한 것과 지난 기록은 그대로예요`,
        ok: '비우기',
        go: () => {
          app.setState({ cgO: null });
          app.edit((r) => {
            sems.forEach((k) => (r[k] = r[k].filter((y) => !y.au)));
          }, `자동 코스 ${nAuto}개를 비웠어요`);
        },
      });
  const sm = { fontSize: '13px', lineHeight: '19px', color: 'var(--sub)', margin: 0 } as React.CSSProperties;
  // 로드맵 정류장 하나
  const stop = (k, n) => {
    const l = items(k),
      on = k === i,
      nC = l.filter((q) => C[q.x.n].c).length,
      nA = l.length - nC;
    return (
      <li
        key={k}
        style={{ position: 'relative', flex: '0 0 auto', display: 'flex', padding: 0, margin: 0, border: 0 }}
      >
        {n > 0 && (
          <i
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '-50%',
              right: '50%',
              top: '37px',
              height: '3px',
              background: 'var(--ln)',
            }}
          />
        )}
        <button
          onClick={() => pick(k)}
          aria-current={on ? 'step' : undefined}
          aria-label={`${app.ST[k].f}, 수업 ${nC}개, 활동 ${nA}개`}
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'grid',
            alignContent: 'start',
            justifyItems: 'center',
            gap: '5px',
            width: '92px',
            padding: '4px 2px 8px',
            border: 0,
            borderRadius: '14px',
            background: on ? 'var(--rti)' : 'transparent',
            color: 'var(--ink)',
          }}
        >
          <span style={{ fontSize: '13px', fontWeight: 750, lineHeight: '18px', whiteSpace: 'nowrap' }}>
            {app.ST[k].s}
            {k === app.nowI ? <small style={{ color: 'var(--rt)', marginLeft: '3px' }}>지금</small> : null}
          </span>
          <span
            aria-hidden="true"
            style={{
              width: on ? '20px' : '14px',
              height: on ? '20px' : '14px',
              margin: on ? '0' : '3px 0',
              borderRadius: '50%',
              border: '3px solid var(--rt)',
              background: on || k === app.nowI ? 'var(--rt)' : 'var(--pl)',
              boxSizing: 'border-box',
            }}
          />
          <span style={{ display: 'flex', gap: '8px', fontSize: '13px', fontWeight: 700 }}>
            {nC > 0 && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                {tgI(CAP, 15)}
                {nC}
              </span>
            )}
            {nA > 0 && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', color: 'var(--sub)' }}>
                {tgI(ACT, 15)}
                {nA}
              </span>
            )}
            {!l.length && <span style={{ color: 'var(--sub)', fontWeight: 550 }}>비어 있음</span>}
          </span>
          {l.length > 0 && (
            <span style={{ fontSize: '12px', color: 'var(--sub)', whiteSpace: 'nowrap' }}>
              {semWord(l.map((q) => q.w.k))}
            </span>
          )}
        </button>
      </li>
    );
  };
  // 아래 칸: 고른 학기의 수업·활동
  const l = i === undefined ? [] : items(i),
    cr = i === undefined ? 0 : app.cr(i);
  const row = ({ x, w }) => {
    const open = op === x.n,
      to = moveTo(x, i),
      // 이번 학기에 이미 신청해서 듣는 수업은 바꾸지 않는다. 수강신청 전이면 바꿀 수 있다
      ed = i > app.nowI || (s.ph !== 'end' && (!C[x.n].c || s.reg === false));
    return (
      <li key={x.n} style={{ borderTop: '1px solid var(--ln)' }}>
        <button
          aria-expanded={open}
          onClick={() => setOp(open ? '' : x.n)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            width: '100%',
            minHeight: '56px',
            padding: '8px 2px',
            border: 0,
            background: 'none',
            color: 'var(--ink)',
            textAlign: 'left',
          }}
        >
          {ic(w.k)}
          <span style={{ flex: 1, minWidth: 0 }}>
            <b style={{ display: 'block', margin: 0, fontSize: '16px', fontWeight: 700, lineHeight: '22px' }}>
              {x.n}
            </b>
            <span style={{ ...sm, display: 'block' }}>
              {TAG[w.k][0]}
              {w.src === 'auto' ? ' · 자동으로 넣음' : w.src === 'mine' ? ' · 내가 추가함' : ''}
              {!ed ? ' · 수강 중' : ''}
            </span>
          </span>
          <span
            aria-hidden="true"
            style={{
              color: 'var(--sub)',
              transform: open ? 'rotate(180deg)' : undefined,
              transition: 'transform .15s',
            }}
          >
            {tgI('M6 9l6 6 6-6', 18)}
          </span>
        </button>
        {open && (
          <div style={{ padding: '0 2px 12px 46px' }}>
            <p style={{ margin: 0, fontSize: '15px', lineHeight: '22px' }}>{w.t}</p>
            {w.more.length > 0 && <p style={{ ...sm, marginTop: '3px' }}>{w.more.join(' · ')}</p>}
            {ed && (
              <div className="dd-g" style={{ marginTop: '8px' }}>
                <button className="dd-c" onClick={() => swap(x, i)}>
                  바꾸기
                </button>
                {to.length > 0 && (
                  <select
                    className="dd-c"
                    aria-label={`${x.n} 다른 학기로 옮기기`}
                    value=""
                    onChange={(e) => e.target.value && app.move(x.n, +e.target.value)}
                    style={{ appearance: 'auto', paddingRight: '8px' }}
                  >
                    <option value="">옮기기</option>
                    {to.map((q) => (
                      <option key={q} value={q}>
                        {app.ST[q].f}
                      </option>
                    ))}
                  </select>
                )}
                <button className="dd-c" onClick={() => del(x, i)}>
                  빼기
                </button>
              </div>
            )}
          </div>
        )}
      </li>
    );
  };
  const used = TAGS.filter((k) => all.some((q) => q.w.k === k));
  return (
    <div
      className="dd cg9"
      style={{ position: fix }}
      onClick={(e) => {
        if (e.target === e.currentTarget) no();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') no();
      }}
    >
      <div className="dd-w" role="dialog" aria-modal="true" aria-labelledby="cg-t" tabIndex={-1}>
        <header>
          <div>
            <small>코스 안내</small>
            <h2 id="cg-t">이렇게 진행할 계획이에요</h2>
            <p>
              {[
                s.goal ? `목적지 ${s.goal}` : '목적지는 천천히 정해도 돼요',
                [s.tr1, s.tr2].filter(Boolean).join(' + ') ||
                  (s.trTry && s.trTry.length ? `추천 트랙 ${s.trTry.join(' + ')}` : ''),
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
          <button className="dd-x" aria-label="닫기" onClick={no}>
            {tgI('M6 6l12 12M18 6 6 18', 20)}
          </button>
        </header>
        <div className="cg-r9">
          <ol
            ref={road}
            aria-label="학기 로드맵"
            style={{
              display: 'flex',
              width: 0,
              minWidth: '100%',
              boxSizing: 'border-box',
              margin: '2px 0 0',
              padding: '4px 0 6px',
              listStyle: 'none',
              overflowX: 'auto',
              scrollbarWidth: 'thin',
            }}
          >
            {sems.map(stop)}
            <li
              style={{
                flex: '0 0 auto',
                display: 'grid',
                justifyItems: 'center',
                alignContent: 'start',
                gap: '5px',
                width: '84px',
                padding: '4px 0 0',
                margin: 0,
                border: 0,
                position: 'relative',
              }}
            >
              <i
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '-50%',
                  right: '50%',
                  top: '37px',
                  height: '3px',
                  background: 'var(--ln)',
                }}
              />
              <span style={{ fontSize: '13px', fontWeight: 750, lineHeight: '18px' }}>졸업</span>
              <span aria-hidden="true" style={{ position: 'relative', color: 'var(--rt)' }}>
                {tgI('M6 21V4h12l-2.500 4 2.500 4H6', 22)}
              </span>
            </li>
          </ol>
        </div>
        <div className="dd-l" ref={list}>
          {i !== undefined && (
            <section aria-label={`${app.ST[i].f} 계획`} style={{ marginTop: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, padding: 0, border: 0, fontSize: '18px', color: 'var(--ink)' }}>
                  {app.ST[i].f}
                </h3>
                <span style={sm}>
                  {[
                    l.some((q) => C[q.x.n].c) && `수업 ${l.filter((q) => C[q.x.n].c).length}개 ${cr}학점`,
                    l.some((q) => !C[q.x.n].c) && `활동 ${l.filter((q) => !C[q.x.n].c).length}개`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
              <p style={{ ...sm, margin: '2px 0 8px', fontSize: '14px' }}>{semTheme(l.map((q) => q.w.k))}</p>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>{l.map(row)}</ul>
              <div className="dd-g" style={{ margin: '10px 0 6px' }}>
                {!app.ST[i].vac && (
                  <button
                    className="dd-c"
                    onClick={() => {
                      no();
                      app.openAdd(i, '전공');
                    }}
                  >
                    + 수업 추가
                  </button>
                )}
                <button
                  className="dd-c"
                  onClick={() => {
                    no();
                    app.openAdd(i, '비교과');
                  }}
                >
                  + 활동 추가
                </button>
              </div>
            </section>
          )}
          {app.fy && (
            <button
              className="dd-m"
              style={{ color: 'var(--rt)', margin: '4px 0' }}
              onClick={() => app.fyOpen()}
            >
              처음이라면: 1학년에 꼭 듣는 수업 보기
            </button>
          )}
          <div style={{ margin: '8px 0 12px' }}>
            <button className="dd-m" aria-expanded={leg} onClick={() => setLeg(!leg)}>
              {leg ? '아이콘 뜻 접기' : '아이콘 뜻 보기'}
            </button>
            {leg && (
              <ul style={{ margin: '6px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: '6px' }}>
                {used.map((k) => (
                  <li key={k} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {ic(k, 15)}
                    <span style={{ fontSize: '14px', lineHeight: '20px' }}>
                      <b style={{ margin: 0, fontWeight: 700 }}>{TAG[k][0]}</b>
                      <span style={{ color: 'var(--sub)' }}>{` ${TAG[k][1]}`}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <footer>
          <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
            {nAuto > 0 && (
              <button className="bt" style={{ flex: '0 0 auto', justifyContent: 'center' }} onClick={clear}>
                자동 코스 비우기
              </button>
            )}
            <button className="bp" style={{ flex: 1, justifyContent: 'center' }} onClick={no}>
              다 봤어요
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
