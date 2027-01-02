/* 학생 기록을 서버에서 불러와 시안의 상태(state)로 바꾸고, 바뀐 것을 다시 서버 모양으로 돌려 저장한다.
   시안은 과목을 이름으로 다루고 서버는 id로 다룬다. 이름을 잇는 일은 nameFor와 refOf가 한다. */
import { C, DP, RULES, W, baseK, putC, putLv } from '../mock/data';
import { profOf } from '../lib/roadmap';
import { collOf } from '../lib/terms';
import { TU0 } from '../features/plan/Tune';
import { ST0 } from '../features/start/Start';
import { NAVI } from './index';

const N = NAVI,
  { K0, byId, things, box } = N,
  CUSTOM = 'custom-',
  OUTKEY = 'ssnavi-out';
const UT = { 신입: 'new', 편입: 'gen', 학사편입: 'bac' },
  ADM = { new: '신입', gen: '편입', bac: '학사편입' },
  SCOPE = { 나만: '비공개', 친구만: '친구만', 모두: '전체' },
  SHOWN = { 비공개: '나만', 친구만: '친구만' };
const COLOR = { make: 'green', dig: 'blue', show: 'purple', with: 'rose', lead: 'orange', sort: 'yellow' };
const SCREEN = [
  'way',
  'ph',
  'af',
  'pm',
  'pno',
  'poff',
  'asks',
  'okA',
  'p1',
  'p2',
  'tw',
  'rmj',
  'dskip',
  'gok',
  'gsk',
  'ntS',
  'ifU',
  'obM',
  'ntX',
]; // 화면만 쓰는 값은 settings.screen에 그대로 둔다
const uid = (p) => p + Math.random().toString(36).slice(2, 11),
  copy = (v) => JSON.parse(JSON.stringify(v)),
  sum = (l, f) => l.reduce((q, x) => q + f(x), 0),
  termText = (k) => `${k >> 1}-${(k % 2) + 1}`,
  termNo = (t) => {
    const [y, s] = String(t).split('-').map(Number);
    return y * 2 + s - 1;
  };
const offOf = (ut) => (RULES[ut].tot === 4 ? 4 : 0); // 편입생의 첫 칸은 3학년 1학기(다섯째 학기)
const known = new Set(); // 화면이 다루는 기록의 id. 여기 없는 것은 저장할 때 손대지 않는다
const planOf = (st) =>
  st.roadmaps.find((r) => r.id === ((N.me || {}).settings || {}).activeRoadmap) ||
  st.roadmaps.find((r) => r.starred) ||
  st.roadmaps[0] ||
  null;

// ===== 이름과 id =====
const refOf = (n) => {
  const c = C[n];
  return c ? c.ref || c.id || CUSTOM + n : N.idOf(n) || CUSTOM + n;
};
const plain = (ref) =>
  (byId[ref] || things[ref] || {}).n || (ref.startsWith(CUSTOM) ? ref.slice(CUSTOM.length) : '');
// 기록 한 줄을 화면 이름으로. 이름이 겹치거나 목록에 없으면 직접 적은 과목처럼 만든다
function nameFor(h, used) {
  const real = plain(h.refId),
    base = h.customName || real || h.title || h.refId;
  let n = base;
  for (let k = 2; used.has(n) || (C[n] && refOf(n) !== h.refId); k++) n = `${base} ${k}`;
  if (!C[n]) {
    const from = (real && C[real]) || byId[h.refId] || {},
      isC = h.kind === '교과';
    putC({
      cr: from.cr === undefined ? (isC ? h.credits || 3 : 0) : from.cr,
      cat: from.cat || (isC ? '자유선택' : h.kind),
      term: from.term || 0,
      ts: from.ts || ['d1'],
      pt: from.pt || h.points || 0,
      c: isC,
      ...(from.sc ? { sc: true } : {}),
      n,
      ref: h.refId,
    });
  }
  used.add(n);
  return n;
}

