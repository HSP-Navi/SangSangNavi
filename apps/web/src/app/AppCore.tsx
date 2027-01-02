import * as React from 'react';
import { reqOf } from '../features/graduation/Requirements';
import { mobCls, mobFold, mobOn } from '../features/mobile/Mobile';
import { didDue } from '../features/plan/Did';
import { TIERN } from '../features/plan/SemesterCard';
import {
  TU0,
  TuneBtn,
  TunePanel,
  secFit,
  secGain,
  secInfo,
  secOk,
  tuneN,
  tuneTx,
} from '../features/plan/Tune';
import { recActs, recSem, ryOf } from '../features/plan/recommend';
import { DMR } from '../features/together/Friend';
import { roomN } from '../features/together/Together';
import { boardsOf, noticeOf } from '../features/track/Board';
import { seedD, seedOf, seqOf } from '../lib/roadmap';
import { SEASON, catIn, collOf, keyOf, openTx, shutAt, t1Of } from '../lib/terms';
import { rnMine } from '../lib/back';
import { spanOf, trackWin, winTx } from '../lib/trackTime';
import { campOf } from '../lib/campus';
import { whyOf } from '../lib/course';
import { MEAN, coreW, fitOf, int6Of, nameOf6, readyOf, seedA } from '../lib/fit';
import { guessW } from '../lib/transcript';
import {
  C,
  CERT,
  CJ,
  CODE,
  CR0,
  CR1,
  CREW,
  CUR,
  DAY,
  DEPT,
  DP,
  DUAL,
  EASY,
  F7,
  F7N,
  FIELD,
  FME,
  GRD,
  GRP,
  HASD,
  HOMEOF,
  HOUR,
  HUE,
  J,
  JD,
  JT,
  KIND6,
  LC,
  MENU,
  NCS,
  NF0,
  OPEN,
  PF0,
  PRE,
  PREP,
  ROAD,
  ROOM,
  RULE,
  RULES,
  RVQ,
  S0,
  SC,
  SD0,
  SEC,
  SH6,
  SITE,
  STEP,
  TALK,
  TRACK,
  W,
  Y4,
  doneNow,
  inField,
  josa,
  kOf6,
  putC,
  putLv,
  seat,
  semOf,
  tk,
  trOf,
  whenOf,
} from '../mock/data';
import { NTC, NTC_B } from '../mock/notices';
import { SNC, SNR } from '../mock/people-data';
import { View } from './View';
import {
  ANT,
  BODY,
  CP,
  CTC,
  DT,
  EDF,
  EDH,
  FORM,
  KS,
  RA,
  RZ,
  SHAPE,
  SP,
  T,
  butterfly,
  kind,
  mix,
  rgba,
} from '@sangsang/ui';

