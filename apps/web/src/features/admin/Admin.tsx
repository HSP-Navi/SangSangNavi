import * as React from 'react';
import { Logo } from '@sangsang/ui';
import { allRoads, origBadge, readOps, saveOps, type Ops, type Sched } from '../../lib/adminOps';
import { KINDNM, KINDS, REPORTS, SCHED0, SCREENS, TODAY, asks, day, overview, students, visits } from './adminMock';

// ===== 학교 담당자 화면 (공모전 OT 3순위: 학생 로드맵 자료 쌓기·분석·내보내기, 이용 빈도·시기,
// 트랙별 추천 로드맵과 우수 졸업생 로드맵 올리기, 학사 일정 연동) =====
// 숫자는 예시 자료다. 서버를 붙이면 adminMock.ts 의 함수만 /api/admin/* 호출로 바꾼다.

const SECS = [
  ['home', '현황'],
  ['data', '자료 올리기'],
  ['road', '추천 로드맵'],
  ['rep', '신고 처리'],
  ['ask', '선배 질문'],
  ['cal', '학사 일정'],
] as const;
type Sec = (typeof SECS)[number][0];

const n0 = (n: number) => n.toLocaleString('ko-KR');
const pc = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0) + '%';
const md = (d: string) => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`;

// 엑셀에서 한글이 깨지지 않게 BOM을 붙여 CSV로 내려받는다
const csvCell = (v: unknown) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const down = (name: string, rows: (string | number)[][]) => {
  try {
    const b = new Blob(['\ufeff' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }),
      a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  } catch {
    alert('이 화면에서는 내려받기가 막혀 있어요. 브라우저에서 직접 열어 주세요');
  }
};
// 따옴표 안의 쉼표·줄바꿈까지 읽는 CSV 읽기
export const parseCsv = (t: string) => {
  const rows: string[][] = [];
  let row: string[] = [],
    cell = '',
    q = false;
  t = t.replace(/^\ufeff/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"' && t[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') row.push(cell), (cell = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((x) => x.trim())) rows.push(row);
      (row = []), (cell = '');
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  return rows;
};

// ---------- 작은 조각 ----------
// 숫자가 0부터 올라가며 나타난다. 움직임 줄이기를 켠 사람에게는 바로 보여 준다
const still = () => {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
};
const Num = ({ v, f = n0, u = '' }: { v: number; f?: (n: number) => string; u?: string }) => {
  const [n, setN] = React.useState(() => (still() ? v : 0));
  React.useEffect(() => {
    if (still()) return setN(v);
    let raf = 0;
    const t0 = performance.now(),
      from = 0,
      step = (t: number) => {
        const q = Math.min(1, (t - t0) / 800),
          e = 1 - Math.pow(1 - q, 3);
        setN(Math.round(from + (v - from) * e));
        if (q < 1) raf = requestAnimationFrame(step);
      };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [v]);
  return (
    <>
      <span aria-hidden="true">{f(n) + u}</span>
      <span className="ad-sr">{f(v) + u}</span>
    </>
  );
};
const Bars = ({ t, l, tot, sub, wide }: { t: string; l: { name: string; count: number }[]; tot?: number; sub?: string; wide?: boolean }) => {
  const mx = Math.max(1, ...l.map((x) => x.count));
  return (
    <section className="ad-c">
      <h3>{t}</h3>
      {sub && <p className="ad-s">{sub}</p>}
      <ul className={wide ? 'ad-bars ad-wide' : 'ad-bars'}>
        {l.map((x, i) => (
          <li key={x.name} style={{ '--i': i } as React.CSSProperties} title={`${x.name} ${n0(x.count)}명${tot ? ' (' + pc(x.count, tot) + ')' : ''}`}>
            <span>{x.name}</span>
            <i>
              <b style={{ width: (x.count / mx) * 100 + '%' }} />
            </i>
            <em>
              {n0(x.count)}
              {tot ? <small>{pc(x.count, tot)}</small> : null}
            </em>
          </li>
        ))}
      </ul>
    </section>
  );
};

// 날마다 들어온 학생 수. 학사 일정 기간은 회색 띠로 겹쳐 보여서 언제 많이 쓰는지 바로 보인다
const Trend = ({ v, sched }: { v: ReturnType<typeof visits>; sched: Sched[] }) => {
  const [hv, setHv] = React.useState<number | null>(null),
    box = React.useRef<HTMLDivElement>(null),
    [W, setW] = React.useState(720),
    H = W < 500 ? 200 : 240,
    L = 40,
    R = 10,
    T = 26,
    B = 26,
    mx = Math.ceil(Math.max(...v.map((x) => x.users)) / 100) * 100,
    x = (i: number) => L + (i / (v.length - 1)) * (W - L - R),
    y = (u: number) => T + (1 - u / mx) * (H - T - B),
    d0 = v[0].day,
    dz = v[v.length - 1].day,
    idx = (d: string) => v.findIndex((q) => q.day >= d),
    bands = sched
      .filter((s) => s.to >= d0 && s.from <= dz)
      .map((s) => {
        const a = Math.max(0, idx(s.from)),
          b0 = v.findIndex((q) => q.day > s.to),
          b = b0 < 0 ? v.length - 1 : Math.max(a, b0 - 1);
        return { s, a, b };
      }),
    line = v.map((q, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(q.users).toFixed(1)}`).join(''),
    move = (e: React.PointerEvent<SVGSVGElement>) => {
      const r = e.currentTarget.getBoundingClientRect(),
        px = ((e.clientX - r.left) / r.width) * W;
      setHv(Math.max(0, Math.min(v.length - 1, Math.round(((px - L) / (W - L - R)) * (v.length - 1)))));
    },
    h = hv === null ? null : v[hv],
    nar = W < 500;
  // 글자 크기가 화면 폭에 따라 커지거나 작아지지 않게, 그림 폭을 칸 폭에 맞춘다
  React.useEffect(() => {
    const e = box.current;
    if (!e) return;
    const f = () => setW(Math.max(280, Math.round(e.clientWidth)));
    f();
    const o = new ResizeObserver(f);
    o.observe(e);
    return () => o.disconnect();
  }, []);
  return (
    <div className="ad-tr" ref={box}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`최근 ${v.length}일 동안 날마다 들어온 학생 수`} onPointerMove={move} onPointerLeave={() => setHv(null)}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line className="ad-g" x1={L} x2={W - R} y1={y(mx * f)} y2={y(mx * f)} />
            <text className="ad-ax" x={L - 6} y={y(mx * f) + 4} textAnchor="end">
              {mx * f}
            </text>
          </g>
        ))}
        {bands.map(({ s, a, b }) => (
          <g key={s.id}>
            <rect className="ad-band" x={x(a) - 3} width={Math.max(6, x(b) - x(a) + 6)} y={T} height={H - T - B} rx={4} />
            <text className="ad-bl" x={x(a) - 2} y={T - 8}>
              {nar ? s.title.replace(/^20\d\d-\d학기 /, '').slice(0, 4) : s.title.replace(/^20\d\d-\d학기 /, '')}
            </text>
          </g>
        ))}
        <path className="ad-ln" d={line} pathLength={1} />
        {(nar ? [0, v.length - 1] : [0, Math.floor(v.length / 3), Math.floor((v.length * 2) / 3), v.length - 1]).map((i) => (
          <text key={i} className="ad-ax" x={x(i)} y={H - 6} textAnchor={i ? (i === v.length - 1 ? 'end' : 'middle') : 'start'}>
            {md(v[i].day)}
          </text>
        ))}
        {h && hv !== null && (
          <g>
            <line className="ad-hx" x1={x(hv)} x2={x(hv)} y1={T} y2={H - B} />
            <circle className="ad-dot" cx={x(hv)} cy={y(h.users)} r={5} />
          </g>
        )}
      </svg>
      {h && hv !== null && (
        <div className="ad-tip" style={{ left: `clamp(0px, ${(x(hv) / W) * 100}% - 80px, calc(100% - 170px))` }}>
          <b>{md(h.day)}</b>
          <span>
            들어온 학생 <em>{n0(h.users)}명</em>
          </span>
          <span>
            계획을 고친 학생 <em>{n0(h.plans)}명</em>
          </span>
          {sched
            .filter((s) => h.day >= s.from && h.day <= s.to)
            .map((s) => (
              <small key={s.id}>{s.title}</small>
            ))}
        </div>
      )}
    </div>
  );
};