// ===== 서버 → 화면 =====
N.load = () => {
  const me = N.me;
  if (!me) return null;
  const st = me.student,
    p = st.profile,
    kept = (me.settings || {}).screen || {},
    plan = planOf(st),
    leaves = plan ? plan.leaves : [],
    ut = UT[p.admission] || 'new',
    off = offOf(ut),
    name = (t) => (t ? N.trackName[t] || t : ''),
    tr1 = name(p.track1),
    tr2 = name(p.track2);
  N.choose([...leaves, ...st.history].map((h) => h.refId));
  N.use(tr1, tr2);
  (st.ownCourses || []).forEach((q) => {
    const { name: n, credits, category, chips, ...more } = q;
    if (!C[n] || more.imp)
      putC({
        ...more,
        n,
        cr: credits,
        cat: category || '자유선택',
        ts: chips.map((c) => N.chipCode[c] || c).filter((c) => W[c]),
      });
    if (!C[n].ts.length) C[n].ts = ['d1'];
  });
  // 전에 딴 학점. 편입 전 학기의 기록은 인정 학점에 더한다
  const prior = p.otherCredits || {},
    early = st.history
      .filter((h) => h.term <= off && h.status === 'done' && byId[h.refId])
      .map((h) => C[plain(h.refId)])
      .filter(Boolean),
    part = (f) => sum(early.filter(f), (c) => c.cr),
    tf = p.transfer || {};
  const lib = (prior.liberal || 0) + part((c) => /교양/.test(c.cat)),
    must = tf.liberalMust === undefined ? Math.min(RULES[ut].must, lib) : tf.liberalMust,
    inc = {
      m: (prior.track1 || 0) + part((c) => /^전공/.test(c.cat)),
      must,
      pick: tf.liberalPick === undefined ? Math.min(RULES[ut].pick, lib - must) : tf.liberalPick,
    },
    total = sum(Object.values(prior), (v) => v) + part(() => true);
  N.prior = total && ut !== 'bac' ? { ut, base: total } : null;
  N.bases(true);
  // 학기 칸. 휴학은 뒤에서부터 끼워 앞 칸 번호가 밀리지 않게 한다
  const len = 2 * RULES[ut].tot - 1;
  let rows = [...Array(len)].map(() => []),
    lv = [];
  const gone = [...st.history, ...leaves]
    .filter((x) => x.refId === 's-leave' && x.term - 1 - off > 0 && x.term - 1 - off < RULES[ut].tot)
    .sort((a, b) => b.term - a.term);
  gone.forEach((x) => {
    known.add(x.id);
    ({ rows, lv } = putLv(rows, lv, 2 * (x.term - 1 - off), x.grade === '1년' ? 2 : 1));
  });
  const regular = rows.map((_, i) => i).filter((i) => i % 2 === 0 && !lv.includes(i)),
    slot = (x) =>
      x.lv !== undefined && lv[x.lv] !== undefined
        ? lv[x.lv] + (x.v || 0)
        : Math.min(
            rows.length - 1,
            regular[Math.max(0, Math.min(regular.length - 1, x.term - 1 - off))] + (x.vac ? 1 : 0),
          );
  const at0 = regular[Math.max(0, Math.min(regular.length - 1, p.currentTerm - 1 - off))],
    cu = Math.min(rows.length - 1, at0 + 2 * Math.max(0, p.asOf ? K0 - termNo(p.asOf) : 0)),
    used = new Set(),
    grd = {},
    asg = {},
    exps = new Map();
  st.experiences
    .filter((e) => e.confirmed)
    .forEach((e) => exps.set(e.refId, [...(exps.get(e.refId) || []), e]));
  const place = (h) => {
    const i = slot(h);
    if (h.term <= off || h.refId === 's-leave') return;
    const n = nameFor(h, used),
      l = exps.get(h.refId) || [],
      e = l.find((x) => x.title === n && x.term === h.term) || l.find((x) => x.term === h.term) || l[0];
    known.add(h.id);
    if (e) {
      l.splice(l.indexOf(e), 1);
      known.add(e.id);
    }
    rows[i].push({ n, did: e && i <= cu ? e.chips.map((c) => N.chipCode[c]).filter(Boolean) : [] });
    if (h.grade) grd[n] = h.grade;
    if (h.countAs) asg[n] = h.countAs === 'track1' ? tr1 : tr2;
  };
  st.history.filter((h) => h.status === 'done' || h.status === 'doing').forEach(place);
  const have = new Set(st.history.filter((h) => h.status !== 'failed').map((h) => h.refId));
  leaves
    .filter((x) => x.status === 'planned' && slot(x) >= at0 && !(have.has(x.refId) && byId[x.refId]))
    .forEach(place);
  const more = st.points - sum(rows.slice(0, cu).flat(), (x) => C[x.n].pt),
    extra = '지금까지 쌓은 비교과';
  if (more > 0 && !C[extra]) {
    putC({ n: extra, cat: '비교과', ts: ['w3'], pt: more, ph: true });
    rows[Math.max(0, cu - 1)].push({ n: extra, did: [] });
  }
  // 포트폴리오, 시간표, 멘토링 기록
  const pf = {},
    folio = st.portfolio || {},
    label = (ref) => [...used].find((n) => refOf(n) === ref) || plain(ref);
  Object.entries(folio.me || {}).forEach(([k, v]) => {
    pf['me|' + k] = v;
  });
  Object.entries(folio.items || {}).forEach(([ref, o]) =>
    Object.entries(o).forEach(([k, v]) => {
      pf[`${label(ref)}|${k}`] = v;
    }),
  );
  pf['me|name'] = pf['me|name'] || p.name;
  pf['me|maj'] = pf['me|maj'] || '한성대학교 ' + ([tr1, tr2].filter(Boolean).join(', ') || p.dept || '');
  const prof = st.onboarding && st.onboarding.ab ? { ...ST0, ...st.onboarding } : null,
    unit = DP.find((d) => d.t.includes(tr1)),
    marks = st.noticeMarks || {};
  return {
    ...Object.fromEntries(SCREEN.filter((k) => kept[k] !== undefined).map((k) => [k, kept[k]])),
    rows,
    lv,
    cu,
    sel: cu,
    till: cu,
    grd,
    asg,
    inc,
    ut,
    gr: (cu >> 2) + 1 + (off >> 1),
    nm: p.name,
    dept: p.dept || (unit ? unit.n : ''),
    tr1,
    tr2,
    goal: (plan && N.jobName[plan.destination]) || '',
    gpa: p.gpa === undefined || p.gpa === null ? '' : String(p.gpa),
    shp: st.wing || 'basic',
    pub: SHOWN[st.shareScope] || '모두',
    pf,
    prs: (folio.picks || []).map(label).filter((n) => C[n]),
    prof,
    ph: cu === at0 && ['pre', 'end'].includes(kept.ph) ? kept.ph : 'in',
    dark: typeof (me.settings || {}).dark === 'boolean' ? me.settings.dark : null,
    nrd: marks.read || [],
    nst: marks.starred || [],
    rq: st.gradChecks || {},
    ifs: st.savedPaths || [],
    to: { ...TU0, ...(st.timetableWishes || {}) },
    tsec: N.time.load(st.timetable),
    mnt: Object.fromEntries(
      (st.mentorNotes || []).map((m) => [m.title, { s: m.alumniId, l: m.lines, me: m.mine }]),
    ),
    room: [],
    posts: [],
    frs: [],
    frq: false,
    fsh: [],
    men: [],
    rmm: {},
    rmp: {},
    rmh: [],
    rmv: [],
  };
};
// 전에 딴 학점이 있는 학생은 졸업 기준의 시작 학점이 다르다. 새로 시작하는 화면에서는 원래 기준을 쓴다
N.bases = (own) => {
  Object.entries(N.base).forEach(([k, v]) => {
    RULES[k].base = own && N.prior && N.prior.ut === k ? N.prior.base : v;
  });
};
N.mine = (s) => {
  N.bases(true);
  N.use(s.tr1, s.tr2);
};
N.starting = (s) => {
  N.bases(false);
  N.use(s.t1, s.t2);
};

