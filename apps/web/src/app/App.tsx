import { AskBox } from '../components/Ask';
import { Login, isOut, setOut } from '../features/login/Login';
import { TU0 } from '../features/plan/Tune';
import { START, Start } from '../features/start/Start';
import { folioFile } from '../lib/save';
import { C, backC, putC } from '../mock/data';
import { KEEP, load, save } from '../store/storage';
import { useAppStore } from '../store/useAppStore';
import { AppCore } from './AppCore';
import { NAME, SLUG, VIEW } from './pages';

interface AppProps {
  /** 지금 주소. 첫 화면은 빈 글 */
  slug: string;
  go: (slug: string) => void;
}

export class App extends AppCore {
  declare props: Readonly<AppProps>;
  constructor(p: AppProps) {
    super(p);
    Object.assign(this.state, {
      lgn: false,
      prof: null,
      nrd: [],
      nst: [],
      cmpO: false,
      mnO: false,
      mnt: {},
      men: [],
      rmm: {},
      rmp: {},
      rmh: [],
      rmv: [],
      rmj: [],
      to: TU0,
      toO: false,
      tsec: {},
      dskip: [],
      didO: null,
      gok: [],
      gsk: -1,
      cf: null,
      prf: null,
      frp: [],
      fmt: {},
      dms: {},
      dmu: {},
      dmt: '',
      fcur: '',
      ifU: 0,
      obM: 0,
      ntX: false,
      mt: {},
      mo: {},
      hk: '',
      fp: false,
      ntS: [],
      ntF: '',
      bk: null,
      sid: '',
      rm: '',
      ifs: [],
      ifd: null,
      rq: {},
      rqO: '',
    });
    this.first = Object.fromEntries(KEEP.map((k) => [k, this.state[k]]));
    const old = load();
    Object.assign(this.state, old || {});
    this.fresh = !old;
    const v = VIEW[p.slug];
    if (v && v !== 'plan' && v !== 'folio') this.state.sub = v;
    if (v === 'plan' || v === 'folio') this.state.at = 'plan';
    if (v === 'folio') this.state.ovO = true;
    if (!old && !v) this.state.sub = 'start'; // 처음 온 학생은 진로 질문부터
    this.state.lgn = isOut() || (!old && !v) || p.slug === 'login';
    if (this.state.lgn) {
      this.state.sub = 'start';
      this.state.at = '';
      this.state.ovO = false;
    }
    this.slug = this.state.lgn ? 'login' : v === 'folio' ? 'plan' : v ? p.slug : 'map';
    this.cam.x = this.aim(this.state.sel);
    this.state.mpg = v === 'plan' ? 'plan' : v === 'folio' ? 'rec' : 'map';
    useAppStore.setState(this.state, true);
  }
  // 상태의 원본은 zustand 저장소다. 여기서 바꾸면 저장소도 같이 바뀐다
  setState(u: any, done?: () => void) {
    const next = typeof u === 'function' ? u(useAppStore.getState(), this.props) : u;
    if (!next) return;
    this.own = true;
    useAppStore.setState(next);
    this.own = false;
    super.setState(next, done);
  }
  componentDidMount() {
    super.componentDidMount();
    if (this.state.lgn && this.props.slug !== 'login') this.props.go('login');
    // 새 컴포넌트가 저장소를 바꾸면 이 화면도 따라간다
    this.unsub = useAppStore.subscribe((st) => {
      if (!this.own) super.setState(st);
    });
    this.onKey = (e) => {
      if (e.key === 'Escape' && this.state.sheet)
        this.setState({
          sheet: '',
        });
    };
    addEventListener('keydown', this.onKey);
    if (window.claude?.use)
      window.claude.use('downloads').then(
        (d) => {
          this.dl = d;
        },
        () => {},
      );
    if (this.props.slug === 'record' && !this.state.lgn) {
      this.slug = 'record';
      this.openOver();
      setTimeout(() => this.glide(this.ovE, 1), 500);
    }
    (this.state.frp || []).forEach((q) => this.frWait(q.n));
    this.look();
  }
  // 주소가 바뀌었을 때. 뒤로 가기도 여기로 온다
  onSlug(s: string) {
    const v = VIEW[s];
    if (isOut() && s !== 'login') {
      this.slug = 'login';
      return this.props.go('login');
    }
    if (s === 'login') {
      if (!this.state.lgn) this.goLogin();
      return;
    }
    if (this.state.lgn) this.setState({ lgn: false });
    if (!v || s === this.slug) return;
    this.slug = s;
    if (v === 'plan') this.goPlan();
    else this.visit(v);
  }
  componentDidUpdate(a, was) {
    super.componentDidUpdate(a, was);
    if (a.slug !== this.props.slug) this.onSlug(this.props.slug || 'map');
    if (this.state.dlg !== null && this.away()) this.drawMini(); // 지도가 화면 밖이어도 담기 창의 미리보기는 그린다
    if (was.sub !== this.state.sub && !this.state.lgn && !(this.state.sub === 'navi' && this.slug === 'plan'))
      this.at2(SLUG[this.state.sub]);
    if (KEEP.some((k) => was[k] !== this.state[k])) {
      clearTimeout(this.sv);
      this.sv = setTimeout(() => this.store(), 200);
    }
    this.look();
  }
  componentWillUnmount() {
    super.componentWillUnmount();
    this.unsub();
    removeEventListener('keydown', this.onKey);
  }
  // 시작하기를 마치면 로드맵을 학기 계획에 옮겨 담는다
  stFinish(d, r, c) {
    const s = this.state,
      was = Object.fromEntries(KEEP.map((k) => [k, s[k]])),
      nm = d.nm.trim() || '나',
      shut = {
        item: '',
        view: '',
        light: '',
        card: false,
        bj: '',
        bc: '',
        kit: '',
        dlg: null,
      };
    r.rows.flat().forEach((x) => {
      if (x.ph || x.imp) putC(x);
    });
    this.fresh = false;
    this.lg9 = false;
    this.pos = r.cu;
    this.setState({
      // 지난 학기는 내가 들은 것, 그 뒤는 시작하기에서 자동으로 깔아 준 코스(au). 코스 안내가 이유를 풀어 준다
      rows: r.rows.map((l, i) =>
        l.map((x) => ({
          n: x.n,
          did: x.did || [],
          ...(i > r.c0 ? { au: 1 } : {}),
        })),
      ),
      cu: r.cu,
      gr: (d.sem >> 1) + 1,
      ut: d.ut,
      nm,
      dept: d.dept,
      // '아직 안 정함'을 고르면 트랙 칸은 비우고, 코스를 깔 때 쓴 길은 trTry에 남겨 안내에 쓴다
      tr1: c.un ? '' : c.t1,
      tr2: c.un ? '' : c.t2,
      trTry: c.un ? [c.t1, c.t2].filter(Boolean) : null,
      reg: d.reg !== false,
      // 복학생이면 시작하자마자 복학 안내를 먼저 보여 준다
      bk9: d.back ? { on: 1, yr: d.byr || 0, last: d.blast || 0 } : null,
      bkO: !!d.back,
      goal: d.job,
      lv: [],
      asg: r.asg,
      pf: {
        'me|name': nm,
        'me|maj': '한성대학교 ' + (c.un ? d.dept : [c.t1, c.t2].filter(Boolean).join(', ')),
      },
      prs: [],
      asks: [],
      grd: d.imp ? Object.fromEntries(d.imp.filter((q) => q.g).map((q) => [q.n, q.g])) : {},
      gpa: d.imp ? d.gpa || '' : '',
      af: ['', '', ''],
      inc:
        d.ut === 'gen'
          ? d.inc
          : {
              m: 0,
              must: 0,
              pick: 0,
            },
      ph: 'in',
      // 자동으로 깔린 코스가 무엇이고 왜 거기 있는지 바로 보여 준다
      cgO: r.rows.some((l, i) => i > r.c0 && l.length) ? 0 : null,
      sel: r.cu,
      till: r.cu,
      okA: [],
      room: [],
      p1: false,
      p2: false,
      prof: {
        ...d,
        step: 0,
        pi: 0,
        ret: false,
      },
      ...shut,
    });
    try {
      localStorage.removeItem(START);
    } catch (e) {
      /* 넘어간다 */
    }
    this.visit('navi');
    setTimeout(() => {
      scrollTo(0, 0);
      this.cam.x = this.aim(r.cu);
      this.forceUpdate();
      this.ease(r.cu);
    }, 80);
    if (innerWidth > 760 || this.state.obM)
      this.say('로드맵을 학기 계획에 담았어요', () => {
        if (!(was.prof && was.prof.imp)) backC();
        this.pos = was.sel;
        this.setState({
          ...was,
          ...shut,
          cgO: null,
          sub: 'navi',
          toast: '',
          prev: null,
        });
      });
  }
  // 로그아웃해도 기록은 지우지 않는다. 다시 들어오면 이어서 본다
  logOut() {
    this.ask({
      t: '로그아웃할까요?',
      d: '계획과 기록은 이 브라우저에 그대로 남아 있어요',
      ok: '로그아웃',
      calm: 1,
      go: () => {
        clearTimeout(this.sv);
        this.store();
        setOut(true);
        this.goLogin();
      },
    });
  }
  goLogin() {
    this.popEl = null;
    this.setState({
      lgn: true,
      sub: 'start',
      item: '',
      view: '',
      light: '',
      card: false,
      kit: '',
      bj: '',
      dlg: null,
      sheet: '',
      toast: '',
      dn: null,
      bk: null,
      ovO: false,
      fp: false,
    });
    this.at2('login');
    scrollTo(0, 0);
  }
  logIn(k) {
    if (k === 'new') {
      setOut(false);
      this.lg9 = true;
      if (!this.fresh) {
        try {
          localStorage.removeItem(START);
        } catch (e) {
          /* 넘어간다 */
        }
      }
      this.setState({
        lgn: false,
        sub: 'start',
      });
      return this.at2('start');
    }
    setOut(false);
    this.lg9 = false;
    if (k === 'demo') {
      this.fresh = false;
      this.store();
    }
    this.setState({
      lgn: false,
    });
    this.visit('navi');
    setTimeout(() => {
      scrollTo(0, 0);
      this.cam.x = this.aim(this.state.sel);
      this.forceUpdate();
    }, 60);
  }
  stSkip() {
    if (this.lg9 && !this.fresh) {
      this.lg9 = false;
      setOut(true);
      return this.goLogin();
    }
    if (this.fresh) {
      this.fresh = false;
      this.store();
      this.visit('navi');
      setTimeout(() => scrollTo(0, 0), 60);
    } else this.visit(this.state.prof ? 'info' : 'navi');
  }
  render() {
    const on = this.state.sub === 'start',
      dk = !!this.state.dark;
    return (
      <>
        <div
          key="v"
          style={
            on
              ? {
                  display: 'none',
                }
              : undefined
          }
        >
          {super.render()}
        </div>
        {on && this.state.lgn && <Login key="l" app={this} />}
        {on && !this.state.lgn && (
          <Start
            key="s"
            dk={dk}
            has={!this.fresh}
            prof={this.lg9 ? null : this.state.prof}
            done={(d, r, c) =>
              this.fresh
                ? this.stFinish(d, r, c)
                : this.ask({
                    t: '새 로드맵으로 바꿀까요?',
                    d: '지금 계획과 적어 둔 기록이 새 로드맵으로 바뀌어요',
                    ok: '바꾸기',
                    go: () => this.stFinish(d, r, c),
                  })
            }
            skip={() => this.stSkip()}
          />
        )}
        {this.state.cf && <AskBox key="c" app={this} />}
      </>
    );
  }
  goPlan() {
    this.at2('plan');
    super.goPlan();
  }
  goMap() {
    this.at2('map');
    super.goMap();
  }
  at2(s) {
    if (!s || s === this.slug) return;
    this.slug = s;
    this.props.go(s);
  }
  look() {
    const dk = !!this.state.dark;
    document.documentElement.classList.toggle('night', dk);
    document.title = (NAME[this.slug] || '') + ' | 상상나비게이션';
  }
  store() {
    save(this.state);
  }
  resetDemo() {
    const keep = Object.fromEntries(KEEP.map((k) => [k, this.state[k]])),
      put = (s) => {
        this.pos = s.sel;
        this.setState({
          ...s,
          dark: this.state.dark,
          item: '',
          view: '',
          light: '',
          card: false,
          toast: '',
          prev: null,
        });
      };
    backC();
    put(this.first);
    this.say('처음 예시로 되돌렸어요', () => put(keep));
  }
  async saveFolio(kind) {
    if (this.saving) return;
    this.saving = true;
    this.say('파일을 만드는 중이에요');
    try {
      await this.saveFile(await folioFile(kind));
    } catch (e) {
      this.say('저장하지 못했어요. 다시 눌러 주세요');
    } finally {
      this.saving = false;
    }
  }
  async saveFile(f) {
    if (window.claude?.use) {
      if (!this.dl) return this.say('여기서는 파일을 저장할 수 없어요. 글이나 코드로 복사해 주세요');
      await this.dl.save(f);
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f.data);
      a.download = f.filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 9000);
    }
    this.say('저장했어요');
  }
}