// ---------- ① 현황 ----------
const Home = ({ sched }: { sched: Sched[] }) => {
  const o = React.useMemo(overview, []),
    v = React.useMemo(() => visits(sched), [sched]),
    last7 = v.slice(-7),
    avg7 = Math.round(last7.reduce((a, b) => a + b.users, 0) / 7),
    usual = Math.round(v.reduce((a, b) => a + b.users, 0) / v.length),
    scr = SCREENS.map((name, i) => ({ name, count: v.slice(-30).reduce((a, b) => a + b.screens[i], 0) })).sort((a, b) => b.count - a.count),
    inV = sched.filter((s) => s.to >= v[0].day && s.from <= TODAY),
    byS = inV.map((s) => {
      const l = v.filter((q) => q.day >= day(s.from, -4) && q.day <= s.to);
      return { s, avg: Math.round(l.reduce((a, b) => a + b.users, 0) / Math.max(1, l.length)), plans: l.reduce((a, b) => a + b.plans, 0) };
    }),
    st = o.stages,
    exp = () => {
      const l = students(),
        k = Object.keys(l[0]).filter((q) => q !== '_i');
      down(`상상나비_학생로드맵_${TODAY}.csv`, [k, ...l.map((r) => k.map((q) => (r as any)[q]))]);
    },
    expV = () =>
      down(`상상나비_이용기록_${TODAY}.csv`, [
        ['날짜', '들어온 학생', '계획을 고친 학생', ...SCREENS.map((s) => s + ' 화면')],
        ...v.map((q) => [q.day, q.users, q.plans, ...q.screens]),
      ]);
  return (
    <>
      <div className="ad-kpi">
        <div>
          <span>쓰는 학생</span>
          <b>
            <Num v={o.students} u="명" />
          </b>
          <small>{`1학년 ${n0(o.grades[1])} · 4학년 ${n0(o.grades[4])}`}</small>
        </div>
        <div>
          <span>목표 직업을 정한 학생</span>
          <b>
            <Num v={Math.round((st.set / o.students) * 100)} f={String} u="%" />
          </b>
          <small>{`찾는 중 ${pc(st.think, o.students)} · 아직 ${pc(st.none, o.students)}`}</small>
        </div>
        <div>
          <span>흥미 검사를 한 학생</span>
          <b>
            <Num v={Math.round((o.aptitude.done / o.students) * 100)} f={String} u="%" />
          </b>
          <small>{`건너뛴 학생 ${n0(o.aptitude.skipped)}명`}</small>
        </div>
        <div>
          <span>최근 7일 하루 평균</span>
          <b>
            <Num v={avg7} u="명" />
          </b>
          <small>{`90일 평균 ${n0(usual)}명 · 방학 중`}</small>
        </div>
      </div>

      <section className="ad-c ad-w">
        <div className="ad-h3">
          <h3>날마다 들어온 학생 (최근 90일)</h3>
          <button className="ad-b2" onClick={expV}>
            이용 기록 내려받기
          </button>
        </div>
        <p className="ad-s">회색 띠는 학사 일정이에요. 수강신청·트랙 변경 즈음에 로드맵을 많이 고쳐요.</p>
        <Trend v={v} sched={sched} />
        {byS.length > 0 && (
          <table className="ad-t">
            <caption>학사 일정 즈음의 이용 (일정 4일 전부터)</caption>
            <thead>
              <tr>
                <th>일정</th>
                <th>하루 평균</th>
                <th>평소보다</th>
                <th>계획을 고친 횟수</th>
              </tr>
            </thead>
            <tbody>
              {byS.map(({ s, avg, plans }) => (
                <tr key={s.id}>
                  <td>{s.title}</td>
                  <td>{n0(avg)}명</td>
                  <td>{(avg / usual).toFixed(1)}배</td>
                  <td>{n0(plans)}번</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <div className="ad-grid">
        <Bars
          t="진로를 정한 정도"
          tot={o.students}
          l={[
            { name: '목표 직업 정함', count: st.set },
            { name: '찾는 중', count: st.think },
            { name: '아직', count: st.none },
          ]}
        />
        <Bars t="학년" tot={o.students} l={[1, 2, 3, 4].map((g) => ({ name: g + '학년', count: o.grades[g] }))} />
        <Bars t="많이 고른 목표 직업" sub="목표를 정했거나 찾는 중인 학생 기준" l={o.destinations.slice(0, 8)} />
        <Bars t="많이 고른 트랙" sub={`트랙을 아직 안 고른 학생 ${n0(o.noTrack)}명`} l={o.tracks.slice(0, 8)} />
        <Bars t="많이 고른 1·2트랙 조합" wide l={o.trackPairs.slice(0, 6)} />
        <Bars t="흥미 유형" tot={o.aptitude.done} sub="흥미 검사를 한 학생 기준" l={Object.entries(o.aptitude.top).map(([k, count]) => ({ name: KINDNM[k], count }))} />
        <Bars t="학생마다 만든 계획 수" tot={o.students} l={Object.entries(o.plansPerStudent).map(([k, count]) => ({ name: k === '0' ? '아직 없음' : k + '개', count }))} />
        <Bars t="많이 본 화면 (최근 30일)" sub="한 번 열 때마다 1번" l={scr} />
        <Bars
          t="계획을 보여 주는 범위"
          tot={o.students}
          l={[
            { name: '나만 보기', count: o.shareScope.me },
            { name: '친구에게', count: o.shareScope.friends },
            { name: '모두에게', count: o.shareScope.all },
          ]}
        />
      </div>

      <section className="ad-c ad-w ad-ex">
        <div>
          <h3>학생 로드맵 자료 내려받기</h3>
          <p className="ad-s">이름과 학번 없이 ‘학생-번호’로만 내려받아요. 학년, 진로 단계, 목표 직업, 1·2트랙, 흥미 유형, 계획 수, 들은 학점, 최근 접속일이 들어 있어요.</p>
        </div>
        <button className="ad-b1" onClick={exp}>
          엑셀로 내려받기 (CSV)
        </button>
      </section>
    </>
  );
};

// ---------- ② 자료 올리기 ----------
type Check = { kind: string; file: string; rows: number; miss: string[]; extra: string[]; blank: number; head: string[]; sample: string[][] };
const Data = ({ ops, put }: { ops: Ops; put: (o: Ops) => void }) => {
  const [ck, setCk] = React.useState<Check | null>(null),
    [err, setErr] = React.useState(''),
    [mode, setMode] = React.useState('merge'),
    [kind, setKind] = React.useState(''),
    f = React.useRef<HTMLInputElement>(null),
    pick = (k: string) => {
      setKind(k);
      setErr('');
      setCk(null);
      f.current!.value = '';
      f.current!.click();
    },
    read = async (file: File) => {
      const K = KINDS.find((q) => q.id === kind)!;
      if (/\.xlsx?$/i.test(file.name))
        return setErr('엑셀 파일(.xlsx)은 학교 서버와 연결하면 그대로 올릴 수 있어요. 지금은 엑셀에서 ‘다른 이름으로 저장 → CSV UTF-8’로 저장해서 올려 주세요.');
      const rows = parseCsv(await file.text());
      if (!rows.length) return setErr('빈 파일이에요.');
      const head = rows[0].map((h) => h.trim()),
        need = K.cols.filter((c) => !(K.opt || []).includes(c)),
        body = rows.slice(1),
        ix = need.map((c) => head.indexOf(c)).filter((i) => i >= 0);
      setCk({
        kind: K.id,
        file: file.name,
        rows: body.length,
        miss: need.filter((c) => !head.includes(c)),
        extra: head.filter((c) => c && !K.cols.includes(c)),
        blank: body.filter((r) => ix.some((i) => !(r[i] || '').trim())).length,
        head,
        sample: body.slice(0, 3),
      });
    },
    K = ck && KINDS.find((q) => q.id === ck.kind)!,
    bad = !!ck && (ck.miss.length > 0 || ck.rows === 0 || ck.blank > 0),
    apply = () => {
      if (!ck || bad) return;
      put({ ...ops, ups: [{ kind: ck.kind, file: ck.file, rows: ck.rows, mode, at: new Date().toLocaleString('ko-KR') }, ...ops.ups].slice(0, 50) });
      setCk(null);
    };
  return (
    <>
      <p className="ad-lead">학교 자료가 바뀌면 양식에 맞춰 올려 주세요. 올리기 전에 빠진 열과 빈 칸을 먼저 확인해 드려요.</p>
      <input ref={f} type="file" accept=".csv,.xlsx,.xls" hidden onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} />
      <div className="ad-kinds">
        {KINDS.map((k) => (
          <section key={k.id} className="ad-c">
            <h3>{k.nm}</h3>
            <p className="ad-s">{k.d}</p>
            <div className="ad-row">
              <button className="ad-b2" onClick={() => down(`양식_${k.nm.replace('·', '')}.csv`, [k.cols])}>
                양식 받기
              </button>
              <button className="ad-b1" onClick={() => pick(k.id)}>
                파일 올리기
              </button>
            </div>
          </section>
        ))}
      </div>
      {err && (
        <p className="ad-warn" role="alert">
          {err}
        </p>
      )}
      {ck && K && (
        <section className="ad-c ad-w ad-ck" aria-live="polite">
          <h3>{`${K.nm} · ${ck.file}`}</h3>
          <ul className="ad-ckl">
            <li className={ck.rows ? 'ok' : 'no'}>{`자료 ${n0(ck.rows)}줄`}</li>
            <li className={ck.miss.length ? 'no' : 'ok'}>{ck.miss.length ? `꼭 있어야 하는 열이 없어요: ${ck.miss.join(', ')}` : '꼭 있어야 하는 열이 모두 있어요'}</li>
            {ck.blank > 0 && <li className="no">{`꼭 채워야 하는 칸이 빈 줄이 ${n0(ck.blank)}개 있어요. 하나라도 틀리면 아무것도 바뀌지 않으니 채운 뒤 올려 주세요`}</li>}
            {ck.extra.length > 0 && <li className="mid">{`양식에 없는 열은 읽지 않아요: ${ck.extra.join(', ')}`}</li>}
          </ul>
          {ck.sample.length > 0 && (
            <div className="ad-scr">
              <table className="ad-t">
                <thead>
                  <tr>
                    {ck.head.map((h, i) => (
                      <th key={i}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ck.sample.map((r, i) => (
                    <tr key={i}>
                      {ck.head.map((_, j) => (
                        <td key={j}>{r[j]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <fieldset className="ad-mode">
            <legend>올리는 방법</legend>
            <label>
              <input type="radio" name="md" checked={mode === 'merge'} onChange={() => setMode('merge')} /> 합치기 <small>같은 아이디는 고치고, 새 것은 더해요</small>
            </label>
            <label>
              <input type="radio" name="md" checked={mode === 'replace'} onChange={() => setMode('replace')} /> 바꾸기 <small>이 종류의 자료를 모두 이 파일로 바꿔요</small>
            </label>
          </fieldset>
          <div className="ad-row">
            <button className="ad-b1" disabled={bad} onClick={apply}>
              {bad ? '고친 뒤 다시 올려 주세요' : '반영하기'}
            </button>
            <button className="ad-b2" onClick={() => setCk(null)}>
              취소
            </button>
          </div>
          <p className="ad-s">시연판에서는 확인과 기록까지만 해요. 학교 서버와 연결하면 반영하는 순간 학생 화면에 바로 나와요.</p>
        </section>
      )}
      <section className="ad-c ad-w">
        <h3>올린 기록</h3>
        {ops.ups.length ? (
          <table className="ad-t">
            <thead>
              <tr>
                <th>종류</th>
                <th>파일</th>
                <th>줄</th>
                <th>방법</th>
                <th>올린 때</th>
              </tr>
            </thead>
            <tbody>
              {ops.ups.map((u, i) => (
                <tr key={i}>
                  <td>{KINDS.find((k) => k.id === u.kind)?.nm}</td>
                  <td>{u.file}</td>
                  <td>{n0(u.rows)}</td>
                  <td>{u.mode === 'replace' ? '바꾸기' : '합치기'}</td>
                  <td>{u.at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="ad-s">아직 올린 자료가 없어요.</p>
        )}
      </section>
    </>
  );
};

// ---------- ③ 추천 로드맵 ----------
const BADGES = ['', '우수 졸업생', '취업 선배', '대학원 진학', '창업 선배'];
const Road = ({ ops, put }: { ops: Ops; put: (o: Ops) => void }) => {
  const [fl, setFl] = React.useState('all'),
    l = allRoads().filter((r) => (fl === 'c' ? r.c : fl === 'g' ? !r.c : fl === 'off' ? ops.off.includes(r.id) : true)),
    bd = (r: any) => (r.id in ops.badge ? ops.badge[r.id] : origBadge(r.id) || ''),
    setBd = (id: string, b: string) => {
      const nb = { ...ops.badge };
      if (b === (origBadge(id) || '')) delete nb[id];
      else nb[id] = b;
      put({ ...ops, badge: nb });
    },
    tog = (id: string) => put({ ...ops, off: ops.off.includes(id) ? ops.off.filter((x) => x !== id) : [...ops.off, id] });
  return (
    <>
      <p className="ad-lead">학생의 ‘선배’ 화면에 나오는 로드맵이에요. 배지를 달거나 숨기면 학생 화면에 바로 반영돼요. 새 트랙별 추천 로드맵은 ‘자료 올리기 → 센터 추천 계획’으로 올려요.</p>
      <div className="ad-seg" role="group" aria-label="보기">
        {[
          ['all', '모두'],
          ['c', '센터 추천'],
          ['g', '졸업생'],
          ['off', `숨긴 것 ${ops.off.length}`],
        ].map(([k, t]) => (
          <button key={k} aria-pressed={fl === k} onClick={() => setFl(k)}>
            {t}
          </button>
        ))}
      </div>
      <ul className="ad-list">
        {l.map((r) => {
          const off = ops.off.includes(r.id);
          return (
            <li key={r.id} className={off ? 'off' : undefined}>
              <div className="ad-li">
                <b>{r.c ? r.h : `${r.nm} 선배 · ${r.org}`}</b>
                <span>{`${r.j} · ${r.tr.join(' + ')}`}</span>
                <small>{r.p.map(([t]) => t).join(' → ')}</small>
              </div>
              <div className="ad-act">
                {r.c ? (
                  <em className="ad-tag">센터 추천</em>
                ) : (
                  <label className="ad-sel">
                    <span>배지</span>
                    <select value={bd(r)} onChange={(e) => setBd(r.id, e.target.value)}>
                      {BADGES.map((b) => (
                        <option key={b} value={b}>
                          {b || '없음'}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button className={off ? 'ad-b1' : 'ad-b2'} onClick={() => tog(r.id)}>
                  {off ? '다시 보이기' : '숨기기'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
};

// ---------- ④ 신고 처리 ----------
const Rep = ({ ops, put }: { ops: Ops; put: (o: Ops) => void }) => {
  const [w, setW] = React.useState(''),
    open = REPORTS.filter((r) => !ops.ok.includes(r.id)),
    shut = REPORTS.filter((r) => ops.ok.includes(r.id)),
    tog = (id: string) => put({ ...ops, hide: ops.hide.includes(id) ? ops.hide.filter((x) => x !== id) : [...ops.hide, id] }),
    ok = (id: string, on: boolean) => put({ ...ops, ok: on ? [...ops.ok, id] : ops.ok.filter((x) => x !== id) }),
    add = () => {
      const l = w
        .split(/[,\n]/)
        .map((x) => x.trim())
        .filter((x) => x && !ops.words.includes(x));
      if (l.length) put({ ...ops, words: [...ops.words, ...l] });
      setW('');
    },
    Row = ({ r, done }: { r: (typeof REPORTS)[number]; done?: boolean }) => {
      const hid = ops.hide.includes(r.id);
      return (
        <li className={hid ? 'off' : undefined}>
          <div className="ad-li">
            <b>{r.text}</b>
            <span>{`${r.where}${r.where.includes('쪽지') ? '' : r.kind === 'post' ? ' · 글' : ' · 쪽지'} · ${r.why}`}</span>
            <small>{`신고 ${r.n}번 · ${md(r.at)}${hid ? ' · 숨김' : ''}`}</small>
          </div>
          <div className="ad-act">
            <button className={hid ? 'ad-b2' : 'ad-b1'} onClick={() => tog(r.id)}>
              {hid ? '다시 보이기' : '숨기기'}
            </button>
            <button className="ad-b2" onClick={() => ok(r.id, !done)}>
              {done ? '다시 열기' : '처리 끝'}
            </button>
          </div>
        </li>
      );
    };
  return (
    <>
      <p className="ad-lead">학생이 신고한 글과 쪽지예요. 숨기면 학생들에게 보이지 않고, ‘처리 끝’을 누르면 목록에서 내려가요. 시연판의 신고는 예시예요.</p>
      <section className="ad-c ad-w">
        <h3>{`살펴볼 신고 ${open.length}`}</h3>
        {open.length ? (
          <ul className="ad-list">
            {open.map((r) => (
              <Row key={r.id} r={r} />
            ))}
          </ul>
        ) : (
          <p className="ad-s">살펴볼 신고가 없어요.</p>
        )}
      </section>
      {shut.length > 0 && (
        <details className="ad-c ad-w">
          <summary>{`처리한 신고 ${shut.length}`}</summary>
          <ul className="ad-list">
            {shut.map((r) => (
              <Row key={r.id} r={r} done />
            ))}
          </ul>
        </details>
      )}
      <section className="ad-c ad-w">
        <h3>막을 낱말</h3>
        <p className="ad-s">학생이 글이나 쪽지를 쓸 때 이 낱말이 있으면 올라가지 않아요. 쉼표로 여러 개를 한 번에 넣을 수 있어요.</p>
        <div className="ad-row">
          <input className="ad-in" value={w} onChange={(e) => setW(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="예: 족보 판매, 대리 출석" aria-label="막을 낱말" />
          <button className="ad-b1" onClick={add}>
            더하기
          </button>
        </div>
        <div className="ad-chips">
          {ops.words.map((x) => (
            <button key={x} onClick={() => put({ ...ops, words: ops.words.filter((q) => q !== x) })} aria-label={`${x} 빼기`}>
              {x} <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
};

// ---------- ⑤ 선배 질문 ----------
const Ask = ({ ops, put }: { ops: Ops; put: (o: Ops) => void }) => {
  const l = React.useMemo(asks, []),
    [ed, setEd] = React.useState<Record<string, string>>({}),
    [open, setOpen] = React.useState<string | null>(null),
    wait = l.filter((q) => !ops.ans[q.id]).length;
  return (
    <>
      <p className="ad-lead">학생이 실제 졸업생에게 보낸 질문이에요. 졸업생에게 받은 답을 여기에 올리면, 학교 서버와 연결했을 때 그 학생의 선배 대화에 바로 나와요. 시연판의 질문은 예시예요.</p>
      <ul className="ad-list ad-asks">
        <li className="ad-cnt">{`답을 기다리는 질문 ${wait}`}</li>
        {l.map((q) => {
          const a = ops.ans[q.id],
            on = open === q.id || (!a && open === null && q.id === l.find((x) => !ops.ans[x.id])?.id);
          return (
            <li key={q.id}>
              <div className="ad-li">
                <b>{q.text}</b>
                <span>{`${q.student} (${q.grade}학년) → ${q.to.nm} 선배 · ${q.to.j}`}</span>
                <small>{`${md(q.at)} · ${a ? '답 올림' : '답 기다리는 중'}`}</small>
                {a && !on && <p className="ad-ans">{a}</p>}
                {on && (
                  <div className="ad-aw">
                    <textarea
                      className="ad-in"
                      rows={3}
                      value={ed[q.id] ?? a ?? ''}
                      onChange={(e) => setEd({ ...ed, [q.id]: e.target.value })}
                      aria-label={`${q.to.nm} 선배의 답`}
                      placeholder="졸업생에게 받은 답을 붙여 넣어 주세요"
                    />
                    <div className="ad-row">
                      <button
                        className="ad-b1"
                        disabled={!(ed[q.id] ?? a ?? '').trim()}
                        onClick={() => {
                          put({ ...ops, ans: { ...ops.ans, [q.id]: (ed[q.id] ?? a ?? '').trim() } });
                          setOpen('');
                        }}
                      >
                        답 올리기
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {!on && (
                <div className="ad-act">
                  <button className="ad-b2" onClick={() => setOpen(q.id)}>
                    {a ? '답 고치기' : '답 쓰기'}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
};

// ---------- ⑥ 학사 일정 ----------
const Cal = ({ ops, put, sched }: { ops: Ops; put: (o: Ops) => void; sched: Sched[] }) => {
  const [t, setT] = React.useState(''),
    [a, setA] = React.useState(''),
    [b, setB] = React.useState(''),
    ok = t.trim() && a && (!b || b >= a),
    add = () => {
      if (!ok) return;
      put({ ...ops, sched: [...sched, { id: 'u' + Date.now().toString(36), title: t.trim(), from: a, to: b || a }] });
      setT('');
      setA('');
      setB('');
    },
    l = [...sched].sort((x, y) => x.from.localeCompare(y.from)),
    now = (s: Sched) => (s.to < TODAY ? '지남' : s.from <= TODAY ? '진행 중' : '다가옴');
  return (
    <>
      <p className="ad-lead">수강신청, 트랙 변경 같은 학사 일정을 넣어 두면 ‘현황’의 이용 그래프에 띠로 나와서, 학생들이 언제 로드맵을 쓰는지 비교할 수 있어요.</p>
      <section className="ad-c ad-w">
        <h3>일정 더하기</h3>
        <div className="ad-form">
          <label>
            <span>이름</span>
            <input className="ad-in" value={t} onChange={(e) => setT(e.target.value)} placeholder="예: 2027-1학기 수강신청" />
          </label>
          <label>
            <span>시작</span>
            <input className="ad-in" type="date" value={a} onChange={(e) => setA(e.target.value)} />
          </label>
          <label>
            <span>끝</span>
            <input className="ad-in" type="date" value={b} min={a} onChange={(e) => setB(e.target.value)} />
          </label>
          <button className="ad-b1" disabled={!ok} onClick={add}>
            더하기
          </button>
        </div>
      </section>
      <ul className="ad-list">
        {l.map((s) => (
          <li key={s.id} className={s.to < TODAY ? 'past' : undefined}>
            <div className="ad-li">
              <b>
                {s.title}
                {s.ex && <em className="ad-tag">예시</em>}
              </b>
              <span>{s.from === s.to ? md(s.from) : `${md(s.from)} ~ ${md(s.to)}`}</span>
              <small>{now(s)}</small>
            </div>
            <div className="ad-act">
              <button className="ad-b2" onClick={() => put({ ...ops, sched: sched.filter((x) => x.id !== s.id) })}>
                지우기
              </button>
            </div>
          </li>
        ))}
      </ul>
      {ops.sched && (
        <button className="ad-b2" onClick={() => put({ ...ops, sched: null })}>
          예시 일정으로 되돌리기
        </button>
      )}
    </>
  );
};

// ---------- 화면 ----------
const gateKey = 'ssnavi-admin-in';
const wasIn = () => {
  try {
    return sessionStorage.getItem(gateKey) === '1';
  } catch {
    return false;
  }
};
export const AdminPage = () => {
  const [inn, setIn] = React.useState(wasIn),
    [sec, setSec] = React.useState<Sec>('home'),
    [ops, setOps] = React.useState<Ops>(readOps),
    put = (o: Ops) => {
      saveOps(o);
      setOps(o);
    },
    sched = ops.sched ?? SCHED0,
    h = React.useRef<HTMLHeadingElement>(null),
    enter = () => {
      try {
        sessionStorage.setItem(gateKey, '1');
      } catch {
        /* 이번에만 */
      }
      setIn(true);
    },
    out = () => {
      try {
        sessionStorage.removeItem(gateKey);
      } catch {
        /* 없음 */
      }
      location.hash = '#/login';
    },
    badge = { rep: REPORTS.filter((r) => !ops.ok.includes(r.id)).length, ask: asks().filter((q) => !ops.ans[q.id]).length } as Record<string, number>;
  React.useEffect(() => {
    document.title = '상상나비게이션 · 학교 담당자';
    return () => {
      document.title = '상상나비게이션';
    };
  }, []);
  React.useEffect(() => {
    if (inn) h.current?.focus();
  }, [sec, inn]);

  if (!inn)
    return (
      <div className="ss ad ad-gate">
        <main>
          <Logo />
          <h1>학교 담당자 화면</h1>
          <p>학생들이 로드맵을 어떻게 쓰는지 보고, 학교 자료와 추천 로드맵, 학사 일정을 관리해요.</p>
          <p className="ad-note">실제로 쓸 때는 학교에서 받은 담당자 비밀번호로 들어가요. 지금은 시연용이라 예시 자료로 바로 둘러볼 수 있어요.</p>
          <button className="ad-b1 ad-big" onClick={enter}>
            시연용으로 둘러보기
          </button>
          <a className="ad-b2 ad-big" href="#/login">
            학생 화면으로
          </a>
        </main>
      </div>
    );

  const T = SECS.find((s) => s[0] === sec)![1];
  return (
    <div className="ss ad">
      <header className="ad-top">
        <Logo />
        <span className="ad-who">학교 담당자</span>
        <em className="ad-tag ad-exm">예시 자료</em>
        <button className="ad-out" onClick={out}>
          나가기
        </button>
      </header>
      <nav className="ad-nav" aria-label="담당자 메뉴">
        {SECS.map(([k, t]) => (
          <button key={k} aria-current={sec === k ? 'page' : undefined} onClick={() => setSec(k)}>
            {t}
            {badge[k] ? (
              <i key={badge[k]} aria-label={`${badge[k]}개 남음`}>
                {badge[k]}
              </i>
            ) : null}
          </button>
        ))}
      </nav>
      <main className="ad-main" key={sec}>
        <h1 tabIndex={-1} ref={h}>
          {T}
        </h1>
        {sec === 'home' && <Home sched={sched} />}
        {sec === 'data' && <Data ops={ops} put={put} />}
        {sec === 'road' && <Road ops={ops} put={put} />}
        {sec === 'rep' && <Rep ops={ops} put={put} />}
        {sec === 'ask' && <Ask ops={ops} put={put} />}
        {sec === 'cal' && <Cal ops={ops} put={put} sched={sched} />}
      </main>
    </div>
  );
};
export default AdminPage;