// ===== 화면 → 서버 =====
const KIND = (c) => (c.c ? '교과' : c.cat === '비교과' || c.cat === '학사제도' ? c.cat : '교외활동');
const blank = (s) => ({
  id: uid('s-'),
  persona: null,
  profile: {
    name: s.nm,
    entryYear: 2026,
    admission: '신입',
    unit: '일반 모집단위',
    college: '',
    dayNight: '주간',
    currentTerm: 1,
  },
  history: [],
  experiences: [],
  roadmaps: [],
  points: 0,
});
function toStudent(s, from) {
  const st = copy(from),
    off = offOf(s.ut),
    R = RULES[s.ut],
    slim = ({ n, cr, cat, ts, my, ref, ...more }: any) => ({
      ...more,
      name: n.slice(0, 80),
      credits: cr,
      category: cat,
      chips: ts.map((t) => N.S.chipIds[t]),
    });
  let plan = planOf(st);
  if (!plan) {
    plan = { id: 'r-main', name: '내 계획', starred: true, leaves: [], future: {} };
    st.roadmaps.push(plan);
  }
  const pool = {
    h: st.history.filter((x) => known.has(x.id)),
    l: plan.leaves.filter((x) => known.has(x.id)),
    e: st.experiences.filter((x) => known.has(x.id)),
  };
  const take = (list, ref, n, term) => {
    const same = list.filter((x) => x.refId === ref),
      x =
        same.find((q) => q.term === term && (q.customName || q.title || n) === n) ||
        same.find((q) => (q.customName || q.title || n) === n) ||
        same[0];
    if (x) list.splice(list.indexOf(x), 1);
    return x;
  };
  const history = st.history.filter((x) => !known.has(x.id)),
    leaves = plan.leaves.filter((x) => !known.has(x.id)),
    experiences = st.experiences.filter((x) => !known.has(x.id)),
    own = new Map();
  let order = 0;
  const isPast = (i) => i < s.cu || (i === s.cu && s.ph !== 'in'),
    when = (i) => termText(baseK(s.cu, off) + (i >> 1) - (s.cu >> 1));
  s.rows.forEach((row, i) => {
    const gone = s.lv.findIndex((v) => v === i || v === i - 1);
    if (i % 2 === 0 && gone < 0) order++;
    const term = Math.min(16, Math.max(1, order) + off);
    row.forEach((x) => {
      const c = C[x.n],
        ref = refOf(x.n).slice(0, 120),
        old = take(pool.h, ref, x.n, term) || take(pool.l, ref, x.n, term) || {},
        { vac, lv, v, grade, countAs, customName, ...keep } = old,
        past = isPast(i);
      if (c.my && !c.ref) own.set(x.n, slim(c));
      const one = {
        ...keep,
        id: old.id || uid('n-'),
        kind: KIND(c),
        refId: ref,
        term,
        when: when(i),
        ...(gone >= 0 ? { lv: gone, v: i - s.lv[gone] } : i % 2 ? { vac: true } : {}),
        ...(c.ref || ref.startsWith(CUSTOM) ? { customName: x.n.slice(0, 200) } : {}),
        ...(s.asg[x.n] ? { countAs: s.asg[x.n] === s.tr1 ? 'track1' : 'track2' } : {}),
      };
      if (i <= s.cu)
        history.push({
          ...one,
          status: past ? 'done' : 'doing',
          ...(s.grd[x.n] ? { grade: s.grd[x.n] } : {}),
          ...(c.pt ? { points: c.pt } : {}),
        });
      else leaves.push({ ...one, status: 'planned' });
      known.add(one.id);
      const e = take(pool.e, ref, x.n, term);
      if (x.did.length) {
        const q = {
          intention: 'unsure',
          scale: c.c ? 1 : 0.6,
          ...e,
          id: e ? e.id : uid('e-'),
          refId: ref,
          kind: one.kind,
          title: x.n.slice(0, 200),
          term,
          chips: x.did.map((t) => N.S.chipIds[t]),
          confirmed: true,
        };
        experiences.push(q);
        known.add(q.id);
      }
    });
  });
  for (let j = 0; j < s.lv.length;) {
    // 이어진 휴학은 1년씩 묶는다. term은 돌아와서 듣는 학기
    const two = s.lv[j + 1] === s.lv[j] + 2,
      last = j + (two ? 1 : 0),
      term = ((s.lv[last] + 2 - 2 * (last + 1)) >> 1) + 1 + off,
      past = s.lv[j] <= s.cu,
      old =
        take(past ? pool.h : pool.l, 's-leave', '', term) ||
        take(past ? pool.l : pool.h, 's-leave', '', term) ||
        {},
      one = {
        id: old.id || uid('lv-'),
        kind: '학사제도',
        refId: 's-leave',
        term,
        when: when(s.lv[j]),
        grade: two ? '1년' : '1학기',
        status: !past ? 'planned' : isPast(s.lv[last]) ? 'done' : 'doing',
      };
    (past ? history : leaves).push(one);
    known.add(one.id);
    j = last + 1;
  }
  const regular = s.rows.map((_, i) => i).filter((i) => i % 2 === 0 && !s.lv.includes(i)),
    at = regular.filter((i) => i <= s.cu),
    cur = Math.max(1, at.length),
    id = (t) => (t ? N.trackId[t] || t : null),
    K = baseK(s.cu, off) - (s.cu >> 1),
    { transfer, ...profile } = st.profile,
    { m, must, pick } = s.inc,
    moved =
      transfer &&
      transfer.liberalMust === must &&
      transfer.liberalPick === pick &&
      ((profile.otherCredits || {}).track1 || 0) === m;
  Object.assign(plan, {
    leaves,
    destination: N.S.jobIds[s.goal] || null,
    track1: id(s.tr1),
    track2: id(s.tr2),
  });
  st.profile = {
    ...profile,
    name: s.nm.slice(0, 40),
    dept: s.dept,
    college: profile.college || collOf(s.dept),
    admission: ADM[s.ut],
    track1: plan.track1,
    track2: plan.track2,
    currentTerm: cur + off,
    asOf: termText(K + ((at[at.length - 1] || 0) >> 1)),
    entryYear: K >> 1,
    gpa: s.gpa === '' || Number.isNaN(+s.gpa) ? null : +s.gpa,
    ...(moved ? { transfer } : {}),
  };
  if (s.ut === 'gen' && !moved) {
    const t2 = (profile.otherCredits || {}).track2 || 0;
    st.profile.otherCredits = {
      track1: m,
      track2: t2,
      liberal: must + pick,
      free: Math.max(0, R.base - m - t2 - must - pick),
    };
  }
  const folio = { me: {}, items: {}, picks: s.prs.filter((n) => C[n]).map(refOf) },
    auto = { name: s.nm, maj: '한성대학교 ' + [s.tr1, s.tr2].filter(Boolean).join(', ') };
  Object.entries(s.pf).forEach(([key, v]) => {
    const j = key.lastIndexOf('|'),
      a = key.slice(0, j),
      f = key.slice(j + 1);
    if (a === 'me') {
      if (auto[f] !== v) folio.me[f] = v;
    } else (folio.items[refOf(a)] = folio.items[refOf(a)] || {})[f] = v;
  });
  const six = s.prof && s.prof.ab ? profOf(s.prof) : null,
    past = s.rows.filter((_, i) => isPast(i)).flat();
  Object.assign(st, {
    history,
    experiences,
    points: sum(past, (x) => C[x.n].pt),
    shareScope: SCOPE[s.pub] === '전체' && st.shareScope === '학과 안' ? '학과 안' : SCOPE[s.pub],
    wing: s.shp,
    stage: s.goal ? 'set' : 'think',
    portfolio: { ...(st.portfolio || {}), ...folio },
    onboarding: s.prof ? (({ busy, prog, err, err2, over, paste, paste2, ...d }) => d)(s.prof) : null,
    ...(six && six.done
      ? {
          aptitude: {
            ...(st.aptitude || {}),
            scores: Object.fromEntries(
              Object.entries(six.six).map(([k, v]) => [COLOR[k], +(v / 4).toFixed(3)]),
            ),
          },
        }
      : {}),
    ownCourses: [...own.values()].slice(0, 100),
    gradChecks: s.rq,
    savedPaths: s.ifs.slice(0, 20),
    timetableWishes: s.to,
    timetable: N.time.save(s.tsec, st.timetable),
    noticeMarks: { read: s.nrd.slice(-1000), starred: s.nst.slice(-300) },
    mentorNotes: Object.entries(s.mnt).map(([title, q]: any) => ({
      title: title.slice(0, 80),
      alumniId: q.s,
      lines: q.l,
      mine: q.me || '',
    })),
  });
  return {
    student: st,
    settings: {
      ...((N.me || {}).settings || {}),
      activeRoadmap: plan.id,
      screen: Object.fromEntries(SCREEN.map((k) => [k, s[k]])),
      ...(s.dark === null ? {} : { dark: s.dark }),
    },
  };
}
Object.assign(N, { toStudent, refOf });