// 화면 상태와 동작
export class AppCore extends React.Component<any, any> {
  [key: string]: any;
  declare state: any;
  constructor(p) {
    super(p);
    const pr = this.props || p || {};
    const op = OPEN[pr.open] || {},
      ph = op.ph || pr.phase || 'in';
    this.state = {
      cgO: null,
      swp: null,
      fyO: false,
      bkO: false,
      camO: '',
      dtip: false,
      lv: [],
      lvO: false,
      lvI: 8,
      lvN: 1,
      pm: 'biz',
      pf: PF0,
      pno: [],
      pv: {},
      pe: '',
      pall: false,
      prs: ['아카이브 자원활동', '지식정보서비스', '정보학의 이해'],
      prO: false,
      poff: [],
      asks: [],
      aq: '',
      okA: [],
      room: [],
      mi: '',
      gm: 'now',
      gq: '',
      p1: false,
      p2: false,
      tr2: '빅데이터트랙',
      ta: '지식정보문화트랙',
      tb: '빅데이터트랙',
      fk2: '',
      sq: '',
      sf: 'near',
      pub: '나만',
      bt: 'new',
      bw: false,
      b1: '',
      b2: '',
      posts: [],
      fc: '',
      frq: true,
      frs: ['모카', '구름'],
      fsh: [],
      fop: '',
      ttOn: false,
      tmode: 'rec',
      missOn: false,
      ph,
      pk: 8,
      tw: 'goal',
      rows: ph === 'pre' ? doneNow(S0) : S0,
      sel: ph === 'pre' ? 8 : CUR,
      item: '',
      goal: pr.undecided ? '' : '기록물관리사',
      way: 'best',
      light: '',
      dlg: null,
      cat: '',
      ty: '',
      toast: '',
      prev: null,
      W: 938,
      H: 540,
      dark: null,
      view: '',
      card: false,
      tip: '',
      pick: '',
      added: [],
      q: '',
      sub: 'navi',
      so: [],
      sheet: '',
      bc: '',
      bj: '',
      shp: 'basic',
      shOn: false,
      kit: '',
      till: ph === 'pre' ? 7 : CUR,
      ut: 'new',
      gr: 2,
      cu: CUR,
      nm: '김지우',
      dept: '크리에이티브인문학부',
      tr1: '지식정보문화트랙',
      inc: {
        m: 0,
        must: 0,
        pick: 0,
      },
      gpa: '3.6',
      grd: {},
      fnO: false,
      fg: {},
      fgp: '',
      af: ['', '', ''],
      sp: 0,
      sd: SD0,
      nf: null,
      asg: {},
      rv: '',
      rt: '',
      rmsg: {},
      rhid: [],
      ...op,
    };
    this.cam = {
      x: 0,
      yaw: 0.44,
      k: 0.76,
      px: 0,
      py: 0,
    };
    this.cam.x = this.aim(this.state.sel);
    this.mapRef = (e) => {
      this.map = e;
    };
    this.cmpRef = (e) => {
      this.cmp = e;
    };
    this.infRef = (e) => {
      this.inf = e;
    };
    this.cvRef = (e) => {
      this.cv = e;
    };
    this.stRef = (e) => {
      this.stage = e;
    };
    this.mcRef = (e) => {
      this.mc = e;
    };
    this.planRef = (e) => {
      this.plan = e;
    };
    this.naviRef = (e) => {
      this.navi = e;
    };
    this.mkRef = (e) => {
      this.mark = e;
    };
    this.pos = 0;
    this.duRef = (e) => {
      if (e && this.state.gd) setTimeout(() => this.glide(e, 1), 300);
    };
    this.rvE = (e) => {
      if (e) e.scrollTop = e.scrollHeight;
    };
    this.afRef = (e) => {
      this.afE = e;
      if (e && this.state.g5) setTimeout(() => this.glide(e, 1), 300);
    };
    this.pfRef = (e) => {
      this.pfE = e;
    };
    this.stgRef = (e) => {
      this.stg = e;
    };
    this.popRef = (e) => {
      if (e && e !== this.popEl) {
        this.popEl = e;
        if (!(this.props || {}).open)
          e.focus({
            preventScroll: true,
          });
      }
    };
  }
  // 메뉴: 커서가 닿은 묶음은 열리고, 메뉴를 벗어나면 지금 있는 묶음만 남는다. 메뉴 안에서는 닫지 않아 자리가 튀지 않는다
  sideHov(k) {
    clearTimeout(this.sh);
    this.sh = setTimeout(
      () =>
        this.state.so.includes(k) ||
        this.setState({
          so: [...this.state.so, k],
        }),
      70,
    );
  }
  // 시기: pre 개강 전 방학, in 학기 중, end 학기 끝. 서비스에서는 날짜와 수강 신청 상태로 정한다
  seed9() {
    const p = this.state.prof;
    if (this.sk9 !== p) {
      this.sk9 = p;
      this.sv9 = seedOf(p);
    }
    return this.sv9 || [];
  }
  get line0() {
    const s = this.state || {},
      R = RULES[s.ut || 'new'];
    return semOf(s.lv || [], s.cu === undefined ? CUR : s.cu, R.tot === 4 ? 4 : 0, R.tot);
  }
  get ST() {
    return this.line0.st;
  }
  get XS() {
    return this.line0.xs;
  }
  get EX() {
    return this.line0.ex;
  }
  get L() {
    return this.line0.st.length - 1;
  }
  // 4-2 다음 한 칸은 졸업 후 카드다. cs는 지금 가운데 있는 카드
  get LZ() {
    return this.L + 1;
  }
  get cs() {
    const s = this.state;
    return s.aft && s.sel === this.L && s.view === 'sem' && !s.item ? this.L + 1 : s.sel;
  }
  // 휴학: 고른 학기 앞에 칸을 끼우고, 담아 둔 계획은 그대로 뒤로 민다
  lvOpen() {
    this.popBack = typeof document === 'undefined' ? null : document.activeElement;
    const s = this.state,
      ok = this.ST.map((v, i) => i).filter((i) => i > this.nowI && !this.ST[i].vac),
      at = ok.find((i) => i >= s.sel);
    if (!ok.length) return this.say('남은 학기가 없어요');
    this.setState({
      lvO: true,
      lvI: at === undefined ? ok[0] : at,
      lvN: 1,
    });
  }
  lvShut() {
    const b = this.popBack;
    this.popEl = null;
    this.setState({
      lvO: false,
    });
    if (b && b.focus)
      setTimeout(
        () =>
          b.focus({
            preventScroll: true,
          }),
        30,
      );
  }
  // 고칠 활동의 칸을 열고 그 자리로 올라간다
  peGo(n) {
    this.setState({
      pe: n,
      prO: false,
    });
    setTimeout(() => this.glide(this.pfE), 40);
  }
  fnOpen(next?) {
    this.fnNext = typeof next === 'function' ? next : null;
    this.popBack = typeof document === 'undefined' ? null : document.activeElement;
    const g = this.state.grd || {};
    this.setState({
      fnO: true,
      kit: '',
      fg: Object.fromEntries(this.state.rows[this.CU].filter((x) => g[x.n]).map((x) => [x.n, g[x.n]])),
      fgp: this.state.gpa,
    });
  }
  // 끝난 학기인데 성적을 아직 안 넣었나
  noGrade() {
    const s = this.state,
      l = s.rows[this.CU].filter((x) => C[x.n].c);
    return l.length > 0 && !(s.gok || []).includes(this.CU) && !l.every((x) => (s.grd || {})[x.n]);
  }
  gradeSkip() {
    const f = this.fnNext;
    this.fnNext = null;
    this.popEl = null;
    this.setState({
      fnO: false,
      gsk: this.CU,
    });
    setTimeout(() => (this.dueDid().length ? this.openDid(f) : f && f()), 40);
  }
  fnShut() {
    this.fnNext = null;
    const b = this.popBack;
    this.popEl = null;
    this.setState({
      fnO: false,
    });
    if (b && b.focus)
      setTimeout(
        () =>
          b.focus({
            preventScroll: true,
          }),
        30,
      );
  }
  // 학기 마치기: 못 들은 것은 계획에서 빼고, 성적과 평점을 남긴다
  fnDone() {
    const s = this.state,
      cu = this.CU,
      was = {
        rows: s.rows,
        grd: s.grd,
        gpa: s.gpa,
      },
      out = new Set(Object.keys(s.fg).filter((n) => /^(F|X)$/.test(s.fg[n]))),
      rows = s.rows.map((r, i) => (i === cu ? r.filter((x) => !out.has(x.n)) : r)),
      grd = {
        ...s.grd,
      };
    Object.keys(s.fg).forEach((n) => {
      if (s.fg[n] && !out.has(n)) grd[n] = s.fg[n];
    });
    const next = this.fnNext;
    this.fnNext = null;
    this.popEl = null;
    if (s.ph === 'in') {
      this.setPh('end');
      clearTimeout(this.dt);
    }
    this.setState({
      rows,
      grd,
      gpa: s.fgp,
      fnO: false,
      gok: [...(s.gok || []), cu],
    });
    if (!next && s.sub !== 'navi') this.goPlan();
    setTimeout(() => {
      if (this.dueDid().length) this.openDid(next, 1);
      else if (next) next();
      else this.say('성적을 저장했어요');
    }, 60);
  }
  // 시작하기를 마치면 빈 계획에서 출발한다
  stDone() {
    const s = this.state,
      d = s.sd,
      R = RULES[d.ty],
      cu = d.ty === 'new' ? 4 * d.gr - 2 : 4 * (d.gr - 3) + 2,
      nm = d.nm.trim() || '나',
      keep = {};
    [
      'rows',
      'cu',
      'gr',
      'ut',
      'nm',
      'dept',
      'tr1',
      'tr2',
      'goal',
      'lv',
      'asg',
      'pf',
      'prs',
      'asks',
      'grd',
      'gpa',
      'af',
      'inc',
      'ph',
      'sel',
      'till',
      'okA',
      'room',
      'p1',
      'p2',
    ].forEach((q) => {
      keep[q] = s[q];
    });
    this.pos = cu;
    this.setState({
      rows: [...Array(2 * R.tot - 1)].map(() => []),
      cu,
      gr: d.gr,
      ut: d.ty,
      nm,
      dept: d.dept,
      tr1: d.t1,
      tr2: d.t2,
      goal: d.goal,
      lv: [],
      pf: {
        'me|name': nm,
        'me|maj': '한성대학교 ' + ([d.t1, d.t2].filter(Boolean).join(', ') || d.dept),
      },
      prs: [],
      asks: [],
      grd: {},
      asg: {},
      gpa: '',
      af: ['', '', ''],
      inc: {
        m: 0,
        must: 0,
        pick: 0,
      },
      ph: 'in',
      sel: cu,
      till: cu,
      okA: [],
      room: [],
      p1: false,
      p2: false,
      sub: 'navi',
      item: '',
      view: '',
      light: '',
      card: false,
      bj: '',
      bc: '',
    });
    setTimeout(() => {
      this.glide(this.navi, 1);
      this.cam.x = this.aim(cu);
      this.forceUpdate();
      this.ease(cu);
    }, 60);
    this.say('준비됐어요. 지금까지 들은 수업부터 추가해 보세요', () => {
      this.pos = (keep as any).sel;
      this.setState({
        ...keep,
        sub: 'navi',
        item: '',
        view: '',
        card: false,
        toast: '',
        prev: null,
      });
    });
  }
  slideTo(i) {
    this.held = true;
    setTimeout(() => this.ease(i), 30);
  }
  lvPut() {
    const s = this.state,
      i = s.lvI,
      n = s.lvN,
      was = {
        rows: s.rows,
        lv: s.lv,
        sel: s.sel,
        till: s.till,
      };
    this.popEl = null;
    if (this.pos >= i - 0.5) this.pos += 2 * n;
    this.setState({
      ...putLv(s.rows, s.lv, i, n),
      sel: i,
      lvO: false,
      item: '',
      light: '',
      view: 'sem',
      card: false,
      till: this.nowI,
    });
    this.slideTo(i);
    this.say(`휴학 ${n === 2 ? '1년을' : '한 학기를'} 넣었어요. 뒤 학기가 밀렸어요`, () => {
      this.pos = Math.min(this.pos, this.L);
      this.setState({
        ...was,
        item: '',
        card: false,
        toast: '',
        prev: null,
      });
      this.slideTo(was.sel);
    });
  }
  // 휴학 칸을 빼면 그 안에 담은 활동은 바로 앞 방학으로 옮긴다
  lvCut(i) {
    const s = this.state,
      was = {
        rows: s.rows,
        lv: s.lv,
        sel: s.sel,
      },
      rows = s.rows.map((r) => r.slice()),
      mv = [...rows[i], ...rows[i + 1]];
    rows[i - 1] = [...rows[i - 1], ...mv];
    rows.splice(i, 2);
    this.pos = Math.max(0, this.pos - 1);
    this.setState({
      rows,
      lv: s.lv.filter((x) => x !== i).map((x) => (x > i ? x - 2 : x)),
      sel: i,
      item: '',
      view: 'sem',
      card: false,
      till: this.nowI,
    });
    this.slideTo(i);
    this.say('휴학을 뺐어요' + (mv.length ? `. 추가한 활동 ${mv.length}개는 앞 방학으로 옮겼어요` : ''), () => {
      this.setState({
        ...was,
        item: '',
        card: false,
        toast: '',
        prev: null,
      });
      this.slideTo(was.sel);
    });
  }
  // 학기가 밀리면 열리는 학기가 안 맞는 수업이 생긴다
  offT(x) {
    return x.i > this.nowI && !this.ST[x.i].lv ? shutAt(x.c, this.ST[x.i]) : '';
  }
  fixT() {
    const s = this.state,
      prev = s.rows,
      rows = prev.map((r) => r.slice()),
      mv = [];
    rows.forEach((r, i) => {
      r.slice().forEach((x) => {
        if (
          this.offT({
            i,
            c: C[x.n],
          })
        ) {
          mv.push([x, i]);
          rows[i] = rows[i].filter((y) => y !== x);
        }
      });
    });
    let ok = 0;
    mv.forEach(([x, from]) => {
      const c = C[x.n],
        fit = this.ST.map((v, i) => i)
          .filter(
            (i) =>
              i > this.nowI &&
              !this.ST[i].lv &&
              !shutAt(c, this.ST[i]) &&
              (!c.c || !this.ST[i].vac) &&
              rows[i].reduce((q, y) => q + C[y.n].cr, 0) + c.cr <= 18,
          )
          .sort((a, b) => Math.abs(a - from) - Math.abs(b - from))[0];
      if (fit === undefined) rows[from].push(x);
      else {
        rows[fit].push(x);
        ok++;
      }
    });
    this.setState({
      rows,
      item: '',
      card: false,
    });
    if (!this.done(prev, rows, `${ok}개를 열리는 때로 옮겼어요`)) this.say('옮길 자리가 없어요');
  }
  get CU() {
    return (this.state && this.state.cu) !== undefined ? this.state.cu : CUR;
  }
  get RU() {
    return RULES[(this.state && this.state.ut) || 'new'];
  }
  get nowI() {
    return this.state && this.state.ph === 'pre' ? Math.min(this.L, this.CU + 1) : this.CU;
  }
  // 어느 트랙 학점으로 셀지. 두 트랙에 모두 있는 과목은 고른 쪽으로
  trk(c) {
    const s = this.state,
      m = [s.tr1, s.tr2].filter((t) => HASD.includes(t));
    return !DUAL.includes(c.n) || !m.length ? trOf(c) : m.length === 1 ? m[0] : s.asg[c.n] || trOf(c);
  }
  catT(c) {
    return DUAL.includes(c.n) && this.trk(c) !== trOf(c) ? '전공선택' : c.cat;
  }
  // 학기 i보다 먼저 들으면 좋은데 앞에 없는 과목
  pre(n, i) {
    const s = this.state,
      seen = new Set(s.rows.slice(0, i).flatMap((r) => r.map((x) => x.n)));
    return (PRE[n] || []).filter((p) => !seen.has(p));
  }
  dual(n) {
    const s = this.state,
      t = this.trk(C[n]);
    return [s.tr1, s.tr2].map((v, i) => ({
      n: `${i + 1}트랙 ${v.replace(/트랙$/, '')}`,
      on: t === v,
      bg: t === v ? 'var(--sf)' : 'transparent',
      fg: t === v ? 'var(--ink)' : 'var(--sub)',
      go: () => {
        if (t === v) return;
        const old = this.state.asg;
        this.setState({
          asg: {
            ...old,
            [n]: v,
          },
        });
        this.say(`${n}${josa(n, '을', '를')} ${v} 학점으로 인정`, () =>
          this.setState({
            asg: old,
            toast: '',
            prev: null,
          }),
        );
      },
    }));
  }
  isDual(n) {
    const s = this.state;
    return DUAL.includes(n) && HASD.includes(s.tr1) && HASD.includes(s.tr2);
  }
  get nextC() {
    const i = this.ST.findIndex((v, j) => j > this.nowI && !v.vac);
    return i < 0 ? this.L : i;
  }
  setPh(ph) {
    this.setState({
      ph,
      sel: ph === 'pre' ? Math.min(this.L, this.CU + 2) : this.CU,
      till: ph === 'pre' ? Math.min(this.L, this.CU + 1) : this.CU,
      item: '',
      view: '',
      light: '',
      card: false,
      toast: '',
      prev: null,
    });
    if (ph === 'in')
      this.setState({
        gok: (this.state.gok || []).filter((i) => i !== this.CU),
        gsk: -1,
      });
    clearTimeout(this.dt);
    if (ph === 'end')
      this.dt = setTimeout(() => {
        if (this.state.ph !== 'end' || this.busy()) return;
        if (this.noGrade()) this.fnOpen();
        else if (this.dueDid().some((x) => x.i === this.CU)) this.openDid();
      }, 700);
  }
  // 아직 맡은 일을 확인하지 않은 지난 경험
  dueDid() {
    const s = this.state;
    return s.rows.flatMap((r, i) =>
      i < this.nowI || (i === this.CU && s.ph === 'end')
        ? r
            .filter((x) => didDue(s, i, x))
            .map((x) => ({
              n: x.n,
              i,
              ts: C[x.n].ts,
            }))
        : [],
    );
  }
  openDid(next?, two?) {
    this.didNext = next || null;
    if (!next) this.popBack = typeof document === 'undefined' ? null : document.activeElement;
    this.setState({
      didO: {
        gate: !!next,
        two: !!two,
      },
      kit: '',
    });
  }
  shutDid() {
    this.didNext = null;
    this.popEl = null;
    this.setState({
      didO: null,
    });
    const b = this.popBack;
    if (b && b.focus)
      setTimeout(
        () =>
          b.focus({
            preventScroll: true,
          }),
        30,
      );
  }
  saveDid(pick, like = {}, note = {}) {
    const s = this.state,
      was = {
        rows: s.rows,
        dskip: s.dskip || [],
        pf: s.pf,
      },
      // 돌아보기 답은 포트폴리오 칸에 바로 넣는다. 비우면 지운다
      pf = { ...s.pf },
      next = this.didNext,
      l = this.dueDid(),
      k = l.filter((x) => (pick[x.n] || []).length).length;
    Object.keys(note).forEach((id) => {
      const v = (note[id] || '').trim();
      if (v) pf[id] = v;
      else delete pf[id];
    });
    this.didNext = null;
    this.popEl = null;
    this.setState({
      didO: null,
      rows: s.rows.map((r, i) =>
        r.map((x) =>
          l.some((q) => q.i === i && q.n === x.n) && (pick[x.n] || []).length
            ? {
                ...x,
                did: pick[x.n],
                ...(like[x.n] === undefined ? {} : { lk: like[x.n] }),
              }
            : x,
        ),
      ),
      dskip: [...was.dskip, ...l.filter((x) => !(pick[x.n] || []).length).map((x) => x.n)],
      pf,
    });
    if (next) setTimeout(next, 40);
    else
      this.say(k ? `맡은 일 ${k}개를 적었어요. 나비에 색이 번졌어요` : '확인했어요', () =>
        this.setState({
          ...was,
          toast: '',
          prev: null,
        }),
      );
  }
  // 앞으로의 학기를 짜기 전에 성적과 맡은 일을 차례로 채운다. 학기 중이라 성적이 없으면 한 번만 묻고 넘어간다
  gate(i, fn) {
    if (i <= this.CU) return fn();
    if (this.noGrade() && (this.state.ph !== 'in' || this.state.gsk !== this.CU)) return this.fnOpen(fn);
    if (this.dueDid().length) return this.openDid(fn);
    fn();
  }
  // ===== 친구 =====
  addFr(p) {
    const s = this.state;
    this.setState({
      prf: null,
      frp: [
        ...(s.frp || []),
        {
          n: p.n,
          full: p.full,
          d: p.d,
        },
      ],
    });
    this.say(`${p.n} 나비에게 친구 요청을 보냈어요`);
    this.frWait(p.n);
  }
  frWait(n) {
    setTimeout(() => {
      const s = this.state,
        q = (s.frp || []).find((x) => x.n === n);
      if (!q) return;
      this.setState({
        frp: s.frp.filter((x) => x.n !== n),
        frs: [...s.frs, n],
        fmt: {
          ...(s.fmt || {}),
          [n]: {
            full: q.full,
            d: q.d,
          },
        },
        dms: {
          ...(s.dms || {}),
          [n]: [
            {
              t: '친구 추가 고마워요! 편하게 말 걸어 주세요',
              ts: Date.now(),
            },
          ],
        },
        dmu: {
          ...(s.dmu || {}),
          [n]: 1,
        },
      });
      this.say(`${n} 나비와 친구가 됐어요`);
    }, 5000);
  }
  cutFr(n) {
    const s = this.state,
      d = {
        ...(s.dms || {}),
      };
    delete d[n];
    this.setState({
      frs: s.frs.filter((x) => x !== n),
      fsh: s.fsh.filter((x) => x !== n),
      dms: d,
      fcur: '',
    });
  }
  dmOpen(n) {
    this.setState({
      prf: null,
      fcur: n,
    });
    this.visit('friend');
  }
  dmPut(n, m) {
    const d = this.state.dms || {};
    this.setState({
      dms: {
        ...d,
        [n]: [...(d[n] || []), m],
      },
    });
  }
  dmSend(n, t) {
    this.dmPut(n, {
      me: 1,
      t,
      ts: Date.now(),
    });
    clearTimeout(this.dq);
    this.dq = setTimeout(() => {
      if (!this.state.frs.includes(n)) return;
      this.setState({
        dmt: n,
      });
      setTimeout(() => {
        this.setState({
          dmt: '',
        });
        if (!this.state.frs.includes(n)) return;
        const k = ((this.state.dms || {})[n] || []).filter((x) => x.me).length;
        this.dmPut(n, {
          t: DMR[(k - 1) % DMR.length],
          ts: Date.now(),
        });
        if (this.dmSee !== n)
          this.setState({
            dmu: {
              ...(this.state.dmu || {}),
              [n]: ((this.state.dmu || {})[n] || 0) + 1,
            },
          });
      }, 2300);
    }, 1500);
  }
  // 학기 i의 시간표. 담은 수업은 그대로 두고, 고른 기준에 맞는 수업을 겹치지 않게 채운다
  table(i, way, score) {
    const s = this.state,
      own = new Set(s.rows.flatMap((r) => r.map((x) => x.n))),
      base = s.rows[i].map((x) => C[x.n]).filter((q) => q.c),
      to = way ? s.to || TU0 : TU0,
      sv = s.tsec || {},
      any = tuneN(to) > 0,
      gain = (n, t) => secGain(n, t, to) + (sv[n] === t ? (any ? 0.5 : 50) : 0),
      top = (c) => Math.max(...SEC[c.n].map((t) => secGain(c.n, t, to))),
      open = (q) =>
        q.c &&
        !q.ph &&
        !own.has(q.n) &&
        q.cat !== '다른 트랙' &&
        !shutAt(q, this.ST[i]) &&
        !this.pre(q.n, i).length;
    let l = [...base],
      cr = base.reduce((q, x) => q + x.cr, 0);
    if (way) {
      // 조건에 더 맞는 수업이 있으면 같은 이수구분, 같은 트랙 안에서만 바꾼다. 필수는 그대로 둔다
      if (to.ty || to.pf)
        base
          .filter((c) => !/필수|기초/.test(c.cat))
          .forEach((b) => {
            const w = Object.values(C)
              .filter(
                (q) =>
                  open(q) &&
                  !l.includes(q) &&
                  q.cat === b.cat &&
                  q.cr === b.cr &&
                  this.trk(q) === this.trk(b) &&
                  top(q) > top(b) + 3,
              )
              .sort((x, y) => top(y) * 3 + score(y) - top(x) * 3 - score(x))[0];
            if (w && secOk([...l.filter((q) => q !== b), w])) l = l.map((q) => (q === b ? w : q));
          });
      const rk = Object.fromEntries(
          recSem(this, i).map((q, n) => [
            q.c.n,
            (q.tier === 1 ? 400 : q.tier === (way === 'grad' ? 2 : 3) ? 60 : 20) - n * 0.5,
          ]),
        ),
        v = (q) =>
          (rk[q.n] || 0) +
          (way === 'grad'
            ? q.cat === '전공필수'
              ? 90
              : /전공/.test(q.cat)
                ? 40
                : /필수/.test(q.cat)
                  ? 30
                  : 0
            : 0) +
          score(q) +
          (to.ty || to.pf ? top(q) : 0);
      Object.values(C)
        .filter((q) => open(q) && !l.includes(q) && ryOf(q) <= this.ST[i].y)
        .sort((x, y) => v(y) - v(x))
        .forEach((q) => {
          if (cr + q.cr <= 15 && secOk([...l, q])) {
            l.push(q);
            cr += q.cr;
          }
        });
    }
    return {
      l,
      at: secFit(l, gain) || {},
      cr,
      add: l.filter((q) => !base.includes(q)),
      rem: base.filter((q) => !l.includes(q)),
    };
  }
  // 다른 길 비교를 연다. q는 미리 바꿔 둘 목적지나 트랙
  // 트랙 게시판의 비교표를 펼쳐서 연다
  tcGo() {
    this.setState({
      tcOn: true,
    });
    this.visit('track');
  }
  ifOpen(q?) {
    this.popEl = null;
    this.setState({
      ifd: q || null,
    });
    this.visit('ifs');
  }
  // 내 기록은 학기 계획의 한눈에 보기로 합쳤다
  openOver() {
    this.setState({
      ovO: true,
    });
    this.goPlan();
    setTimeout(() => this.glide(this.ovE), 90);
  }
  shutOver() {
    this.glide(this.plan);
    setTimeout(
      () =>
        this.setState({
          ovO: false,
        }),
      this.calm() ? 0 : 450,
    );
  }
  visit(k) {
    if (this.state.bk)
      this.setState({
        bk: null,
      });
    if (k === 'folio') return this.openOver();
    if (k === 'track')
      this.setState({
        ntS: NTC.map((n) => n[0]),
      });
    else
      this.setState({
        ntF: '',
      });
    this.setState({
      dn: null,
      rqO: '',
      sub: k,
      sid: '',
      sheet: '',
      bc: '',
      bj: '',
      tip: '',
    });
    if (k === 'navi') this.goMap();
  }
  // 전체 학기 카드는 내비 화면 아래에 있다
  openCard(i, n) {
    this.pickItem(i, n, 1);
    this.goPlan();
  }
  // 지도 화면과 학기 계획 화면을 오간다. 이 화면 안의 스크롤만 움직인다
  glide(e, now?) {
    if (!e || !e.getBoundingClientRect || typeof getComputedStyle !== 'function') return;
    const d = document,
      root = d.scrollingElement || d.documentElement;
    let p = e.parentElement;
    while (
      p &&
      p !== d.body &&
      p !== d.documentElement &&
      !(p.scrollHeight > p.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(p).overflowY))
    )
      p = p.parentElement;
    const box = p && p !== d.body && p !== d.documentElement ? p : root,
      y =
        box.scrollTop + e.getBoundingClientRect().top - (box === root ? 0 : box.getBoundingClientRect().top);
    this.held = true;
    box.scrollTo({
      top: y,
      behavior: now || this.calm() ? 'auto' : 'smooth',
    });
  }
  goPlan() {
    this.setState({
      sub: 'navi',
    });
    setTimeout(() => this.glide(this.plan), 40);
  }
  goMap() {
    this.setState({
      sub: 'navi',
    });
    setTimeout(() => this.glide(this.navi), 40);
  }
  // 먼저 내려가고, 도착할 즈음 카드가 그 학기로 미끄러진다
  toSem(i) {
    this.goPlan();
    if (this.calm() || typeof document === 'undefined') return this.go(i);
    clearTimeout(this.sq);
    this.sq = setTimeout(() => this.go(i), 360);
  }
  slotFor(c) {
    return !c.c && this.state.ph === 'in' && !this.why(c.n, this.CU) ? this.CU : this.slot(c.n);
  }
  calm() {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  // 고른 학기보다 조금 앞을 보여준다
  // 편입처럼 길이 짧으면 처음부터 크게 보여 준다
  span9() {
    const a = this.XS[0] - 95,
      b = this.EX + (this.state.goal ? 95 : 235);
    return {
      m: (a + b) / 2,
      z: Math.max(1, Math.min(1.42, (1230 * 0.9) / ((b - a) * 0.905))),
    };
  }
  k0() {
    const W = this.state.W || 900,
      z = this.span9().z;
    return W < 600 ? 0.86 : (W / 1230) * (z > 1.05 ? z : 0.81);
  }
  aim(i) {
    const far = (this.state.W || 900) > 600,
      sp = this.span9(),
      g = this.state.goal;
    if (far && sp.z > 1.05) return sp.m + (g ? 12 : 104);
    if (!far) return !g && i === this.L ? this.EX - 6 : this.XS[i] + 48;
    return Math.max(640, Math.min(this.EX - (g ? 430 : 350), this.XS[i] + (g ? 630 : 710)));
  }
  // 지도가 화면 밖에 있으면 그리지 않고, 다시 보일 때 한 번에 맞춘다
  away() {
    if (!this.map || !this.map.getBoundingClientRect) return false;
    const q = this.map.getBoundingClientRect();
    return q.width > 0 && (q.bottom < 10 || (typeof innerHeight === 'number' && q.top > innerHeight));
  }
  componentDidMount() {
    setTimeout(() => mobFold(this), 60);
    this.pos = this.state.mid || this.state.sel;
    this.lay();
    if (typeof ResizeObserver !== 'undefined' && this.stage) {
      this.rs = new ResizeObserver(() => this.lay());
      this.rs.observe(this.stage);
    }
    if (this.stage && this.stage.addEventListener) {
      this.stage.addEventListener('wheel', (e) => this.wheelX(e), {
        passive: false,
      });
      this.stage.addEventListener(
        'click',
        (e) => {
          if (this.dragged) {
            e.stopPropagation();
            e.preventDefault();
          }
        },
        true,
      );
    }
    if (typeof IntersectionObserver !== 'undefined' && this.map) {
      this.io = new IntersectionObserver((q) => {
        if (q.some((y) => y.isIntersecting) && this.stale) {
          this.stale = false;
          this.forceUpdate();
        }
      });
      this.io.observe(this.map);
    }
    this.size();
    if (typeof ResizeObserver !== 'undefined' && this.map) {
      this.ro = new ResizeObserver(() => this.size());
      this.ro.observe(this.map);
    }
    this.was = {
      sel: this.state.sel,
      goal: this.state.goal,
    };
    this.draw();
    if (this.state.at === 'plan') [60, 500].forEach((t) => setTimeout(() => this.glide(this.plan, 1), t));
  }
  size() {
    if (!this.map) return;
    const W = this.map.clientWidth,
      H = this.map.clientHeight;
    if (W && (W !== this.state.W || H !== this.state.H)) {
      const first = !this.sized;
      this.sized = 1;
      this.setState({
        W,
        H,
      });
      if (first || W < 600)
        setTimeout(() => {
          this.cam.k = this.k0();
          this.cam.x = this.aim(this.state.sel);
          this.forceUpdate();
        }, 0);
    }
  }
  componentDidUpdate(_p?: any, _s?: any) {
    clearTimeout(this.mft);
    this.mft = setTimeout(() => mobFold(this), 0);
    if (this.L9 !== undefined && this.L9 !== this.L) {
      this.cam.k = this.k0();
      this.cam.x = this.aim(this.state.sel);
      setTimeout(() => this.forceUpdate(), 0);
    }
    this.L9 = this.L;
    const { sel, goal, item, view, light, ph, sub } = this.state,
      was = this.was;
    if (was && !!was.goal !== !!goal && this.span9().z > 1.05) this.cam.k = this.k0();
    if (
      was &&
      was.sub !== sub &&
      sub !== 'navi' &&
      typeof document !== 'undefined' &&
      document.scrollingElement
    )
      document.scrollingElement.scrollTop = 0;
    const cs = this.cs;
    this.was = {
      sel,
      cs,
      goal,
      sub,
      at: [sel, item, view, light, ph].join(),
    };
    if (was && was.at !== this.was.at && this.inf) this.inf.scrollTop = 0;
    if (was && (was.cs === undefined ? was.sel : was.cs) !== cs && !this.free) this.ease(cs);
    else this.lay();
    const far = this.away();
    if (was && (was.sel !== sel || was.goal !== goal)) {
      const to = {
        x: this.aim(was.goal !== goal && !goal && this.state.W < 600 ? this.L : sel),
        px: 0,
        py: was.goal !== goal && !goal && this.state.W < 600 ? 74 : 0,
      };
      if (far) {
        cancelAnimationFrame(this.raf);
        Object.assign(this.cam, to);
      } else if (this.state.fp) {
        this.cam.x = to.x;
        if (was.sel !== sel) this.drive(sel);
      } else this.fly(to);
    }
    if (far) this.stale = true;
    else this.draw();
  }
  componentWillUnmount() {
    this.ro && this.ro.disconnect();
    this.rs && this.rs.disconnect();
    this.io && this.io.disconnect();
    cancelAnimationFrame(this.rf);
    clearTimeout(this.h0);
    clearTimeout(this.wt);
    clearTimeout(this.tt);
    cancelAnimationFrame(this.raf);
  }
  fly(to) {
    cancelAnimationFrame(this.raf);
    if (this.calm()) {
      Object.assign(this.cam, to);
      return setTimeout(() => this.forceUpdate(), 0);
    }
    const a = {
        ...this.cam,
      },
      t0 = performance.now(),
      step = (t) => {
        const q = Math.min(1, (t - t0) / 460),
          e = 1 - Math.pow(1 - q, 3);
        Object.keys(to).forEach((k) => {
          this.cam[k] = a[k] + (to[k] - a[k]) * e;
        });
        this.forceUpdate();
        if (q < 1) this.raf = requestAnimationFrame(step);
      };
    this.raf = requestAnimationFrame(step);
  }
  // 지도를 옮길 수 있는 범위. 크게 볼수록 지도가 넓어지므로 범위도 함께 넓힌다
  panLim(k = this.cam.k) {
    const f = Math.max(1, k / 0.6),
      W = (this.state && this.state.W) || 1200,
      H = (this.state && this.state.H) || 800;
    return [(900 + W * 0.3) * f, (260 + H * 0.35) * f];
  }
  panTo(px, py) {
    const [lx, ly] = this.panLim();
    this.cam.px = Math.max(-lx, Math.min(lx, px));
    this.cam.py = Math.max(-ly, Math.min(ly, py));
  }
  // 크기를 바꿀 때 화면 가운데(또는 손가락 사이)에 있던 곳이 그 자리에 남게 한다
  zoomTo(k, fly = true) {
    const c = this.cam,
      k1 = Math.max(0.34, Math.min(1.7, k)),
      r = k1 / (c.k || 1),
      [lx, ly] = this.panLim(k1),
      px = Math.max(-lx, Math.min(lx, c.px * r)),
      py = Math.max(-ly, Math.min(ly, c.py * r));
    if (fly) this.fly({ k: k1, px, py });
    else Object.assign(c, { k: k1, px, py });
  }
  // 땅 위의 점(x, z)과 높이 y를 화면 좌표로
  pj(x, y, z) {
    if (this.state.fp && !this.view) return this.fpj(x, y, z);
    const c = this.cam,
      [VW, VH] = this.view || [this.state.W, this.state.H * (this.state.goal ? 1 : 0.887)],
      X = x - c.x,
      Z = z - (c.z0 === undefined ? RZ(c.x) * 0.5 : c.z0),
      co = Math.cos(c.yaw),
      si = Math.sin(c.yaw),
      a = X * co - Z * si,
      b = X * si + Z * co,
      k = c.k / (1 - b / 3600);
    return [
      VW / 2 + a * k + c.px,
      VH * (this.ph9 && !this.view ? 0.43 : 0.53) + (b * SP - y * CP) * k + c.py,
      b,
      k,
    ];
  }
  // 길을 따라 놓기: 학기 자리에서 앞뒤 u, 옆으로 v
  at(x, u, v) {
    const a = RA(x);
    return [x + u * Math.cos(a) - v * Math.sin(a), RZ(x) + u * Math.sin(a) + v * Math.cos(a), a];
  }
  pal(dk) {
    return dk
      ? {
          gr: '#071331',
          plot: '#0E1D42',
          on: '#17386B',
          road: '#29406F',
          edge: '#43598A',
          past: '#8D96BF',
          next: '#8DD0F8',
          tr: '#2E4A4C',
          tr2: '#45696A',
          lamp: '#FFDF9E',
          sh: 'rgba(0,0,0,.4)',
          fog: '#48537C',
          none: '#4A5377',
          line: '#FFFFFF',
          win: '#FFE9A8',
        }
      : {
          gr: '#FFFFFF',
          plot: '#ECF4EE',
          on: '#CFE1F6',
          road: '#D3D9E6',
          edge: '#AEB7CC',
          past: '#7F89A6',
          next: '#0A4595',
          tr: '#B7D3C5',
          tr2: '#D0E4D9',
          lamp: '#A9B5C8',
          sh: 'rgba(27,33,56,.13)',
          fog: '#C9D3E8',
          none: '#B4BCCF',
          line: '#1B2138',
          win: '#FFFFFF',
        };
  }
  // 새로 담은 건물이 땅에서 올라온다
  pop(names) {
    if (!names.length || this.calm()) return;
    const t0 = performance.now();
    cancelAnimationFrame(this.pf);
    const step = (t) => {
      const u = Math.min(1, (t - t0) / 620),
        e = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
      this.born =
        u < 1
          ? {
              names,
              g: Math.max(0.02, e),
            }
          : null;
      this.forceUpdate();
      if (u < 1) this.pf = requestAnimationFrame(step);
    };
    this.pf = requestAnimationFrame(step);
  }
  // 담기 창의 미리보기: 그 학기 땅만 가까이
  drawMini() {
    const cv = this.mc,
      m = this.mini;
    if (!cv || !m || !cv.getContext) return;
    const w = cv.clientWidth || 380,
      hh = cv.clientHeight || 230,
      r = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
    cv.width = Math.round(w * r);
    cv.height = Math.round(hh * r);
    const g = cv.getContext('2d'),
      P = this.pal(m.dk),
      keep = this.cam;
    g.setTransform(r, 0, 0, r, 0, 0);
    g.fillStyle = P.gr;
    g.fillRect(0, 0, w, hh);
    g.lineJoin = g.lineCap = 'round';
    this.cam = {
      x: this.XS[m.i],
      z0: RZ(this.XS[m.i]) + (m.isC ? -58 : 64),
      yaw: 0.42,
      k: hh < 180 ? 1.2 : 1.6,
      px: 0,
      py: 0,
    };
    this.view = [w, hh];
    const path = (l) => {
      g.beginPath();
      l.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    };
    [m.i - 1, m.i + 1, m.i]
      .filter((n) => n >= 0 && n < this.ST.length)
      .forEach((n) => {
        const a = n % 2 ? 25 : 59;
        [
          [-26, -152],
          [60, 136],
        ].forEach(([v0, v1]) => {
          path(
            [
              [-a, v0],
              [a, v0],
              [a, v1],
              [-a, v1],
            ].map(([u, v]) => {
              const p = this.at(this.XS[n], u, v);
              return this.pj(p[0], 0, p[1]);
            }),
          );
          g.closePath();
          g.fillStyle = n === m.i ? P.on : P.plot;
          g.fill();
        });
      });
    const l = [];
    for (let x = this.XS[m.i] - 260; x <= this.XS[m.i] + 260; x += 10) l.push(this.pj(x, 0, RZ(x)));
    [
      [34, P.edge],
      [30, P.road],
      [6, m.i > this.nowI ? P.next : P.past],
    ].forEach(([a, c]) => {
      path(l);
      g.lineWidth = (a as any) * this.cam.k;
      g.strokeStyle = c;
      g.stroke();
    });
    m.b
      .map((o) => ({
        ...o,
        p: this.pj(o.x, 0, o.z),
      }))
      .sort((a, b) => a.p[2] - b.p[2])
      .forEach((o) => this.house(g, o, P, m.dk));
    this.cam = keep;
    this.view = null;
  }
  draw() {
    this.fc = null;
    this.drawMini();
    const cv = this.cv,
      sc = this.scene;
    if (!cv || !sc || !cv.getContext) return;
    const { W, H } = this.state,
      r = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
    if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) {
      cv.width = Math.round(W * r);
      cv.height = Math.round(H * r);
    }
    const g = cv.getContext('2d'),
      dk = sc.dk,
      P = this.pal(dk);
    g.setTransform(r, 0, 0, r, 0, 0);
    g.fillStyle = P.gr;
    g.fillRect(0, 0, W, H);
    g.lineJoin = g.lineCap = 'round';
    const path = (l) => {
      g.beginPath();
      l.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    };
    this.cityBase(g, dk);
    // 학기 땅
    this.zones(g, dk);
    // 길
    const line = (a, b, o = 0) => {
        const l = [];
        for (let x = a; x <= b; x += 12) {
          const q = this.at(x, 0, o);
          l.push(this.pj(q[0], 0, q[1]));
        }
        return l;
      },
      st = (l, w, c, d?) => {
        path(l);
        g.lineWidth = w;
        g.strokeStyle = c;
        g.setLineDash(d || []);
        g.stroke();
        g.setLineDash([]);
      },
      k = this.cam.k,
      fp = this.state.fp;
    const end = sc.goal ? this.EX : this.XS[this.L] + 60,
      all = fp ? [] : line(10, end);
    if (fp) this.road(g, P, end);
    else {
      st(all, 34 * k, P.edge);
      st(all, 30 * k, P.road);
    }
    const forks = [];
    if (!sc.goal) this.ways9(g, P, end, k);
    forks.forEach((m) => {
      st(m, 26 * k, P.edge);
      st(m, 22 * k, P.road);
    });
    if (!fp) {
      st(line(10, this.XS[this.nowI] - 60), 6 * k, P.past);
      const nx = line(this.XS[this.nowI] - 60, end);
      if (dk) {
        g.shadowColor = P.next;
        g.shadowBlur = 16;
      }
      st(nx, 7 * k, P.next);
      g.shadowBlur = 0;
      forks.forEach((m) => st(m, 5 * k, P.next, [2, 12 * k]));
      for (let x = 20; x < end; x += 26)
        [-21, 21].forEach((o) => {
          const q = this.at(x, 0, o),
            p = this.pj(q[0], 0, q[1]);
          g.fillStyle = P.lamp;
          g.beginPath();
          g.arc(p[0], p[1], 1.5 * Math.max(0.8, k), 0, 7);
          g.fill();
        });
    }
    this.gates(g, dk);
    this.chev(g, end);
    // 서 있는 것: 뒤에서 앞으로
    const CP9 = CTC[dk ? 'dk' : 'lt'],
      things = [
        ...this.city.H,
        ...sc.b.map((o) => ({
          ...o,
        })),
        ...(sc.goal
          ? []
          : [
              {
                x: this.EX + 10,
                z: RZ(this.EX),
                inf: 1,
              },
            ]),
      ];
    things.forEach((o) => {
      o.p = this.pj(o.x, 0, o.z);
    });
    things.sort((a, b) => a.p[2] - b.p[2]);
    things.forEach((o) => {
      const p = o.p;
      const lk9 = this.lk || 0;
      if (fp && (-p[2] < (o.c === 3 ? 180 : o.c > 0 || o.t ? 60 + 95 * Math.abs(lk9) : 46) || -p[2] > 1450))
        return;
      if (o.inf) return this.inf9(g, P);
      const al9 = fp ? this.sideA(o.sd, -p[2]) : 1;
      if (al9 <= 0.02) return;
      if (o.c > 0) {
        if (
          p[0] > -120 * Math.max(1, p[3]) &&
          p[0] < W + 120 * Math.max(1, p[3]) &&
          p[1] > -60 &&
          p[1] < H + 120 * Math.max(1, p[3])
        )
          this.block(g, o, CP9);
        return;
      }
      const mg = 90 + (fp ? 26 * p[3] : 0);
      if (p[0] < -mg || p[0] > W + mg || p[1] < -60 || p[1] > H + (fp ? 900 : 170)) return;
      g.globalAlpha = al9;
      if (o.t) {
        const s = o.s * p[3];
        g.fillStyle = P.sh;
        g.beginPath();
        g.ellipse(p[0] + s * 0.7, p[1], s * 1.2, s * 0.6, 0, 0, 7);
        g.fill();
        g.fillStyle = P.tr;
        g.beginPath();
        g.arc(p[0], p[1] - s * 1.1, s, 0, 7);
        g.fill();
        g.fillStyle = P.tr2;
        g.beginPath();
        g.arc(p[0] - s * 0.25, p[1] - s * 1.45, s * 0.6, 0, 7);
        g.fill();
      } else this.house(g, o, P, dk);
      g.globalAlpha = 1;
    });
    this.cityNames(g, dk);
  }
  house(g, o, P, dk) {
    const co = Math.cos(o.a),
      si = Math.sin(o.a),
      z = o.big || 1,
      up = this.born && this.born.names.includes(o.n) ? this.born.g : 1,
      W3 = (x, y, q) => [
        o.x + (x * co - q * si) * z,
        (o.y || 0) + y * z * up * (o.ht || 1),
        o.z + (x * si + q * co) * z,
      ],
      cy = Math.cos(this.cam.yaw),
      sy = Math.sin(this.cam.yaw),
      eye = [sy * CP, SP, cy * CP],
      sun = [-0.5, 0.72, 0.48];
    // 그림자
    const s = [
      [-20, -14],
      [22, -14],
      [34, 6],
      [30, 20],
      [-12, 20],
    ].map(([a, b]) => {
      const w = W3(a * (o.ss || (o.big ? 1.9 : 1)), 0, b * (o.ss || (o.big ? 1.9 : 1)));
      return (this.pj as any)(...w);
    });
    g.fillStyle = P.sh;
    g.beginPath();
    s.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.fill();
    const F = [];
    SHAPE[o.k].forEach((q) => {
      if (q.g) {
        const w = q.w / 2,
          d = q.d / 2,
          A = [
            [-w, q.y0, -d],
            [w, q.y0, -d],
            [w, q.y0, d],
            [-w, q.y0, d],
            [0, q.y1, -d],
            [0, q.y1, d],
          ];
        const mid = [0, (q.y0 + q.y1) / 2, 0];
        [
          [0, 3, 5, 4],
          [1, 4, 5, 2],
          [3, 2, 5],
          [0, 4, 1],
        ].forEach((f) =>
          F.push({
            v: f.map((i) => A[i]),
            mid,
            tone: q.tone,
            o: q.y0,
          }),
        );
        return;
      }
      const n = q.b.length,
        lo = q.b.map(([x, y]) => [x, q.y0, y]),
        hi = q.b.map(([x, y]) => [q.c[0] + (x - q.c[0]) * q.s, q.y1, q.c[1] + (y - q.c[1]) * q.s]),
        mid = [q.c[0], (q.y0 + q.y1) / 2, q.c[1]];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        F.push({
          v: [lo[i], lo[j], hi[j], hi[i]],
          mid,
          tone: q.tone,
          win: q.win,
          o: q.y0,
        });
      }
      if (q.s)
        F.push({
          v: hi,
          mid,
          tone: q.tone,
          top: 1,
          o: q.y0,
        });
    });
    const D = [];
    F.forEach((f) => {
      const v = f.v.map((a) => (W3 as any)(...a)),
        m = (W3 as any)(...f.mid),
        ct = [0, 1, 2].map((i) => v.reduce((q, a) => q + a[i], 0) / v.length),
        e1 = v[1].map((a, i) => a - v[0][i]),
        last = v[v.length - 1],
        e2 = last.map((a, i) => a - v[0][i]);
      let nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const L = Math.hypot(...nn) || 1;
      nn = nn.map((a) => a / L);
      if (nn.reduce((q, a, i) => q + a * (ct[i] - m[i]), 0) < 0) nn = nn.map((a) => -a);
      const ey =
          this.state.fp && !this.view ? [this.fc.x - ct[0], this.fc.y - ct[1], this.fc.z - ct[2]] : eye,
        fac = nn.reduce((q, a, i) => q + a * ey[i], 0);
      if (fac <= 0.01) return;
      D.push({
        p: v.map((a) => (this.pj as any)(...a)),
        d: ey === eye ? ct[0] * eye[0] + ct[1] * eye[1] + ct[2] * eye[2] : -Math.hypot(...ey),
        l: nn.reduce((q, a, i) => q + a * sun[i], 0),
        f,
        side: Math.abs(nn[1]) < 0.3,
      });
    });
    D.sort((a, b) => a.d - b.d);
    const c = o.c,
      S = o.s;
    D.forEach(({ p, l, f, side }: any) => {
      g.beginPath();
      p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
      g.closePath();
      if (S === 'done' || S === 'wait' || S === 'goal') {
        const base = mix(c, '#FFFFFF', f.tone || 0);
        g.fillStyle =
          l > 0.35 ? mix(base, '#FFFFFF', (l - 0.35) * 0.55) : mix(base, '#141933', (0.35 - l) * 0.62);
        g.fill();
        g.lineWidth = 0.7;
        g.strokeStyle = g.fillStyle;
        g.stroke();
        if (f.win && side && p.length === 4) {
          const n = f.win,
            at = (u, v) => {
              const a = [p[0][0] + (p[1][0] - p[0][0]) * u, p[0][1] + (p[1][1] - p[0][1]) * u],
                b = [p[3][0] + (p[2][0] - p[3][0]) * u, p[3][1] + (p[2][1] - p[3][1]) * u];
              return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];
            },
            rows = S === 'goal' ? 3 : 1;
          g.fillStyle = S === 'wait' ? rgba('#FFFFFF', dk ? 0.14 : 0.4) : rgba(P.win, dk ? 0.92 : 0.82);
          for (let i = 0; i < n; i++)
            for (let j = 0; j < rows; j++) {
              const u = (i + 0.28) / n,
                v = (j + 0.3) / rows,
                a = [
                  at(u, v),
                  at(u + 0.46 / n, v),
                  at(u + 0.46 / n, v + 0.42 / rows),
                  at(u, v + 0.42 / rows),
                ];
              g.beginPath();
              a.forEach((q, m) => (m ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
              g.fill();
            }
        }
      } else if (S === 'plan') {
        g.fillStyle = o.ahead
          ? rgba(mix(c, '#FFFFFF', dk ? 0 : 0.5 + Math.max(0, l) * 0.22), dk ? 0.34 : 0.86)
          : rgba(mix(c, l > 0.35 ? '#FFFFFF' : '#141933', l > 0.35 ? 0.16 : 0.06), dk ? 0.6 : 0.82);
        g.fill();
        g.lineWidth = 1.5;
        g.strokeStyle = c;
        g.setLineDash([4, 3]);
        if (dk) {
          g.shadowColor = c;
          g.shadowBlur = 7;
        }
        g.stroke();
        g.shadowBlur = 0;
        g.setLineDash([]);
      } else {
        g.fillStyle = rgba(P.gr, 0.7);
        g.fill();
        g.lineWidth = 1.2;
        g.strokeStyle = P.past;
        g.setLineDash([3, 3]);
        g.stroke();
        g.setLineDash([]);
      }
    });
  }
  shShut() {
    const b = this.popBack;
    this.popEl = null;
    this.setState({
      shOn: false,
    });
    if (b && b.focus)
      setTimeout(
        () =>
          b.focus({
            preventScroll: true,
          }),
        30,
      );
  }
  kitShut() {
    const b = this.popBack;
    this.popEl = null;
    this.setState({
      kit: '',
    });
    if (b && b.focus)
      setTimeout(
        () =>
          b.focus({
            preventScroll: true,
          }),
        30,
      );
  }
  // 담을 수 있는 가장 가까운 학기. 수업은 정규 학기에만
  slot(n) {
    const c = C[n];
    for (let i = this.nowI + 1; i < this.ST.length; i++)
      if (
        !(c.c && this.ST[i].vac) &&
        !(Y4.includes(n) && this.ST[i].y < 4) &&
        !this.why(n, i) &&
        !this.pre(n, i).length
      )
        return i;
    return -1;
  }
  // 챙길 것 창에서 담기: 창은 그대로 둔다
  kitAdd(n, i) {
    this.edit(
      (r) =>
        r[i].push({
          n,
          did: [],
        }),
      this.ST[i].f + '에 ' + n + josa(n, '을', '를') + ' 추가했어요',
    );
    this.pop([n]);
  }
  popOpen(j) {
    this.popBack = typeof document === 'undefined' ? null : document.activeElement;
    this.setState({
      bj: j,
    });
  }
  popShut() {
    const b = this.popBack;
    this.popEl = null;
    this.setState({
      bj: '',
    });
    if (b && b.focus)
      setTimeout(
        () =>
          b.focus({
            preventScroll: true,
          }),
        30,
      );
  }
  // 나비 지도에서 고른 직업을 내비의 목적지로. 지도는 새 목적지를 먼저 비추고 지금 자리로 돌아온다
  toGoal(j, add?) {
    const old = this.state.goal,
      was = this.state.rows,
      rows =
        add && add.length
          ? was.map((r, i) => [
              ...r,
              ...add
                .filter((q) => q.i === i)
                .map((q) => ({
                  n: q.n,
                  did: [],
                })),
            ])
          : was;
    this.popEl = null;
    this.setState({
      goal: j,
      rows,
      sub: 'navi',
      bj: '',
      bc: '',
      item: '',
      light: '',
      card: false,
      view: 'dest',
      sel: this.nowI,
    });
    if (j !== old)
      this.say(`목적지를 ${j}${josa(j, '으로', '로')} 정함`, () =>
        this.setState({
          goal: old,
          rows: was,
          view: old ? 'dest' : '',
          toast: '',
          prev: null,
        }),
      );
    if (rows !== was)
      return this.done(
        was,
        rows,
        `목적지를 ${j}${josa(j, '으로', '로')} 정하고 ${add.length}개를 추가했어요`,
        () =>
          this.setState({
            goal: old,
            rows: was,
          }),
      );
    setTimeout(() => {
      this.glide(this.navi, 1);
      this.fly({
        x: this.aim(this.L),
        px: 0,
        py: 0,
      });
    }, 60);
    clearTimeout(this.tg);
    this.tg = setTimeout(
      () =>
        this.state.view === 'dest' &&
        this.state.sel === this.nowI &&
        this.fly({
          x: this.aim(this.nowI),
          px: 0,
          py: 0,
        }),
      2100,
    );
  }
  say(toast, _undo?: any) {
    clearTimeout(this.tt);
    this.setState({
      toast,
      prev: null,
    });
    this.tt = setTimeout(
      () =>
        this.setState({
          toast: '',
          prev: null,
        }),
      3500,
    );
  }
  ask(cf) {
    this.setState({
      cf,
    });
  }
  // 담거나 옮기거나 빼면 학기 계획으로 가서 바뀐 자리를 보여준다. 되돌리기는 두지 않고, 빼거나 지우는 일은 하기 전에 묻는다
  done(prev, rows, msg, undo?) {
    const at = {},
      out = [];
    if (prev.length === rows.length)
      rows.forEach((l, i) => {
        const a = new Set(prev[i].map((x) => x.n)),
          b = new Set(l.map((x) => x.n)),
          add = [...b].filter((n) => !a.has(n));
        if (add.length) at[i] = add;
        if ([...a].some((n) => !b.has(n))) out.push(i);
      });
    const ks = Object.keys(at).map(Number),
      to = ks.length ? (ks.length > 1 && ks.find((i) => at[i].some((n) => C[n].c))) || ks[0] : out[0];
    if (to === undefined) return false;
    if (this.state.bk) {
      this.popEl = null;
      this.setState({
        dlg: null,
        nf: null,
        missOn: false,
        bj: '',
      });
      this.say(msg);
      this.goBk();
      return true;
    }
    const old = this.state.dn && this.state.dn.undo,
      id = Date.now();
    clearTimeout(this.tt);
    setTimeout(() => {
      this.popEl = null;
      this.setState({
        dn: {
          msg,
          at,
          undo:
            undo ||
            (() =>
              this.setState({
                rows: prev,
              })),
          id,
        },
        toast: '',
        prev: null,
        kit: '',
        bj: '',
        dlg: null,
        nf: null,
        ttOn: false,
        missOn: false,
        sub: 'navi',
        item: '',
        card: false,
        view: 'sem',
        light: '',
        aft: false,
      });
      this.toSem(to);
      setTimeout(() => this.pop(at[to] || []), 420);
      setTimeout(() => {
        const e = [...document.querySelectorAll('.cf:not([inert]) .sm9')].find((q) =>
          q.textContent.includes('방금 추가함'),
        );
        let q = e && e.parentElement;
        while (
          q &&
          !(q.scrollHeight > q.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(q).overflowY))
        )
          q = q.parentElement;
        if (q && q.closest('.cf'))
          q.scrollTo({
            top: q.scrollTop + e.getBoundingClientRect().top - q.getBoundingClientRect().top - 60,
            behavior: 'smooth',
          });
      }, 1050);
    }, 0);
    return true;
  }
  edit(f, msg?) {
    const prev = this.state.rows,
      rows = prev.map((r) =>
        r.map((x) => ({
          ...x,
          did: [...x.did],
        })),
      );
    f(rows);
    this.setState({
      rows,
      ...(msg
        ? {}
        : {
            dn: null,
          }),
    });
    if (msg && !this.done(prev, rows, msg)) this.say(msg, prev);
  }
  cr(i) {
    return this.state.rows[i].reduce((s, x) => s + C[x.n].cr, 0);
  }
  cap(i) {
    return this.ST[i].lv ? 0 : this.ST[i].vac ? 6 : CR0;
  }
  // 이월 학점: 바로 앞 정규 학기에 18학점보다 적게 들었으면 그만큼(최대 3학점) 더 담을 수 있다
  capX(i) {
    const v = this.ST[i];
    if (v.lv || v.vac) return this.cap(i);
    let j = i - 1;
    while (j >= 0 && (this.ST[j].vac || this.ST[j].lv)) j--;
    const c = j < 0 ? 0 : this.cr(j);
    return Math.min(CR1, CR0 + (c > 0 ? Math.max(0, Math.min(3, CR0 - c)) : 0));
  }
  // 담을 수 없는 이유. 담을 수 있으면 빈 글자
  why(n, i) {
    const c = C[n],
      w = shutAt(c, this.ST[i]);
    if (w) return w;
    if (this.cr(i) + c.cr > this.capX(i)) return this.ST[i].f + '는 ' + this.capX(i) + '학점까지';
    return '';
  }
  // 어떤 일을 해 볼 수 있는 가장 가까운 학기의 담기 창을 그 일로 찾은 채 연다
  addFor(t) {
    const own = new Set(this.state.rows.flat().map((x) => x.n)),
      ok = (v) =>
        [...Object.values(SC), ...Object.values(C)].some(
          (c) => c.ts.includes(t) && !own.has(c.n) && !shutAt(c, v),
        ),
      at = this.ST.findIndex((v, i) => i > this.nowI && !v.lv && !v.vac && ok(v)),
      i = at > 0 ? at : this.nextC;
    this.openAdd(i, '', '', W[t][1]);
  }
  // 학교 건물 안내 열기
  camOpen(n) {
    this.popBack = typeof document === 'undefined' ? null : document.activeElement;
    this.setState({
      camO: n,
      tip: '',
    });
  }
  // 복학·이름 바뀐 것 안내 열기
  bkOpen() {
    this.popBack = typeof document === 'undefined' ? null : document.activeElement;
    this.setState({
      bkO: true,
    });
  }
  // 1학년 안내 열기
  fyOpen() {
    this.popBack = typeof document === 'undefined' ? null : document.activeElement;
    this.setState({
      fyO: true,
      cgO: null,
    });
  }
  // 1학년인지: 신입생 입학이고 지금 학기가 1학년
  get fy() {
    const s = this.state;
    return s.ut === 'new' && this.ST[Math.min(this.nowI, this.L)].y === 1;
  }
  // 코스 안내 열기. i를 주면 그 학기 장부터
  cgOpen(i?) {
    this.popBack = typeof document === 'undefined' ? null : document.activeElement;
    this.setState({
      cgO: i === undefined ? 0 : 'i' + i,
    });
  }
  openAdd(i, cat?, ty?, q?) {
    this.gate(i, () => this.openAdd1(i, cat, ty, q));
  }
  openAdd1(i, cat = '', ty = '', q9 = '') {
    this.dlg0 = this.state.rows;
    cat =
      {
        전공: 'M',
        교양: 'G',
        비교과: 'A1',
        교외: 'A2',
      }[cat] || cat;
    if (!cat && !ty) cat = this.ST[i].vac ? 'A' : 'M';
    if (this.ST[i].vac && cat[0] === 'M') cat = this.ST[i].lv ? 'A' : 'G';
    this.popBack = typeof document === 'undefined' ? null : document.activeElement;
    this.setState({
      dlg: i,
      cat,
      ty,
      q: q9,
      pick: '',
      added: [],
      nf: null,
    });
  }
  // 담기 창에서 담기: 창은 그대로 두고 이어서 담는다
  addIn(n) {
    const i = this.state.dlg;
    if (!C[n])
      [this.state.tr1, this.state.tr2]
        .filter(Boolean)
        .flatMap(seqOf)
        .filter((c) => c.n === n)
        .forEach(putC);
    const w = this.why(n, i);
    if (w) return this.say(w);
    this.edit((r) =>
      r[i].push({
        n,
        did: [],
      }),
    );
    this.setState({
      added: [...this.state.added, n],
      pick: '',
    });
    this.pop([n]);
  }
  nfPut() {
    const f = this.state.nf,
      i = this.state.dlg,
      n = f.n.replace(/[|]/g, ' ').trim();
    if (!n || !f.ts.length) return;
    if (this.state.rows.some((r) => r.some((x) => x.n === n)))
      return this.say('같은 이름이 이미 계획에 있어요');
    if (!C[n] || C[n].my)
      putC({
        n,
        cat: f.cat,
        ts: f.ts,
        pt: f.cat === '비교과' ? Math.min(200, +f.pt || 0) : 0,
      });
    else {
      const w = this.why(n, i);
      if (w) return this.say(w);
    }
    this.edit((r) =>
      r[i].push({
        n,
        did: [],
      }),
    );
    this.setState({
      nf: null,
      added: [...this.state.added, n],
      pick: '',
      q: '',
    });
    this.pop([n]);
  }
  rvOpen(n) {
    this.setState({
      rm: 'c:' + n,
    });
    this.visit('board');
  }
  rvShut() {
    const b = this.popBack;
    this.popEl = null;
    this.setState({
      rv: '',
    });
    if (b && b.focus)
      setTimeout(
        () =>
          b.focus({
            preventScroll: true,
          }),
        30,
      );
  }
  rvSend() {
    const s = this.state,
      t = s.rt.trim();
    if (!t) return;
    this.setState({
      rt: '',
      rmsg: {
        ...s.rmsg,
        [s.rv]: [...(s.rmsg[s.rv] || []), t],
      },
    });
    setTimeout(() => this.rvB && (this.rvB.scrollTop = this.rvB.scrollHeight), 40);
  }
  shut() {
    const pb = this.popBack;
    this.popEl = null;
    if (pb && pb.focus)
      setTimeout(
        () =>
          pb.focus({
            preventScroll: true,
          }),
        30,
      );
    const { dlg, swp } = this.state,
      was = this.dlg0;
    let rows = this.state.rows;
    this.dlg0 = null;
    this.setState({
      dlg: null,
      nf: null,
      added: [],
      swp: null,
    });
    if (!was || dlg === null || was === rows) return;
    const a = new Set(was[dlg].map((x) => x.n)),
      nw = rows[dlg].filter((x) => !a.has(x.n)).map((x) => x.n);
    // 코스 안내의 '다른 것으로 바꾸기': 새로 담은 것이 있으면 원래 것을 빼고, 없으면 그대로 둔다
    if (swp && swp.i === dlg && nw.length && rows[dlg].some((x) => x.n === swp.n)) {
      rows = rows.map((r, i) => (i === dlg ? r.filter((x) => x.n !== swp.n) : r));
      this.setState({
        rows,
      });
      return this.done(was, rows, `${swp.n} 대신 ${nw.join(', ')}${josa(nw[nw.length - 1], '을', '를')} 추가했어요`);
    }
    const b = new Set(rows[dlg].map((x) => x.n)),
      ad = nw.length,
      rm = [...a].filter((n) => !b.has(n)).length;
    this.done(
      was,
      rows,
      `${this.ST[dlg].f}${ad ? `에 ${ad}개를 담` : '에서 '}${ad && rm ? `고 ${rm}개를 뺐어요` : ad ? '았어요' : `${rm}개를 뺐어요`}`,
    );
  }
  pickItem(i, n, card?) {
    this.setState({
      sel: i,
      pk: i,
      item: n,
      light: '',
      view: '',
      card: !!card,
      tip: '',
    });
  }
  put(n, i, close?) {
    const w = this.why(n, i);
    if (w) return this.say(w);
    this.edit(
      (r) =>
        r[i].push({
          n,
          did: [],
        }),
      this.ST[i].f + '에 ' + n + josa(n, '을', '를') + ' 추가했어요',
    );
    this.setState({
      sel: i,
      item: n,
      light: '',
      view: '',
    });
    this.pop([n]);
  }
  move(n, to) {
    const from = this.state.rows.findIndex((r) => r.some((x) => x.n === n));
    if (from < 0 || from === to) return;
    if (to < this.nowI) return this.say('지난 학기로는 옮길 수 없음');
    const w = this.why(n, to);
    if (w) return this.say(w);
    this.edit((r) => {
      r[to].push(r[from].find((x) => x.n === n));
      r[from] = r[from].filter((x) => x.n !== n);
    }, this.ST[to].f + '로 옮겼어요');
    this.setState({
      sel: to,
      item: n,
      light: '',
      view: '',
    });
    this.pop([n]);
  }
  go(i) {
    const n = Math.max(0, Math.min(this.L, i));
    this.setState({
      aft: i > this.L,
      sel: n,
      item: '',
      light: '',
      view: 'sem',
      card: false,
    });
  }
  // 카드는 pos(소수) 하나로 움직인다. 0은 1-1, 14는 4-2. 가운데로 올수록 커지고 내용이 드러난다
  lay() {
    const e = this.stage;
    if (!e || !e.clientWidth) return;
    const S = e.clientWidth,
      ph = S < 700,
      cw = ph ? S - 36 : Math.max(560, Math.min(900, S * 0.63)),
      s1 = ph ? 0.84 : 0.25,
      o1 = cw / 2 + (cw * s1) / 2 + 10,
      step = cw * s1 + 14,
      P = this.pos,
      lim = (v) => Math.max(0, Math.min(1, v));
    this.unit = o1;
    const mk = this.mark,
      ds = mk && mk.parentElement ? mk.parentElement.querySelectorAll('.dt') : [],
      a0 = ds[Math.max(0, Math.min(this.LZ, Math.floor(P)))],
      a1 = ds[Math.max(0, Math.min(this.LZ, Math.ceil(P)))],
      mid = (q) => q.offsetLeft + q.offsetWidth / 2,
      mx = a0 && a1 ? mid(a0) + (mid(a1) - mid(a0)) * lim(P - Math.floor(P)) : 0;
    e.querySelectorAll('.cd').forEach((c, i) => {
      const d = i - P,
        a = Math.abs(d),
        x = Math.sign(d) * (a <= 1 ? o1 * a : o1 + (a - 1) * step),
        z = a <= 1 ? 1 - (1 - s1) * a : s1,
        f = lim(1 - (a - 0.06) / 0.54),
        g = c.children[0],
        h = c.children[1],
        q = c.style;
      q.width = cw + 'px';
      q.transform = `translate(calc(-50% + ${x.toFixed(1)}px), 0) scale(${z.toFixed(4)})`;
      q.borderRadius = 24 + 48 * lim(a) * (ph ? 0 : 1) + 'px';
      q.opacity = lim(ph ? 2 - a : 2.6 - a).toFixed(3);
      q.zIndex = 60 - Math.round(a * 4);
      q.visibility = a > 2.7 ? 'hidden' : 'visible';
      if (g) {
        g.style.opacity = f.toFixed(3);
        g.style.pointerEvents = a < 0.5 ? 'auto' : 'none';
      }
      if (h) {
        h.style.opacity = lim((a - 0.6) / 0.3).toFixed(3);
        h.style.pointerEvents = a < 0.5 ? 'none' : 'auto';
      }
    });
    // 휴대폰: 지금 보는 카드의 길이만큼만 자리를 잡고, 옆 카드도 같은 높이로 맞춘다
    if (ph) {
      const c = e.querySelectorAll('.cd')[Math.max(0, Math.min(this.LZ, Math.round(P)))],
        q = c && c.children[0];
      if (q) {
        const k = Math.max(0, Math.min(this.LZ, Math.round(P)));
        e.querySelectorAll('.cd').forEach((d, i) => {
          if (i === k) d.style.maxHeight = '';
        });
        const H = q.offsetHeight;
        if (H) {
          e.style.height = H + 40 + 'px';
          e.style.setProperty('--ch', H + 'px');
        }
        e.querySelectorAll('.cd').forEach((d, i) => d.classList.toggle('sd9', i !== k));
      }
    } else if (e.style.height) e.style.height = '';
    if (mk) mk.style.transform = `translateX(${(mx - 16).toFixed(1)}px)`;
    if (mk && this.ph9 && Math.abs((this.lmx || 0) - mx) > 0.5)
      mk.parentElement.scrollLeft = mx - mk.parentElement.clientWidth / 2;
    this.lmx = mx;
  }
  // 고른 학기까지 미끄러지듯 간다. 멀수록 조금 더 오래
  ease(to) {
    cancelAnimationFrame(this.rf);
    this.vel = 0;
    const from = this.pos,
      D = Math.abs(to - from);
    if (this.calm() || D < 0.002) {
      this.pos = to;
      return this.lay();
    }
    const T0 = performance.now(),
      dur = Math.min(1100, 460 + 130 * D),
      step = (t) => {
        const q = Math.min(1, Math.max(0, (t - T0) / dur));
        this.pos = from + (to - from) * (1 - Math.pow(1 - q, 4));
        this.lay();
        if (q < 1) this.rf = requestAnimationFrame(step);
      };
    this.rf = requestAnimationFrame(step);
  }
  settle(n) {
    const k = Math.max(0, Math.min(this.LZ, n));
    this.free = false;
    if (k !== this.cs) this.go(k);
    else this.ease(k);
  }
  // 커서가 옆 카드 쪽에 있는 동안 끊기지 않고 흘러간다. 끝에 가까울수록 빠르다
  roll(dir, near?) {
    const v = dir * (near ? 2.3 : 1.15);
    if (v === (this.want || 0)) return;
    this.want = v;
    clearTimeout(this.h0);
    if (!dir) {
      if (this.free) {
        cancelAnimationFrame(this.rf);
        this.settle(Math.round(this.pos + (this.vel || 0) * 0.22));
      }
      return;
    }
    if (this.free) return;
    this.h0 = setTimeout(() => {
      if (!this.want || this.busy() || this.drag) return;
      cancelAnimationFrame(this.rf);
      this.free = true;
      this.vel = 0;
      let last = performance.now();
      const step = (t) => {
        const dt = Math.min(0.05, Math.max(0, (t - last) / 1000));
        last = t;
        if (this.busy()) {
          this.want = 0;
          return this.settle(Math.round(this.pos));
        }
        this.vel += (this.want - this.vel) * Math.min(1, dt * 4.5);
        this.pos = Math.max(0, Math.min(this.LZ, this.pos + this.vel * dt));
        const n = Math.round(this.pos);
        if (n !== this.cs) this.go(n);
        this.lay();
        if ((this.pos <= 0 && this.want < 0) || (this.pos >= this.LZ && this.want > 0)) {
          this.free = false;
          return;
        }
        this.rf = requestAnimationFrame(step);
      };
      this.rf = requestAnimationFrame(step);
    }, 220);
  }
  // 손가락이나 마우스로 끌면 카드가 그대로 따라온다
  dragOn(e) {
    if (
      e.pointerType === 'mouse' &&
      (e.button || (e.target.closest && e.target.closest('[draggable=true],select,input,textarea')))
    )
      return;
    this.drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      p: this.pos,
      on: false,
      v: 0,
      lx: e.clientX,
      t: performance.now(),
    };
  }
  dragMove(e) {
    const g = this.drag;
    if (!g || g.id !== e.pointerId) return false;
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      this.dragOff();
      return false;
    }
    const dx = e.clientX - g.x;
    if (!g.on) {
      if (Math.abs(e.clientY - g.y) > 12 && Math.abs(dx) < 12) {
        this.drag = null;
        return false;
      }
      if (Math.abs(dx) < 8) return true;
      g.on = true;
      g.p = this.pos;
      g.x = e.clientX;
      cancelAnimationFrame(this.rf);
      clearTimeout(this.h0);
      this.want = 0;
      this.free = false;
      this.dragged = true;
      const end = () => {
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        this.dragOff();
      };
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
      try {
        this.stage.setPointerCapture(e.pointerId);
      } catch (err) {}
      return true;
    }
    const now = performance.now(),
      dt = Math.max(8, now - g.t);
    g.v = g.v * 0.6 + ((g.lx - e.clientX) / this.unit / dt) * 400;
    g.lx = e.clientX;
    g.t = now;
    clearTimeout(this.di);
    if (e.pointerType === 'mouse') this.di = setTimeout(() => this.dragOff(), 900);
    this.pos = Math.max(-0.22, Math.min(this.LZ + 0.22, g.p - dx / this.unit));
    this.lay();
    return true;
  }
  dragOff() {
    clearTimeout(this.di);
    const g = this.drag;
    this.drag = null;
    if (!g || !g.on) return;
    this.held = true;
    this.settle(
      Math.round(this.pos + Math.max(-2, Math.min(2, performance.now() - g.t > 90 ? 0 : g.v * 0.55))),
    );
    setTimeout(() => {
      this.dragged = false;
    }, 60);
  }
  wheelX(e) {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.2 || this.busy()) return;
    e.preventDefault();
    cancelAnimationFrame(this.rf);
    this.pos = Math.max(0, Math.min(this.LZ, this.pos + e.deltaX / this.unit));
    this.lay();
    clearTimeout(this.wt);
    this.wt = setTimeout(() => this.settle(Math.round(this.pos)), 130);
  }
  // 창이 떠 있거나 과목을 펼쳐 읽는 동안에는 저절로 돌지 않는다
  busy() {
    const s = this.state;
    return (
      s.lvO ||
      s.fnO ||
      !!s.didO ||
      !!s.cf ||
      !!s.rv ||
      s.dlg !== null ||
      s.ttOn ||
      s.missOn ||
      !!s.kit ||
      !!s.bj ||
      s.card ||
      s.sub !== 'navi'
    );
  }
  zone(e, force?) {
    if (!this.stage || (!force && this.calm())) return;
    // 창을 닫은 뒤에는 커서를 다시 움직여야 돈다
    if (!force) {
      if (this.busy()) {
        this.held = true;
        return this.roll(0);
      }
      if (this.held) {
        this.held = false;
        this.hx = e.clientX;
      }
      if (this.hx !== undefined) {
        if (Math.abs(e.clientX - this.hx) < 40) return;
        this.hx = undefined;
      }
    }
    const b = this.stage.getBoundingClientRect(),
      k = b.width / this.stage.clientWidth,
      side =
        (b.width -
          (this.stage.clientWidth < 700
            ? this.stage.clientWidth - 56
            : Math.max(560, Math.min(900, this.stage.clientWidth * 0.63))) *
            k) /
          2 -
        8,
      L = e.clientX - b.left,
      Q = b.right - e.clientX;
    this.roll(Q < side ? 1 : L < side ? -1 : 0, Q < side * 0.4 || L < side * 0.4);
  }

  // ===== 나머지 화면: 학기 점검, 신청 못 한 수업, 졸업 계산, 트랙, 찾기, 선배, 게시판, 친구, 포트폴리오, 내 정보 =====
  goHomeItem(i, n) {
    this.setState({
      sub: 'navi',
    });
    this.openCard(i, n);
  }
  addTo(i, n) {
    this.edit(
      (r) =>
        r[i].push({
          n,
          did: [],
        }),
      this.ST[i].f + '에 ' + n + josa(n, '을', '를') + ' 추가했어요',
    );
  }
  // 선배가 간 길에서 내가 담을 수 있는 것만 가까운 학기부터 담는다
  takePath(names) {
    this.gate(this.CU + 1, () => this.takePath1(names));
  }
  takePath1(names) {
    const s = this.state,
      own = new Set(s.rows.flatMap((r) => r.map((x) => x.n))),
      rows = s.rows.map((r) => r.slice()),
      put = [],
      cr = (i) => rows[i].reduce((q, x) => q + C[x.n].cr, 0);
    names
      .filter((n) => C[n] && !own.has(n))
      .forEach((n) => {
        const c = C[n];
        for (let i = this.nowI + 1; i < this.ST.length; i++) {
          if (shutAt(c, this.ST[i]) || (c.c && (this.ST[i].vac || cr(i) + c.cr > 18))) continue;
          rows[i].push({
            n,
            did: [],
          });
          put.push(n);
          break;
        }
      });
    if (!put.length) return this.say('추가할 수 있는 것은 이미 모두 계획에 있어요');
    this.setState({
      rows,
    });
    this.done(s.rows, rows, put.length + '개를 계획에 추가했어요');
  }
  pages(x) {
    const RQ1 = reqOf(this, this.state.tr1),
      RQ2 = reqOf(this, this.state.tr2);
    const { raw, rec, own, did, G, goal, dk, score, all6, offer, mkD, flat, look, DF, DH } = x,
      s = this.state,
      sub = s.sub,
      PH = s.ph,
      past0 = (i) => i < this.nowI || (i === this.CU && PH === 'end'),
      _pi = 0;
    const sum = (l, f) => l.reduce((q, y) => q + f(y), 0),
      ring = (a, b) => ({
        p: Math.round(Math.min(1, b ? a / b : 0) * 100) + '%',
        d: Math.min(1, b ? a / b : 0) * 138.2 + ' 139',
      }),
      names = (ts) => ts.map((t) => W[t][1]).join(', '),
      chipOf = (t) => ({
        n: W[t][1],
        p: T[tk(t)][7],
        bg: dk ? DT[tk(t)] : T[tk(t)][3],
        fg: T[tk(t)][dk ? 4 : 2],
      });
    const nextC = this.nextC,
      pastL = raw.filter((y) => past0(y.i)),
      gotPt = sum(pastL, (y) => y.c.pt),
      allPt = sum(raw, (y) => y.c.pt),
      seg = (l, cur, set) =>
        l.map(([k, n]) => ({
          n,
          on: k === cur,
          bg: k === cur ? 'var(--sf)' : 'transparent',
          fg: k === cur ? 'var(--ink)' : 'var(--sub)',
          go: () => set(k),
        })),
      pill = (l, cur, set) =>
        l.map(([k, n]) => ({
          n,
          on: k === cur,
          bg: k === cur ? 'var(--rti)' : 'transparent',
          fg: k === cur ? 'var(--rt)' : 'var(--sub)',
          bd: 'transparent',
          go: () => set(k),
        }));
    // 경로 이탈 알림
    const low = this.ST.findIndex((v, i) => i > this.nowI && !v.vac && this.cr(i) < 12),
      must = Object.values(C).filter(
        (c) =>
          c.c &&
          this.catT(c) === '전공필수' &&
          !own.has(c.n) &&
          // 트랙을 아직 안 정했으면 코스를 깔 때 쓴 길(trTry)로만 본다. 그것도 없으면 챙길 전공필수가 없다
          ([s.tr1, s.tr2].some(Boolean) ? [s.tr1, s.tr2] : s.trTry || []).includes(this.trk(c)),
      ),
      blank = this.dueDid(),
      noPlan = G.filter(
        (t) => !did.has(t) && !raw.some((y) => y.i >= this.nowI && !y.did.length && y.c.ts.includes(t)),
      ),
      termOf = (c) => (Y4.includes(c.n) ? '4학년 ' : '') + (c.term ? c.term + '학기' : '1·2학기');
    const offs = raw.filter((y) => this.offT(y));
    const late = raw.filter((y) => y.i >= this.nowI && !y.did.length && this.pre(y.n, y.i).length)[0],
      lateP = late ? this.pre(late.n, late.i)[0] : '',
      lateI =
        late && !own.has(lateP)
          ? this.ST.findIndex(
              (v, i) =>
                i >= this.nowI &&
                i < late.i &&
                (i > this.nowI || s.ph === 'pre') &&
                !v.vac &&
                !this.why(lateP, i),
            )
          : -1;
    const planC = this.RU.base + sum(raw, (y) => y.c.cr),
      lowT = low > 0 ? low : this.ST.findIndex((v, i) => i > this.nowI && !v.vac && this.cr(i) < 16);
    // 정비할 것: 길을 벗어난 것은 아니지만 손보면 좋은 것
    // 경로 이탈: 지금 고치지 않으면 제때 졸업하기 어려운 것만. 앞으로 담으면 되는 것은 정비하기(미리 담기)로 보낸다
    const lefts = this.ST.map((v, i) => ({
        v,
        i,
      })).filter((q) => q.i > this.nowI && !q.v.vac && !q.v.lv),
      roomC = sum(lefts, (q) => Math.max(0, this.cap(q.i) - this.cr(q.i))),
      needC = raw.length ? Math.max(0, this.RU.need - planC) : 0,
      overC = Math.max(0, needC - roomC),
      needP = raw.length ? Math.max(0, this.RU.pt - allPt) : 0,
      overP = Math.max(0, needP - 200 * (lefts.length + 1)),
      Y0 = this.ST[Math.min(this.nowI, this.L)].y,
      mLate = raw.length ? must.filter((c) => ryOf(c) < Y0 || this.slot(c.n) < 0) : [],
      mNext = must.filter((c) => !mLate.includes(c)),
      last9 = lefts.length < 2;
    const lst = (l) =>
        l
          .slice(0, 2)
          .map((c) => `${c.n}(${termOf(c)})`)
          .join(', ') + (l.length > 2 ? ` 외 ${l.length - 2}개` : ''),
      rqs = [
        ['p1', RQ1],
        ['p2', RQ2],
      ]
        .map(
          ([k, q]) =>
            raw.length &&
            (q as any).t &&
            (Y0 > 2 || last9) &&
            (q as any).n > (q as any).done + (q as any).plan && [
              'rq' + k + (q as any).t + ((q as any).n - (q as any).done - (q as any).plan),
              last9 ? 1 : 0,
              '졸업요건',
              `${(q as any).t} 졸업요건이 ${(q as any).n - (q as any).done - (q as any).plan}개 남았어요`,
              (q as any).gs
                .flatMap((g) =>
                  g.k === 'etc'
                    ? []
                    : g.k === 'one'
                      ? g.l.some((y) => y.st)
                        ? []
                        : [g.l[0].n + ' 등']
                      : g.l.filter((y) => !y.st).map((y) => y.n),
                )
                .slice(0, 2)
                .join(', '),
              '요건 보고 추가',
              () => {
                this.visit('grad');
                setTimeout(
                  () =>
                    this.setState({
                      rqO: k,
                    }),
                  30,
                );
              },
            ],
        )
        .filter(Boolean);
    const al = [
      offs.length && [
        'off' + s.lv.join(),
        1,
        '휴학',
        `열리는 학기가 안 맞는 수업이 ${offs.length}개예요`,
        offs
          .slice(0, 2)
          .map((y) => `${y.n}(${termOf(y.c)})`)
          .join(', ') + (offs.length > 2 ? ` 외 ${offs.length - 2}개` : ''),
        '맞는 학기로 옮기기',
        () => this.fixT(),
      ],
      mLate.length && [
        'must',
        1,
        '전공필수',
        `제때 못 들은 전공필수가 ${mLate.length}개 있어요`,
        lst(mLate),
        '학기 계획에 추가',
        () => this.openAdd(Math.max(nextC, this.slot(mLate[0].n)), '전공'),
      ],
      overC > 0 && [
        'low',
        1,
        '학점',
        `남은 학기를 꽉 채워도 ${overC}학점이 모자라요`,
        '계절학기나 추가 학기를 생각해 봐요',
        '학기 계획 보기',
        () => this.goPlan(),
      ],
      overP > 0 && [
        'pt',
        1,
        '비교과',
        `남은 학기로는 비교과 ${overP}점이 모자라요`,
        '한 학기에 200점까지 인정돼요',
        '활동 추가',
        () => this.openAdd(PH === 'in' ? this.CU : Math.min(this.L, this.nowI + 1), '비교과'),
      ],
      ...(last9 ? rqs : []),
    ].filter(Boolean);
    const rnM = rnMine([s.dept, collOf(s.dept), s.tr1, s.tr2]);
    const tw = trackWin();
    const soon = [
      s.bk9 && s.bk9.on
        ? [
            'back',
            0,
            '복학',
            '쉬는 동안 바뀐 것이 있어요',
            rnM.length ? `${rnM[0][1]} → ${rnM[0][2]}` : '바뀐 이름, 내 학번의 졸업 기준, 돌아와서 할 일',
            '확인하기',
            () => this.bkOpen(),
          ]
        : rnM.length > 0 && [
            'rename',
            0,
            '이름 바뀜',
            `2027학년도부터 ${rnM[0][1]} 이름이 바뀌어요`,
            `${rnM[0][2]}${rnM[0][3] ? ' · ' + rnM[0][3] : ''}`,
            '자세히 보기',
            () => this.bkOpen(),
          ],
      // 트랙 변경 신청 기간: 30일 전부터 알리고, 7일 안으로 오거나 기간 중이면 먼저 보여 준다
      tw &&
        tw.left <= 30 && [
          'trchg' + tw.id + (tw.on ? 'on' : tw.left <= 7 ? 'wk' : ''),
          tw.on || tw.left <= 7 ? 1 : 0,
          '트랙 변경',
          winTx(tw),
          `${spanOf(tw)}${tw.ex ? ' (예시 일정)' : ''} · ${
            s.tr1 || s.tr2 ? '지금 ' + [s.tr1, s.tr2].filter(Boolean).join(' + ') : '아직 트랙을 정하지 않았어요'
          }`,
          '트랙 비교표 보기',
          () => this.tcGo(),
        ],
      this.fy && [
        'first',
        0,
        '1학년',
        '1학년에 꼭 듣는 수업이 있어요',
        '교양필수 5과목, 전공기초, 선택필수교양 규칙',
        '무엇인지 보기',
        () => this.fyOpen(),
      ],
      !raw.length && [
        'new',
        1,
        '시작',
        '지금까지 들은 수업을 추가해 보세요',
        '추가할수록 남은 학점이 정확해져요',
        '수업 추가',
        () => this.openAdd(0),
      ],
      needC > 0 &&
        !overC &&
        lowT > 0 && [
          'lowS',
          0,
          '미리 추가',
          `졸업까지 ${needC}학점을 더 추가하면 돼요`,
          `${this.ST[lowT].f}부터 채워 볼까요?`,
          '수업 추가',
          () => this.openAdd(lowT),
        ],
      mNext.length &&
        raw.length && [
          'mustS',
          0,
          '미리 추가',
          `앞으로 들을 전공필수가 ${mNext.length}개 있어요`,
          lst(mNext),
          '학기 계획에 추가',
          () => this.openAdd(Math.max(nextC, this.slot(mNext[0].n)), '전공'),
        ],
      needP > 0 &&
        !overP && [
          'ptS',
          0,
          '미리 추가',
          `비교과를 ${needP}점 더 모으면 돼요`,
          '계획에 추가한 활동까지 더한 점수예요',
          '활동 추가',
          () => this.openAdd(PH === 'in' ? this.CU : Math.min(this.L, this.nowI + 1), '비교과'),
        ],
      ...(last9 ? [] : rqs),
    ].filter(Boolean);
    const fx9 = [
      PH !== 'in' &&
        this.noGrade() && [
          'grd',
          0,
          '성적',
          `${this.ST[this.CU].f} 성적을 아직 안 넣었어요`,
          '넣으면 졸업까지 남은 학점이 정확해져요',
          '성적 넣기',
          () => this.fnOpen(),
        ],
      blank.length && [
        'rec',
        0,
        '기록',
        `맡은 일을 확인할 경험이 ${blank.length}개 있어요`,
        blank
          .slice(0, 2)
          .map((y) => y.n)
          .join(', ') + (blank.length > 2 ? ` 외 ${blank.length - 2}개` : ''),
        '한 번에 확인하기',
        () => this.openDid(),
      ],
      late && [
        'pre' + late.n + lateP,
        1,
        '순서',
        `${lateP}${josa(lateP, '을', '를')} 먼저 들으면 좋아요`,
        `${this.ST[late.i].s}에 추가한 ${late.n}${josa(late.n, '이', '가')} 어렵게 느껴질 수 있어요`,
        lateI >= 0 ? `${this.ST[lateI].s}에 먼저 추가` : '계획에서 보기',
        lateI >= 0
          ? () => {
              this.edit(
                (r) =>
                  r[lateI].push({
                    n: lateP,
                    did: [],
                  }),
                this.ST[lateI].f + '에 ' + lateP + josa(lateP, '을', '를') + ' 추가했어요',
              );
              this.pop([lateP]);
            }
          : () => this.openCard(late.i, late.n),
      ],
      noPlan.length && [
        'goal',
        0,
        '목적지',
        `‘${W[noPlan[0]][1]}’ 일을 해 볼 곳이 아직 없어요`,
        `${goal}${josa(goal, '이', '가')} 하는 일 중 하나예요`,
        '추가하러 가기',
        () => this.addFor(noPlan[0]),
      ],
      ...soon,
      ...this.tuneUp(raw, goal),
    ]
      .filter((a) => a && (raw.length || a[0] === 'new') && !s.okA.includes(a[0]))
      .sort((a, b) => (b ? b[1] : 0) - (a ? a[1] : 0))
      .slice(0, 5);
    const show = al.filter((a) => !s.okA.includes(a[0])),
      alertN = show.length;
    const shutKit = (go) => () => this.leaveFor(go);
    const toA = ([k, hot, kd, t, d, a, go]) => ({
      lv: (hot ? '지금 확인해요' : kd === '미리 추가' ? '급하지 않아요' : '이번 학기 안에') + ' · ' + kd,
      t,
      d,
      a,
      go: shutKit(go),
      ok: () =>
        this.setState({
          okA: [...this.state.okA, k],
        }),
      okL: t + ' 확인함',
      p: hot
        ? 'M12 4 2.500 20h19zM12 10v5M12 17.500v.1'
        : 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17M12 11v5M12 8v.1',
      c: hot ? 'var(--wr)' : 'var(--rt)',
      bg: hot ? 'var(--wrt)' : 'var(--sf)',
      bd: hot ? 'transparent' : 'var(--ln)',
    });
    const o = {
      alertN,
      short: overC,
      sub,
      fixN: fx9.length,
      fix: fx9.map(toA),
      al: show.map(toA),
      alT: alertN ? `경로 이탈 알림 ${alertN}개` : '지금 계획대로 졸업할 수 있어요',
      done: s.okA.length ? `확인한 알림 ${s.okA.length}개 다시 보기` : '',
      undo: () =>
        this.setState({
          okA: [],
        }),
      miss: {
        on: s.missOn && sub === 'navi',
        no: () => this.missShut(),
        key: (e) => {
          if (e.key === 'Escape') this.missShut();
        },
        bg: (e) => {
          if (e.target === e.currentTarget) this.missShut();
        },
        ref: this.popRef,
      },
      gr: {
        on: sub === 'grad',
      },
      tr: {
        on: sub === 'track',
      },
      ifs: {
        on: sub === 'ifs',
        app: this,
        dk,
      },
      se: {
        on: sub === 'senior',
      },
      bo: {
        on: sub === 'board',
      },
      fr: {
        on: sub === 'friend',
      },
      fo: {
        on: sub === 'folio',
      },
      po: {
        on: sub === 'port',
      },
      me: {
        on: sub === 'info',
      },
    };
    const RU = this.RU,
      inc = RU.base
        ? s.inc
        : {
            m: 0,
            must: 0,
            pick: 0,
          },
      needT = RU.need === 65 && !s.tr2 ? 1 : 2,
      mj0 = (c) => /^전공/.test(c.cat);
    {
      const cl = raw.filter((y) => y.c.c),
        cr = (f) =>
          sum(
            cl.filter((y) => f(y.c)),
            (y) => y.c.cr,
          ),
        now =
          RU.base +
          sum(
            cl.filter((y) => past0(y.i)),
            (y) => y.c.cr,
          ),
        tc = (t) => (t ? cr((c) => mj0(c) && this.trk(c) === t) : 0),
        a = Math.max(0, 39 - tc(s.tr1) - inc.m),
        e = needT < 2 ? 0 : Math.max(0, 39 - tc(s.tr2)),
        f = Math.max(0, RU.need - RU.base - cr(() => true) - a - e),
        q = [
          a && `${s.tr1 || '1트랙'} ${a}학점`,
          e && `${s.tr2 || '2트랙'} ${e}학점`,
          f && `자유선택 ${f}학점`,
          allPt < RU.pt && `비교과 ${RU.pt - allPt}점`,
          !RQ1.pass && '1트랙 졸업요건',
          needT > 1 && !RQ2.pass && '2트랙 졸업요건',
        ].filter(Boolean),
        dn = pastL.length,
        rg = (n, v, of, u) => ({
          n,
          v,
          of: `/ ${of}${u}`,
          ...ring(v, of),
        });
      (o as any).sum = {
        rs: [
          rg('졸업 학점', now, RU.need, ''),
          rg('비교과', gotPt, RU.pt, ''),
          rg('계획 진행', dn, raw.length, '개'),
        ],
        t: q.length
          ? '계획대로 들어도 모자람: ' +
            q.slice(0, 2).join(', ') +
            (q.length > 2 ? ` 외 ${q.length - 2}개` : '')
          : '계획대로 들으면 졸업할 수 있어요',
        go: () => this.visit('grad'),
      };
    }
    if (o.miss.on) {
      const y = raw.find((q) => q.n === s.mi && q.c.c);
      if (y) {
        const t = y.c.ts.find((q) => G.includes(q)) || y.c.ts[0],
          find = (cls) => {
            const f = (ex) =>
              Object.values(C)
                .filter(
                  (c) =>
                    c.c === cls &&
                    !own.has(c.n) &&
                    c.cat !== '다른 트랙' &&
                    c.ts.some((q) => (ex ? q === t : tk(q) === tk(t))),
                )
                .sort((a, b) => score(b) - score(a))
                .map((c) => ({
                  c,
                  i: this.slotFor(c),
                }))
                .find((q) => q.i >= 0);
            return f(1) || f(0);
          },
          w = (q, k) =>
            q && {
              k,
              n: q.c.n,
              d: this.ST[q.i].f + '에 ' + (q.c.c ? '들을 수 있어요' : '할 수 있어요'),
              tags: [chipOf(q.c.ts.includes(t) ? t : q.c.ts.find((u) => tk(u) === tk(t)))],
              m: q.c.c
                ? q.c.cat + ' · ' + q.c.cr + '학점'
                : '학점은 없어요' + (q.c.pt ? ' · 비교과 ' + q.c.pt + '점' : ''),
              a: this.ST[q.i].f + '에 추가',
              go: () => this.addTo(q.i, q.c.n),
            },
          a = w(find(false), '방법 1 · 활동'),
          b = w(find(true), '방법 2 · 다른 수업');
        Object.assign(o.miss, {
          has: true,
          n: y.n,
          t: `${y.n}${josa(y.n, '을', '를')} 신청하지 못했나요?`,
          w: W[t][1],
          l: [a, b].filter(Boolean),
          one: a ? a.n : '맞는 활동 없음',
          two: b ? b.n : '맞는 수업 없음',
          must:
            y.c.cat === '전공필수'
              ? '전공필수라서 다음에 꼭 들어야 해요'
              : '필수가 아니라서 다른 수업으로 학점을 채워도 돼요',
          md: `${termOf(y.c)}에 다시 열려요`,
          del: () => {
            this.edit((r) => {
              r[y.i] = r[y.i].filter((q) => q.n !== y.n);
            }, y.n + ' 뺐음');
            this.missShut();
            this.setState({
              item: '',
              card: false,
            });
          },
        });
      }
    }
    if (o.gr.on) {
      const till = s.gm === 'plan',
        l = raw.filter((y) => y.c.c && (till || past0(y.i))),
        cr = (f) =>
          sum(
            l.filter((y) => f(y.c)),
            (y) => y.c.cr,
          ),
        tot = RU.base + cr(() => true),
        pt = till ? allPt : gotPt;
      const box = (k, a, b) => ({
        k,
        a,
        b: b ? '/ ' + b : '학점',
        m: b ? (a >= b ? '채움' : b - a + ' 모자람') : '',
        w: b ? Math.min(100, (a / b) * 100) : 0,
        bar: !!b,
        c: !b || a >= b ? 'var(--rt)' : 'var(--wr)',
        bg: !b ? 'var(--sf)' : a >= b ? 'var(--rti)' : 'var(--wrt)',
      });
      const row = (n, k, ad) => {
        const g = (cat) => (n ? cr((c) => this.catT(c) === cat && this.trk(c) === n) : 0),
          a = g('전공기초'),
          b = g('전공필수'),
          e = g('전공선택') + ad;
        return {
          n: n || '아직 안 정함',
          k,
          sum: a + b + e,
          bs: [
            ['기초', a, 3, '전공기초'],
            ['필수', b, 15, '전공필수'],
            ['선택', e, 0, '전공선택'],
            ['합계', a + b + e, 39, ''],
          ].map(([q, v, m, cat]) => ({
            ...box(q, v, m),
            ns: n
              ? l
                  .filter(
                    (y) => /^전공/.test(y.c.cat) && this.trk(y.c) === n && (!cat || this.catT(y.c) === cat),
                  )
                  .map((y) => ({
                    n: y.n,
                    m: `${this.ST[y.i].s} · ${y.c.cr}학점`,
                    f: !past0(y.i),
                  }))
              : [],
            ad: ad > 0 && /선택|합계/.test(q) ? ad : 0,
          })),
        };
      };
      const r1 = row(s.tr1, '1트랙', inc.m),
        r2 = row(s.tr2, '2트랙', 0),
        ge = cr((c) => /교양/.test(c.cat)) + inc.must + inc.pick,
        free = Math.max(0, tot - r1.sum - r2.sum - ge),
        has = (n) => l.some((y) => y.n === n),
        mark = (n, ok, r) => ({
          n,
          r,
          ok,
          p: ok ? 'M6 12.500l4 4 8-9' : 'M7 12h10',
          bg: ok ? 'var(--rt)' : 'var(--soft)',
          fg: ok ? 'var(--on)' : 'var(--sub)',
          aria: ok ? '채움' : '아직',
        });
      const left = Math.max(0, RU.need - tot),
        codes = [
          tot < RU.need && 'A',
          !RQ1.pass && 'B1',
          needT > 1 && !RQ2.pass && 'B2',
          r1.sum + r2.sum < 39 * needT && 'C',
          pt < RU.pt && 'N',
        ].filter(Boolean),
        typed = s.gq.toUpperCase().match(/B1|B2|[A-Z]/g) || [],
        fields = Object.keys(FIELD).filter((k) => l.some((y) => inField(k, y.c)));
      Object.assign(o.gr, {
        duRef: this.duRef,
        dual: raw
          .filter((y) => this.isDual(y.n))
          .map((y) => ({
            n: y.n,
            m: `${y.c.cr}학점 · ${past0(y.i) ? '수강 완료' : this.ST[y.i].s + (till ? '에 들을 예정' : ' 예정이라 아직 학점에 없어요')}`,
            sg: this.dual(y.n),
          })),
        duT:
          r1.sum === r2.sum
            ? '한쪽 트랙으로만 인정돼요'
            : `한쪽 트랙으로만 인정돼요. 지금은 ${r1.sum < r2.sum ? s.tr1 : s.tr2} 학점이 더 모자라요`,
        when:
          `${RU.nm} 기준, ${RU.tot}학기에 마치면 ${this.line0.end} 졸업` +
          (s.lv.length ? ` (휴학 ${s.lv.length}학기 포함)` : ''),
        seg: seg(
          [
            ['now', '지금까지'],
            ['plan', '계획까지'],
          ],
          s.gm,
          (k) =>
            this.setState({
              gm: k,
            }),
        ),
        ...ring(tot, RU.need),
        l: till ? '계획대로 들으면' : '지금까지 딴 학점으로는',
        t: left ? left + '학점 남음' : '학점을 모두 채움',
        tot,
        need: RU.need,
        mjN: 39 * needT,
        mustN: RU.must,
        pickN: RU.pick,
        areaN: RU.area,
        geOn: RU.must > 0,
        tfOn: RU.base > 0,
        bacOn: RU.need === 65,
        tf: [
          ['m', '1트랙 전공'],
          ['must', '교양필수'],
          ['pick', '선택필수교양'],
        ].map(([q, n]) => ({
          n,
          v: String(inc[q]),
          set: (e) =>
            this.setState({
              inc: {
                ...s.inc,
                [q]: Math.max(0, Math.min(65, parseInt(e.target.value, 10) || 0)),
              },
            }),
        })),
        tfR:
          inc.m + inc.must + inc.pick > 65
            ? '합계가 65학점을 넘었어요'
            : `나머지 ${65 - inc.m - inc.must - inc.pick}학점은 자유선택으로 계산해요`,
        af: ['1년 뒤', '3년 뒤', '5년 뒤'].map((n, i) => ({
          n,
          v: s.af[i],
          h: ['예: 기록관에서 일을 시작', '예: 자격증을 따고 내 분야를 정함', '예: 작은 전시를 직접 맡음'][i],
          set: (e) => {
            const v = e.target.value;
            this.setState({
              af: this.state.af.map((q, j) => (j === i ? v : q)),
            });
          },
        })),
        afRef: this.afRef,
        st: [
          ['1트랙', r1.sum, 'var(--rt)'],
          ['2트랙', r2.sum, 'color-mix(in srgb, var(--rt) 62%, var(--sf))'],
          ['교양', ge, 'color-mix(in srgb, var(--rt) 34%, var(--sf))'],
          ['자유선택', free, 'var(--bd)'],
        ]
          .filter((q) => q[1])
          .map(([n, v, c]) => ({
            n: n + ' ' + v,
            w: (v / RU.need) * 100,
            c,
          })),
        fill:
          tot < RU.need
            ? {
                t: '모자란 수업 추가',
                go: () => this.openAdd(nextC, '전공'),
              }
            : null,
        rqb: s.rqO
          ? {
              app: this,
              t: s[s.rqO === 'p1' ? 'tr1' : 'tr2'],
              k: s.rqO === 'p1' ? '1트랙' : '2트랙',
            }
          : null,
        mj: r1.sum + r2.sum,
        rows: needT > 1 ? [r1, r2] : [r1],
        add: () => this.openAdd(nextC, '전공'),
        note2: [s.tr1, s.tr2].some((t) => t && !HASD.includes(t))
          ? '과목 이름이 아직 없는 트랙은 전공기초, 필수, 선택 자리로 계산해요. 실제 과목은 학과 교육과정표에서 확인하세요'
          : '',
        req: ((q) =>
          q.length
            ? q
            : ['사고와 표현', '영어 독해·작문', '영어 청취·회화', 'AI와 SW 기초', '한성 이마기난스'])(
          raw.filter((y) => y.c.imp && y.c.cat === '교양필수').length
            ? raw.filter((y) => y.c.cat === '교양필수').map((y) => y.n)
            : [],
        ).map((n) => mark(n, has(n), C[n].cr + '학점')),
        rq: cr((c) => c.cat === '교양필수') + inc.must,
        fld: Object.keys(FIELD).map((k) => {
          const v = sum(
            l.filter((y) => inField(k, y.c)),
            (y) => y.c.cr,
          );
          return mark(k, v > 0, v + '학점');
        }),
        fq: cr((c) => c.cat === '선택필수교양') + inc.pick,
        fn: fields.length,
        ex: [
          {
            ...box('비교과 점수', pt, RU.pt),
            b: `/ ${RU.pt}점`,
            m: pt >= RU.pt ? '채움' : RU.pt - pt + '점 모자람',
            go: () => this.openAdd(PH === 'in' ? this.CU : Math.min(this.L, this.nowI + 1), '비교과'),
            h: '활동 추가',
          },
          {
            k: '평점',
            a: s.gpa || '-',
            b: '/ 2.0',
            m: !s.gpa ? '아직 안 적음' : +s.gpa >= 2 ? '채움' : '모자람',
            w: Math.min(100, ((+s.gpa || 0) / 2) * 100),
            bar: true,
            c: +s.gpa >= 2 ? 'var(--rt)' : 'var(--wr)',
            bg: +s.gpa >= 2 ? 'var(--rti)' : 'var(--wrt)',
            go: () => this.fnOpen(),
            h: '나만 봄',
          },
          ...[
            ['p1', '1트랙 졸업요건', RQ1],
            ['p2', '2트랙 졸업요건', RQ2],
          ]
            .slice(0, needT)
            .map(([k, n, q]) => {
              const got = (q as any).done + (till ? (q as any).plan : 0),
                ok = (q as any).n > 0 && got >= (q as any).n;
              return {
                k: n,
                a: (q as any).n ? got : (q as any).t ? '적어 보기' : '트랙 없음',
                b: (q as any).n ? `/ ${(q as any).n}개` : '',
                m: ok ? '채움' : (q as any).n ? `${(q as any).n - got}개 남음` : '아직 몰라요',
                w: (q as any).n ? (got / (q as any).n) * 100 : 0,
                bar: (q as any).n > 0,
                c: ok ? 'var(--rt)' : 'var(--wr)',
                bg: ok ? 'var(--rti)' : 'var(--wrt)',
                go: () =>
                  (q as any).t
                    ? this.setState({
                        rqO: k,
                      })
                    : this.say('트랙을 먼저 정해 주세요'),
                h: '자세히 보기',
              };
            }),
        ],
        cd: codes.map((k) => ({
          k,
          n: CODE[k],
        })),
        ok: !codes.length,
        q: s.gq,
        setQ: (e) =>
          this.setState({
            gq: e.target.value,
          }),
        qr: typed.map((k) => ({
          k,
          n: CODE[k] || '모르는 코드예요. 학과에 물어보세요',
        })),
      });
    }
    if (o.tr.on || o.me.on) {
      const mine = [s.tr1, s.tr2],
        hit = (r) => r[2].split(' ').filter((t) => did.has(t)),
        jobs = (r) =>
          (r[3]
            ? r[3].split(',')
            : Object.keys(JT).some((j) => JT[j].split(',').includes(r[0]))
              ? Object.keys(JT).filter((j) => JT[j].split(',').includes(r[0]))
              : Object.keys(J)
                  .map((j) => [j, J[j].split(' ').filter((t) => r[2].split(' ').includes(t)).length])
                  .filter((q) => q[1] > 1)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 4)
                  .map((q) => q[0])
          ).join(', ');
      if (o.tr.on)
        Object.assign(o.tr, {
          nm: s.nm,
          foc: s.ntF,
          nt: NTC.map((n) => noticeOf(s, n, G)).sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0)),
          rd: s.nrd || [],
          st: s.nst || [],
          bs: boardsOf(s),
          read: (i) =>
            (s.nrd || []).includes(i) ||
            this.setState({
              nrd: [...(s.nrd || []), i],
            }),
          star: (i) =>
            this.setState({
              nst: (s.nst || []).includes(i) ? s.nst.filter((q) => q !== i) : [...(s.nst || []), i],
            }),
          plan: (n) => {
            const at = Math.min(this.L, this.nowI + 1),
              ts = (n.m.ts || '').split(' ').filter(Boolean);
            this.openAdd(at, '교외');
            this.setState({
              nf: {
                ...NF0,
                n: n.t
                  .replace(/^(\[[^\]]*\]\s*)+/, '')
                  .replace(/[|'‘’「」]/g, '')
                  .trim()
                  .slice(0, 30),
                cat: '교외활동',
                k: ts[0] ? tk(ts[0]) : '',
                ts,
              },
            });
          },
          mine: mine.map((n, i) => {
            const b = boardsOf(s).find((q) => q.t === n);
            return {
              k: i + 1 + '트랙',
              n,
              g: n
                ? sum(
                    raw.filter((y) => past0(y.i) && /^전공/.test(y.c.cat) && this.trk(y.c) === n),
                    (y) => y.c.cr,
                  ) + (i ? 0 : RU.base ? s.inc.m : 0)
                : 0,
              u: b && b.b ? NTC_B[b.b].l : '',
              b: b ? b.dp : '',
            };
          }),
          sw: () => this.ifOpen(),
          // 트랙 비교표
          tw: trackWin(),
          tcOn: !!s.tcOn,
          tcSet: (on) =>
            this.setState({
              tcOn: on,
            }),
          goal: G.length > 0,
          trs: TRACK.map((r) => ({ n: r[0], col: r[1] || '그 밖의 트랙' })),
          def: (() => {
            const my = mine.filter(Boolean),
              sc = (r) => r[2].split(' ').filter((t) => G.includes(t)).length,
              more = TRACK.filter((r) => !my.includes(r[0]) && (G.length ? sc(r) > 0 : r[1] === collOf(s.dept)))
                .sort((a, b) => sc(b) - sc(a))
                .map((r) => r[0]);
            return [...my, ...more].slice(0, my.length > 1 ? 3 : 3);
          })(),
          info: (n) => {
            const r = TRACK.find((q) => q[0] === n);
            if (!r) return null;
            const ws = r[2].split(' '),
              t1 = t1Of(s.dept);
            return {
              n,
              col: r[1] || '',
              k: n === s.tr1 ? '지금 1트랙' : n === s.tr2 ? '지금 2트랙' : '',
              ws: ws.map((t) => W[t][1]),
              goal: G.length ? ws.filter((t) => G.includes(t)).map((t) => W[t][1]) : null,
              did: hit(r).map((t) => W[t][1]),
              jobs: jobs(r),
              t1: t1.includes(n),
              snr: SNR.filter((x) => !x.c && x.tr.includes(n)).length,
              cs: Object.values(C)
                .filter((c) => c.c && /^전공/.test(c.cat) && !c.ph && !c.my && trOf(c) === n)
                .sort((a, b) => (ryOf(a) || 9) - (ryOf(b) || 9))
                .slice(0, 4)
                .map((c) => c.n),
            };
          },
        });
    }
    if (o.se.on || o.bo.on) {
      const yOf = (i) => this.ST[i].cal.replace(/^20/, ''),
        where = (n) => {
          const y = raw.find((q) => q.n === n);
          return !y
            ? ''
            : past0(y.i)
              ? y.c.c
                ? '수강 완료'
                : '참여 완료'
              : y.i === this.nowI
                ? y.c.c
                  ? '수강 중'
                  : '참여 중'
                : this.ST[y.i].s + ' 계획';
        };
      // 자료에 없는 선배 과목은 그 트랙의 과목으로 만들어 담는다
      const take = (l) => {
        l.forEach((n) => {
          if (!C[n]) {
            const t = SNC[n] || '',
              my = t && [s.tr1, s.tr2].includes(t);
            putC({
              n,
              cr: 3,
              cat: my ? '전공선택' : '다른 트랙',
              c: true,
              ts: guessW(n, t),
              ...(my
                ? {
                    tr: t,
                  }
                : {}),
            });
          }
        });
        this.takePath(l);
      };
      const real = (n) => !/ (전공기초|전공필수|전공선택)( \d+)?$|^자유선택/.test(n),
        cls = raw.filter((y) => y.c.c && real(y.n));
      Object.assign(o.se, {
        app: this,
        dk,
        any: KS.some((k) => all6[k]),
        all6,
        did,
        G,
        where,
        take,
        room: (k) => {
          this.setState({
            rm: k,
          });
          this.visit('board');
        },
        pubGo: () => {
          const n = {
            나만: '친구만',
            친구만: '모두',
            모두: '나만',
          }[s.pub];
          this.setState({
            pub: n,
          });
          this.say('내 계획을 ' + n + ' 볼 수 있어요');
        },
        wing: (r, i) =>
          flat(
            butterfly(mkD(r.six, r.id), mkD(r.six, r.id + 'h'), {
              dk,
              s: 0.42,
              sh: SH6[i % 6],
            }),
            r.id,
          ),
        keep: (r) => {
          const at = PH === 'in' ? this.CU : this.nowI;
          this.openAdd(at, '교외');
          this.setState({
            nf: {
              ...NF0,
              n: `${r.nm} 선배 멘토링`,
              cat: '교외활동',
              k: 'with',
              ts: ['w1'],
            },
          });
        },
      });
      Object.assign(o.bo, {
        app: this,
        take,
        catalog: Object.values(C)
          .filter((c) => c.c)
          .map((c) => c.n),
        courses: [
          ...cls
            .filter((y) => y.i === this.CU && !past0(y.i))
            .map((y) => ({
              n: y.n,
              g: 'now',
              y: '',
            })),
          ...cls
            .filter((y) => past0(y.i))
            .sort((p, q) => q.i - p.i)
            .map((y) => ({
              n: y.n,
              g: 'past',
              y: yOf(y.i),
            })),
          ...cls
            .filter((y) => y.i === nextC && !past0(y.i))
            .map((y) => ({
              n: y.n,
              g: 'next',
              y: yOf(y.i) + ' 예정',
            })),
        ],
        myPlan: {
          n: this.ST[nextC].f + ' 계획',
          l: raw.filter((y) => y.i === nextC).map((y) => y.n),
        },
        sharePlan: {
          n: '3학년 1학기 계획',
          l: Object.values(C)
            .filter(
              (c) =>
                /^전공/.test(c.cat) &&
                [s.tr1, s.tr2].includes(this.trk(c)) &&
                c.term !== 2 &&
                !Y4.includes(c.n),
            )
            .slice(-4)
            .map((c) => c.n)
            .concat('데이터 분석 공모전'),
        },
      });
    }
    if (o.fr.on)
      Object.assign(o.fr, {
        app: this,
        v: s.fc,
        set: (e) =>
          this.setState({
            fc: e.target.value,
          }),
        ask: () => {
          if (!/^NABI-\d{4}$/i.test(s.fc.trim())) return this.say('NABI-0000 모양으로 적어 주세요');
          this.setState({
            fc: '',
          });
          this.say(s.fc.trim().toUpperCase() + '에게 요청을 보냈어요');
        },
        req: s.frq,
        none: !s.frq,
        yes: () => {
          this.setState({
            frq: false,
            frs: [...s.frs, '보리'],
          });
          this.say('보리와 친구가 됐어요');
        },
        no: () => {
          this.setState({
            frq: false,
          });
          this.say('요청을 거절했어요');
        },
      });
    if (o.fo.on) {
      const l = rec
        .filter((y) => !s.fk2 || y.did.some((t) => tk(t) === s.fk2))
        .slice()
        .reverse();
      Object.assign(o.fo, {
        n: rec.length,
        fs: [['', '전체'], ...KS.filter((k) => all6[k]).map((k) => [k, GRP[k]])].map(
          ([k, n]) =>
            pill([[k, n]], s.fk2, (q) =>
              this.setState({
                fk2: q,
              }),
            )[0],
        ),
        ys: [4, 3, 2, 1]
          .map((v) => ({
            v,
            q: l.filter((y) => this.ST[y.i].y === v),
          }))
          .filter((g) => g.q.length)
          .map(({ v, q }: any) => ({
            n: v + '학년',
            m: [
              [q.filter((y) => y.c.c).length, '수업'],
              [q.filter((y) => !y.c.c).length, '활동'],
            ]
              .filter((z) => z[0])
              .map((z) => `${z[1]} ${z[0]}개`)
              .join(', '),
            l: q.map((y) => ({
              n: y.n,
              m:
                (this.ST[y.i].lv ? '휴학' : this.ST[y.i].f.replace(/^.*?(학년|년) /, '')) +
                ' · ' +
                (y.c.c ? '수업' : y.c.cat),
              ts: y.did.map(chipOf),
              g: y.did.some((t) => G.includes(t))
                ? goal + '와 이어짐'.replace('와', josa(goal, '과', '와'))
                : '',
              go: () => this.goHomeItem(y.i, y.n),
            })),
          })),
        copy: () => {
          const tx = l.map((y) => `${y.n} (${this.ST[y.i].f}): ${names(y.did)}`).join('\n');
          try {
            navigator.clipboard.writeText(tx).then(
              () => this.say('경험 목록을 복사했어요'),
              () => this.say('복사하지 못했어요'),
            );
          } catch (e) {
            this.say('복사하지 못했어요');
          }
        },
        miss: raw.filter((y) => past0(y.i) && !y.did.length).length,
      });
    }
    if (o.po.on) {
      const reps = s.prs.map((n) => rec.find((y) => y.n === n)).filter(Boolean),
        get = (a, f) => s.pf[a + '|' + f] || '',
        skip = (a, f) => s.pno.includes(a + '|' + f),
        all = [
          ...reps.flatMap((y) => F7.map((f, i) => [y.n, f, i])),
          ...FME.map((f, i) => ['me', f, i + 1.5]),
        ].filter(([a, f]) => !skip(a, f[0])),
        left = all.filter(([a, f]) => !get(a, f[0])).sort((a, b) => a[2] - b[2]),
        ed = s.pe;
      const setF = (id, v) => {
          const pf = {
              ...s.pf,
            },
            pv = {
              ...s.pv,
            };
          if (v) pf[id] = v;
          else delete pf[id];
          delete pv[id];
          this.setState({
            pf,
            pv,
            pno: s.pno.filter((q) => q !== id),
          });
        },
        row = ([a, f]) => {
          const id = a + '|' + f[0],
            had = get(a, f[0]),
            v = s.pv[id] === undefined ? had : s.pv[id],
            put = () => {
              const w = v.trim();
              if (!w && !had) return this.say('한 줄만 적어 보세요');
              setF(id, w);
              this.say(w ? '미리보기에 넣었어요' : '칸을 비웠어요', () => {
                this.setState({
                  pf: s.pf,
                  toast: '',
                  prev: null,
                });
              });
            },
            no = skip(a, f[0]);
          return {
            w: a === 'me' ? '표지와 내 정보' : a,
            q: f[1],
            h: f[2],
            v,
            set: (e) =>
              this.setState({
                pv: {
                  ...this.state.pv,
                  [id]: e.target.value,
                },
              }),
            key: (e) => {
              if (e.key === 'Enter' && !(e.nativeEvent && e.nativeEvent.isComposing)) put();
            },
            put,
            pa: had ? '고치기' : '넣기',
            no: () => {
              this.setState({
                pno: no ? s.pno.filter((q) => q !== id) : [...s.pno, id],
              });
              this.say(no ? '다시 물어볼게요' : '이 칸은 빼 둘게요', () =>
                this.setState({
                  pno: s.pno,
                  toast: '',
                  prev: null,
                }),
              );
            },
            nt: no ? '없음 취소' : '없음',
            can: !had,
            bg: had || no ? 'var(--sf)' : 'var(--wrt)',
            bd: had || no ? 'var(--ln)' : 'transparent',
            c: had || no ? 'var(--sub)' : 'var(--wr)',
            al: (a === 'me' ? '' : a + ', ') + f[1],
          };
        };
      const edL = ed ? (ed === 'me' ? FME : F7).map((f) => row([ed, f])) : [],
        lack = G.find((t) => !did.has(t)),
        lw =
          lack &&
          raw
            .filter((y) => y.i >= this.nowI && !y.did.length && y.c.ts.includes(lack))
            .sort((a, b) => a.i - b.i)[0],
        dot = (t) => T[tk(t)][1];
      const head = (n) => ({
          no: n,
          by: get('me', 'name') || '이름',
        }),
        acts = reps.map((y, i) => {
          const gone = left.filter((q) => q[0] === y.n).length;
          return {
            isA: true,
            k: '대표 활동 ' + (i + 1),
            t: y.n,
            s: this.ST[y.i].f + ' · ' + (y.c.c ? '수업' : y.c.cat),
            rows: F7.filter((f) => !skip(y.n, f[0])).map((f) => ({
              k: F7N[f[0]],
              g: !get(y.n, f[0]),
              v: get(y.n, f[0]) || f[2].replace('예: ', ''),
              go: () => {
                const e = document.getElementById('fo-' + f[0]);
                if (e) e.focus();
              },
            })),
            ts: y.did.map((t) => ({
              n: W[t][1],
              c: dot(t),
              g: G.includes(t) ? '이 직무에 필요' : '',
            })),
            gap: '',
            go: () => this.peGo(y.n),
            gl: y.n + ' 빈칸 채우기',
          };
        });
      const jobRows = (goal ? G : [...did]).slice(0, 4).map((t) => {
        const l = rec.filter((y) => y.did.includes(t)),
          h2 = l.find((y) => get(y.n, 'one')),
          w = raw.find((y) => y.i >= this.nowI && !y.did.length && y.c.ts.includes(t));
        return {
          n: W[t][1],
          c: dot(t),
          on: l.length > 0,
          v: h2
            ? get(h2.n, 'one')
            : l.length
              ? '맡은 일로 기록함'
              : w
                ? `${this.ST[w.i].s} '${w.n}'에서 ${w.i === this.nowI ? '하는 중' : '할 예정'}`
                : '아직 경험 없음',
          w:
            l
              .map((y) => y.n)
              .slice(0, 2)
              .join(', ') || '계획',
        };
      });
      const cover = {
          isC: true,
          k: goal ? goal + ' 지원 포트폴리오' : '포트폴리오',
          t: get('me', 'line') || '나를 소개하는 한 줄',
          s: [get('me', 'name'), get('me', 'maj')].filter(Boolean).join(' | '),
          s2: [get('me', 'mail'), get('me', 'tool'), get('me', 'cert')].filter(Boolean).join(' · '),
          l: reps.map((y) => ({
            n: y.n,
            d: get(y.n, 'one') || names(y.did),
          })),
        },
        sumP = {
          isS: true,
          k: '한눈에 보기',
          t: '이 직무에 필요한 일을 이렇게 경험했습니다',
          rows: jobRows,
        };
      const years = [1, 2, 3, 4]
          .map((y) => ({
            n: y + '학년',
            l: rec
              .filter((q) => this.ST[q.i].y === y)
              .sort(
                (a, b) =>
                  b.did.filter((t) => G.includes(t)).length - a.did.filter((t) => G.includes(t)).length,
              )
              .slice(0, 3)
              .map((q) => ({
                n: q.n,
              })),
          }))
          .filter((y) => y.l.length),
        top = kOf6(all6),
        nxt = raw.filter((y) => y.i === nextC).map((y) => y.n),
        lvs = s.lv.map((i) => this.ST[i].cal),
        on = (q) => !s.poff.includes(q);
      const one = {
        isO: true,
        t: top[0] || this.sd9[0] ? GRP[top[0] || this.sd9[0]] + ' 유형' : '아직 하얀 날개',
        n: get('me', 'name'),
        ln: get('me', 'line'),
        cs: top.slice(0, 4).map((q) => ({
          n: `${GRP[q]} ${all6[q]}번`,
          c: T[q][1],
        })),
        b1: on('nabi'),
        b2: on('acts'),
        b3: on('way'),
        b4: on('next'),
        l: reps.map((y) => ({
          n: y.n,
          d: get(y.n, 'one') || names(y.did),
        })),
        years,
        goal: goal || '찾는 중',
        nx: nxt.join(', ') || '아직 없음',
      };
      const cr = RU.base + sum(pastL, (y) => y.c.cr),
        sugQ = [
          lack && `'${W[lack][1]}' 일을 해 볼 만한 활동이 있을까요?`,
          must.length && `꼭 들어야 할 수업 ${must.length}개를 언제 들으면 좋을까요?`,
          allPt < RU.pt && '비교과 점수는 무엇으로 채우면 좋을까요?',
          goal && `${goal}가 되려면 지금 무엇을 준비해야 할까요?`,
        ]
          .filter((q) => q && !s.asks.includes(q))
          .slice(0, 3);
      const ask = {
        isQ: true,
        t: '상담 전에 보는 한 장',
        s: [get('me', 'name'), get('me', 'maj')].filter(Boolean).join(' | '),
        qs: s.asks.map((q, i) => ({
          n: i + 1,
          q,
        })),
        nq: !s.asks.length,
        rows: [
          {
            k: '목적지',
            v: goal || '아직 찾는 중',
          },
          {
            k: '졸업',
            v:
              `${cr} / ${RU.need}학점, 비교과 ${gotPt} / ${RU.pt}점. ${this.line0.end} 졸업 예정` +
              (lvs.length ? ` (휴학 ${lvs.join(', ')})` : ''),
          },
          {
            k: '경험한 일',
            v: names([...did]),
          },
          ...(goal
            ? [
                {
                  k: '아직 경험하지 않은 일',
                  v: names(G.filter((t) => !did.has(t))) || '없음',
                },
              ]
            : []),
          {
            k: '다음 학기',
            v: nxt.join(', ') || '아직 추가하지 않음',
          },
          ...(s.af.some((q) => q.trim())
            ? [
                {
                  k: '졸업 후',
                  v: ['1년', '3년', '5년']
                    .map((n, i) => s.af[i].trim() && `${n} 뒤 ${s.af[i].trim()}`)
                    .filter(Boolean)
                    .join('. '),
                },
              ]
            : []),
        ],
      };
      const P = (s.pm === 'biz' ? [cover, sumP, ...acts] : s.pm === 'one' ? [one] : [ask]).map((q, i, l) => ({
        ...q,
        ...head(`${i + 1} / ${l.length}`),
      }));
      const text = () =>
          (s.pm === 'ask'
            ? [
                ask.t,
                ask.s,
                '',
                '물어볼 것',
                ...s.asks.map((q, i) => `${i + 1}. ${q}`),
                '',
                ...ask.rows.map((r) => `${r.k}: ${r.v}`),
              ]
            : [
                cover.k,
                cover.t,
                cover.s,
                cover.s2,
                '',
                ...acts.flatMap((a) => [
                  `[${a.t}] ${a.s}`,
                  ...a.rows.filter((r) => !r.g).map((r) => `- ${r.k}: ${r.v}`),
                  '- 맡은 일: ' + a.ts.map((t) => t.n).join(', '),
                  '',
                ]),
              ]
          ).join('\n'),
        addQ = (q) => {
          if (!q.trim()) return this.say('물어볼 것을 한 줄로 적어 주세요');
          this.setState({
            asks: [...s.asks, q.trim()],
            aq: '',
          });
        };
      Object.assign(o.po, {
        seg: seg(
          [
            ['biz', '기업용'],
            ['one', '한 장 그림'],
            ['ask', '상담용'],
          ],
          s.pm,
          (q) =>
            this.setState({
              pm: q,
              pe: '',
              prO: false,
            }),
        ),
        biz: s.pm === 'biz',
        one: s.pm === 'one',
        ask: s.pm === 'ask',
        k:
          s.pm === 'biz'
            ? '회사에 지원할 때'
            : s.pm === 'one'
              ? '나를 소개할 때'
              : '진로 상담이나 교수님 면담 때',
        t:
          s.pm === 'biz'
            ? goal
              ? goal + ' 지원용'
              : '지원용 포트폴리오'
            : s.pm === 'one'
              ? '한 장으로 보는 나'
              : '상담 전에 보는 한 장',
        copy: () => {
          const no = () => this.say('복사하지 못했어요');
          try {
            navigator.clipboard.writeText(text()).then(() => this.say('글로 복사했어요'), no);
          } catch (e) {
            no();
          }
        },
        sv: s.pm === 'one' ? '그림 저장' : 'PDF 저장',
        save: () => this.saveFolio(s.pm),
        cn: s.pm !== 'one',
        fT: ed
          ? ed === 'me'
            ? '표지와 내 정보'
            : ed
          : left.length
            ? '채우면 좋은 것'
            : '모든 칸을 채웠어요',
        ed: !!ed,
        ls: !ed,
        back: () =>
          this.setState({
            pe: '',
          }),
        rows: ed ? edL : left.slice(0, s.pall ? 99 : 4).map(row),
        more: !ed && !s.pall && left.length > 4 ? `${left.length - 4}개 더 보기` : '',
        moreGo: () =>
          this.setState({
            pall: true,
          }),
        tip:
          !ed && lack
            ? {
                k: goal + '에게 필요한 일',
                t: W[lack][1] + ', 아직 경험 없음',
                s: lw
                  ? `${this.ST[lw.i].f} '${lw.n}'에서 ${lw.i === this.nowI ? '하는 중' : '할 예정'}`
                  : '아직 계획에 없어요',
                a: lw ? '계획 보기' : '추가하러 가기',
                go: () => (lw ? this.goHomeItem(lw.i, lw.n) : this.addFor(lack)),
              }
            : null,
        rp: reps.map((y) => ({
          n: y.n,
          m: this.ST[y.i].f,
          go: () => this.peGo(y.n),
          al: y.n + ' 고치기',
        })),
        mm: '소개, 연락처, 도구, 자격증',
        meGo: () => this.peGo('me'),
        ref: this.pfRef,
        pick: s.prO,
        npick: !s.prO,
        pkT: s.prO ? '다 골랐어요' : '바꾸기',
        pkGo: () =>
          this.setState({
            prO: !s.prO,
          }),
        pks: rec
          .slice()
          .reverse()
          .map((y) => {
            const c = s.prs.includes(y.n);
            return {
              n: y.n,
              m: this.ST[y.i].f,
              on: c,
              p: c ? 'M6 12.500l4 4 8-9' : '',
              bg: c ? 'var(--rt)' : 'transparent',
              bd: c ? 'var(--rt)' : 'var(--bd)',
              go: () => {
                if (!c && s.prs.length > 3) return this.say('대표 활동은 4개까지 고를 수 있어요');
                if (c && s.prs.length < 2) return this.say('한 개는 남겨 주세요');
                this.setState({
                  prs: c ? s.prs.filter((q) => q !== y.n) : [...s.prs, y.n],
                });
              },
            };
          }),
        tg: [
          ['nabi', '내 나비'],
          ['acts', '대표 활동'],
          ['way', '지나온 길'],
          ['next', '목적지와 다음 학기'],
        ].map(([q, n]) => ({
          n,
          on: on(q),
          tx: on(q) ? 'translateX(20px)' : 'none',
          tb: on(q) ? 'var(--rt)' : 'var(--bd)',
          go: () =>
            this.setState({
              poff: on(q) ? [...s.poff, q] : s.poff.filter((r) => r !== q),
            }),
        })),
        b:
          s.pm === 'one'
            ? flat(
                butterfly(DF, DH, {
                  dk: false,
                  s: 1,
                  sh: s.shp,
                }),
                'po',
              )
            : {},
        aq: s.aq,
        setA: (e) =>
          this.setState({
            aq: e.target.value,
          }),
        addA: () => addQ(s.aq),
        keyA: (e) => {
          if (e.key === 'Enter' && !(e.nativeEvent && e.nativeEvent.isComposing)) addQ(s.aq);
        },
        al: s.asks.map((q, i) => ({
          q,
          del: () =>
            this.setState({
              asks: s.asks.filter((_, j) => j !== i),
            }),
          aria: q + ' 빼기',
        })),
        sq: sugQ.map((q) => ({
          q,
          go: () => addQ(q),
        })),
        hasS: sugQ.length > 0,
        P,
      });
    }
    if (o.me.on)
      Object.assign(o.me, {
        nm: s.nm,
        restart: () =>
          this.setState({
            sub: 'start',
            sp: 0,
            sd: SD0,
          }),
        reset: () =>
          this.ask({
            t: '처음 예시로 되돌릴까요?',
            d: '지금까지 넣은 계획, 성적, 기록, 대화가 모두 지워져요',
            ok: '모두 지우기',
            go: () => this.resetDemo(),
          }),
        b: flat(
          butterfly(DF, DH, {
            dk,
            s: 0.7,
            sh: s.shp,
          }),
          'me',
        ),
        t: kOf6(all6)[0] || this.sd9[0] ? GRP[kOf6(all6)[0] || this.sd9[0]] + ' 유형' : '아직 하얀 날개',
        l: [
          ['학년', this.ST[this.nowI].f, '', null],
          ['입학 유형', this.RU.nm, '', null],
          ['소속', s.dept, '', null],
          ['1트랙', s.tr1 || '아직 안 정함', '바꾸기', () => this.ifOpen()],
          ['2트랙', s.tr2 || '아직 안 정함', '바꾸기', () => this.ifOpen()],
          [
            '목적지',
            goal || '아직 모르겠어요',
            goal ? '바꾸기' : '정하기',
            () => (this.visit as any)('bmap', ''),
          ],
          [
            '내 계획 공개',
            s.pub,
            '바꾸기',
            () =>
              this.setState({
                pub: {
                  나만: '친구만',
                  친구만: '모두',
                  모두: '나만',
                }[s.pub],
              }),
          ],
          [
            '날개 모양',
            FORM.find((f) => f[0] === s.shp)[1],
            '바꾸기',
            () => {
              (this.visit as any)('bmap', '');
              this.setState({
                shOn: true,
              });
            },
          ],
          [
            '화면',
            dk ? '어두운 화면' : '밝은 화면',
            '바꾸기',
            () =>
              this.setState({
                dark: !dk,
              }),
          ],
        ].map(([k, v, a, go]) => ({
          k,
          v,
          a,
          go,
          al: k + ' ' + a,
        })),
      });
    return o;
  }
  missShut() {
    const b = this.popBack;
    this.popEl = null;
    this.setState({
      missOn: false,
    });
    if (b && b.focus)
      setTimeout(
        () =>
          b.focus({
            preventScroll: true,
          }),
        30,
      );
  }
  ttShut() {
    const b = this.popBack;
    this.popEl = null;
    this.setState({
      ttOn: false,
    });
    if (b && b.focus)
      setTimeout(
        () =>
          b.focus({
            preventScroll: true,
          }),
        30,
      );
  }
  renderVals() {
    this.ph9 = !!mobOn();
    if (typeof window !== 'undefined') window.__app9 = this;
    const PHN = this.state.ph;
    const {
        view,
        card,
        tip,
        pick,
        added,
        q: qq,
        rows,
        sel,
        item,
        goal,
        way,
        light,
        dlg,
        cat,
        ty,
        toast,
        prev,
        W: MW,
        H: MH,
      } = this.state,
      phone = !!this.props.phone,
      dk = this.state.dark === null ? !!this.props.dark : this.state.dark;
    const G = goal ? J[goal].split(' ') : [],
      raw = rows.flatMap((r, i) =>
        r.map((x) => ({
          ...x,
          i,
          c: C[x.n],
        })),
      ),
      own = new Set(raw.map((x) => x.n));
    const rec = raw.filter((x) => x.i <= this.nowI && x.did.length),
      cnt = (l) => {
        const o = {};
        KS.forEach((k) => {
          o[k] = 0;
        });
        l.forEach((x) =>
          x.did.forEach((t) => {
            o[tk(t)]++;
          }),
        );
        return o;
      },
      all6 = cnt(rec),
      seen = KS.filter((k) => all6[k]).length,
      sd9 = (this.sd9 = this.seed9()),
      sdA = seedA(rec.length),
      // 흥미 모양: 또 해 보고 싶은지로 무게를 달리하고 처음 검사 결과를 출발점으로 섞는다. 횟수(all6)와 따로 둔다
      int6 = int6Of(rec, sd9);
    const did = new Set(rec.flatMap((x) => x.did)),
      planned = new Set(raw.filter((x) => x.i >= this.nowI && !x.did.length).flatMap((x) => x.c.ts));
    // 추천. 목적지가 있으면 그 직업의 일, 없으면 가장 덜 해 본 색부터
    const least = KS.slice().sort((a, b) => all6[a] - all6[b]),
      away1 = (c) =>
        (this.state.tr1 || this.state.tr2) &&
        /^전공/.test(c.cat) &&
        ![this.state.tr1, this.state.tr2].includes(this.trk(c))
          ? 9
          : 0,
      score = (c) =>
        -away1(c) +
        (goal
          ? // 목적지의 중심 일(앞쪽)일수록, 아직 안 해 본 일일수록 높게
            c.ts.reduce((q, t) => {
              const gi = G.indexOf(t);
              if (gi < 0) return q;
              const w = coreW(gi);
              return q + w * 3 + (did.has(t) ? 0 : w * 2);
            }, 0) +
            (c.cat === '전공필수' ? 2 : 0) +
            ((this.state.tr1 || this.state.tr2) && DUAL.includes(c.n) ? 1 : 0)
          : c.ts.reduce((q, t) => q + (tk(t) === least[0] ? 5 : tk(t) === least[1] ? 3 : 0), 0) +
            (/체험|워크숍|공모전/.test(c.n) ? 1 : 0));
    const recs = [];
    for (let i = this.nowI + 1; i < this.ST.length && recs.length < 5; i++) {
      const v = this.ST[i].vac,
        okC = !v && way !== 'act' && this.cr(i) < 12,
        okA = way !== 'class' && (v ? !rows[i].length : way === 'act');
      [okC && 'c', okA && 'a'].filter(Boolean).forEach((k) => {
        const b = (k === 'c' ? recSem : recActs)(
          this,
          i,
          recs.map((q) => q.c.n),
        ).find((q) => C[q.c.n] && !this.why(q.c.n, i));
        if (b)
          recs.push({
            n: b.c.n,
            did: [],
            i,
            c: b.c,
            rec: true,
          });
      });
    }
    const kOf = (x) => tk(x.did[0] || x.c.ts.find((t) => G.includes(t)) || x.c.ts[0]),
      stOf = (x) =>
        x.rec
          ? 'rec'
          : x.did.length && x.i <= this.nowI
            ? 'done'
            : x.i < this.nowI || (x.i === this.CU && PHN === 'end')
              ? 'wait'
              : 'plan';
    const nxx =
        (goal
          ? [...raw.filter((x) => x.i >= this.nowI && !x.did.length), ...recs].filter((x) =>
              x.c.ts.some((t) => G.includes(t) && !did.has(t)),
            )
          : recs
        ).sort((a, b) => a.i - b.i)[0] ||
        recs[0] ||
        raw.find((x) => x.i > this.nowI),
      byRow = this.ST.map((_, i) => [...raw.filter((x) => x.i === i), ...recs.filter((x) => x.i === i)]);
    const cur = item
        ? byRow.flat().find((x) => x.n === item) ||
          (C[item]
            ? {
                n: item,
                did: [],
                i: this.state.pk,
                c: C[item],
                rec: true,
              }
            : null)
        : null,
      auto = !view && !light && !cur && (PHN !== 'in' || !!goal),
      vw = view || (auto ? 'sem' : ''),
      si = auto ? (PHN === 'pre' ? Math.min(this.L, this.CU + 2) : this.CU) : sel,
      show = light || vw || (!goal && !cur) ? null : cur || nxx;
    // 불빛: 많이 해 본 색 셋. 모자라면 아직 모르는 빛으로 채운다
    const lights = goal
      ? []
      : KS.map((k) => ({
          k,
          c: T[k][dk ? 4 : 1],
        }));
    const chip = (t, on, live, go?) => {
      const k = tk(t),
        a = T[k];
      return {
        n: W[t][1],
        p: a[7],
        on,
        no: !live,
        bg: on ? (dk ? DT[k] : a[3]) : 'transparent',
        fg: dk ? a[4] : a[2],
        bd: on ? a[dk ? 4 : 1] : 'var(--bd)',
        ls: on ? 'solid' : 'dashed',
        go,
      };
    };
    // 지도에 올릴 것
    const near9 = Math.max(0, Math.min(1, sel / this.L)),
      gT = ((fp0) => (fp0 ? 0.7 + 0.36 * near9 : 0.46 + 0.8 * near9))(!!this.state.fp);
    this.gs = this.gs === undefined || this.calm() ? gT : this.gs + (gT - this.gs) * 0.16;
    const gs = this.gs;
    let tp = null;
    const B = [],
      hit = [],
      pins = [],
      pg9 = {},
      fp = !!this.state.fp,
      side = fp && Math.abs(this.lk || 0) > 0.5,
      big = fp || this.cam.k > 1.02;
    this.fc = null;
    byRow.forEach((l, i) =>
      [true, false].forEach((isC) => {
        const q = l.filter((x) => x.c.c === isC);
        q.forEach((x, j) => {
          const [wx, wz, a, z9, row9] = seat(this.XS[i], i, isC, j, q.length),
            s = stOf(x),
            k = kOf(x),
            on = show && show.n === x.n,
            ht = row9 && (isC || fp) ? 1 + 0.55 * row9 : 1,
            d9 = isC ? -1 : 1;
          B.push({
            n: x.n,
            i,
            ht,
            sd: d9,
            big: isC || !fp ? z9 : z9 * 0.84,
            ss: 1,
            x: wx,
            z: wz,
            a: fp && !isC ? a + Math.PI : a,
            k: kind(x.c),
            s,
            ahead: x.i > this.nowI,
            c: s === 'done' || s === 'wait' ? T[k][1] : T[k][dk ? 4 : 1],
            sel: on,
          });
          const p = this.pj(wx, 0, wz),
            w = Math.max(24, (isC ? 38 : 50) * p[3]),
            h = Math.max(24, (isC ? 42 : 56) * p[3]);
          if (!fp || (-p[2] > 90 && this.sideA(d9, -p[2]) > 0.5))
            hit.push({
              x: p[0] - w / 2,
              y: p[1] - h * 0.8,
              w,
              h,
              d: p[2],
              aria:
                x.n +
                ', ' +
                {
                  done: x.c.c ? '수강 완료' : '참여 완료',
                  plan: x.i === this.nowI && PHN === 'in' ? (x.c.c ? (this.state.reg === false ? '신청할 수업' : '수강 중') : '참여 중') : '추가한 계획',
                  rec: '추천',
                  wait: '맡은 일 안 적음',
                }[s],
              tn: x.n,
              hov: () =>
                this.setState({
                  tip: x.n,
                }),
              out: () =>
                this.state.tip === x.n &&
                this.setState({
                  tip: '',
                }),
              go: () => {
                if (!this.moved) this.pickItem(i, x.n);
              },
            });
          if (tip === x.n && !on) {
            const t = this.pj(wx, 44 * ht, wz);
            tp = {
              x: Math.max(132, Math.min(MW - 132, t[0])),
              y: Math.max(112, t[1]),
              n: x.n,
              m:
                this.ST[i].f +
                ' · ' +
                {
                  done: x.c.c ? '수강 완료' : '참여 완료',
                  plan: x.i === this.nowI && PHN === 'in' ? (x.c.c ? (this.state.reg === false ? '신청할 수업' : '수강 중') : '참여 중') : '추가한 계획',
                  rec: '추천',
                  wait: '맡은 일 안 적음',
                }[s],
              chips: (x.did.length ? x.did : x.c.ts).map((w) => chip(w, true, false)),
            };
          }
          const t9 = this.pj(
            wx,
            (fp ? 34 : isC ? 34 : Math.max(14, Math.min(34, 14 + (this.cam.k - 1) * 30))) * ht,
            wz,
          );
          if (on && (!fp || (-p[2] > 90 && this.sideA(d9, -p[2]) > 0.5)))
            pins.push({
              key: 'on',
              x: t9[0],
              y: t9[1],
              p: T[k][7],
              ls: 'solid',
              bd: T[k][dk ? 4 : 1],
              bg: T[k][1],
              fg: T[k][6],
            });
          else if (!on && (s === 'rec' || (big && s !== 'wait'))) {
            const g9 = (pg9[i + k + d9] = pg9[i + k + d9] || {
              k,
              i,
              isC,
              tall: byRow[i].filter((y) => y.c.c).length > 3,
              l: [],
              rec: 1,
            });
            g9.l.push([t9[0], t9[1]]);
            g9.n = (g9.n || 0) + 1;
            if (s !== 'rec') g9.rec = 0;
          }
          if (side && x.i === sel && isC === this.lk < 0) {
            const f9 = row9 ? this.pj(wx, 33 * ht, wz) : this.at(this.XS[i], 0, d9 * 30),
              q9 = row9 ? f9 : this.pj(wx, 0, wz);
            pins.push({
              key: 'n' + x.n,
              nm: x.n,
              only: 1,
              up: !!row9,
              x: q9[0],
              y: q9[1] + (row9 ? (MW < 600 && j % 2 ? -26 : -6) : 12),
            });
          }
        });
      }),
    );
    // 동그라미는 학기와 유형마다 하나. 많을수록 색이 조금 진하다
    if (!fp)
      Object.values(pg9).forEach((o) => {
        const m = (o as any).l.reduce((q, p) => q + p[0], 0) / (o as any).l.length,
          b = (o as any).l.slice().sort((p, q) => Math.abs(p[0] - m) - Math.abs(q[0] - m))[0],
          c = T[(o as any).k][dk ? 4 : 1];
        pins.unshift({
          key: (o as any).i + (o as any).k + (o as any).isC,
          x: b[0],
          y: b[1],
          p: T[(o as any).k][7],
          ls: (o as any).rec ? 'dashed' : 'solid',
          bd: (o as any).rec ? 'var(--ink)' : c,
          bg: `color-mix(in srgb, ${c} ${Math.min(48, ((o as any).n - 1) * 13)}%, var(--pl))`,
          fg: T[(o as any).k][dk ? 4 : 2],
        });
      });
    // 1인칭: 학기 땅 한가운데 위에 나란히. 자리를 세상 좌표로 정해 두고 거리에 따라 크기와 진하기만 바뀐다
    else {
      const by = {};
      Object.values(pg9).forEach((o) => {
        const q = (o as any).i + '|' + (o as any).isC;
        (by[q] = by[q] || []).push(o);
      });
      Object.values(by).forEach((l) => {
        const { i, isC } = l[0],
          a = this.at(this.XS[i], 0, isC ? -64 : 86),
          p = this.pj(a[0], isC && l[0].tall ? 54 : 37, a[1]),
          d = -p[2],
          op =
            Math.min(1, Math.max(0, Math.min((d - 80) / 60, (640 - d) / 130))) *
            Math.max(0, 1 - 2.2 * Math.abs(this.lk || 0));
        if (op < 0.03) return;
        const sc = Math.max(0.5, Math.min(1, p[3] / 2.6));
        (l as any)
          .sort((x, y) => KS.indexOf(x.k) - KS.indexOf(y.k))
          .forEach((o, n) => {
            const c = T[o.k][dk ? 4 : 1];
            pins.push({
              key: i + o.k + isC,
              x: p[0] + (n - ((l as any).length - 1) / 2) * 37 * sc,
              y: p[1],
              sc,
              op,
              z: Math.round(2000 - d),
              p: T[o.k][7],
              ls: o.rec ? 'dashed' : 'solid',
              bd: o.rec ? 'var(--ink)' : c,
              bg: `color-mix(in srgb, ${c} ${Math.min(48, (o.n - 1) * 13)}%, var(--pl))`,
              fg: T[o.k][dk ? 4 : 2],
            });
          });
      });
      pins.sort((a, b) => (a.z || 9999) - (b.z || 9999));
    }
    // 학교 건물: 누르면 건물 안내와 예약 링크, 올리면 한 줄 설명
    if (this.city)
      this.city.H.forEach((o) => {
        const c = o.n && campOf(o.n);
        if (!c) return;
        const t = this.pj(o.x, o.h * 1.3 + 14, o.z),
          b = this.pj(o.x, 0, o.z);
        if (t[0] < -9000 || b[0] < -9000 || t[0] < -40 || t[0] > MW + 40) return;
        if (fp && (-t[2] < 170 || -t[2] > 900)) return;
        const w = Math.max(64, o.w * b[3]),
          top = t[1] - 16;
        hit.push({
          x: t[0] - w / 2,
          y: top,
          w,
          h: Math.max(40, b[1] - top),
          d: t[2] - 5000,
          aria: `${o.n}, 건물 안내와 예약 링크`,
          tn: o.n,
          hov: () => this.setState({ tip: '@' + o.n }),
          out: () => this.state.tip === '@' + o.n && this.setState({ tip: '' }),
          go: () => {
            if (!this.moved) this.camOpen(o.n);
          },
        });
        if (tip === '@' + o.n)
          tp = {
            x: Math.max(132, Math.min(MW - 132, t[0])),
            y: Math.max(112, t[1] - 16),
            n: o.n,
            m: c.d + (c.links.length > 1 ? ' · 눌러서 예약 링크 보기' : ' · 눌러서 자세히 보기'),
            chips: [],
          };
      });
    if (goal) {
      const [wx, wz, a] = [this.EX + 30, RZ(this.EX) - 6, RA(this.EX)];
      B.push({
        x: wx,
        z: wz,
        a,
        k: 'tower',
        s: 'goal',
        c: T[tk(G[0])][1],
        big: gs * 1.12,
      });
    }
    this.scene = {
      gs,
      dk,
      sel,
      goal,
      seen,
      lights,
      b: B,
    };
    const nextC = this.nextC,
      plate = (i) => {
        const v = this.ST[i],
          on = i === sel,
          a = this.at(this.XS[i] - (fp ? (v.vac ? 22 : 52) : 0), 0, fp ? 36 : 126),
          p = this.pj(a[0], 0, a[1]),
          d9 = -p[2],
          op = !fp
            ? 1
            : Math.min(1, Math.max(0, Math.min((d9 - 70) / 50, (560 - d9) / 120))) *
              Math.max(0, 1 - 2.2 * Math.abs(this.lk || 0));
        return {
          gd: !fp && !on,
          vac: v.vac && !v.lv,
          tm: i === this.nowI ? 'now' : i < this.nowI ? 'past' : 'next',
          op,
          sc: fp ? Math.max(0.55, Math.min(1, p[3] / 2.8)) : 1,
          hide: fp && op < 0.04,
          n: v.s,
          sub: '',
          x: p[0],
          y: p[1],
          on,
          mw: v.vac && !v.lv ? 36 : 44,
          pd: v.lv ? '6px 11px' : v.vac ? '1px 7px' : '3px 9px 4px',
          fs: v.lv ? 15 : v.vac ? 13 : 16,
          bw: on ? 2 : 1,
          bg: on ? 'var(--rt)' : 'var(--pl)',
          fg: on ? 'var(--on)' : 'var(--ink)',
          bd: on ? 'var(--rt)' : 'var(--bd)',
          aria: v.f + ' 학기 계획 보기',
          go: () => {
            if (this.moved) return;
            if (fp && i !== sel)
              this.setState({
                sel: i,
                item: '',
                light: '',
                view: i === this.nowI ? '' : 'sem',
                card: false,
              });
            else this.toSem(i);
          },
        };
      };
    const gate = this.pj(6, 0, RZ(6)),
      stops = [
        {
          hide: !fp,
          n: '출발',
          sub: '입학',
          x: gate[0],
          y: gate[1],
          on: false,
          mw: 48,
          pd: '3px 9px 4px',
          fs: 15,
          bw: 1,
          bg: 'var(--soft)',
          fg: 'var(--ink)',
          bd: 'var(--bd)',
          aria: '1학년 1학기 보기',
          go: () => {
            if (!this.moved) this.toSem(0);
          },
        },
        ...this.ST.map((_, i) => plate(i)),
      ]
        .filter((q) => !q.hide && (!fp || q.x > -900))
        .sort((a, b) => b.on - a.on || b.y - a.y)
        .reduce(
          (l, q) =>
            !fp && this.cam.k < 0.72 && l.some((o) => Math.abs(o.x - q.x) < 48 && Math.abs(o.y - q.y) < 30)
              ? l
              : [...l, q],
          [],
        )
        .sort((a, b) => a.on - b.on);
    // 칩과 줄
    const meta = (c) =>
        c.cat +
        (c.cr ? ' · ' + c.cr + '학점' : c.pt ? ' · ' + c.pt + '점' : '') +
        (Y4.includes(c.n) ? ' · 4학년 과목' : '') +
        (c.cat === '다른 트랙' ? ' · 자유선택으로 인정' : ''),
      helps = (c) => (c.ts.some((t) => G.includes(t)) ? ' · 목표에 도움' : '');
    // 완료는 색을 채우고, 하는 중은 점선에 색이 비치고, 계획은 점선만
    const doing = (x) => !x.rec && !x.did.length && x.i === this.nowI && PHN !== 'end',
      look = (x) => {
        const a = T[kOf(x)],
          e = a[dk ? 4 : 1],
          t = a[dk ? 4 : 2];
        return past0(x.i) || x.did.length
          ? [a[1], a[1], 'solid', a[6]]
          : doing(x)
            ? [`color-mix(in srgb, ${a[1]} ${dk ? 38 : 24}%, transparent)`, e, 'dashed', t]
            : ['transparent', e, 'dashed', t];
      };
    const inNow = (i) => i === this.CU && PHN === 'in',
      past0 = (i) => i < this.nowI || (i === this.CU && PHN === 'end'),
      gotCr = this.ST.reduce((q, _, i) => q + (past0(i) ? this.cr(i) : 0), this.RU.base),
      names = (ts) => ts.map((t) => W[t][1]).join(', ');
    const fill = (c) => score(c) * 10 + c.ts.reduce((q, t) => q + Math.max(0, 3 - all6[tk(t)]), 0);
    // 수업 시간은 이번 학기와 다음 학기에만 보인다
    const atOf = {};
    [this.CU, nextC].forEach((i) => {
      if (i > 0 && !past0(i)) atOf[i] = this.table(i, '', score).at;
    });
    const timeOf = (x) =>
      x.c.c && !x.rec && atOf[x.i] && atOf[x.i][x.n] !== undefined
        ? whenOf(atOf[x.i][x.n]).replace('요일', '')
        : '';
    const roomOf = (n) => {
      const nb = roomN(n),
        on = false;
      return {
        t: `수업방 ${nb}명`,
        a: n + (on || nb ? ' 수업방 보기' : ' 수업방 열기'),
        bg: on ? 'var(--rti)' : 'var(--sf)',
        fg: on ? 'var(--rt)' : 'var(--ink)',
        go: () => this.rvOpen(n),
      };
    };
    const dn9 = this.state.dn,
      line = (x) => {
        const s = stOf(x),
          L = look(x),
          nw = !!dn9 && (dn9.at[x.i] || []).includes(x.n),
          on = nw || (show && show.n === x.n);
        return {
          n: x.n,
          m: [timeOf(x), inNow(x.i) && x.c.c ? x.c.cat : meta(x.c), past0(x.i) && this.state.grd[x.n]]
            .filter(Boolean)
            .join(' · '),
          room: inNow(x.i) && x.c.c ? roomOf(x.n) : null,
          tag: nw
            ? '방금 추가함'
            : inNow(x.i)
              ? ''
              : this.offT(x)
                ? this.offT(x)
                : x.i > this.nowI && this.pre(x.n, x.i).length
                  ? '순서 확인'
                  : !past0(x.i)
                    ? helps(x.c)
                      ? '목적지'
                      : ''
                    : x.did.length
                      ? '적음'
                      : '적기',
          tf:
            this.offT(x) || (x.i > this.nowI && this.pre(x.n, x.i).length)
              ? 'var(--wr)'
              : past0(x.i) && x.did.length
                ? 'var(--sub)'
                : 'var(--rt)',
          on: !!on,
          bg: on ? 'var(--rti)' : 'transparent',
          r: x.c.c ? '8px' : '50%',
          k: L[0],
          bd: L[1],
          ls: L[2],
          ic: L[3],
          p: T[kOf(x)][7],
          drag: x.i >= this.nowI && !x.rec ? 'true' : 'false',
          ds: (e) => {
            this.dg = x.n;
            e.dataTransfer.setData('text/plain', x.n);
          },
          go: () => this.pickItem(x.i, x.n, 1),
        };
      };
    const ringOf = (v, of) => Math.min(1, of ? v / of : 0),
      stat = (k, v, of, u, m) => ({
        k,
        v,
        of: `/ ${of}${u}`,
        m,
        p: Math.round(ringOf(v, of) * 100) + '%',
        d: ringOf(v, of) * 138.2 + ' 139',
      });
    const spot = (c) => (!c.c && PHN === 'in' && !this.why(c.n, this.CU) ? this.CU : this.slot(c.n)),
      whenAct = (i) => (inNow(i) ? '이번 학기' : this.ST[i].fold);
    const offer = (c, at?) => {
      const i = at === undefined ? spot(c) : at;
      return i < 0 || this.why(c.n, i)
        ? null
        : {
            n: c.n,
            m:
              (at === undefined ? whenAct(i) + ' · ' : '') +
              (c.c || c.pt ? meta(c).split(' · ').slice(0, 2).join(' · ') : c.cat),
            k: T[tk(c.ts.find((t) => G.includes(t)) || c.ts[0])][dk ? 4 : 2],
            p: T[tk(c.ts.find((t) => G.includes(t)) || c.ts[0])][7],
            aria: this.ST[i].f + '에 ' + c.n + ' 추가',
            see: () => this.pickItem(i, c.n),
            go: () =>
              this.gate(i, () =>
                this.edit(
                  (r) =>
                    r[i].push({
                      n: c.n,
                      did: [],
                    }),
                  this.ST[i].f + '에 ' + c.n + josa(c.n, '을', '를') + ' 추가했어요',
                ),
              ),
          };
    };
    const cards = this.ST.map((v, i) => {
      const its = byRow[i].filter((x) => !x.rec),
        cs = its.filter((x) => x.c.c),
        ac = its.filter((x) => !x.c.c),
        pt = its.reduce((q, x) => q + x.c.pt, 0),
        here = i === this.cs,
        open = here && card && !!cur,
        past = past0(i),
        dn = its.filter((x) => x.did.length).length,
        hit = its.filter((x) => (goal ? x.c.ts.some((t) => G.includes(t)) : true)).length,
        kinds = new Set(its.flatMap((x) => x.c.ts).map(tk)).size;
      return {
        inert: here ? undefined : true,
        sin: here ? true : undefined,
        det: open,
        lst: !open,
        short: v.vac ? v.fold : v.s,
        full: v.lv ? '휴학' : v.f,
        cut: v.lv && here && !open ? '휴학 빼기' : '',
        cutGo: () =>
          this.ask({
            t: '휴학을 뺄까요?',
            d: '뒤 학기가 앞으로 당겨지고, 추가한 활동은 앞 방학으로 옮겨져요',
            ok: '휴학 빼기',
            go: () => this.lvCut(i),
          }),
        sn: 3,
        sug:
          v.lv && here && !open
            ? [...Object.values(LC), ...Object.values(C).filter((c) => !c.c && c.n !== '자격증 준비')]
                .filter((c) => !own.has(c.n))
                .sort((a, b) => score(b) + (LC[b.n] ? 4 : 0) - score(a) - (LC[a.n] ? 4 : 0))
                .slice(0, 5)
                .map((c) => {
                  const a = offer(c, i);
                  return {
                    ...a,
                    m: c.ts.map((t) => W[t][1]).join(', '),
                  };
                })
            : [],
        hasSug: !!v.lv && here && !open,
        cal: v.cal,
        bd: here ? 'var(--rt)' : 'var(--ln)',
        bg: v.vac ? 'var(--soft)' : 'var(--sf)',
        info:
          this.cr(i) || !v.vac ? this.cr(i) + '학점' : its.length ? '활동 ' + its.length + '개' : '비어 있음',
        faces: its.slice(0, 6).map((x) => {
          const L = look(x);
          return {
            r: x.c.c ? '24px' : '50%',
            bg: L[0],
            bd: L[1],
            ls: L[2],
            ic: L[3],
            p: T[kOf(x)][7],
          };
        }),
        now:
          i === this.CU && PHN === 'end'
            ? '방금 끝남'
            : i === this.nowI
              ? '지금'
              : i === nextC && PHN === 'pre'
                ? '곧 개강'
                : '',
        main: false ? (v.vac ? '방학 계획 추가' : '수업, 활동 추가') : '',
        mainGo: () => this.openAdd(i),
        tt: here && !open && (inNow(i) || i === nextC) ? (inNow(i) ? '시간표' : '추천 시간표') : '',
        fin: here && !open && inNow(i) ? '이번 학기 마치기' : '',
        finGo: () => this.fnOpen(),
        st: v.lv
          ? [
              stat('비교과', pt, 200, '점', ac.length ? '휴학 중에도 인정돼요' : '활동 없음'),
              stat(
                '목적지와 이어짐',
                hit,
                its.length,
                '개',
                its.length ? `추가한 활동 ${its.length}개` : '추가한 것 없음',
              ),
              stat('만나는 유형', kinds, 6, '개', '휴학 때 해 볼 일'),
            ]
          : [
              stat(
                v.vac ? '계절학기' : inNow(i) ? '신청한 학점' : '학점',
                this.cr(i),
                this.cap(i),
                '학점',
                cs.length ? `수업 ${cs.length}개` : '수업 없음',
              ),
              stat('비교과', pt, 200, '점', ac.length ? `활동 ${ac.length}개` : '활동 없음'),
              past || i === this.nowI
                ? stat(
                    '맡은 일 적음',
                    dn,
                    its.length,
                    '개',
                    !its.length
                      ? '추가한 것 없음'
                      : dn === its.length
                        ? '모두 적었어요'
                        : past
                          ? `${its.length - dn}개 남음`
                          : '끝나면 적어요',
                  )
                : goal
                  ? stat('목적지와 이어짐', hit, its.length, '개', its.length ? '' : '추가한 것 없음')
                  : stat('만나는 유형', kinds, 6, '개', ''),
            ],
        aria: v.f + ' 카드 보기',
        go: () => {
          if (!this.dragged) this.go(i);
        },
        over: (e) => e.preventDefault(),
        drop: (e) => {
          e.preventDefault();
          this.roll(0);
          if (this.dg) this.move(this.dg, i);
          this.dg = null;
        },
        cols: (() => {
          const my = [this.state.tr1, this.state.tr2],
            M = cs.filter((x) => /^전공/.test(x.c.cat) && (my.includes(this.trk(x.c)) || !my.some(Boolean))),
            G9 = cs.filter((x) => !M.includes(x)),
            A = ac.filter((x) => x.c.cat === '비교과'),
            B9 = ac.filter((x) => x.c.cat !== '비교과'),
            crS = (l) => l.reduce((q, x) => q + x.c.cr, 0),
            one = (n, k, q, sum, none) => ({
              n,
              sum: q.length ? sum : '',
              empty: !q.length,
              none,
              items: q.map(line),
              add: () => this.openAdd(i, k),
            });
          const L9 = v.lv
              ? null
              : {
                  t: v.vac ? '계절학기 수업' : '수업',
                  gs: [
                    ...(!v.vac || M.length
                      ? [one('전공', '전공', M, crS(M) + '학점', '아직 전공이 없어요')]
                      : []),
                    one(
                      G9.some((x) => !/교양/.test(x.c.cat)) ? '교양·자유선택' : '교양',
                      '교양',
                      G9,
                      crS(G9) + '학점',
                      v.vac ? '6학점까지 추가할 수 있어요' : '아직 교양이 없어요',
                    ),
                  ],
                },
            R9 = {
              t: '비교과활동',
              gs: [
                one(
                  '비교과',
                  '비교과',
                  A,
                  A.reduce((q, x) => q + x.c.pt, 0) + '점',
                  '비교과 점수가 쌓이는 활동',
                ),
                one(
                  '교외활동',
                  '교외',
                  B9,
                  B9.length + '개',
                  v.lv ? '비워 둬도 돼요' : '공모전, 봉사, 자격증 같은 활동',
                ),
              ],
            };
          return L9 ? [L9, R9] : [R9];
        })(),
      };
    });
    const dial = [
      ...this.ST,
      {
        s: '졸업 후',
        d: '후',
        f: '졸업 후',
        aft: 1,
      },
    ].map((v, i) => {
      const sel = this.cs,
        ad = Math.abs(i - sel);
      const tm9 = i === this.nowI ? 'now' : i < this.nowI ? 'past' : 'next';
      return {
        tm: tm9 + (v.vac && !v.lv ? ' vc' : ''),
        chg:
          this.state.dn &&
          Object.keys(this.state.dn.at).length > 1 &&
          this.state.dn.at[i] &&
          !(this.state.dn.seen || []).includes(i) &&
          i !== sel
            ? this.state.dn.at[i].length
            : 0,
        n: v.s,
        on: i === sel,
        fg: i === sel || tm9 === 'now' ? 'var(--rt)' : tm9 === 'past' ? 'var(--sub)' : 'var(--ink)',
        fs:
          this.L > 14 && (MW < 600 || phone)
            ? i === sel
              ? 16
              : 13
            : i === sel
              ? 18
              : v.vac && !v.lv
                ? 13
                : 15,
        fw: i === sel || tm9 === 'now' ? 800 : tm9 === 'past' ? 500 : 650,
        w: 3,
        h: v.vac && !v.lv ? 8 : 14,
        bg: 'var(--bd)',
        aria: v.f + (tm9 === 'now' ? ', 지금 학기' : tm9 === 'past' ? ', 지나간 학기' : ''),
        go: () => this.go(i),
      };
    });
    // 오른쪽 안내판
    const tg = (n, hot?) => ({
      n,
      bg: hot ? 'var(--rti)' : 'var(--soft)',
      fg: hot ? 'var(--rt)' : 'var(--ink)',
    });
    let pn;
    const jobsOf = (k) =>
      Object.keys(J)
        .filter((n) => J[n].split(' ').some((t) => tk(t) === k))
        .map((n) => ({
          n,
          v: J[n].split(' ').filter((t) => did.has(t)).length,
          f: tk(J[n].split(' ')[0]) === k ? 1 : 0,
          // 중심 일을 해 봤는지, 흥미 모양이 닮았는지로 같은 개수끼리 순서를 가른다
          rd: readyOf(did, J[n]),
          ft: fitOf(int6, J[n]),
        }))
        .sort((a, b) => b.f - a.f || b.v - a.v || b.rd - a.rd || (b.ft.r ?? 0) - (a.ft.r ?? 0))
        .slice(0, 3)
        .map((x) => ({
          n: x.n,
          s: `하는 일 4개 중 ${x.v}개 경험함` + (x.ft.lv >= 2 ? ' · ' + x.ft.band : ''),
          p: T[tk(J[x.n].split(' ')[0])][7],
          k: T[tk(J[x.n].split(' ')[0])][dk ? 4 : 2],
          go: () => this.popOpen(x.n),
        }));
    const six = KS.map((k) => ({
      n: GRP[k],
      p: T[k][7],
      ls: all6[k] ? 'solid' : 'dashed',
      bd: all6[k] ? T[k][dk ? 4 : 1] : 'var(--bd)',
      bg: all6[k] ? (dk ? DT[k] : T[k][3]) : 'transparent',
      fg: all6[k] ? (dk ? T[k][4] : T[k][2]) : 'var(--sub)',
      go: () =>
        this.setState({
          light: k,
          item: '',
          view: '',
          card: false,
        }),
    }));
    const lit = (l) =>
      six.map((t, n) => {
        const k = KS[n],
          on = l.some((x) => (x.did.length ? x.did : x.c.ts).some((w) => tk(w) === k));
        return {
          ...t,
          ls: on ? 'solid' : 'dashed',
          bd: on ? T[k][dk ? 4 : 1] : 'var(--bd)',
          bg: on ? (dk ? DT[k] : T[k][3]) : 'transparent',
          fg: on ? (dk ? T[k][4] : T[k][2]) : 'var(--sub)',
        };
      });
    // 옆 안내판. 시기와 누른 것에 따라 다른 정보를 보여 준다
    // 목적지와 이어지는 수업이 먼저, 남은 자리는 덜 해 본 유형으로
    const like = (ts, cls, n, not?) =>
      Object.values(C)
        .filter(
          (c) =>
            c.c === cls &&
            !own.has(c.n) &&
            c.n !== not &&
            c.cat !== '다른 트랙' &&
            c.ts.some((t) => ts.includes(t)),
        )
        .sort((x, y) => {
          const v = (c) => c.ts.filter((t) => ts.includes(t)).length * 3 + score(c);
          return v(y) - v(x);
        })
        .map((c) => offer(c))
        .filter(Boolean)
        .slice(0, n);
    const nameRow = (x) => {
      const k = kOf(x),
        d = x.did.length;
      return {
        n: x.n,
        s: d ? '적음' : '적기',
        p: T[k][7],
        k: d ? T[k][dk ? 4 : 2] : 'var(--sub)',
        go: () => this.pickItem(x.i, x.n),
      };
    };
    const TC = (q, nw) => {
      const k = tk(q.ts.find((t) => G.includes(t)) || q.ts[0]);
      return {
        bg: nw ? 'var(--sf)' : dk ? DT[k] : T[k][3],
        bd: T[k][dk ? 4 : 1],
        ls: nw ? 'dashed' : 'solid',
        fg: T[k][dk ? 4 : 2],
      };
    };
    const nextRec = () => this.table(nextC, this.state.tw, fill);
    if (vw === 'sem') {
      const v = this.ST[si],
        l = raw.filter((x) => x.i === si),
        blank = l.filter((x) => !x.did.length),
        pts = l.reduce((q, x) => q + x.c.pt, 0),
        cls = l.filter((x) => x.c.c),
        sub = v.vac
          ? (this.cr(si) ? '계절학기 ' + this.cr(si) + '학점 · ' : '') +
            '활동 ' +
            l.filter((x) => !x.c.c).length +
            '개'
          : `수업 ${cls.length}개 · ${this.cr(si)}학점 · 비교과 ${pts}점`;
      if (past0(si)) {
        const fin = si === this.CU && PHN === 'end';
        pn = {
          tags: [tg(fin ? '방금 끝난 학기' : v.vac ? '지나온 방학' : '지나온 학기', fin), tg(v.cal)],
          t: v.f,
          s: '',
          whyT: blank.length ? '맡은 일 적기' : '돌아보기',
          why: !l.length
            ? '추가한 것이 없어요'
            : blank.length
              ? `${blank.length}개가 비어 있어요. 적으면 건물에 불이 켜지고 나비에 색이 번져요`
              : '모두 적었어요. 나비에 색이 번졌어요',
          main: blank.length ? '맡은 일 적기' : l.length ? '나비 보기' : '',
          mainGo: () => (blank.length ? this.openCard(si, blank[0].n) : this.visit('bmap')),
          ...(fin
            ? {
                actT: this.ST[nextC].f + '에 이런 수업을 추천해요',
                acts: nextRec()
                  .add.map((c) => offer(c, nextC))
                  .filter(Boolean)
                  .slice(0, 2),
              }
            : {
                fog: l.length ? 1 : 0,
                sixT: '이때 경험한 일',
                sixS: '',
                six: lit(l.filter((x) => x.did.length)),
              }),
        };
      } else if (v.vac) {
        const ac = [...(v.lv ? Object.values(LC) : []), ...Object.values(C)]
            .filter((c) => !c.c && !own.has(c.n) && c.n !== '자격증 준비')
            .sort((x, y) => score(y) - score(x))
            .map((c) => offer(c, si))
            .filter(Boolean)
            .slice(0, 3),
          ce = goal
            ? CJ[goal]
                .split(' ')
                .filter(Boolean)
                .map((q) => CERT[q.replace('!', '')][0])
            : [];
        pn = {
          tags: [
            tg(
              v.lv ? '쉬어 가는 학기' : si === this.nowI ? '지금 방학' : '앞으로 올 방학',
              si === this.nowI || v.lv,
            ),
            tg(v.cal),
          ],
          t: v.lv ? '휴학' : v.f,
          s: v.lv ? '뒤 학기는 그대로 한 칸씩 밀렸어요' : '학기 중에는 시간이 안 나는 활동을 골랐어요',
          whyT: '',
          why: '',
          actT: v.lv
            ? '휴학 때 해 보면 좋은 활동'
            : goal
              ? '방학에 해 보면 좋은 활동'
              : '덜 경험한 일을 만나는 활동',
          acts: ac,
          jobT: ce.length ? (v.lv ? '휴학 때' : '방학에') + ' 준비하기 좋은 자격증' : '',
          jobs: ce.slice(0, 2).map((n) => ({
            n,
            s: '보기',
            p: 'M12 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM9 13.500L8 20l4-2 4 2-1-6.500',
            k: 'var(--rt)',
            go: () => {
              this.popBack = document.activeElement;
              this.setState({
                kit: 'cert',
              });
            },
          })),
          main: si === this.nowI ? this.ST[nextC].f + ' 추천 보기' : '',
          mainGo: () => this.go(nextC),
        };
      } else if (inNow(si)) {
        pn = {
          tags: [tg('지금 학기', 1), tg(v.cal)],
          t: '이런 걸 추천해요',
          s: goal
            ? goal + josa(goal, '으로', '로') + ' 가는 데 도움이 되는 것부터 골랐어요'
            : '아직 적게 경험한 일부터 골랐어요',
          why: '',
          actT: '이번 학기에 할 수 있는 활동',
          acts: like(
            goal ? G : KS.filter((k) => !all6[k]).flatMap((k) => Object.keys(W).filter((t) => tk(t) === k)),
            false,
            2,
          ).map((a) => ({
            ...a,
            m: a.m.replace('이번 학기 · ', ''),
          })),
          act2T: '다음 학기에 들을 만한 수업',
          acts2: nextRec()
            .add.map((c) => offer(c, nextC))
            .filter(Boolean)
            .slice(0, 2),
        };
        // 로드맵으로 다 채운 뒤에는 추천 대신 다음 학기에 들을 것을 보여 준다
        if (!pn.acts.length && !pn.acts2.length) {
          const nx = raw.filter((x) => x.i > this.nowI && x.i <= nextC);
          Object.assign(pn, {
            t: nx.length ? '로드맵대로 가고 있어요' : '이번 학기가 마지막이에요',
            s: nx.length ? '다음에 할 일을 미리 볼 수 있어요' : '졸업 화면에서 모자란 것이 없는지 확인하세요',
            actT: '',
            act2T: '',
            jobT: nx.length ? this.ST[nextC].f + '까지 할 일' : '',
            jobs: nx.slice(0, 7).map((x) => ({
              n: x.n,
              s: this.ST[x.i].s,
              p: T[kOf(x)][7],
              k: T[kOf(x)][dk ? 4 : 2],
              go: () => this.pickItem(x.i, x.n),
            })),
            main: '졸업 점검 보기',
            mainGo: () => this.visit('grad'),
          });
        }
      } else if (si === nextC) {
        const tb = nextRec(),
          meet = [...new Set(tb.l.flatMap((c) => c.ts))].filter((t) => G.includes(t));
        pn = {
          tags: [tg(PHN === 'pre' ? '곧 개강' : '다음 학기', 1), tg(v.cal)],
          t: tb.add.length ? '이런 수업을 추천해요' : v.f,
          s: tb.add.length ? `추가한 ${cls.length}과목에 더하면 ${tb.cr}학점이에요` : '',
          whyT: '',
          why: tb.add.length ? '' : '이 학기 수업을 충분히 추가했어요',
          actT: '',
          acts: ((rs) =>
            tb.add
              .map((c) => {
                const f = offer(c, si),
                  y = rs.find((q) => q.c.n === c.n);
                return (
                  f &&
                  (y
                    ? {
                        ...f,
                        m: TIERN[y.tier],
                      }
                    : f)
                );
              })
              .filter(Boolean))(recSem(this, si)),
        };
      } else {
        const ac = recSem(this, si)
          .filter((q) => C[q.c.n])
          .slice(0, 3)
          .map((q) => {
            const f = offer(q.c, si);
            return (
              f && {
                ...f,
                m: TIERN[q.tier],
              }
            );
          })
          .filter(Boolean);
        pn = {
          tags: [tg('앞으로 갈 학기'), tg(v.cal)],
          t: v.f,
          s: '먼저 들어야 하는 순서예요',
          why: '',
          actT: '',
          acts: ac,
        };
      }
    } else if (vw === 'me') {
      const k = kOf6(all6)[0] || sd9[0];
      pn = {
        tags: [tg('지금 여기', 1)],
        t: k ? GRP[k] + ' 유형' : '아직 하얀 날개',
        s: this.state.nm + ' · ' + this.ST[this.nowI].f,
        whyT: '지금까지',
        why: `${gotCr}학점을 듣고, 경험 ${rec.length}개에 맡은 일을 적었어요`,
        main: '나비 보기',
        mainGo: () => this.visit('bmap'),
      };
    } else if (vw === 'dest' && goal) {
      const where = (t) =>
        [...raw.filter((x) => x.i >= this.nowI && !x.did.length)]
          .filter((x) => x.c.ts.includes(t))
          .sort((a, b) => a.i - b.i)[0];
      pn = {
        tags: [tg('목적지', 1)],
        t: goal,
        s: JD[goal],
        jobN: goal,
        whyT: '',
        why: '',
        jobT: '이 직업이 하는 일',
        jobs: G.map((t) => {
          const past = rec.find((x) => x.did.includes(t)),
            w = where(t),
            nxt = this.ST.findIndex((v, i) => i > this.nowI && !v.vac && this.cr(i) < 16);
          return {
            n: W[t][1],
            s: past
              ? '경험함'
              : w
                ? this.ST[w.i].f.replace('학년 ', '-').replace('학기', '') + ' 예정'
                : '해 볼 곳 찾기',
            p: T[tk(t)][7],
            k: T[tk(t)][dk ? 4 : 2],
            go: () =>
              past
                ? this.pickItem(past.i, past.n)
                : w
                  ? this.pickItem(w.i, w.n)
                  : this.openAdd(Math.max(this.nowI, nxt), '', tk(t)),
          };
        }),
        act2T: G.some((t) => !did.has(t)) ? '아직 경험하지 않은 일을 만나는 길' : '',
        acts2: G.some((t) => !did.has(t))
          ? [
              ...like(
                G.filter((t) => !did.has(t)),
                true,
                2,
              ),
              ...like(
                G.filter((t) => !did.has(t)),
                false,
                1,
              ),
            ]
          : [],
        main: '',
        op: this.state.af.some((q) => q.trim()) ? '졸업 후 5년 보기' : '졸업 후 5년 적기',
        opGo: () => this.toSem(this.LZ),
        note: '경험한 일의 기록이에요. 직업이 맞는지 알려 주는 점수는 아니에요',
      };
    } else if (show) {
      const x = show,
        s = stOf(x),
        c = x.c,
        now = inNow(x.i) || (x.i === this.nowI && PHN === 'pre'),
        past = !x.rec && past0(x.i),
        need = c.ts.filter((t) => G.includes(t)),
        nw = need.filter((t) => !did.has(t)),
        miss = nw[0] || need[0] || c.ts[0],
        tog = (t) => () => {
          this.edit((r) => {
            const o = r[x.i].find((y) => y.n === x.n);
            o.did = o.did.includes(t) ? o.did.filter((y) => y !== t) : [...o.did, t];
          });
          this.setState({
            item: x.n,
          });
        };
      const before = rec.filter((y) => y.n !== x.n && y.did.some((t) => c.ts.includes(t))).map((y) => y.n),
        tb = c.c && !past && !this.ST[x.i].vac ? this.table(x.i, x.rec ? this.state.tw : '', fill) : null,
        tm0 = tb && tb.at[x.n];
      const fGoal = goal
        ? {
            k: '목적지',
            v: need.length ? `하는 일 ${need.length}개와 이어져요` : '바로 이어지지는 않아요',
          }
        : {
            k: '유형',
            v: [...new Set(c.ts.map(tk))].map((k) => GRP[k as any]).join(', '),
          };
      const facts = [
        ...(c.c && tm0 !== undefined && tm0 !== null && (inNow(x.i) || x.i === nextC)
          ? [
              {
                k: '시간',
                v: whenOf(tm0),
              },
            ]
          : []),
        ...(c.c || c.pt
          ? []
          : [
              {
                k: '점수',
                v: '비교과 점수는 없지만 포트폴리오에 남아요',
              },
            ]),
        fGoal,
        ...(!past && this.pre(x.n, x.i).length
          ? [
              {
                k: '순서',
                v: ((p) => p + josa(p, '을', '를') + ' 먼저 들으면 좋아요')(this.pre(x.n, x.i).join(', ')),
              },
            ]
          : []),
        ...(before.length && !past
          ? [
              {
                k: '이어짐',
                v: before[0] + '에서 경험한 일',
              },
            ]
          : []),
      ];
      const base = {
        x9: {
          n: x.n,
          i: x.i,
        },
        ts0: tm0,
        tm:
          c.c && tm0 !== undefined && tm0 !== null && (inNow(x.i) || x.i === nextC)
            ? whenOf(tm0).replace('요일', '')
            : '',
        mn: (this.state.mnt || {})[x.n] ? x.n : '',
        tags: [
          ...(nxx && x.n === nxx.n && !now ? [tg('다음 안내', 1)] : []),
          tg(this.ST[x.i].f),
          tg(
            x.rec
              ? '추천'
              : now
                ? c.c
                  ? '수강 중'
                  : '참여 중'
                : past
                  ? x.did.length
                    ? c.c
                      ? '수강 완료'
                      : '참여 완료'
                    : '맡은 일 안 적음'
                  : '계획에 있음',
            now,
          ),
        ],
        t: x.n,
        s: meta(c),
      };
      const upd = {
        edit: !x.rec && (x.i > this.nowI || (x.i === this.nowI && !c.c && PHN !== 'end')),
        to: this.ST.map((v, i) => ({
          v: String(i),
          n: v.f,
          i,
        })).filter(
          (o) =>
            (o.i > this.nowI || (o.i === this.nowI && !c.c && PHN !== 'end')) &&
            o.i !== x.i &&
            !this.why(x.n, o.i),
        ),
        move: (e) => e.target.value && this.move(x.n, +e.target.value),
        del: () =>
          this.ask({
            t: `${x.n}${josa(x.n, '을', '를')} 뺄까요?`,
            d: x.did.length ? '여기에 적은 맡은 일도 함께 사라져요' : `${this.ST[x.i].f} 계획에서 사라져요`,
            ok: '빼기',
            go: () => {
              this.edit((r) => {
                r[x.i] = r[x.i].filter((y) => y.n !== x.n);
              }, x.n + ' 뺐음');
              this.setState({
                item: '',
              });
            },
          }),
      };
      if (past)
        pn = {
          ...base,
          whyT: x.did.length ? '내가 맡은 일' : '',
          why: x.did.length
            ? names(x.did) + (x.did.some((t) => G.includes(t)) ? `. ${goal}가 하는 일과 이어져요` : '')
            : '',
          chipT: x.did.length ? '고치려면 다시 누르기' : '무엇을 맡았나요?',
          chips: [...new Set([...c.ts, ...x.did])].map((t) => chip(t, x.did.includes(t), true, tog(t))),
          actT: '이어서 해 보면 좋은 것',
          acts: [
            ...like(x.did.length ? x.did : c.ts, true, 1, x.n),
            ...like(x.did.length ? x.did : c.ts, false, 1, x.n),
          ],
        };
      else
        pn = {
          ...base,
          ...upd,
          ...(x.rec
            ? { whyT: '', why: '' }
            : ((w) => ({
                whyT: w.src === 'auto' ? '왜 여기 있나요 · 자동으로 넣음' : '왜 여기 있나요 · 내가 추가함',
                why: [w.t, ...w.more].join('. '),
              }))(whyOf(this, this.state.rows[x.i].find((y) => y.n === x.n) || x, x.i))),
          facts,
          chipT: c.c ? '이 수업에서 해 볼 일' : '이 활동에서 해 볼 일',
          chips: c.ts.map((t) => chip(t, true, false, () => {})),
          actT: now || !x.rec ? (c.c ? '이 수업과 같이 하면 좋은 활동' : '이 활동과 이어지는 수업') : '',
          acts: now || !x.rec ? like(c.ts, !c.c, now ? 3 : 2, x.n) : [],
          main: x.rec ? this.ST[x.i].f + '에 추가' : '',
          mainGo: () => this.put(x.n, x.i),
        };
      pn.dual = this.isDual(x.n) && !x.rec ? this.dual(x.n) : [];
      pn.bk = '추천 보기';
      pn.bkGo = () => this.go(x.i);
      if (!x.rec) {
        pn.op = past && !x.did.length ? '맡은 일 적기' : '학기 계획에서 보기';
        pn.opGo = () => this.openCard(x.i, x.n);
      }
      if (c.c && !x.rec && !past) {
        if (inNow(x.i) || x.i === nextC) {
          pn.miss = '신청하지 못했어요';
          pn.missGo = () => {
            this.popBack = document.activeElement;
            this.setState({
              missOn: true,
              mi: x.n,
            });
          };
        }
      }
    } else if (light && T[light]) {
      const from = rec.filter((x) => x.did.some((t) => tk(t) === light)).map((x) => x.n);
      pn = {
        tags: [tg('갈 수 있는 길', 1)],
        t: GRP[light] + ' 쪽 길',
        s: Object.values(W)
          .filter((w) => w[0] === light)
          .map((w) => w[1])
          .join(', '),
        whyT: '왜 보이나요',
        why: `${GRP[light]} 경험이 ${all6[light]}번 있어요. ${from.slice(0, 2).join(', ')}${from.length > 2 ? ` 외 ${from.length - 2}곳` : ''}`,
        jobT: '이 길에서 만나는 직업',
        jobs: jobsOf(light),
        main: '다른 길도 보기',
        mainGo: () =>
          this.setState({
            light: '',
          }),
      };
    } else {
      const r0 = recs[0];
      pn = {
        tags: [],
        t: light === '?' ? '아직 열리지 않은 길' : '목적지를 아직 안 정했어요',
        s: '',
        whyT: '',
        why:
          light === '?'
            ? '활동을 추가하면 이 길에서 만날 직업이 보여요'
            : '궁금한 일을 누르면 어떤 직업으로 이어지는지 볼 수 있어요',
        fog: 1,
        sixT: '경험한 유형',
        sixS: `6개 중 ${seen}개`,
        six,
        alt: '',
        main: r0 ? '다음에 해 볼 일 보기' : '',
        mainGo: () => r0 && this.pickItem(r0.i, r0.n),
      };
    }
    if (vw === 'sem' && !pn.op) {
      pn.op = '학기 계획에서 보기';
      pn.opGo = () => this.toSem(si);
    }
    const low = this.ST.findIndex((v, i) => i > this.nowI && !v.vac && this.cr(i) < 12),
      wt = raw.filter((x) => stOf(x) === 'wait'),
      got = gotCr,
      lastNeed = G.filter((t) => !did.has(t));
    const top = kOf6(all6)[0],
      mine9 = [this.state.tr1, this.state.tr2],
      in9 = (c, k) => catIn(c, k, (x) => this.trk(x), mine9),
      CT = [
        ['M', '전공 전체'],
        ...mine9.map((t, i) => t && ['M' + (i + 1), t.replace(/트랙$/, '')]).filter(Boolean),
        ['M9', '다른 트랙'],
        ['G', '교양 전체'],
        ['G1', '교양필수'],
        ['G2', '선택필수'],
        ['G3', '자율'],
        ['A', '활동 전체'],
        ['A1', '비교과'],
        ['A2', '교외활동'],
        ['A3', '학사제도'],
      ],
      mp = this.pj(this.XS[this.nowI] - 60, 0, RZ(this.XS[this.nowI] - 60)),
      dp = this.pj(this.EX + 30, 30 + 175 * gs * 1.12, RZ(this.EX) - 6);
    const lvD = dlg !== null && !!this.ST[dlg].lv,
      pool =
        dlg === null
          ? []
          : [
              ...Object.values(SC),
              ...(this.ST[dlg].vac ? Object.values(LC) : []),
              ...Object.values(C),
              ...(this.ST[dlg].vac
                ? []
                : mine9
                    .filter((t) => t && !HASD.includes(t))
                    .flatMap((t) => {
                      const m = {};
                      return seqOf(t)
                        .filter((c) => !own.has(c.n))
                        .filter((c) => (m[c.cat] = (m[c.cat] || 0) + 1) < 3);
                    })),
            ].filter((c) => !own.has(c.n)),
      fit = pool.filter((c) => !shutAt(c, this.ST[dlg])),
      find9 = (c) => (c.n + c.cat + c.ts.map((t) => W[t][1]).join(' ')).includes(qq.trim()),
      off9 =
        dlg !== null && qq.trim()
          ? pool.filter((c) => c.n.includes(qq.trim()) && shutAt(c, this.ST[dlg])).slice(0, 4)
          : [];
    const list = fit
      .filter(
        (c) =>
          (!(c as any).sc || cat === 'A3' || qq) &&
          (qq.trim() || !cat || in9(c, cat)) &&
          (!ty || c.ts.some((t) => tk(t) === ty)) &&
          (!qq || find9(c)),
      )
      .map((c) => ({
        c,
        v:
          score(c) -
          (Y4.includes(c.n) && this.ST[dlg].y < 4 ? 9 : 0) -
          (C[c.n] && this.why(c.n, dlg) ? 20 : 0) -
          (this.pre(c.n, dlg).length ? 6 : 0),
      }))
      .sort((a, b) => b.v - a.v);
    let dl: any = {
      mk: false,
      ls: true,
      nf: {
        on: false,
        cats: [],
        ks: [],
        ts: [],
      },
      t: '',
      s: '',
      q: '',
      empty: false,
      cats: [],
      types: [],
      items: [],
      added: [],
      fx: [],
    };
    this.mini = null;
    if (dlg !== null) {
      const v = this.ST[dlg],
        g = pick && !own.has(pick) ? C[pick] || pool.find((c) => c.n === pick) || null : null,
        cr0 = this.cr(dlg),
        cap = this.cap(dlg) || 1,
        bad = g && C[g.n] ? this.why(g.n, dlg) : '',
        here = rows[dlg],
        last = added[added.length - 1],
        ptN = here.reduce((q, x) => q + C[x.n].pt, 0);
      const fxOf = (c) => {
        const nw = c.ts.filter((t) => G.includes(t) && !did.has(t)),
          od = c.ts.filter((t) => G.includes(t) && did.has(t)),
          nc = [...new Set(c.ts.map(tk))].filter((k) => !all6[k as any]);
        return [
          {
            k: goal ? '목적지' : '갈 곳',
            p: 'M6 21V4h12l-2.500 4 2.500 4H6',
            v: goal
              ? nw.length
                ? `아직 경험하지 않은 ‘${W[nw[0]][1]}’ 일을 해 봐요`
                : od.length
                  ? `‘${W[od[0]][1]}’ 일을 한 번 더 해 봐요`
                  : `${goal}와 바로 이어지는 일은 없어요`
              : nc.length
                ? `처음 만나는 색: ${nc.map((k) => GRP[k as any]).join(', ')}`
                : '이미 경험한 색을 더 진하게 해요',
          },
          {
            k: '졸업',
            p: 'm2 9 10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
            v: c.c
              ? c.cat === '다른 트랙'
                ? `자유선택 ${c.cr}학점. 내 전공 학점에는 안 들어가요`
                : `${c.cat} ${c.cr}학점으로 인정돼요`
              : c.pt
                ? `비교과 ${c.pt}점. 학점에는 안 들어가요`
                : '학점과 비교과 점수에는 안 들어가요',
          },
          ...this.pre(c.n, dlg).map((p) => ({
            k: '순서',
            p: 'M12 4 2.500 20h19zM12 10v5M12 17.500v.1',
            v: `${p}${josa(p, '을', '를')} 먼저 들으면 좋아요. ${own.has(p) ? '지금은 이 학기보다 뒤나 같은 학기에 있어요' : '아직 계획에 없어요'}`,
          })),
        ];
      };
      const near = [dlg - 1, dlg, dlg + 1].filter((i) => i >= 0 && i < this.ST.length),
        mb = [];
      near.forEach((i) =>
        [true, false].forEach((isC) => {
          const l = raw.filter((x) => x.i === i && x.c.c === isC),
            all =
              i === dlg && g && g.c === isC
                ? [
                    ...l,
                    {
                      n: g.n,
                      did: [],
                      i,
                      c: g,
                      ghost: 1,
                    },
                  ]
                : l;
          all.forEach((x, j) => {
            const [wx, wz, a] = seat(this.XS[i], i, isC, j, all.length),
              st = stOf(x),
              k = kOf(x);
            mb.push({
              n: x.n,
              x: wx,
              z: wz,
              a,
              k: kind(x.c),
              s: x.ghost ? 'rec' : st,
              c: st === 'wait' ? (dk ? '#4F587D' : '#BCC4D6') : st === 'done' ? T[k][1] : T[k][dk ? 4 : 1],
              sel: x.ghost || (!g && x.n === last),
            });
          });
        }),
      );
      this.mini = {
        i: dlg,
        isC: g ? g.c : last ? C[last].c : cat[0] !== 'A',
        dk,
        b: mb,
      };
      const nf = this.state.nf,
        nset = (o) =>
          this.setState({
            nf: {
              ...this.state.nf,
              ...o,
            },
          });
      dl = {
        ab: nf
          ? null
          : {
              app: this,
              score,
              G,
              did,
              key: dlg,
            },
        mk: !nf && (!!qq.trim() || !cat || cat[0] === 'A'),
        mkT: qq.trim() ? `‘${qq.trim()}’ 직접 적기` : '목록에 없는 활동 직접 적기',
        mkGo: () =>
          this.setState({
            nf: {
              ...NF0,
              n: qq.trim(),
              cat: cat === 'A1' ? '비교과' : '교외활동',
            },
            pick: '',
          }),
        ls: !nf,
        nf: !nf
          ? ({
              on: false,
              cats: [],
              ks: [],
              ts: [],
            } as any)
          : {
              on: true,
              n: nf.n,
              setN: (e) =>
                nset({
                  n: e.target.value.slice(0, 30),
                }),
              cats: ['교외활동', '비교과'].map((q) => ({
                n: q,
                on: nf.cat === q,
                bg: nf.cat === q ? 'var(--sf)' : 'transparent',
                fg: nf.cat === q ? 'var(--ink)' : 'var(--sub)',
                go: () =>
                  nset({
                    cat: q,
                  }),
              })),
              isP: nf.cat === '비교과',
              pt: nf.pt,
              setP: (e) =>
                nset({
                  pt: e.target.value.replace(/\D/g, '').slice(0, 3),
                }),
              ks: KS.map((q) => {
                const on = nf.k === q;
                return {
                  n: GRP[q],
                  p: T[q][7],
                  x: dk ? T[q][4] : T[q][2],
                  ti: dk ? DT[q] : T[q][3],
                  on,
                  bd: on ? 'var(--ink)' : 'transparent',
                  go: () =>
                    nset({
                      k: q,
                    }),
                };
              }),
              ts: Object.keys(W)
                .filter((t) => tk(t) === nf.k)
                .map((t) => {
                  const on = nf.ts.includes(t);
                  return {
                    n: W[t][1],
                    d: EASY[t],
                    on,
                    bd: on ? 'var(--rt)' : 'var(--ln)',
                    bg: on ? 'var(--rti)' : 'var(--sf)',
                    go: () =>
                      on
                        ? nset({
                            ts: nf.ts.filter((q) => q !== t),
                          })
                        : nf.ts.length > 2
                          ? this.say('하는 일은 3개까지 골라요')
                          : nset({
                              ts: [...nf.ts, t],
                            }),
                  };
                }),
              pk: nf.ts.map((t) => W[t][1]).join(', '),
              off: !nf.n.trim() || !nf.ts.length,
              ok: v.f + '에 추가',
              no: () =>
                this.setState({
                  nf: null,
                }),
              put: () => this.nfPut(),
            },
        t: v.f + '에 추가',
        s: v.lv
          ? '휴학 때 할 수 있는 활동만 보여요'
          : v.vac
            ? `${SEASON[keyOf(v)]}에 열리는 것만 보여요`
            : `${v.term}학기에 열리는 것만 보여요`,
        q: qq,
        empty: !list.length && !nf,
        off: off9.map((c) => `${c.n}${josa(c.n, '은', '는')} ${shutAt(c, v)}`),
        tabs: [
          ['M', '전공'],
          ['G', '교양'],
          ['A', '비교과활동'],
        ]
          .filter(([k]) => (k === 'A' || !lvD) && !(k === 'M' && v.vac))
          .map(([k, n]) => ({
            n: v.vac && k === 'G' ? '계절학기 교양' : n,
            c: fit.filter((c) => !(c as any).sc && in9(c, k)).length,
            on: cat[0] === k,
            go: () =>
              this.setState({
                cat: k,
                q: '',
                pick: '',
              }),
          })),
        cats: CT.filter(([q]) => cat && q[0] === cat[0] && !(q === 'A3' && v.vac)).map(([k, n]) => ({
          n,
          on: cat === k,
          bg: cat === k ? 'var(--ink)' : 'transparent',
          fg: cat === k ? 'var(--on)' : 'var(--ink)',
          bd: cat === k ? 'var(--ink)' : 'var(--bd)',
          go: () =>
            this.setState({
              cat: k,
            }),
        })),
        types: KS.map((k) => ({
          n: GRP[k],
          p: T[k][7],
          x: dk ? T[k][4] : T[k][2],
          ti: dk ? DT[k] : T[k][3],
          on: ty === k,
          bd: ty === k ? 'var(--ink)' : 'transparent',
          go: () =>
            this.setState({
              ty: ty === k ? '' : k,
            }),
        })),
        items: (nf ? [] : list).map(({ c }: any) => {
          const w = C[c.n]
              ? this.why(c.n, dlg)
              : this.cr(dlg) + c.cr > this.cap(dlg)
                ? `${v.f}는 ${this.cap(dlg)}학점까지`
                : '',
            k = tk(c.ts.find((t) => G.includes(t)) || c.ts[0]),
            on = pick === c.n;
          return {
            n: c.n,
            m:
              w ||
              meta(c) + ' · ' + openTx(c) + (this.pre(c.n, dlg).length ? ' · 먼저 들을 수업 있음' : helps(c)),
            mc: w || this.pre(c.n, dlg).length ? 'var(--wr)' : 'var(--sub)',
            on,
            bg: on ? 'var(--rti)' : 'transparent',
            bd: on ? 'var(--rt)' : 'transparent',
            r: c.c ? '9px' : '50%',
            k: dk ? T[k][4] : T[k][2],
            kb: T[k][dk ? 4 : 1],
            p: T[k][7],
            no: !!w,
            op: w ? 0.45 : 1,
            go: () =>
              this.setState({
                pick: on ? '' : c.n,
              }),
            put: () => this.addIn(c.n),
            aria: c.n + ' 바로 추가',
          };
        }),
        g: !!g,
        idle: !g,
        gn: g ? g.n : '',
        gm: g ? meta(g) : '',
        chips: g ? g.ts.map((t) => chip(t, true, false)) : [],
        fx: g ? fxOf(g) : [],
        idT: nf ? '직접 적는 중' : last ? last + ' 추가함' : '무엇을 지을까요?',
        idS: nf
          ? '이름과 하는 일을 고르면 이 땅에 세울 수 있어요. 나비에도 같은 색이 물들어요'
          : last
            ? '건물이 섰어요. 이어서 추가하거나 다 추가했으면 닫아요'
            : '왼쪽에서 고르면 이 땅에 먼저 세워 보여줘요. 추가하기 전에는 계획이 바뀌지 않아요',
        bad,
        ok: g && !bad ? `${v.f}에 추가` : '',
        put: () => g && this.addIn(g.n),
        cr: lvD ? '휴학 중' : `${cr0}${g && g.c ? ` → ${cr0 + g.cr}` : ''} / ${cap}학점`,
        crA: Math.min(100, (cr0 / cap) * 100),
        crB: g && g.c ? Math.min(100 - Math.min(100, (cr0 / cap) * 100), (g.cr / cap) * 100) : 0,
        crK: bad && g && g.c ? 'var(--wr)' : 'var(--rt)',
        pt: `비교과 ${ptN}${g && g.pt ? ` → ${ptN + g.pt}` : ''} / 200점`,
        over: ptN + (g ? g.pt : 0) > 200 ? '한 학기 200점까지만 인정돼요' : '',
        added: added.map((n) => ({
          n,
          go: () => {
            this.edit((r) => {
              r[dlg] = r[dlg].filter((x) => x.n !== n);
            });
            this.setState({
              added: added.filter((x) => x !== n),
            });
          },
          aria: n + ' 다시 빼기',
        })),
        has: added.length > 0,
        done: added.length ? `다 추가했어요 (${added.length})` : '닫기',
      };
    }
    // 나비 지도: 성향(색과 역량)과 진로(트랙과 직업)를 한 화면에
    const { sub, so, sheet, bc, bj, shp, shOn, till } = this.state,
      isB = sub === 'bmap',
      isP = isB,
      at = HOMEOF[sub] || sub,
      sec = MENU.find((m) => (m[3] as any).some((u) => u[0] === at))[0];
    const dropl = (q, f, a) =>
        q.flatMap((x) =>
          f(x).map((t) => ({
            k: tk(t),
            n: x.n + t,
            a: typeof a === 'function' ? a(x) : a,
          })),
        ),
      // 해 봤지만 별로였던 일은 색을 옅게 칠한다
      likeA = (x) => (x.lk === -1 ? 0.45 : 1),
      dn = rec.filter((x) => x.i <= till),
      pl = till > this.nowI ? raw.filter((x) => x.i >= this.nowI && !x.did.length) : [];
    const sdT = seedA(dn.length),
      DF = [
        ...seedD(sd9, sdT),
        ...dropl(
          dn.filter((x) => x.c.c),
          (x) => x.did,
          likeA,
        ),
        ...dropl(
          pl.filter((x) => x.c.c),
          (x) => [x.c.ts[0]],
          0.3,
        ),
      ],
      DH = [
        ...seedD(sd9, sdT, 'h'),
        ...dropl(
          dn.filter((x) => !x.c.c),
          (x) => x.did,
          likeA,
        ),
        ...dropl(
          pl.filter((x) => !x.c.c),
          (x) => [x.c.ts[0]],
          0.3,
        ),
      ];
    const flat = (b, id) => ({
      id,
      q: b,
      fi: b.f.img,
      hi: b.h.img,
      fd: b.f.d,
      hd: b.h.d,
      ln: b.ln,
      sw: b.sw,
      bs: b.sw > 4 ? 10 : 0,
    });
    const six6 = cnt(dn),
      tops0 = kOf6(six6),
      isS = !tops0.length && sd9.length > 0,
      tops = isS ? sd9 : tops0,
      my =
        isP || bj
          ? butterfly(DF, DH, {
              dk,
              only: bc || undefined,
              sh: shp,
            })
          : null,
      tm = (l) => l.split(' ').filter(Boolean);
    const jobB = (j, sc) => {
      const d = tm(J[j]).map((t) => ({
        k: tk(t),
        n: j + t,
        a: 1.5,
      }));
      return flat(
        butterfly(d, d.slice().reverse(), {
          dk,
          s: sc,
          sh: shp,
        }),
        j,
      );
    };
    const seg = (on) => ({
        on,
        bg: on ? 'var(--sf)' : 'transparent',
        fg: on ? 'var(--ink)' : 'var(--sub)',
      }),
      nameOf = (c) => {
        // 1·2위가 비슷하면 두 색을 함께 부른다 (예: 기록·정리 + 표현·창작 유형)
        const nm = nameOf6(c);
        return nm || (sd9.length ? GRP[sd9[0]] + ' 유형' : '아직 하얀 날개');
      };
    // 날개 옆 이름표: 색이 가장 모인 자리에서 선을 뽑는다
    const tags = [];
    if (my) {
      const pts = tops
        .map((k) => {
          const a = my.f.mid[k],
            b = my.h.mid[k],
            m = !b || (a && a[2] >= b[2]) ? a : b;
          return (
            m && {
              k,
              x: m[0],
              y: m[1],
            }
          );
        })
        .filter(Boolean)
        .sort((a, b) => a.y - b.y);
      [[], []].forEach((side, q) => {
        pts.filter((_, i) => i % 2 === q).forEach((p) => side.push(p));
        const sg = q ? -1 : 1,
          ys = side.map((p) => p.y);
        for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + 74);
        const over = Math.max(0, (ys[ys.length - 1] || 0) - 180);
        side.forEach((p, i) => {
          const y = ys[i] - over,
            on = bc === p.k;
          tags.push({
            n: GRP[p.k],
            m: isS ? '관심 ' + (sd9.indexOf(p.k) + 1) + '순위' : six6[p.k] + '번',
            p: T[p.k][7],
            x: T[p.k][dk ? 4 : 2],
            l: q ? 'auto' : '83.600%',
            r: q ? '83.600%' : 'auto',
            t: (((y + 235) / 480) * 100).toFixed(1) + '%',
            d: `M${(sg * p.x).toFixed(0)} ${p.y.toFixed(0)}L${sg * 268} ${y.toFixed(0)}H${sg * 296}`,
            cx: sg * p.x,
            cy: p.y,
            on,
            bd: on ? T[p.k][dk ? 4 : 1] : 'var(--ln)',
            op: bc && !on ? 0.45 : 1,
            go: () =>
              this.setState({
                bc: on ? '' : p.k,
                bj: '',
              }),
          });
        });
      });
    }
    const eng = raw.filter((x) => x.i <= Math.min(till, this.nowI - 1)),
      ncs = (k) =>
        NCS[k].map(([n, ts, re]) => {
          const src = re
              ? eng.filter((x) => re.test(x.n))
              : dn.filter((x) => x.did.some((t) => tm(ts).includes(t))),
            v = Math.min(6, src.length),
            both = src.some((x) => x.c.c) && src.some((x) => !x.c.c),
            st = v > 4 && !both ? 4 : v;
          return {
            n,
            s: STEP[st],
            src: src.length
              ? src
                  .map((x) => x.n)
                  .slice(0, 2)
                  .join(', ') + (src.length > 2 ? ` 외 ${src.length - 2}개` : '')
              : '아직 이 역량을 쓴 경험이 없어요',
            bars: [1, 2, 3, 4, 5].map((q) => ({
              b: q < st ? T[k][1] : q === st ? T[k][dk ? 4 : 1] : 'var(--ln)',
            })),
          };
        });
    // 직업 창에 붙이는 흥미 한 줄. 해 본 개수와 따로 말한다
    const fitTx = (lv) =>
      [
        '',
        '지금까지 경험한 일과는 색이 달라요. 새로 해 볼 일이 많아요',
        '내가 경험한 일의 색과 조금 닮았어요',
        '내가 경험한 일의 색과 잘 맞아요',
        '내가 경험한 일의 색과 아주 잘 맞아요',
      ][lv] || '';
    const jt = (j) =>
      tm(J[j]).map((t) => {
        const on = did.has(t),
          k = tk(t),
          w = raw.find((x) => x.i >= this.nowI && !x.did.length && x.c.ts.includes(t));
        return {
          q: k,
          n: W[t][1],
          p: T[k][7],
          on,
          s: on ? '경험함' : w ? this.ST[w.i].s + ' 예정' : '아직',
          bg: on ? (dk ? DT[k] : T[k][3]) : 'transparent',
          fg: on ? T[k][dk ? 4 : 2] : 'var(--sub)',
          bd: on ? 'transparent' : 'var(--bd)',
          ls: on ? 'solid' : 'dashed',
          k: T[k][dk ? 4 : 2],
        };
      });
    const card2 = (j, tag?) => {
      const t = jt(j),
        on = j === bj;
      return {
        n: j,
        tag: j === goal ? '내 목적지' : tag || '',
        c: t.filter((q) => q.on).length + ' / 4',
        ts: t,
        b: isB ? jobB(j, 0.62) : {},
        bd: on ? 'var(--rt)' : j === goal ? T[tops[0] || 'sort'][1] : 'var(--ln)',
        bw: on || j === goal ? 2 : 1,
        go: () => this.popOpen(j),
      };
    };
    const inR = ROAD.flatMap((q) => q[2]),
      near = Object.keys(J)
        .filter((j) => !inR.includes(j))
        .map((j) => ({
          j,
          // 해 본 일 개수가 먼저, 같으면 중심 일을 해 봤는지, 그다음 흥미 모양이 닮았는지
          v:
            tm(J[j]).filter((t) => did.has(t)).length +
            readyOf(did, J[j]) / 2 +
            ((fitOf(int6, J[j]).r ?? 0) + 1) / 100,
        }))
        .sort((a, b) => b.v - a.v)[0].j;
    const nextI = this.ST.findIndex((v, i) => i > this.nowI && !v.vac && this.cr(i) < 16),
      bi = bc ? dn.filter((x) => x.did.some((t) => tk(t) === bc)) : [],
      bjT = bj ? jt(bj) : [],
      bjN = bjT.filter((q) => q.on).length;
    const bfy = {
      my: my ? flat(my, 'me') : {},
      jb: bj ? jobB(bj, 1.4) : {},
      solo: true,
      tags,
      sky: tops[0]
        ? `radial-gradient(ellipse at 50% 50%, ${rgba(T[tops[0]][1], dk ? 0.2 : 0.1)}, transparent 66%)`
        : 'none',
      aria:
        `내 나비. ${nameOf(six6)}. ` + tops.map((k) => GRP[k] + (isS ? '' : ' ' + six6[k] + '번')).join(', '),
      stg: this.stgRef,
      hit: (e) => {
        const v = e.currentTarget,
          m = v.getScreenCTM && v.getScreenCTM();
        if (!m || !my) return;
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()),
          x = Math.abs(p.x),
          inn = (w) => {
            const g = document.createElement('canvas').getContext('2d');
            return g.isPointInPath(new Path2D(my[w].d), x, p.y);
          },
          w = inn('f') ? 'f' : inn('h') ? 'h' : '';
        if (!w)
          return (
            bc &&
            this.setState({
              bc: '',
            })
          );
        const [o] = my[w].F(x, p.y),
          k = Object.keys(o).sort((a, b) => o[b] - o[a])[0];
        if (k && (six6[k] || sd9.includes(k)))
          this.setState({
            bc: bc === k ? '' : k,
          });
      },
      cmpT: goal ? '목적지 직업과 비교' : '',
      cmpGo: () => this.popOpen(goal),
      cbg: 'var(--sf)',
      cbd: 'var(--bd)',
      cfg: 'var(--ink)',
      time: !isB
        ? []
        : [
            ...this.ST.map((v, i) => [i, v.s]).filter(([i]) => i < this.nowI && !this.ST[i].vac),
            [this.nowI, '지금'],
            ...(this.nowI < this.L ? [[this.L, '졸업 때']] : []),
          ].map(([i, n]) => ({
            i,
            n,
            on: till === i,
            go: () =>
              this.setState({
                till: i,
                bc: '',
                bj: '',
              }),
          })),
      all: !bc,
      col: !!bc,
      one: !!bc,
      k:
        isS && !bc
          ? '검사로 먼저 본 내 성향'
          : bc
            ? bc === tops[0] && !isS
              ? KIND6[bc] + ' · 가장 많이 자란 유형'
              : KIND6[bc]
            : till < this.nowI
              ? this.ST[till].f + ' 끝날 때'
              : till > this.nowI
                ? '계획대로 졸업하면'
                : '지금 내 성향',
      t: bc ? GRP[bc] : nameOf(six6),
      x: bc
        ? six6[bc]
          ? `${GRP[bc]} 경험이 ${six6[bc]}번 쌓여 ${HUE[bc]}이 번졌어요`
          : sd9.includes(bc) && sdT
            ? `검사에서 ${sd9.indexOf(bc) + 1}번째로 관심이 높았던 유형이에요. 이 일을 해 보고 적으면 색이 짙어져요`
            : `아직 ${HUE[bc]}이 없어요. 해 보면 날개에 번져요`
        : isS
          ? '흥미와 관심 분야 답변으로 먼저 칠한 색이에요. 맡은 일을 적으면 실제로 경험한 일의 색으로 바뀌어요'
          : tops.length
            ? `${GRP[tops[0]]} 경험이 가장 많아 ${HUE[tops[0]]}이 날개를 채웠어요` +
              (tops[1]
                ? `. ${tops
                    .slice(1, 3)
                    .map((k) => GRP[k])
                    .join(', ')}도 섞여 있어요`
                : '') +
              (pl.length ? '. 옅은 색은 계획이에요' : '') +
              (sd9.length && sdT >= 0.15 ? '. 처음 검사 결과도 옅게 섞여 있어요' : '') +
              (KS.reduce((q, k) => q + six6[k], 0) < 6 ? '. 기록이 더 쌓이면 색이 달라질 수 있어요' : '')
            : '경험한 일을 적으면 색이 번지기 시작해요',
      six: [...tops, ...KS.filter((k) => !tops.includes(k))].map((k) => ({
        nn: GRP[k],
        g: KIND6[k],
        mean: `${HUE[k]} · ${MEAN[k]}`,
        p: T[k][7],
        x: T[k][dk ? 4 : 2],
        ib: dk ? DT[k] : T[k][3],
        c: six6[k]
          ? six6[k] + '번'
          : isS && sd9.includes(k)
            ? '관심 ' + (sd9.indexOf(k) + 1) + '순위'
            : '아직 탐색 전',
        w: isS ? [70, 48, 30][sd9.indexOf(k)] || 0 : (six6[k] / (six6[tops[0]] || 1)) * 100,
        f: T[k][1],
        go: () =>
          this.setState({
            bc: k,
            hk: '',
          }),
      })),
      // 발견 → 인정 → 출발: 나비 설명이 맞는지 묻고, 다음 할 일 하나로 잇는다. 기록이 3개 늘면 다시 묻는다
      ask: (() => {
        if (bc || isS || !tops.length || till !== this.nowI) return null;
        const fq = this.state.fq && rec.length - (this.state.fq.n || 0) < 3 ? this.state.fq : null,
          to = nextI < 0 ? Math.min(this.L, this.nowI + 2) : nextI,
          put = (o) =>
            this.setState({
              fq: {
                ...o,
                n: rec.length,
              },
            }),
          goAdd = (k?) => {
            this.setState({
              sub: 'navi',
            });
            this.openAdd(to, '', k || '');
          };
        return {
          a: fq ? fq.a : '',
          yes: () => put({ a: 'yes' }),
          no: () => put({ a: 'no' }),
          re: () =>
            this.setState({
              fq: null,
            }),
          six: KS.filter((k) => k !== tops[0]).map((k) => ({
            n: GRP[k],
            on: !!fq && fq.k === k,
            bg: dk ? DT[k] : T[k][3],
            fg: T[k][dk ? 4 : 2],
            go: () => put({ a: 'no', k }),
          })),
          pick: fq && fq.k ? fq.k : '',
          msg:
            fq && fq.a === 'no' && fq.k
              ? `${GRP[fq.k]} 일을 해 보고 기록하면 나비에 그 색이 번져요. 기록 없이 색을 바로 바꾸지는 않아요`
              : fq && fq.a === 'yes'
                ? '좋아요. 이 흐름을 이어 갈 다음 할 일 하나를 골라 보세요'
                : '',
          addT:
            fq && fq.a === 'no' && fq.k
              ? `${GRP[fq.k]} 경험 추가`
              : fq && fq.a === 'yes'
                ? '다음 할 일 고르기'
                : '',
          addGo: () => goAdd(fq && fq.a === 'no' ? fq.k : ''),
        };
      })(),
      nct: bc ? '역량 ' + NCS[bc].length + '개' : '',
      ncs: bc ? ncs(bc) : [],
      its: bi.slice(0, 3).map((x) => ({
        n: x.n,
        s: this.ST[x.i].s + (x.c.c ? ' 수업' : ' 활동'),
        go: () => {
          this.setState({
            sub: 'navi',
          });
          this.pickItem(x.i, x.n);
        },
      })),
      hasI: bi.length > 0,
      main: bc ? GRP[bc] + ' 경험 더 추가' : '',
      mainGo: () => {
        if (bc) {
          this.setState({
            sub: 'navi',
            bc: '',
          });
          this.openAdd(nextI < 0 ? this.nowI + 2 : nextI, '', bc);
        }
      },
      back: () =>
        this.setState({
          bc: '',
        }),
      road: isB
        ? ROAD.map(([a, b, js], q) => ({
            a,
            b,
            js: [
              ...(js as any).map((j) => card2(j)),
              ...(q === 1 ? [card2(near, '트랙 밖에서 가장 가까운 직업')] : []),
            ],
          }))
        : [],
      r0: T[tops[0] || 'sort'][1],
      r1: T[tops[1] || tops[0] || 'dig'][1],
    };
    const cur1 = bj && bj === goal,
      ovl = (() => {
        if (!bj)
          return {
            same: [],
            keep: [],
            neo: [],
            pk: [],
          };
        const nt = tm(J[bj]),
          old = goal && !cur1 ? G : [],
          tag = (t) => ({
            n: W[t][1],
            p: T[tk(t)][7],
            k: T[tk(t)][dk ? 4 : 2],
            bg: dk ? DT[tk(t)] : T[tk(t)][3],
          }),
          pk = [],
          load = {};
        const keep = nt
          .filter((t) => did.has(t))
          .map((t) => ({
            ...tag(t),
            s: rec
              .filter((x) => x.did.includes(t))
              .map((x) => x.n)
              .slice(-2)
              .reverse()
              .join(', '),
          }));
        const neo = nt
          .filter((t) => !did.has(t))
          .map((t) => {
            const w = raw.find((x) => x.i >= this.nowI && !x.did.length && x.c.ts.includes(t));
            if (w)
              return {
                ...tag(t),
                s: `${this.ST[w.i].s} ${w.n}에서 ${w.i === this.nowI ? '하는 중' : '할 예정'}`,
                no: true,
              };
            const got = pk.find((q) => C[q.n].ts.includes(t)),
              c = got
                ? null
                : Object.values(C)
                    .filter((q) => !own.has(q.n) && q.cat !== '다른 트랙' && q.ts.includes(t))
                    .map((q) => ({
                      q,
                      i: this.slotFor(q),
                    }))
                    .filter(({ q, i }: any) => i >= 0 && this.cr(i) + (load[i] || 0) + q.cr <= this.cap(i))
                    .sort(
                      (x, y) =>
                        y.q.ts.filter((u) => nt.includes(u) && !did.has(u)).length -
                          x.q.ts.filter((u) => nt.includes(u) && !did.has(u)).length || x.i - y.i,
                    )[0];
            if (c) {
              pk.push({
                n: c.q.n,
                i: c.i,
              });
              load[c.i] = (load[c.i] || 0) + c.q.cr;
            }
            const p = got || pk[pk.length - 1];
            return {
              ...tag(t),
              s: got || c ? `${this.ST[p.i].s} ${p.n} 추천` : '아직 맞는 수업이나 활동이 없어요',
              no: false,
            };
          });
        return {
          same: old
            .filter((t) => nt.includes(t))
            .map((t) => ({
              ...tag(t),
              s: did.has(t) ? '경험함' : '',
            })),
          hasOld: old.length > 0,
          none: old.length > 0 && !old.some((t) => nt.includes(t)),
          keep,
          noKeep: !keep.length,
          neo,
          noNeo: !neo.length,
          pk,
        };
      })(),
      pop = {
        on: !!bj && sub !== 'start',
        ov: ovl,
        trs: bj ? JT[bj].split(',').join(', ') : '',
        jn: bj || '',
        small: ovl.hasOld ? '118px' : '150px',
        add: !cur1 && ovl.pk.length ? `추천 ${ovl.pk.length}개도 추가` : '',
        addGo: () => this.toGoal(bj, ovl.pk),
        jb: bfy.jb,
        my: bfy.my,
        n: bj,
        k: cur1 ? '지금 내 목적지' : goal ? '경로 겹침 비교' : '목적지 설정',
        t: !bj
          ? ''
          : cur1
            ? bj
            : goal
              ? goal + ' → ' + bj
              : bj + ((bj.charCodeAt(bj.length - 1) - 44032) % 28 ? '을' : '를') + ' 목적지로 정할까요?',
        d: bj ? JD[bj] : '',
        c: `이 직업이 하는 일 4가지 중 ${bjN}가지를 경험했어요`,
        fit: bj ? fitTx(fitOf(int6, J[bj]).lv) : '',
        ts: bjT,
        note: cur1
          ? ''
          : goal
            ? '바꿔도 경험한 일, 추가한 계획, 졸업 학점은 그대로예요'
            : '정한 뒤에도 언제든 바꿀 수 있어요',
        ok: cur1 ? '내비에서 길 보기' : '목적지로 정하기',
        go: () => this.toGoal(bj),
        cmp: !cur1 && goal ? '지금 길과 지도로 비교하기' : '',
        cmpGo: () =>
          this.ifOpen({
            g: bj,
          }),
        no: () => this.popShut(),
        key: (e) => {
          if (e.key === 'Escape') this.popShut();
        },
        bg: (e) => {
          if (e.target === e.currentTarget) this.popShut();
        },
        ref: this.popRef,
      };
    const shape = {
      on: shOn && isB,
      open: () => {
        this.popBack = document.activeElement;
        this.setState({
          shOn: true,
          bc: '',
        });
      },
      no: () => this.shShut(),
      key: (e) => {
        if (e.key === 'Escape') this.shShut();
      },
      bg: (e) => {
        if (e.target === e.currentTarget) this.shShut();
      },
      ref: this.popRef,
      l:
        shOn && isB
          ? FORM.map(([k, n]) => {
              const on = k === shp;
              return {
                n,
                on,
                b: flat(
                  butterfly(DF, DH, {
                    dk,
                    s: 0.7,
                    sh: k,
                  }),
                  k,
                ),
                bd: on ? 'var(--rt)' : 'var(--ln)',
                bg: on ? 'var(--rti)' : 'var(--sf)',
                fg: on ? 'var(--rt)' : 'var(--ink)',
                go: () =>
                  this.setState({
                    shp: k,
                  }),
              };
            })
          : [],
    };
    const KT = this.state.kit,
      kOn = !!(KT && (goal || KT === 'al' || KT === 'fix' || KT === 'site') && sub === 'navi'),
      kGo = kOn && !!goal,
      KN = {
        prep: '준비 순서',
        cert: '자격증',
        site: '참고 사이트',
      },
      kSet = (k) => {
        this.popBack = document.activeElement;
        this.setState({
          kit: k,
        });
      },
      shortS = (i) => this.ST[i].fold;
    const kAdd = (c) => {
      const i = this.slot(c.n);
      return i < 0
        ? null
        : {
            n: c.n,
            m: meta(c),
            to: shortS(i) + '에 추가',
            aria: this.ST[i].f + '에 ' + c.n + ' 추가',
            r: c.c ? '8px' : '50%',
            go: () => this.kitAdd(c.n, i),
          };
    };
    const kit = {
      on: kOn,
      has: !!goal,
      open: () => {
        this.popBack = document.activeElement;
        this.setState({
          kit: 'al',
        });
      },
      no: () => this.kitShut(),
      key: (e) => {
        if (e.key === 'Escape') this.kitShut();
      },
      bg: (e) => {
        if (e.target === e.currentTarget) this.kitShut();
      },
      ref: this.popRef,
      t: goal || (KT === 'site' ? '참고 사이트' : '아직 목적지를 찾는 중'),
      top3: goal
        ? Object.keys(KN).map((k) => ({
            k,
            n: KN[k],
            pop: 1,
            go: () => kSet(k),
          }))
        : [
            {
              k: 'nabi',
              n: '어울리는 직업 찾기',
              go: () => this.visit('bmap'),
            },
            {
              k: 'site',
              n: KN.site,
              pop: 1,
              go: () => kSet('site'),
            },
          ],
      isAl: kOn && (KT === 'al' || KT === 'fix'),
      isPrep: kOn && KT === 'prep',
      isCert: kOn && KT === 'cert',
      isSite: kOn && KT === 'site',
      tabs: [],
      ts: [],
      must: [],
      certs: [],
      sites: [],
      rules: [],
      prep: [],
      trs: [],
    };
    if (kGo) {
      kit.tabs = Object.entries(KN).map(([k, n]) => ({
        n,
        on: KT === k,
        bg: KT === k ? 'var(--sf)' : 'transparent',
        fg: KT === k ? 'var(--ink)' : 'var(--sub)',
        go: () =>
          this.setState({
            kit: k,
          }),
      }));
      kit.prep = ['지금', '졸업 전', '지원할 때'].map((n, i) => ({
        k: n,
        v: PREP[goal][i],
      }));
      (kit as any).hasC = !!CJ[goal];
      kit.trs = JT[goal].split(',').map((n) => {
        const st = this.state,
          r = TRACK.find((q) => q[0] === n),
          my = n === st.tr1 ? '내 1트랙' : n === st.tr2 ? '내 2트랙' : '';
        return {
          n,
          c: r ? r[1] : '',
          my,
          a: my || st.ut === 'bac' ? '' : '2트랙이라면?',
          aria: `2트랙을 ${n}${josa(n, '으로', '로')} 바꾸면 어떻게 되는지 보기`,
          go: () => {
            this.popEl = null;
            this.setState({
              kit: '',
            });
            this.ifOpen({
              t2: n,
            });
          },
        };
      });
      kit.certs = CJ[goal]
        .split(' ')
        .filter(Boolean)
        .map((q) => {
          const m = q[0] === '!',
            c = CERT[q.replace('!', '')];
          return {
            n: c[0],
            d: c[1],
            o: c[2] + '에서 확인',
            u: c[3],
            x: c[4] || '',
            m: m ? '먼저 확인' : '',
          };
        });
      (kit as any).none = !kit.certs.length;
      (kit as any).ct = kit.certs.some((c) => c.m)
        ? '자격이 있어야 지원할 수 있는 곳이 많아요. 조건부터 확인하세요'
        : (kit as any).none
          ? ''
          : '꼭 있어야 하는 건 아니지만, 경험한 일을 보여 주기 좋아요';
    }
    if (kOn && KT === 'site') {
      kit.sites = SITE.map(([n, d, u]) => ({
        n,
        d,
        u,
      }));
      kit.rules = RULE.map(([n, d]) => {
        const y = raw.find((q) => q.n === n),
          a = y ? null : kAdd(C[n]);
        return {
          n,
          d,
          on: y ? this.ST[y.i].f + '에 추가함' : '',
          a: a ? a.to : '',
          go: a ? a.go : () => {},
          al: a ? a.aria : n,
        };
      });
    }
    const pg = this.pages({
      raw,
      rec,
      own,
      did,
      G,
      goal,
      dk,
      score,
      all6,
      offer,
      mkD: (o, n) =>
        Object.keys(o).flatMap((k) =>
          [...Array(o[k])].map((_, i) => ({
            k,
            n: n + k + i,
            a: 1,
          })),
        ),
      flat,
      look,
      DF,
      DH,
    });
    (kit as any).al = KT === 'fix' ? pg.fix : pg.al;
    (kit as any).alT =
      KT === 'fix'
        ? pg.fixN
          ? '졸업에는 문제없어요. 시간 날 때 해 두세요'
          : '정비할 것이 없어요'
        : pg.alertN
          ? '지금 고치면 제때 졸업할 수 있어요'
          : pg.alT;
    (kit as any).fixN = pg.fixN;
    (kit as any).fixT = pg.fixN ? pg.fix[0].t : '';
    (kit as any).fixGo = () => {
      this.popBack = document.activeElement;
      this.setState({
        kit: 'fix',
      });
    };
    if (!pg.alertN && pg.fixN) kit.open = (kit as any).fixGo;
    (kit as any).done = pg.done;
    (kit as any).undo = pg.undo;
    (kit as any).n = pg.alertN ? String(pg.alertN) : '';
    (kit as any).top = pg.al.length ? pg.al[0].t : '놓친 것이 없어요';
    (kit as any).more = pg.alertN > 1 ? `외 ${pg.alertN - 1}개` : '';
    (kit as any).fg = pg.alertN ? 'var(--wr)' : 'var(--rt)';
    (kit as any).hb = pg.alertN ? 'var(--wrt)' : 'var(--rti)';
    (kit as any).nm = pg.alertN ? '경로 이탈' : '경로대로 가는 중';
    (kit as any).aria = (kit as any).nm + (pg.alertN ? ', 알림 ' + pg.alertN + '개' : '');
    if (kOn) if (KT === 'al' || KT === 'fix') kit.tabs = [];
    if (kit.isAl)
      kit.tabs.unshift(
        {
          n: '경로 이탈' + (pg.alertN ? ' ' + pg.alertN : ''),
          on: KT === 'al',
          bg: KT === 'al' ? 'var(--sf)' : 'transparent',
          fg: KT === 'al' ? 'var(--ink)' : 'var(--sub)',
          go: () =>
            this.setState({
              kit: 'al',
            }),
        },
        {
          n: '정비' + (pg.fixN ? ' ' + pg.fixN : ''),
          on: KT === 'fix',
          bg: KT === 'fix' ? 'var(--sf)' : 'transparent',
          fg: KT === 'fix' ? 'var(--ink)' : 'var(--sub)',
          go: () =>
            this.setState({
              kit: 'fix',
            }),
        },
      );
    (kit as any).cols = kit.tabs.length;
    const tn = sel === nextC && !inNow(sel),
      tOn = !!(this.state.ttOn && sub === 'navi' && (inNow(sel) || tn)),
      tv = {
        on: tOn,
        t: '',
        s: '',
        modes: [],
        opts: [],
        facts: [],
        hs: [],
        bl: [],
        days: [],
        main: '',
        mainGo: () => {},
        no: () => this.ttShut(),
        key: (e) => {
          if (e.key === 'Escape') this.ttShut();
        },
        bg: (e) => {
          if (e.target === e.currentTarget) this.ttShut();
        },
        ref: this.popRef,
      };
    if (tOn) {
      const recM = tn && this.state.tmode === 'rec',
        tb = this.table(sel, recM ? this.state.tw : '', recM ? fill : score),
        meet = [...new Set(tb.l.flatMap((c) => c.ts))].filter((t) => G.includes(t)),
        req = tb.l.filter((c) => c.cat === '전공필수').length,
        sg = (l, v, set) =>
          l.map(([k, n]) => ({
            n,
            on: k === v,
            bg: k === v ? 'var(--sf)' : 'transparent',
            fg: k === v ? 'var(--ink)' : 'var(--sub)',
            go: () => set(k),
          }));
      Object.assign(tv, {
        t: this.ST[sel].f + (recM ? ' 추천 시간표' : ' 시간표'),
        s:
          `${tb.l.length}과목 ${tb.cr}학점` +
          (tb.add.length
            ? `. 점선은 새로 추천하는 ${tb.add.length}과목이에요${tb.rem.length ? `. ${tb.rem.map((c) => c.n).join(', ')} 대신 넣었어요` : ''}`
            : ''),
        modes: tn
          ? sg(
              [
                ['rec', '추천'],
                ['mine', '내가 추가한 것'],
              ],
              this.state.tmode,
              (k) =>
                this.setState({
                  tmode: k,
                }),
            )
          : [],
        opts: [],
        tune: recM ? <TuneBtn app={this} /> : null,
        panel: recM && this.state.toO ? <TunePanel app={this} tb={tb} goal={goal} /> : null,
        facts: recM
          ? [
              {
                k: '졸업',
                v: `전공 ${tb.l.filter((c) => /전공/.test(c.cat)).reduce((q, c) => q + c.cr, 0)}학점${req ? `(필수 ${req}개)` : ''}. 졸업까지 ${Math.max(0, this.RU.need - gotCr)} → ${Math.max(0, this.RU.need - gotCr - tb.cr)}학점`,
              },
              ...(goal
                ? [
                    {
                      k: '목적지',
                      v: meet.length
                        ? names(meet) + josa(names(meet), '을', '를') + ' 해 볼 수 있어요'
                        : '바로 이어지는 일은 없어요',
                    },
                  ]
                : []),
              ...(this.state.toO
                ? []
                : tuneTx(tb, this.state.to || TU0).map((v, i) => ({
                    k: i ? '' : '조정',
                    v,
                  }))),
            ]
          : [],
        main:
          recM && (tb.add.length || tb.l.some((c) => (this.state.tsec || {})[c.n] !== tb.at[c.n]))
            ? tb.add.length
              ? '이 시간표로 추가'
              : '이 시간표로 정하기'
            : '',
        mainGo: () => {
          const at = {
              ...(this.state.tsec || {}),
              ...tb.at,
            },
            out = tb.rem.map((c) => c.n);
          if (tb.add.length) {
            this.edit(
              (r) => {
                r[sel] = [
                  ...r[sel].filter((x) => !out.includes(x.n)),
                  ...tb.add.map((c) => ({
                    n: c.n,
                    did: [],
                  })),
                ];
              },
              this.ST[sel].f +
                (out.length ? ` 수업 ${out.length}개를 바꿨어요` : `에 수업 ${tb.add.length}개를 추가했어요`),
            );
            this.setState({
              tsec: at,
              tmode: 'mine',
            });
            this.pop(tb.add.map((c) => c.n));
          } else {
            this.popEl = null;
            this.setState({
              tsec: at,
              tmode: 'mine',
              ttOn: false,
            });
            this.say('시간표를 정했어요');
          }
        },
        days: [...DAY].map((d) => ({
          d,
        })),
        hs: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((h) => ({
          h,
        })),
        bl: tb.l.map((q) => {
          const t = tb.at[q.n],
            nw = tb.add.includes(q);
          return {
            n: q.n,
            w: HOUR[Math.floor(t / 5)][1],
            i: secInfo(q.n, t),
            tag: nw ? '추천' : '',
            x: (t % 5) * 20,
            y: [0, 4, 7][Math.floor(t / 5)] * 44,
            ...TC(q, nw),
            aria: q.n + ', ' + whenOf(t) + (nw ? ', 추천' : ''),
            go: () => {
              this.popEl = null;
              this.setState({
                ttOn: false,
              });
              this.pickItem(sel, q.n, own.has(q.n));
            },
          };
        }),
      });
    }
    const FS = this.state,
      fnL = FS.fnO ? raw.filter((x) => x.i === this.CU) : [],
      fnG = fnL.filter((x) => x.c.c && GRD[FS.fg[x.n]] !== undefined),
      fnC = fnG.reduce((q, x) => q + x.c.cr, 0),
      fnX = fnL.filter((x) => /^(F|X)$/.test(FS.fg[x.n])),
      fnM = fnX.filter((x) => x.c.cat === '전공필수');
    const fn = {
      on: FS.fnO,
      t: this.ST[this.CU].f + ' 마치기',
      no: () => this.fnShut(),
      key: (e) => {
        if (e.key === 'Escape') this.fnShut();
      },
      bg: (e) => {
        if (e.target === e.currentTarget) this.fnShut();
      },
      ref: this.popRef,
      l: fnL.map((x) => {
        const v = FS.fg[x.n] || '',
          bad = /^(F|X)$/.test(v);
        return {
          n: x.n,
          m: x.c.c ? x.c.cr + '학점' : x.c.pt ? '비교과 ' + x.c.pt + '점' : x.c.cat,
          v,
          al: x.n + (x.c.c ? ' 성적' : ' 했는지'),
          op: x.c.c
            ? [
                ['', '성적 고르기'],
                ...Object.keys(GRD)
                  .filter((q) => q !== 'F')
                  .map((q) => [q, q]),
                ['P', 'P'],
                ['F', '못 들음 (F)'],
              ].map(([q, n]) => ({
                v: q,
                n,
              }))
            : [
                {
                  v: '',
                  n: '했어요',
                },
                {
                  v: 'X',
                  n: '못 했어요',
                },
              ],
          bd: bad ? 'var(--wr)' : 'var(--bd)',
          c: bad ? 'var(--wr)' : 'var(--ink)',
          set: (e) =>
            this.setState({
              fg: {
                ...this.state.fg,
                [x.n]: e.target.value,
              },
            }),
        };
      }),
      none: !fnL.length,
      avg: fnC ? (fnG.reduce((q, x) => q + GRD[FS.fg[x.n]] * x.c.cr, 0) / fnC).toFixed(2) : '-',
      gpa: FS.fgp,
      setG: (e) =>
        this.setState({
          fgp: e.target.value.replace(/[^\d.]/g, '').slice(0, 4),
        }),
      warn: fnX.length
        ? `못 들은 ${fnX.length}개는 계획에서 빠져요` +
          (fnM.length ? `. ${fnM[0].n}${josa(fnM[0].n, '은', '는')} 전공필수라 다음에 다시 추가해야 해요` : '')
        : '',
      go: () => this.fnDone(),
    };
    const SD = FS.sd,
      SR = RULES[SD.ty],
      sset = (o) =>
        this.setState({
          sd: {
            ...this.state.sd,
            ...o,
          },
        }),
      sp = FS.sp,
      sDep = DP.find((q) => q.n === SD.dept),
      free = SD.dept === '상상력인재학부',
      pk = (on) => ({
        on,
        bd: on ? 'var(--rt)' : 'var(--ln)',
        bg: on ? 'var(--rti)' : 'var(--sf)',
      }),
      t1L = !sDep
        ? []
        : free
          ? DEPT.flatMap((q) => q.d)
              .filter((q) => q.n !== '예술학부')
              .flatMap((q) => q.t)
          : sDep.t;
    const st0 = {
      on: sub === 'start',
      s1: sp === 0,
      s2: sp === 1,
      s3: sp === 2,
      no: `${sp + 1} / 3`,
      bars: [0, 1, 2].map((i) => ({
        bg: i <= sp ? 'var(--rt)' : 'var(--ln)',
      })),
      t: ['어떻게 입학했나요?', '어디에서 공부하나요?', '가고 싶은 직업이 있나요?'][sp],
      s: [
        '졸업 기준이 입학 유형에 따라 달라요',
        '트랙은 아직 안 정했어도 괜찮아요',
        '아직 몰라도 출발할 수 있어요',
      ][sp],
      ty: Object.keys(RULES).map((q) => ({
        n: RULES[q].nm,
        d: RULES[q].d,
        ...pk(SD.ty === q),
        go: () =>
          sset({
            ty: q,
            gr:
              q === 'new'
                ? this.state.sd.ty === 'new'
                  ? this.state.sd.gr
                  : 1
                : Math.max(3, this.state.sd.gr),
          }),
      })),
      gr: (SR.tot === 4 ? [3, 4] : [1, 2, 3, 4]).map((q) => ({
        n: q + '학년',
        ...pk(SD.gr === q),
        go: () =>
          sset({
            gr: q,
          }),
      })),
      nm: SD.nm,
      setN: (e) =>
        sset({
          nm: e.target.value.slice(0, 12),
        }),
      dept: SD.dept,
      setD: (e) => {
        const q = DP.find((y) => y.n === e.target.value);
        sset({
          dept: e.target.value,
          t1: q && q.t.length === 1 ? q.t[0] : '',
        });
      },
      dl: DEPT.map((q) => ({
        c: q.c,
        d: q.d.map((y) => ({
          n: y.n,
        })),
      })),
      t1: SD.t1,
      setA: (e) =>
        sset({
          t1: e.target.value,
          ...(e.target.value === this.state.sd.t2
            ? {
                t2: '',
              }
            : {}),
        }),
      l1: t1L
        .filter((q) => q)
        .map((n) => ({
          n,
        })),
      t2: SD.t2,
      setB: (e) =>
        sset({
          t2: e.target.value,
        }),
      l2: DEPT.map((q) => ({
        c: q.c,
        d: q.d
          .flatMap((y) => y.t)
          .filter((y) => y !== SD.t1)
          .map((n) => ({
            n,
          })),
      })),
      noD: !SD.dept,
      tip: !SD.dept
        ? ''
        : free
          ? '상상력인재학부는 모든 단과대에서 고를 수 있어요 (예술학부 제외)'
          : '1트랙은 입학한 학부 안에서, 2트랙은 학교 전체에서 골라요',
      goal: SD.goal,
      gv: SD.goal,
      setJ: (e) =>
        sset({
          goal: e.target.value,
        }),
      un: {
        ...pk(!SD.goal),
        go: () =>
          sset({
            goal: '',
          }),
      },
      js: Object.keys(J).map((n) => ({
        n,
      })),
      jd: SD.goal ? JD[SD.goal] : '',
      back: sp ? '이전' : '',
      goB: () =>
        this.setState({
          sp: sp - 1,
        }),
      next: sp < 2 ? '다음' : '시작하기',
      off: sp === 1 && !SD.dept,
      goN: () =>
        sp < 2
          ? this.setState({
              sp: sp + 1,
            })
          : this.stDone(),
      skip: () =>
        this.setState({
          sub: 'info',
        }),
    };
    const rn = FS.rv,
      rin = FS.room.includes(rn),
      rb = ROOM[rn] || 0,
      rl = (TALK[rn] || [])
        .map(([w, t, d], i) => ({
          w,
          t,
          d,
          id: rn + i,
        }))
        .filter((q) => !FS.rhid.includes(q.id)),
      rmy = FS.rmsg[rn] || [],
      rw = [...new Set((TALK[rn] || []).map((q) => q[0]))];
    const rv = {
      on: !!rn && sub === 'navi',
      n: rn,
      s: rin
        ? `나까지 ${rb + 1}명. 학기가 끝나면 방도 닫혀요`
        : rb
          ? `지금 ${rb}명이 있어요. 5명까지 들어올 수 있어요`
          : '아직 아무도 없어요. 5명까지 들어올 수 있어요',
      inn: rin,
      out: !!rn && !rin,
      no: () => this.rvShut(),
      key: (e) => {
        if (e.key === 'Escape') this.rvShut();
      },
      bg: (e) => {
        if (e.target === e.currentTarget) this.rvShut();
      },
      ref: this.popRef,
      box: (e) => {
        this.rvB = e;
        this.rvE(e);
      },
      l: [
        ...rl.map((q) => ({
          w: q.w,
          t: q.t,
          d: q.d,
          al: 'flex-start',
          bg: 'var(--soft)',
          fg: 'var(--ink)',
          rp: true,
          aria: q.w + '의 글 신고하기',
          go: () => {
            const old = this.state.rhid;
            this.setState({
              rhid: [...old, q.id],
            });
            this.say('신고했어요. 이 글은 이제 안 보여요', () =>
              this.setState({
                rhid: old,
                toast: '',
                prev: null,
              }),
            );
          },
        })),
        ...rmy.map((t) => ({
          w: '',
          t,
          d: '방금',
          al: 'flex-end',
          bg: 'var(--rt)',
          fg: 'var(--on)',
          rp: false,
        })),
      ],
      none: rin && !rl.length && !rmy.length,
      qs:
        rin && !rmy.length
          ? RVQ.map((n) => ({
              n,
              go: () =>
                this.setState({
                  rt: n,
                }),
            }))
          : [],
      v: FS.rt,
      set: (e) =>
        this.setState({
          rt: e.target.value.slice(0, 200),
        }),
      ent: (e) => {
        if (e.key === 'Enter' && !(e.nativeEvent ? e.nativeEvent.isComposing : e.isComposing)) this.rvSend();
      },
      off: !FS.rt.trim(),
      send: () => this.rvSend(),
      join: rb ? '수업방 들어가기' : '수업방 열기',
      jGo: () =>
        this.setState({
          room: [...this.state.room, rn],
        }),
      leave: () => {
        const old = this.state.room;
        this.rvShut();
        this.setState({
          room: old.filter((q) => q !== rn),
        });
        this.say('수업방에서 나왔어요', () =>
          this.setState({
            room: old,
            toast: '',
            prev: null,
          }),
        );
      },
    };
    const lw = {
      on: !!this.state.lvO && sub === 'navi',
      no: () => this.lvShut(),
      key: (e) => {
        if (e.key === 'Escape') this.lvShut();
      },
      bg: (e) => {
        if (e.target === e.currentTarget) this.lvShut();
      },
      ref: this.popRef,
      at: [],
      len: [],
      chg: [],
      ok: '',
    };
    if (lw.on) {
      const li = this.state.lvI,
        ln = this.state.lvN,
        s0 = this.state,
        f = putLv(rows, s0.lv, li, ln),
        nw = semOf(f.lv, this.CU, this.RU.tot === 4 ? 4 : 0, this.RU.tot),
        full = s0.lv.length + ln > 4,
        n2 = f.rows.flatMap((r, i) =>
          r.filter(
            (x) => C[x.n].c && i > this.nowI && C[x.n].term && nw.st[i].term && C[x.n].term !== nw.st[i].term,
          ),
        ).length,
        pl = (on) => ({
          on,
          bg: on ? 'var(--ink)' : 'var(--sf)',
          fg: on ? 'var(--on)' : 'var(--ink)',
          bd: on ? 'var(--ink)' : 'var(--bd)',
        });
      Object.assign(lw, {
        at: this.ST.map((v, i) => ({
          v,
          i,
        }))
          .filter(({ v, i }: any) => i > this.nowI && !v.vac)
          .map(({ v, i }: any) => ({
            n: v.cal,
            ...pl(i === li),
            go: () =>
              this.setState({
                lvI: i,
              }),
          })),
        len: [
          [1, '한 학기'],
          [2, '1년'],
        ].map(([q, n]) => ({
          n,
          ...pl(q === ln),
          go: () =>
            this.setState({
              lvN: q,
            }),
        })),
        chg: [
          {
            k: this.ST[li].f,
            a: this.ST[li].cal,
            b: nw.st[li + 2 * ln].cal,
          },
          {
            k: '졸업',
            a: this.line0.end,
            b: nw.end,
          },
        ],
        warn: full
          ? '일반 휴학은 4학기까지 넣을 수 있어요. 군 휴학은 여기서 다루지 않아요'
          : n2
            ? `한 학기에만 열리는 수업 ${n2}개는 시기가 안 맞게 돼요. 넣은 뒤 ‘경로 이탈’에서 한 번에 옮길 수 있어요`
            : '',
        off: full,
        go: () => !full && this.lvPut(),
        ok: '휴학 넣기',
      });
    }
    const mkD = (o, s) =>
        Object.keys(o).flatMap((k) =>
          [...Array(o[k])].map((_, i) => ({
            k,
            n: s + k + i,
            a: 1,
          })),
        ),
      crew =
        sub === 'many'
          ? CREW.map(([n, y, f, h, sh], i) => {
              const a = {};
              KS.forEach((k) => {
                a[k] = (f[k] || 0) + (h[k] || 0);
              });
              return {
                n,
                y,
                t: nameOf(a),
                b: flat(
                  i
                    ? butterfly(mkD(f, n), mkD(h, n + 'h'), {
                        dk,
                        s: 1.2,
                        sh,
                      })
                    : butterfly(DF, DH, {
                        dk,
                        s: 1.2,
                        sh: shp,
                      }),
                  n,
                ),
                cs: kOf6(a)
                  .slice(0, 3)
                  .map((k) => ({
                    n: GRP[k] + ' ' + a[k],
                    bg: dk ? DT[k] : T[k][3],
                    fg: T[k][dk ? 4 : 2],
                  })),
              };
            })
          : [];
    const mini = flat(
      butterfly(
        [
          ...seedD(sd9, sdA),
          ...dropl(
            rec.filter((x) => x.c.c),
            (x) => x.did,
            1,
          ),
        ],
        [
          ...seedD(sd9, sdA, 'h'),
          ...dropl(
            rec.filter((x) => !x.c.c),
            (x) => x.did,
            1,
          ),
        ],
        {
          s: 0.39,
          sh: shp,
        },
      ),
      'pin',
    );
    const menu = MENU.map(([k, n, p, subs]) => {
      const cur = sec === k,
        solo = subs.length < 2,
        open = !solo && (cur || so.includes(k));
      return {
        k,
        n,
        p,
        open,
        sh: sheet === k,
        rot: open ? 180 : 0,
        // 휴대폰의 ☰ 메뉴에서는 모든 묶음을 펼쳐 둔다
        rows: open || mobOn() ? '1fr' : '0fr',
        inert: open || mobOn() ? undefined : true,
        tb: (sheet ? sheet === k : cur) ? 'var(--rti)' : 'transparent',
        tf: (sheet ? sheet === k : cur) ? 'var(--rt)' : 'var(--ink)',
        bg: open || (solo && cur) ? 'var(--soft)' : 'transparent',
        fg: cur ? 'var(--rt)' : 'var(--ink)',
        hov: () => this.sideHov(k),
        solo,
        exp: solo ? undefined : open,
        go: () => {
          if (solo) this.visit(subs[0][0]);
          else if (!open)
            this.setState({
              so: [...so, k],
            });
          else if (!cur) (this.visit as any)(subs[0][0], subs[0][1]);
        },
        tap: () =>
          solo || mobOn()
            ? this.visit(subs[0][0])
            : this.setState({
                sheet: sheet === k ? '' : k,
              }),
        subs: solo
          ? []
          : (subs as any).map(([q, m, i]) => {
              const c = q === at;
              return {
                n: m,
                p: i,
                cur: c ? 'page' : undefined,
                bg: c ? 'var(--rti)' : 'transparent',
                fg: c ? 'var(--rt)' : 'var(--sub)',
                fw: c ? 750 : 600,
                go: () => (this.visit as any)(q, m),
              };
            }),
      };
    });
    return {
      menu,
      sheet: menu.find((m) => m.k === sheet) || null,
      sideOut: () => {
        clearTimeout(this.sh);
        this.sh = setTimeout(
          () =>
            this.setState({
              so: [],
            }),
          280,
        );
      },
      sideIn: () => clearTimeout(this.sh),
      goHome: () => this.visit('navi'),
      planRef: this.planRef,
      naviRef: this.naviRef,
      downGo: () => this.goPlan(),
      upGo: () => this.goMap(),
      semL: this.ST[sel].f,
      way,
      setWay: (e) =>
        this.setState({
          way: e.target.value,
        }),
      dlgRef: this.popRef,
      homeD: sub === 'navi' ? 'flex' : 'none',
      altGo: () => this.visit('bmap'),
      ifGo: () => this.ifOpen(),
      shape,
      kit,
      tv,
      lw,
      fn,
      rv,
      st0,
      lvOpen: () => this.lvOpen(),
      pg,
      pop,
      bfOn: isB,
      manyOn: sub === 'many',
      crew,
      bfy,
      mini,
      edf: EDF,
      edh: EDH,
      body: BODY,
      ant: ANT,
      root:
        'ss' +
        (dk ? ' dk' : '') +
        (phone ? ' phone' : '') +
        (sub === 'start' ? ' sto' : '') +
        mobCls(this.state),
      frame: phone ? 'width: 390px; height: 844px; overflow: hidden;' : 'min-height: 100%;',
      fix: phone ? 'absolute' : 'fixed',
      ground: dk ? '#071331' : '#FFFFFF',
      mapRef: this.mapRef,
      infRef: this.infRef,
      cvRef: this.cvRef,
      stRef: this.stRef,
      goal,
      hasGoal: !!goal,
      jobs: Object.keys(J),
      blds: hit.sort((a, b) => a.d - b.d),
      pins: pins.filter((q) => q.only),
      stops: this.offBf(stops),
      cards,
      dial,
      meGo: () => {
        if (!this.moved)
          this.setState({
            view: 'me',
            item: '',
            light: '',
            card: false,
          });
      },
      nowL: this.ST[this.nowI].f,
      meN: this.state.nm,
      meS: this.state.nm === '김지우' ? '예시 학생' : this.RU.nm,
      phs: [
        ['pre', '개강 전 방학'],
        ['in', '학기 중'],
        ['end', '학기 끝'],
      ].map(([k, n]) => ({
        n,
        on: k === PHN,
        bg: k === PHN ? 'var(--soft)' : 'transparent',
        fg: k === PHN ? 'var(--ink)' : 'var(--sub)',
        go: () => this.setPh(k),
      })),
      ttGo: () => {
        this.popBack = document.activeElement;
        this.gate(this.state.sel, () =>
          this.setState({
            ttOn: true,
            tmode: 'rec',
          }),
        );
      },
      pn: {
        whyA: pn.why || '',
        factsA: pn.facts || [],
        acts: [],
        acts2: [],
        act2T: '',
        op: '',
        room: '',
        miss: '',
        facts: [],
        opts: [],
        tl: [],
        alt: '',
        bk: '',
        tags: [],
        chips: [],
        jobs: [],
        six: [],
        to: [],
        mbg: vw === 'dest' ? 'var(--sf)' : 'var(--rt)',
        mfg: vw === 'dest' ? 'var(--ink)' : 'var(--on)',
        mbd: vw === 'dest' ? 'var(--bd)' : 'var(--ink)',
        ...pn,
      },
      me: {
        x: mp[0],
        y: mp[1],
        k: top ? T[top][dk ? 4 : 1] : '#8A93B8',
      },
      dest: (this.dst9 = {
        x:
          MW < 600 && !fp && (dp[0] > MW + 20 || dp[0] < -900)
            ? MW - 150
            : dp[0] < -900
              ? (this.lk || 0) > 0.3
                ? 96
                : MW - (MW < 600 ? 150 : 190)
              : Math.max(84, Math.min(MW - (dp[1] < 370 ? 190 : 84), dp[0])),
        y:
          MW < 600 && !fp && (dp[0] > MW + 20 || dp[0] < -900)
            ? 134
            : Math.max(
                MW < 600
                  ? fp
                    ? 150
                    : 128
                  : fp
                    ? 76 + Math.max(0, Math.min(1, (430 - (dp[0] < -900 ? 999 : dp[0])) / 100)) * 110
                    : dp[0] < 420
                      ? 268
                      : 116,
                Math.min(MH - (this.ph9 ? 220 : 24), dp[1]),
              ),
        k:
          (this.lk || 0) > 0.3 && dp[0] < 0
            ? '← 목적지 방향'
            : dp[0] > MW + 20 || dp[0] < -900
              ? '목적지 방향 →'
              : near9 > 0.3
                ? '목적지'
                : '',
        fs: Math.round(14 + 6 * near9),
        // 올리거나 포커스하면 직업 설명과 하는 일 4가지
        tip: goal
          ? {
              d: JD[goal] || '',
              ts: G.map((t) => ({ n: W[t][1], on: !lastNeed.includes(t) })),
            }
          : null,
        hov: () => !this.state.dtip && this.setState({ dtip: true }),
        out: () => this.state.dtip && this.setState({ dtip: false }),
        go: () => {
          if (!this.moved)
            this.setState({
              view: 'dest',
              item: '',
              light: '',
              card: false,
            });
        },
      }),
      flip: () =>
        this.setState({
          dark: !dk,
        }),
      flipL: dk ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기',
      flipI: dk
        ? 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M5.600 18.400l1.100-1.100M17.300 6.700l1.100-1.100'
        : 'M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z',
      setGoal: (e) => {
        const v = e.target.value;
        if (v && v !== goal) return this.popOpen(v);
        if (v) return;
        this.setState({
          goal: v,
          item: '',
          light: '',
          view: '',
          card: false,
        });
        this.say('목적지를 비움. 경험한 일로 불빛을 켬');
      },
      ways: [
        ['best', '골고루'],
        ['class', '수업 위주'],
        ['act', '활동 위주'],
      ].map(([v, n]) => ({
        v,
        n,
      })),
      ctl: (fp
        ? [
            [
              '정면 보기',
              'M12 5.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M12 3v5M12 16v5M3 12h5M16 12h5',
              () => {
                this.cam.px = 0;
                this.lookTo(0);
                if (sel !== this.nowI)
                  this.setState({
                    sel: this.nowI,
                    item: '',
                  });
                else this.forceUpdate();
              },
            ],
          ]
        : [
            [
              '크게 보기',
              'M5 12h14M12 5v14',
              () =>
                this.zoomTo(this.cam.k * 1.3),
            ],
            [
              '작게 보기',
              'M5 12h14',
              () =>
                this.zoomTo(this.cam.k / 1.3),
            ],
            [
              '왼쪽으로 돌리기',
              'M4 5v5h5M4.500 10a8 8 0 1 1-.5 4',
              () =>
                this.fly({
                  yaw: this.cam.yaw + 0.3,
                }),
            ],
            [
              '오른쪽으로 돌리기',
              'M20 5v5h-5M19.500 10a8 8 0 1 0 .5 4',
              () =>
                this.fly({
                  yaw: this.cam.yaw - 0.3,
                }),
            ],
            [
              '지금 여기로',
              'M12 5.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M12 3v5M12 16v5M3 12h5M16 12h5',
              () => {
                this.setState({
                  sel: this.nowI,
                  item: '',
                  light: '',
                  view: '',
                  card: false,
                });
                this.fly({
                  x: this.aim(this.nowI),
                  px: 0,
                  py: 0,
                  yaw: 0.44,
                  k: this.k0(),
                });
              },
            ],
          ]
      ).map(([n, p, go]) => ({
        n,
        p,
        go,
      })),
      // 휴대폰: 한 손가락으로 지도를 상하좌우로 옮기고, 두 손가락으로 벌리거나 모아 크기를 바꾼다
      pd: (e) => {
        const tp = (this.tp = this.tp || new Map());
        if (e.pointerType === 'touch') tp.set(e.pointerId, [e.clientX, e.clientY]);
        if (tp.size === 2) {
          const [a, b] = [...tp.values()];
          this.pz = [
            Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
            this.cam.k,
            this.cam.px,
            this.cam.py,
            (a[0] + b[0]) / 2,
            (a[1] + b[1]) / 2,
          ];
          this.dn = null;
          this.moved = true;
          return;
        }
        this.dn = [e.clientX, e.clientY, this.cam.px, this.cam.py];
        this.moved = false;
      },
      pm: (e) => {
        const tp = this.tp;
        if (tp && tp.has(e.pointerId)) tp.set(e.pointerId, [e.clientX, e.clientY]);
        if (this.pz && tp && tp.size === 2) {
          const [a, b] = [...tp.values()];
          cancelAnimationFrame(this.raf);
          const [d0, k0, px0, py0, mx0, my0] = this.pz,
            k1 = Math.max(0.34, Math.min(1.7, (k0 * Math.hypot(a[0] - b[0], a[1] - b[1])) / d0)),
            r = k1 / k0,
            R = this.map ? this.map.getBoundingClientRect() : { left: 0, top: 0, width: 1, height: 1 },
            z = (this.map && R.width / this.map.clientWidth) || 1,
            VH = this.state.H * (this.state.goal ? 1 : 0.887),
            cx = this.state.W / 2,
            cy = VH * (this.ph9 ? 0.43 : 0.53),
            // 손가락 사이에 있던 곳이 손가락을 따라오게: 처음 가운데와 지금 가운데를 지도 안 좌표로
            ax = (mx0 - R.left) / z,
            ay = (my0 - R.top) / z,
            bx = ((a[0] + b[0]) / 2 - R.left) / z,
            by = ((a[1] + b[1]) / 2 - R.top) / z;
          this.cam.k = k1;
          this.panTo(bx - cx - (ax - cx - px0) * r, by - cy - (ay - cy - py0) * r);
          this.forceUpdate();
          return;
        }
        if (!this.dn) return;
        const z = (this.map && this.map.getBoundingClientRect().width / this.map.clientWidth) || 1,
          a = (e.clientX - this.dn[0]) / z,
          b = (e.clientY - this.dn[1]) / z;
        if (!this.moved && Math.hypot(a, b) < 5) return;
        this.moved = true;
        cancelAnimationFrame(this.raf);
        this.panTo(this.dn[2] + a, this.dn[3] + (e.pointerType === 'touch' && !mobOn() ? 0 : b));
        this.forceUpdate();
      },
      pu: (e) => {
        if (this.tp) this.tp.delete(e.pointerId);
        if (this.pz) {
          if (!this.tp || this.tp.size < 2) this.pz = null;
          this.dn = null;
          return;
        }
        const tap = this.dn && !this.moved && e.type === 'pointerup' && e.target === this.cv;
        this.dn = null;
        if (tap) this.tapZone(e);
      },
      eta: [
        goal
          ? {
              k: '하는 일',
              v: `4개 중 ${4 - lastNeed.length}개 경험함`,
              a: goal + '가 하는 일 보기',
              go: () =>
                this.setState({
                  view: 'dest',
                  item: '',
                  light: '',
                  card: false,
                }),
            }
          : {
              k: '경험한 유형',
              v: `6개 중 ${seen}개`,
              a: '나비 보기',
              go: () => this.visit('bmap'),
            },
        {
          k: '졸업까지',
          v: Math.max(0, this.RU.need - got) + '학점',
          a: '졸업 계산 보기',
          go: () => this.visit('grad'),
        },
        {
          k: '도착',
          v: this.line0.end,
          a: '전체 계획 보기',
          go: () => this.openOver(),
        },
      ],
      note: this.freshN(G),
      hov: (e) => {
        if (!this.drag) this.zone(e);
      },
      stop: () => {
        const g = this.drag;
        if (!g) return this.roll(0);
        if (!g.on) {
          this.drag = null;
          return;
        }
        let cap = false;
        try {
          cap = this.stage.hasPointerCapture(g.id);
        } catch (err) {}
        if (!cap) this.dragOff();
      },
      cdD: (e) => this.dragOn(e),
      cdM: (e) => {
        this.dragMove(e);
      },
      cdU: () => this.dragOff(),
      mkRef: this.mkRef,
      dov: (e) => this.zone(e, 1),
      canL: sel > 0,
      canR: this.cs < this.LZ,
      done: this.state.dn && {
        ...this.state.dn,
        cs: this.cs,
        l: Object.keys(this.state.dn.at).map((i) => ({
          i: +i,
          n: this.ST[i]
            ? this.ST[i].vac && !this.ST[i].lv
              ? this.ST[i].f.replace('방학', '')
              : this.ST[i].fold
            : '',
          c: this.state.dn.at[i].length,
          go: () => this.go(+i),
        })),
        see: (i) =>
          this.setState((s) =>
            s.dn && !(s.dn.seen || []).includes(i)
              ? {
                  dn: {
                    ...s.dn,
                    seen: [...(s.dn.seen || []), i],
                  },
                }
              : null,
          ),
        seen: this.state.dn.seen || [],
        no: () =>
          this.setState({
            dn: null,
          }),
      },
      after: {
        on: this.cs > this.L,
        end: this.line0.end,
        goal,
        af: this.state.af,
        set: (i, t) =>
          this.setState({
            af: this.state.af.map((q, j) => (j === i ? t : q)),
          }),
        go: () => {
          if (!this.dragged) this.go(this.LZ);
        },
      },
      ovRef: (e) => {
        this.ovE = e;
      },
      ovO: !!this.state.ovO,
      ovGo: () => (this.state.ovO ? this.shutOver() : this.openOver()),
      app9: this,
      dk9: dk,
      prevC: () => this.go(this.cs - 1),
      nextC: () => this.go(this.cs + 1),
      keys: (e) => {
        if (e.key === 'ArrowRight') this.go(sel + 1);
        if (e.key === 'ArrowLeft') this.go(sel - 1);
      },
      dlg: dlg !== null,
      close: () => this.shut(),
      esc: (e) => {
        if (e.key === 'Escape') this.shut();
      },
      mcRef: this.mcRef,
      dl,
      setQ: (e) =>
        this.setState({
          q: e.target.value,
        }),
      tp,
      back: () =>
        this.setState({
          card: false,
        }),
      toast,
      toastD: toast ? 'flex' : 'none',
      toastC: kOn ? 'tk' : '',
      canUndo: !!prev,
      undo: () =>
        typeof prev === 'function'
          ? prev()
          : this.setState({
              rows: prev,
              toast: '',
              prev: null,
            }),
    };
  }
  render() {
    return <View v={this.renderVals()} />;
  }
}