// ===== 저장 =====
// 오른쪽 아래에 저장 상태를 짧게 보여 준다
const mark = document.createElement('div');
mark.setAttribute('role', 'status');
mark.style.cssText =
  'position:fixed;right:12px;z-index:90;padding:4px 12px;border-radius:99px;background:#1B2138;color:#fff;font:600 13px/20px "Pretendard Variable",sans-serif;opacity:0;transition:opacity .25s;pointer-events:none';
let markT: any = 0,
  timer: any = 0,
  wait = 0,
  dirty = false,
  busy = null,
  stop = false,
  last = '',
  fresh = false;
const tell = (t, hold?) => {
  if (!mark.isConnected) document.body.append(mark);
  mark.textContent = t;
  mark.style.bottom =
    innerWidth > 760
      ? N.askOn
        ? '80px'
        : '12px'
      : `calc(${N.askOn ? 140 : 84}px + env(safe-area-inset-bottom))`;
  mark.style.opacity = '1';
  clearTimeout(markT);
  if (!hold)
    markT = setTimeout(() => {
      mark.style.opacity = '0';
    }, 1400);
};
const body = () => {
    const s = N.app.state;
    return withMine(s, () => toStudent(s, fresh ? blank(s) : N.me.student));
  },
  withMine = (s, f) => N.with(s.tr1, s.tr2, f);
async function push() {
  while (dirty && !stop) {
    dirty = false;
    if (!N.me && !fresh) return;
    const b = body(),
      text = JSON.stringify(b);
    if (text === last) return;
    tell('저장 중', true);
    try {
      if (fresh) {
        const r = await N.api('POST', '/api/students', b);
        N.keepToken(r.token);
        N.me = { ...r, student: b.student, settings: b.settings };
        fresh = false;
        N.talk.reset();
      } else {
        const r = await N.api('PUT', '/api/me', { ...b, version: N.me.version });
        N.me = { ...N.me, ...b, version: r.version };
      }
      last = text;
      wait = 0;
      tell('서버에 저장했어요');
      N.talk.stale();
    } catch (e) {
      if (e.status === 401) {
        stop = true;
        return;
      }
      if (e.status === 409 && !fresh) {
        stop = true;
        N.app.say('다른 곳에서 먼저 바뀌었어요. 새로 불러올게요');
        setTimeout(() => location.reload(), 1600);
        return;
      }
      tell('저장하지 못했어요', true);
      N.app.say('저장하지 못했어요. ' + e.message);
      if (!e.status || e.status === 429 || e.status >= 500) {
        dirty = true;
        wait = Math.min((wait || 2500) * 2, 60000);
        timer = setTimeout(save, wait);
      }
      return;
    }
  }
}
function save() {
  clearTimeout(timer);
  if (!busy)
    busy = push().finally(() => {
      busy = null;
    });
  return busy;
}
N.save = () => {
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(save, 500);
};
N.flush = () => (dirty ? save() : busy || Promise.resolve());
addEventListener('pagehide', () => {
  if (dirty && !stop && N.me && !fresh) {
    dirty = false;
    N.api('PUT', '/api/me', { ...body(), version: N.me.version }, true).catch(() => {});
  }
});
addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
});

// ===== 들어오고 나가기 =====
const enter = (hash) => {
  stop = true;
  box.set(OUTKEY, null);
  location.hash = hash;
  location.reload();
};
Object.assign(N, {
  // 시작하기를 마쳤다. 로그인 전이거나 예시 학생이면 새 학생을 만들고, 내 학생이면 그대로 고쳐 쓴다
  begin: () => {
    const s = N.app.state;
    if (!N.me || N.me.example) {
      fresh = true;
      known.clear();
    } else
      [
        ...N.me.student.history,
        ...N.me.student.experiences,
        ...((planOf(N.me.student) || {}).leaves || []),
      ].forEach((x) => known.add(x.id));
    N.prior = null;
    N.bases(true);
    last = '';
    N.save();
    return s;
  },
  demo: async () => {
    try {
      const r = await N.api('POST', '/api/demo/start');
      N.keepToken(r.token);
      enter('map');
    } catch (e) {
      N.app.say(e.message);
    }
  },
  example: () => !N.me || !!N.me.example,
  reset: async () => {
    try {
      await N.flush();
      stop = true;
      if (N.example()) {
        await N.api('POST', '/api/me/reset');
        enter('map');
      } else {
        await N.api('DELETE', '/api/me');
        N.keepToken(null);
        enter('login');
      }
    } catch (e) {
      stop = false;
      N.app.say(e.message);
    }
  },
  seen: (screen) => {
    if (N.me) N.api('POST', '/api/visits', { screen }).catch(() => {});
  },
});
