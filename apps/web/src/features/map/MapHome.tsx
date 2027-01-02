import * as React from 'react';
import { C, CJ, josa } from '../../mock/data';
import { NTC } from '../../mock/notices';
import { MobHud } from '../mobile/Mobile';
import { tgI } from '../together/Together';
import { noticeOf } from '../track/Board';
import { BF9, CAP9, CTC, RZ, cityOf, mix, rnd } from '@sangsang/ui';

// ===== 지도 위 안내판 =====
export const HD = {
  pin: 'M12 21c4-4.500 6.500-8 6.500-11a6.500 6.500 0 1 0-13 0c0 3 2.500 6.500 6.500 11zM12 12.300a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600',
};
export const MapHelp = ({ no, fp }: any) => {
  const box = React.useRef(null);
  React.useEffect(() => {
    const k = (e) => e.key === 'Escape' && no(),
      c = (e) => {
        if (box.current && !box.current.parentElement.contains(e.target)) no();
      };
    addEventListener('keydown', k);
    addEventListener('pointerdown', c, true);
    return () => {
      removeEventListener('keydown', k);
      removeEventListener('pointerdown', c, true);
    };
  }, []);
  const sw = (st, t) => (
    <li key={t}>
      <i style={st} />
      {t}
    </li>
  );
  return (
    <div ref={box} className="hd-hp" role="region" aria-label="지도 읽는 법">
      <b>지도 읽는 법</b>
      <p>길 왼쪽은 수업, 오른쪽은 활동이에요. 건물 색은 그 일에서 쓰는 역량이에요</p>
      <ul>
        {sw(
          {
            background: 'var(--rt)',
            borderColor: 'var(--rt)',
          },
          '수강·참여 완료',
        )}
        {sw(
          {
            background: 'var(--rti)',
            borderStyle: 'dashed',
            borderColor: 'var(--rt)',
          },
          '수강·참여 중',
        )}
        {sw(
          {
            borderStyle: 'dashed',
            borderColor: 'var(--rt)',
          },
          '계획',
        )}
        {sw(
          {
            borderStyle: 'dashed',
            borderColor: 'var(--sub)',
          },
          '추천',
        )}
        {sw(
          {
            background: '#2384C622',
            borderColor: 'var(--rt)',
            borderWidth: 3,
          },
          '고른 학기',
        )}
      </ul>
      <p>
        <b>방향키</b>
        {fp
          ? ' 위아래로 앞뒤 학기, 왼쪽 오른쪽으로 건물 보기'
          : ' 위아래로 앞뒤 학기, 왼쪽 오른쪽으로 지도 돌리기'}
      </p>
      <p>학교 건물을 누르면 건물 안내와 예약 링크가 나와요</p>
    </div>
  );
};
export const HomeHud = ({ app, v }: any) => {
  const [help, setHelp] = React.useState(false),
    [tipK, setTipK] = React.useState(false),
    s = app.state,
    fp = s.fp,
    L = app.L,
    N = app.nowI,
    on = (e) => e.stopPropagation(),
    stop = {
      onPointerDown: on,
      onPointerUp: on,
    },
    k = v.kit || {},
    pg = v.pg || {},
    svg = (p, z, w = 2.6) => (
      <svg
        width={z}
        height={z}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={p} />
      </svg>
    );
  // 커서나 초점이 지도 위에 있을 때만 방향키를 받는다
  React.useEffect(() => {
    const f = (e) => {
      if (
        !/^Arrow/.test(e.key) ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        !app.map ||
        /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) ||
        document.querySelector('[role=dialog]')
      )
        return;
      if (!app.map.matches(':hover') && !app.map.contains(document.activeElement)) return;
      e.preventDefault();
      if (app.map.matches(':hover') && app.map.contains(document.activeElement))
        (document.activeElement as any).blur();
      if (e.repeat && app.moving) return;
      app.steer(e.key);
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, []);
  React.useEffect(() => {
    if (!fp || !matchMedia('(hover:hover)').matches) return setTipK(false);
    setTipK(true);
    const t = setTimeout(() => setTipK(false), 4500);
    return () => clearTimeout(t);
  }, [!!fp]);
  const need = pg.short || 0,
    bad = pg.alertN || 0,
    st = app.ST[N],
    vac = st.vac,
    cs = s.rows[N].filter((x) => C[x.n].c).length,
    as = s.rows[N].length - cs,
    doing = st.lv
      ? '쉬어 가는 학기예요'
      : vac
        ? s.rows[N].length
          ? s.rows[N].slice(0, 1)
              .map((x) => x.n)
              .join() +
            (s.rows[N].length > 1
              ? ` 외 ${s.rows[N].length - 1}개와 함께해요`
              : josa(s.rows[N][0].n, '과', '와') + ' 함께해요')
          : '방학이에요'
        : s.ph === 'end'
          ? '이번 학기가 끝났어요'
          : cs + as
            ? s.reg === false
              ? `수강신청 전이에요. 신청할 수업 ${cs}개를 골라 뒀어요`
              : [cs && `수업 ${cs}개`, as && `활동 ${as}개`].filter(Boolean).join(', ') + ' 진행 중이에요'
            : '아직 추가한 수업이 없어요';
  const tips = (
      vac
        ? [
            '방학에 마감하는 공모전이 많아요',
            '자격증은 접수일부터 확인하세요',
            '선배 계획에서 다음 학기 수업을 찾아보세요',
            '트랙 게시판에 방학 특강 소식이 올라와요',
          ]
        : s.ph === 'end'
          ? ['성적이 나오면 남은 학점이 바뀌어요', '들은 수업의 정보를 꿀수다에 남겨 주세요']
          : [
              '꿀수다에서 과목과 시험 정보를 얻을 수 있어요',
              '건물을 누르면 어울리는 활동이 나와요',
              '비교과 점수는 한 학기에 200점까지 쌓여요',
              '궁금한 길은 선배에게 물어볼 수 있어요',
            ]
    ).concat(
      st.y >= 4
        ? ['포트폴리오에 이번 학기 활동을 적어 두세요']
        : st.y === 1
          ? ['트랙이 고민되면 트랙 고민방을 들러 봐요']
          : [],
    ),
    [tn, setTn] = React.useState(0);
  React.useEffect(() => {
    if (app.calm()) return;
    const t = setInterval(() => document.hidden || setTn((x) => x + 1), 7000);
    return () => clearInterval(t);
  }, []);
  const pad = fp && (
    <div className="hd-d" {...stop}>
      {tipK && <span className="hd-n">키보드 방향키로 움직일 수 있어요</span>}
      <button
        aria-label={`${app.ST[s.sel].f}. 누르면 다음 학기로 가요`}
        disabled={s.sel >= L}
        onClick={() => app.steer('ArrowUp')}
      >
        {app.ST[s.sel].f}
      </button>
    </div>
  );
  if (app.ph9) return <MobHud app={app} v={v} st={st} doing={doing} svg={svg} pad={pad} />;
  return (
    <>
      <div className="hd-t" {...stop}>
        <div className="hd-w">
          {svg(HD.pin, 26, 2.2)}
          <div>
            <b>{st.f}</b>
            <span>{doing}</span>
          </div>
        </div>
        <p key={tn % tips.length} className="hd-p">
          {tips[tn % tips.length]}
        </p>
      </div>
      <div className="hd-s" {...stop}>
        <button
          className={'hd-r' + (bad ? '' : ' ok')}
          onClick={k.open}
          aria-haspopup="dialog"
          aria-label={k.aria}
        >
          <span className="hd-i">
            {bad ? (
              <svg viewBox="0 0 80 72" aria-hidden>
                <path
                  d="M40 6 74 65H6z"
                  fill="#fff"
                  stroke="#E0262D"
                  strokeWidth={9}
                  strokeLinejoin="round"
                />
                <path d="M34 57V46M34 40v-7" stroke="#8A93AB" strokeWidth={4.5} strokeLinecap="round" />
                <path
                  d="M34 57c0-9 3-13 14-13M44 38l6 6-6 6"
                  fill="none"
                  stroke="#14203C"
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 80 72" aria-hidden>
                <circle cx={40} cy={36} r={30} fill="#fff" stroke="#2384C6" strokeWidth={8} />
                <path
                  d="M27 37l9 9 17-19"
                  fill="none"
                  stroke="#0A4595"
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            {bad > 0 && <em>{bad}</em>}
          </span>
          <span className="hd-k">
            {bad ? '경로 이탈' : '잘 가는 중'}
            {bad > 0 && need > 0 && <small>{`${need}학점 부족`}</small>}
          </span>
        </button>
        {pg.fixN > 0 && (
          <button
            className="hd-f"
            onClick={k.fixGo}
            aria-haspopup="dialog"
            aria-label={`정비하기 ${pg.fixN}개. ${k.fixT}`}
          >
            <span className="hd-i">
              <svg viewBox="0 0 24 24" aria-hidden fill="#FFC83D">
                <path d="M21.500 6.700a5.800 5.800 0 0 1-7.700 6.900l-6.900 6.900a2.500 2.500 0 0 1-3.500-3.500l6.900-6.900a5.800 5.800 0 0 1 6.900-7.700l-3.400 3.500.5 2.900 2.900.5z" />
              </svg>
              <em>{pg.fixN}</em>
            </span>
            <span>정비하기</span>
          </button>
        )}
      </div>
      <div className="hd-q" {...stop}>
        {help && <MapHelp no={() => setHelp(false)} fp={fp} />}
        <button
          className="hd-h9"
          aria-label="지도 읽는 법"
          title="지도 읽는 법"
          aria-expanded={help}
          onClick={() => setHelp(!help)}
        >
          {svg('M9 9.300a3 3 0 1 1 4.200 2.700c-.8.4-1.200 1-1.200 2M12 17.500v.1', 24, 2.4)}
        </button>
        <div className="hd-v sg" role="group" aria-label="지도 시점">
          {[
            [false, '지도'],
            [true, '1인칭'],
          ].map(([q, n]) => (
            <button
              key={n as any}
              aria-pressed={!!fp === q}
              onClick={() => {
                if (!!fp !== q) app.fpGo(q);
              }}
            >
              {n}
            </button>
          ))}
          {/* 입체 지도가 느리거나 보기 어려울 때: 모든 학기를 한 장의 평면 목록으로 */}
          <button
            aria-pressed={false}
            title="모든 학기를 목록으로 한눈에 보기"
            onClick={() => app.openOver()}
          >
            목록
          </button>
        </div>
      </div>
      {pad}
    </>
  );
};
// 학기나 건물을 고르면 '학기 계획에서 보기'가 빛난다
export const PlanBtn = ({ glow, t, go }: any) => {
  const [on, setOn] = React.useState(glow);
  React.useEffect(() => {
    const a = setTimeout(() => setOn(false), 5200);
    return () => clearTimeout(a);
  }, []);
  return (
    <button className={'op9' + (on ? ' glow' : '')} onClick={go}>
      {t}
    </button>
  );
};
// 꼭 챙길 일은 오른쪽 안내판에만
export const MustDo = ({ app, v }: any) => {
  const s = app.state,
    pg = v.pg || {},
    l = [...(pg.al || []).slice(0, 1), ...(pg.fix || []).slice(0, 1)];
  if (s.item || s.view || s.light || s.sel !== app.nowI || !l.length) return null;
  return (
    <div className="mst">
      <b>꼭 챙겨요</b>
      {l.map((q, i) => (
        <button key={i} onClick={q.go}>
          <i
            style={{
              background: i || !(pg.al || []).length ? '#FFC83D' : '#D11F27',
            }}
          />
          <span>
            <span>{q.t}</span>
            <small>{q.a}</small>
          </span>
          {svg9('M9 5l7 7-7 7')}
        </button>
      ))}
    </div>
  );
};
export const svg9 = (p) => (
  <svg
    width={17}
    height={17}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d={p} />
  </svg>
);
// 위쪽 줄의 새 공지 알림
export const NoteBar = ({ app, n, more }: any) => {
  return (
    <button className="ntb" onClick={() => app.toNotice(n.i)}>
      <i>
        {tgI(
          'M18 9.500a6 6 0 1 0-12 0c0 5-2 6.500-2 6.500h16s-2-1.500-2-6.500M10 19.500a2.200 2.200 0 0 0 4 0',
          20,
        )}
      </i>
      <span>
        <small>{`새 공지 · ${n.why[0]}`}</small>
        <b>{n.t.replace(/^(\[[^\]]*\]\s*)+/, '')}</b>
      </span>
      {n.left !== null && n.left <= 30 && <em>{n.left ? `D-${n.left}` : '오늘 마감'}</em>}
      {more > 0 && <small className="mo">{`외 ${more}개`}</small>}
    </button>
  );
};

// 목적지 옆: 이름만 봐도 무엇이 나오는지 아는 버튼
const PREP9 = {
  prep: 'M5 6h.01M5 12h.01M5 18h.01M10 6h10M10 12h10M10 18h10',
  cert: 'M12 14.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11M8.500 13.500 7 21l5-2.500 5 2.500-1.500-7.500',
  site: 'M10 14a4.500 4.500 0 0 0 6.400 0l3-3a4.500 4.500 0 0 0-6.400-6.400l-1 1M14 10a4.500 4.500 0 0 0-6.400 0l-3 3a4.500 4.500 0 0 0 6.400 6.400l1-1',
  nabi: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500 20.500 20.500',
};
export const PrepBar = ({ v }: any) => (
  <div className="pb9" role="group" aria-label={v.hasGoal ? `${v.goal} 준비하기` : '둘러보기'}>
    {(v.kit?.top3 || []).map((q) => (
      <button key={q.k} onClick={q.go} aria-haspopup={q.pop ? 'dialog' : undefined}>
        {tgI(PREP9[q.k], 18)}
        {q.n}
      </button>
    ))}
  </div>
);
export function installMap(Component: any) {
  Object.assign(Component.prototype, {
    // 옆을 볼 때 상상부기가 비켜 설 거리. 건물이 적으면 거의 안 비킨다
    stepA() {
      const l = (this.scene ? this.scene.b : []).filter(
        (o) => o.i === this.state.sel && o.sd === Math.sign(this.lk || 0),
      ).length;
      return [0, 40, 56, 65][Math.min(3, l)];
    },
    // 옆을 볼 때 카메라와 길 사이에 끼는 건물은 비쳐 보이다 사라진다
    sideA(sd, d) {
      const lk = this.lk || 0;
      return !sd || sd * lk >= 0 || d > 330 ? 1 : Math.max(0, 1 - Math.max(0, Math.abs(lk) - 0.08) / 0.3);
    },
    // 1인칭 카메라: 상상부기 뒤에서 길을 바라본다. 끌면 고개를 돌린다
    fpCam() {
      const lk = this.lk || 0,
        sd = Math.abs(lk),
        u = this.fx + 46 * sd,
        a = Math.atan2(RZ(u + 170) - RZ(u - 90), 260),
        h = a + lk * 1.5 + Math.max(-0.75, Math.min(0.75, -this.cam.px / 700)),
        D = 178 + 26 * sd;
      return {
        x: u - D * Math.cos(h),
        z: RZ(u) - D * Math.sin(h),
        y: 92,
        h,
        co: Math.cos(h),
        si: Math.sin(h),
        cp: Math.cos(0.2),
        sp: Math.sin(0.2),
        F: this.state.H * (this.ph9 ? 0.8 : 0.92),
        cy: this.state.H * (this.ph9 ? 0.4 : 0.47),
      };
    },
    // 왼쪽(-1) 앞(0) 오른쪽(1)을 본다
    lookTo(n) {
      n = Math.max(-1, Math.min(1, n));
      if (n === (this.lkT || 0)) return;
      this.lkT = n;
      cancelAnimationFrame(this.lf);
      const a = this.lk || 0,
        p0 = this.cam.px;
      if (this.calm()) {
        this.lk = n;
        this.cam.px = 0;
        return this.forceUpdate();
      }
      const t0 = performance.now(),
        step = (t) => {
          const q = Math.min(1, Math.max(0, (t - t0) / 520)),
            e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
          this.lk = a + (n - a) * e;
          this.cam.px = p0 * (1 - e);
          this.forceUpdate();
          if (q < 1) this.lf = requestAnimationFrame(step);
        };
      this.lf = requestAnimationFrame(step);
    },
    // 방향키: 위아래는 앞뒤 학기, 왼쪽 오른쪽은 보는 방향
    steer(k) {
      const s = this.state;
      if (k === 'ArrowUp' || k === 'ArrowDown') {
        const n = s.sel + (k === 'ArrowUp' ? 1 : -1);
        if (n >= 0 && n <= this.L)
          this.setState({
            sel: n,
            item: '',
            light: '',
            view: n === this.nowI ? '' : 'sem',
            card: false,
          });
      } else {
        const d = k === 'ArrowLeft' ? -1 : 1;
        if (s.fp) this.lookTo((this.lkT || 0) + d);
        else
          this.fly({
            yaw: this.cam.yaw - d * 0.3,
          });
      }
    },
    toCam(c, x, y, z) {
      const dx = x - c.x,
        dz = z - c.z,
        dy = y - c.y,
        f = dx * c.co + dz * c.si;
      return [-dx * c.si + dz * c.co, f * c.sp + dy * c.cp, f * c.cp - dy * c.sp];
    },
    fpj(x, y, z) {
      const c = this.fc || (this.fc = this.fpCam()),
        [r, u, d] = this.toCam(c, x, y, z);
      return d < 14
        ? [-9999, -9999, -d, 0.01]
        : [this.state.W / 2 + (c.F * r) / d, c.cy - (c.F * u) / d, -d, c.F / d];
    },
    // 땅 위의 면. 1인칭에서는 카메라 뒤쪽을 잘라 낸다
    face(l) {
      if (!this.state.fp || this.view) return l.map((p) => this.pj(...p));
      const c = this.fc || (this.fc = this.fpCam()),
        v = l.map((p) => this.toCam(c, ...p)),
        o = [];
      v.forEach((a, i) => {
        const b = v[(i + 1) % v.length];
        if (a[2] >= 14) o.push(a);
        if (a[2] >= 14 !== b[2] >= 14) {
          const t = (14 - a[2]) / (b[2] - a[2]);
          o.push(a.map((q, n) => q + (b[n] - q) * t));
        }
      });
      return o.map((a) => [this.state.W / 2 + (c.F * a[0]) / a[2], c.cy - (c.F * a[1]) / a[2]]);
    },
    fpGo(on) {
      cancelAnimationFrame(this.df);
      this.fx = this.XS[this.state.sel] - 60;
      this.cam.px = 0;
      this.cam.py = 0;
      this.lk = this.lkT = 0;
      this.setState({
        fp: on,
        view: '',
        item: '',
        light: '',
        tip: '',
      });
      if (!on) this.cam.x = this.aim(this.state.sel);
    },
    drive(i) {
      cancelAnimationFrame(this.df);
      const to = this.XS[i] - 60,
        a = this.fx,
        d = Math.abs(to - a),
        p0 = this.cam.px;
      if (this.calm() || !d) {
        this.fx = to;
        this.cam.px = 0;
        return setTimeout(() => this.forceUpdate(), 0);
      }
      this.fpD = Math.sign(to - a);
      const T = Math.max(700, Math.min(2600, d * 7)),
        t0 = performance.now(),
        step = (t) => {
          const q = Math.min(1, (t - t0) / T),
            e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
          this.fx = a + (to - a) * e;
          this.cam.px = p0 * (1 - Math.min(1, q * 3));
          this.moving = q < 1;
          this.forceUpdate();
          if (q < 1) this.df = requestAnimationFrame(step);
        };
      this.df = requestAnimationFrame(step);
    },
    // 동네: 땅과 물
    cityBase(g, dk) {
      const goal = !!this.scene.goal,
        key = this.EX + '|' + goal;
      if (this.ck !== key) {
        this.ck = key;
        this.city = cityOf(this.EX, goal);
      }
      const P = CTC[dk ? 'dk' : 'lt'],
        { W, H } = this.state,
        fp = this.state.fp,
        fill = (l, c) => {
          if (l.length < 3) return;
          g.beginPath();
          l.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
          g.closePath();
          g.fillStyle = c;
          g.fill();
        },
        C9 = this.city;
      if (fp) {
        const c = this.fc || (this.fc = this.fpCam()),
          hy = c.cy - c.F * Math.tan(0.2),
          gr = g.createLinearGradient(0, 0, 0, hy);
        gr.addColorStop(0, P.sky[0]);
        gr.addColorStop(1, P.sky[1]);
        g.fillStyle = gr;
        g.fillRect(0, 0, W, hy + 1);
        if (dk) {
          g.fillStyle = '#FFFFFF';
          for (let n = 0; n < 60; n++) {
            g.globalAlpha = 0.25 + rnd(n) * 0.6;
            g.fillRect((((rnd(n + 5) * 2400 - c.h * 900) % W) + W) % W, rnd(n + 40) * hy * 0.8, 1.6, 1.6);
          }
          g.globalAlpha = 1;
        } else {
          g.fillStyle = 'rgba(255,255,255,.75)';
          for (let n = 0; n < 5; n++) {
            const x = ((((n * 410 - c.h * 800 - this.fx * 0.12) % (W + 360)) + W + 360) % (W + 360)) - 180,
              y = 30 + rnd(n + 3) * hy * 0.5;
            [
              [0, 0, 34],
              [30, 6, 26],
              [-32, 8, 24],
              [8, 12, 40],
            ].forEach(([a, b, r]) => {
              g.beginPath();
              g.ellipse(x + a, y + b, r, r * 0.5, 0, 0, 7);
              g.fill();
            });
          }
        }
      }
      if (fp) {
        const c = this.fc,
          hy = c.cy - c.F * Math.tan(0.2);
        g.fillStyle = P.lawn;
        g.fillRect(0, hy, W, H - hy);
        const hz = g.createLinearGradient(0, hy, 0, hy + H * 0.16);
        hz.addColorStop(0, P.sky[1]);
        hz.addColorStop(1, P.sky[1] + '00');
        g.fillStyle = hz;
        g.fillRect(0, hy, W, H * 0.16);
      } else {
        g.fillStyle = P.lawn;
        g.fillRect(0, 0, W, H);
      }
      C9.S.forEach((q) => {
        const p = this.pj(q.x, 0, q.z);
        if (
          fp
            ? q.r < 600 && (-p[2] > 1700 + q.r || -p[2] < -q.r)
            : q.r < 900 &&
              (p[0] < -q.r * p[3] || p[0] > W + q.r * p[3] || p[1] < -q.r * p[3] || p[1] > H + q.r * p[3])
        )
          return;
        if (q.k === 'dash' && (fp ? -p[2] > 700 : p[3] < 0.5)) return;
        fill(this.face(q.p.map((o) => [o[0], 0, o[1]])), P[q.k]);
      });
    },
    // 동네 건물 하나. 화면에서 앞을 보는 면만 그린다
    block(g, o, P) {
      const co = Math.cos(o.a),
        si = Math.sin(o.a),
        w = o.w / 2,
        d = o.d / 2,
        pt = (a, b, y) => this.pj(o.x + a * co - b * si, y, o.z + a * si + b * co),
        lo = [
          [-w, -d],
          [w, -d],
          [w, d],
          [-w, d],
        ].map(([a, b]) => pt(a, b, o.y || 0)),
        hi = [
          [-w, -d],
          [w, -d],
          [w, d],
          [-w, d],
        ].map(([a, b]) => pt(a, b, (o.y || 0) + o.h));
      if ([...lo, ...hi].some((p) => p[0] < -9000)) return;
      const C3 = o.c === 3 ? CAP9[this.scene.dk ? 'dk' : 'lt'] : [P.top, P.a, P.b],
        y0 = o.y || 0;
      const far = this.state.fp ? Math.min(0.85, Math.max(0, (-o.p[2] - 250) / 1100)) : 0,
        tone = (c) => {
          if (!far) return c;
          const k = c + Math.round(far * 10) + P.fg;
          return (this.tc = this.tc || {})[k] || (this.tc[k] = mix(c, P.fg, Math.round(far * 10) / 10));
        },
        area = (l) =>
          l.reduce((q, p, i) => {
            const n = l[(i + 1) % l.length];
            return q + p[0] * n[1] - n[0] * p[1];
          }, 0),
        draw = (l, c) => {
          g.beginPath();
          l.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
          g.closePath();
          g.fillStyle = tone(c);
          g.fill();
        };
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4,
          l = [lo[i], lo[j], hi[j], hi[i]];
        if (area(l) <= 0) continue;
        draw(l, i % 2 ? C3[2] : C3[1]);
        if (o.win)
          for (let f = 0; f < 4; f++)
            for (let n = 0; n < 5; n++) {
              const at = (u, v) => {
                  const a = [lo[i][0] + (lo[j][0] - lo[i][0]) * u, lo[i][1] + (lo[j][1] - lo[i][1]) * u],
                    b = [hi[i][0] + (hi[j][0] - hi[i][0]) * u, hi[i][1] + (hi[j][1] - hi[i][1]) * u];
                  return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];
                },
                u0 = 0.07 + n * 0.18,
                v0 = 0.12 + f * 0.22;
              draw(
                [at(u0, v0), at(u0 + 0.12, v0), at(u0 + 0.12, v0 + 0.12), at(u0, v0 + 0.12)],
                this.scene.dk ? '#F6D77A' : '#F4F9FF',
              );
            }
      }
      if (area(hi) > 0) draw(hi, C3[0]);
    },
    cityNames(g, dk) {
      const fp = this.state.fp,
        { W, H } = this.state;
      g.textAlign = 'center';
      g.font = "750 14px 'Pretendard Variable', Pretendard, sans-serif";
      this.city.H.forEach((o) => {
        if (!o.n) return;
        const p = this.pj(o.x, o.h * 1.3 + 14, o.z);
        if (p[0] < 0 || p[0] > W || p[1] < 0 || p[1] > H || (fp && (-p[2] < 170 || -p[2] > 900))) return;
        const w = g.measureText(o.n).width / 2 + 9,
          ds = this.dst9;
        if (ds && Math.abs(ds.x - p[0]) < w + 66 && p[1] > ds.y - 74 && p[1] < ds.y + 14) return;
        g.fillStyle = dk ? '#14295CE6' : '#FFFFFFE6';
        g.beginPath();
        g.roundRect(p[0] - w, p[1] - 14, w * 2, 23, 8);
        g.fill();
        g.fillStyle = dk ? '#BFE3FA' : '#0A4595';
        g.fillText(o.n, p[0], p[1] + 2.5);
      });
    },
    // 학기마다 얇은 테두리로 자리만 나눈다. 고른 학기만 또렷하다
    zones(g, dk) {
      // 고른 학기: 틀 대신 바닥에 가장자리가 없는 옅은 빛만 둔다
      const sel = this.scene.sel,
        one = (i) =>
          [
            [-88, 74],
            [80, 66],
          ].forEach(([v, rz]) => {
            if (this.state.fp && Math.abs(this.lk || 0) > 0.4 && this.lk < 0 !== v < 0) return;
            for (let n = 0; n < 6; n++) {
              const m = 1.25 - n * 0.17,
                l = this.face(
                  [...Array(28)].map((_, a) => {
                    const t = (a / 28) * 6.2832,
                      q = this.at(
                        this.XS[i] + Math.cos(t) * (i % 2 ? 46 : 92) * m,
                        0,
                        v + Math.sin(t) * rz * m,
                      );
                    return [q[0], 0, q[1]];
                  }),
                );
              if (l.length < 3) return;
              g.beginPath();
              l.forEach((q, a) => (a ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
              g.closePath();
              g.fillStyle = dk ? 'rgba(141,208,248,.045)' : 'rgba(35,132,198,.036)';
              g.fill();
            }
          });
      one(sel);
    },
    // 땅을 누르면 그 학기를 고른다
    tapZone(e) {
      const b = this.map.getBoundingClientRect(),
        z = b.width / this.map.clientWidth || 1,
        x = (e.clientX - b.left) / z,
        y = (e.clientY - b.top) / z;
      this.fc = null;
      const n = this.XS.findIndex((c, i) => {
        const w = i % 2 ? 60 : 93,
          p = this.face(
            [
              [-w, -158],
              [0, -158],
              [w, -158],
              [w, 142],
              [0, 142],
              [-w, 142],
            ].map(([u, q]) => {
              const a = this.at(c + u, 0, q);
              return [a[0], 0, a[1]];
            }),
          );
        let on = false;
        for (let k = 0, j = p.length - 1; k < p.length; j = k++)
          if (
            p[k][1] > y !== p[j][1] > y &&
            x < ((p[j][0] - p[k][0]) * (y - p[k][1])) / (p[j][1] - p[k][1]) + p[k][0]
          )
            on = !on;
        return on;
      });
      if (n >= 0)
        this.setState({
          sel: n,
          item: '',
          light: '',
          view: n === this.nowI ? '' : 'sem',
          card: false,
          tip: '',
        });
    },
    gates(g, dk) {
      if (!this.state.fp) return;
      this.XS.forEach((x, i) => {
        if (!i) return;
        const s = x - (i % 2 ? 31 : 64),
          l = this.face(
            [
              [s - 1.1, 20],
              [s + 1.1, 20],
              [s + 1.1, -20],
              [s - 1.1, -20],
            ].map(([a, z]) => {
              const q = this.at(a, 0, z);
              return [q[0], 0, q[1]];
            }),
          );
        if (l.length < 3) return;
        g.beginPath();
        l.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
        g.closePath();
        g.fillStyle = dk ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.9)';
        g.fill();
      });
    },
    // 1인칭의 길
    road(g, P, end) {
      const strip = (a, b, o1, o2, c) => {
          for (let x = a; x < b; x += 12) {
            const e = Math.min(b, x + 12.6),
              p = [this.at(x, 0, o1), this.at(e, 0, o1), this.at(e, 0, o2), this.at(x, 0, o2)].map((q) => [
                q[0],
                0,
                q[1],
              ]),
              l = this.face(p);
            if (l.length < 3) continue;
            g.beginPath();
            l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
            g.closePath();
            g.fillStyle = c;
            g.fill();
          }
        },
        a = Math.max(10, this.fx - 190 - 170 * Math.abs(this.lk || 0)),
        now = this.XS[this.nowI] - 60;
      strip(a, end, -24, 24, P.edge);
      strip(a, end, -21, 21, P.road);
      if (now > a) strip(a, now, -5, 5, P.past);
      strip(Math.max(a, now), end, -6, 6, P.next);
      for (let x = Math.ceil(a / 34) * 34; x < end; x += 34)
        [-13.5, 13.5].forEach((o) => strip(x, x + 15, o - 0.8, o + 0.8, '#FFFFFF'));
    },
    // 목적지를 못 정했을 때: 1인칭에서도 세 갈래 길이 보인다
    // 목적지가 없을 때: 길 끝에 나비가 떠 있다. 지도를 돌려도 늘 보는 쪽을 향한다
    ways9(g, P, end) {
      const fp = this.state.fp,
        a = [end - 8, RZ(end)],
        b = [this.EX + 10, RZ(this.EX)],
        an = Math.atan2(b[1] - a[1], b[0] - a[0]),
        strip = (w, c, n1 = 8) => {
          for (let n = 0; n < n1; n++) {
            const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
              p = at(n / 8),
              q = at((n + 1.05) / 8),
              x = -Math.sin(an) * w,
              z = Math.cos(an) * w,
              f = this.face([
                [p[0] - x, 0, p[1] - z],
                [q[0] - x, 0, q[1] - z],
                [q[0] + x, 0, q[1] + z],
                [p[0] + x, 0, p[1] + z],
              ]);
            if (f.length < 3) continue;
            g.beginPath();
            f.forEach((m, i) => (i ? g.lineTo(m[0], m[1]) : g.moveTo(m[0], m[1])));
            g.closePath();
            g.fillStyle = c;
            g.fill();
          }
        };
      // 길은 둥근 광장에서 끝나고, 나비로 가는 두 갈래는 광장 가운데에서 올라간다. 어느 쪽에서 봐도 꺾여 보이지 않는다
      const disc = (r, c) => {
          const l = this.face(
            [...Array(36)].map((_, n) => [
              b[0] + r * Math.cos((n / 36) * 6.2832),
              0,
              b[1] + r * Math.sin((n / 36) * 6.2832),
            ]),
          );
          if (l.length < 3) return;
          g.beginPath();
          l.forEach((m, i) => (i ? g.lineTo(m[0], m[1]) : g.moveTo(m[0], m[1])));
          g.closePath();
          g.fillStyle = c;
          g.fill();
        },
        w = fp ? [24, 21, 6] : [17, 15, 3.4];
      disc(47, P.edge);
      strip(w[0], P.edge);
      disc(44, P.road);
      strip(w[1], P.road);
      strip(w[2], P.next);
      disc(w[2] * 2.4, P.next);
    },
    infM() {
      const fp = this.state.fp,
        ph = this.state.W < 600,
        p = this.pj(this.EX + 10, 0, RZ(this.EX)),
        m = fp ? p[3] * (ph ? 0.32 : 0.5) : Math.max(0.3, p[3] * (ph ? 0.42 : 0.52));
      return {
        p,
        m,
        y: p[1] - BF9.H * m,
      };
    },
    // 나비와 겹치는 학기 이름은 숨긴다
    offBf(l) {
      if (this.scene.goal) return l;
      const { p, m, y } = this.infM();
      return p[0] < -9000
        ? l
        : l.filter((q) => !(Math.abs(q.x - p[0]) < 186 * m && q.y > y - 90 * m && q.y < y + 120 * m));
    },
    inf9(g, P) {
      const dk = this.scene.dk,
        { p, m, y } = this.infM();
      if (p[0] < -9000) return;
      const f = (d, c) => {
          g.fillStyle = c;
          g.fill(new Path2D(d));
        },
        st = (d, w, c) => {
          g.lineWidth = w;
          g.strokeStyle = c;
          g.stroke(new Path2D(d));
        },
        gr = (x0, y0, x1, y1, ...c) => {
          const q = g.createLinearGradient(x0, y0, x1, y1);
          c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v));
          return q;
        };
      const C = dk
        ? {
            ln: '#8DD0F8',
            hi: '#FFFFFF',
            gap: '#0B1C44',
            l: ['#1F4F8C', '#143466'],
            r: ['#1F4F8C', '#143466'],
            lo: ['#17407A', '#1F5A9C'],
          }
        : {
            ln: '#0A4595',
            hi: '#6DB8EE',
            gap: '#FFFFFF',
            l: ['#F1FAFF', '#D2ECFB'],
            r: ['#F1FAFF', '#D2ECFB'],
            lo: ['#E6F5FE', '#C3E4F9'],
          };
      this.mist9(g, dk, 0);
      g.save();
      g.translate(p[0], y);
      g.scale(m, m);
      g.lineCap = 'round';
      g.lineJoin = 'round';
      BF9.fe.forEach((d) => f(d, P.edge));
      BF9.fr.forEach((d) => f(d, P.road));
      BF9.fb.forEach((d) => f(d, C.ln));
      BF9.lo.forEach((d) => st(d, 7, C.gap));
      BF9.li.forEach((d) => f(d, gr(0, 30, 0, 104, ...C.lo)));
      BF9.lo.forEach((d) => f(d, C.ln));
      st(BF9.up, 25, C.gap);
      f(BF9.wl, gr(0, -80, 0, 50, ...C.l));
      f(BF9.wr, gr(0, -80, 0, 50, ...C.r));
      st(BF9.up, 14, C.ln);
      st(BF9.over, 21, C.gap);
      st(BF9.up, 14, C.ln);
      g.lineCap = 'butt';
      st(BF9.over, 20, C.gap);
      g.lineCap = 'round';
      st(BF9.hi, 14, gr(138, -66, -112, 58, C.ln, C.hi, C.hi, C.ln));
      g.restore();
    },
    // 옅은 안개. 4-2가 끝난 뒤쪽에만 깔아서 학기 칸을 가리지 않는다
    mist9(g, dk, front) {
      const fp = this.state.fp,
        x0 = this.EX + 10,
        z0 = RZ(this.EX),
        c = dk ? '88,124,190' : '255,255,255',
        o = dk ? 0.34 : 0.95,
        puff = (x, y, rx, ry, al) => {
          g.save();
          g.translate(x, y);
          g.scale(1, ry / rx);
          const q = g.createRadialGradient(0, 0, 0, 0, 0, rx);
          q.addColorStop(0, `rgba(${c},${al * o})`);
          q.addColorStop(0.55, `rgba(${c},${al * o * 0.6})`);
          q.addColorStop(1, `rgba(${c},0)`);
          g.fillStyle = q;
          g.beginPath();
          g.arc(0, 0, rx, 0, 7);
          g.fill();
          g.restore();
        };
      if (fp) {
        const { p, m } = this.infM();
        if (p[0] < -9000) return;
        (front
          ? [
              [-150, -2, 120, 20, 0.8],
              [150, -2, 120, 20, 0.8],
            ]
          : [
              [0, -40, 300, 46, 0.75],
              [-230, -16, 190, 30, 0.8],
              [230, -16, 190, 30, 0.8],
            ]
        ).forEach(([x, y, a, b, l]) => puff(p[0] + x * m, p[1] + y * m, a * m, b * m, l));
        return;
      }
      (front
        ? [
            [78, -70, 84, 0.8],
            [92, 62, 92, 0.85],
            [20, 92, 58, 0.6],
          ]
        : [
            [150, 0, 190, 0.95],
            [120, -130, 130, 0.8],
            [110, 140, 140, 0.8],
            [260, 60, 170, 0.85],
            [250, -90, 170, 0.85],
          ]
      ).forEach(([x, z, r, l]) => {
        const p = this.pj(x0 + x, 0, z0 + z);
        puff(p[0], p[1], r * p[3], r * 0.62 * p[3], l);
      });
    },
    // 갈 길 위의 화살표
    chev(g, end) {
      const s = Math.max(this.XS[this.nowI] - 30, this.state.fp ? this.fx + 40 : 0),
        k9 = this.state.fp ? 5 : 3.4;
      g.strokeStyle = this.scene.dk ? '#071331' : '#FFFFFF';
      for (let x = s; x < end - 20; x += this.state.fp ? 40 : 52) {
        const p = [this.at(x, -k9 * 0.8, -k9), this.at(x, k9 * 0.6, 0), this.at(x, -k9 * 0.8, k9)].map((q) =>
          this.pj(q[0], 0, q[1]),
        );
        if (p.some((q) => q[0] < -9000)) continue;
        g.lineWidth = Math.max(1, 1.7 * p[1][3]);
        g.beginPath();
        p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
        g.stroke();
      }
    },
    // 아직 안 본, 나와 맞는 공지
    freshN(G) {
      const s = this.state,
        seen = s.ntS || [];
      return NTC.map((n) => noticeOf(s, n, G))
        .filter(
          (n) =>
            !n.end &&
            !seen.includes(n.i) &&
            !(s.nrd || []).includes(n.i) &&
            n.v >= 5 &&
            n.why.some((w) => /목적지|학과|관심/.test(w)),
        )
        .sort((a, b) => b.v - a.v);
    },
    toNotice(i) {
      this.setState({
        ntF: i,
      });
      this.visit('track');
    },
    // 정비하기에 더 넣을 것. 길을 벗어난 건 아니지만 때를 놓치기 쉬운 일
    tuneUp(raw, goal) {
      const s = this.state,
        N = this.nowI,
        out = [],
        due = (s.nst || [])
          .map((i) => NTC.find((n) => n[0] === i || n.i === i))
          .filter(Boolean)
          .map((n) => noticeOf(s, n, []))
          .filter((n) => n.left !== null && n.left >= 0 && n.left <= 14)
          .sort((a, b) => a.left - b.left)[0],
        reg = this.ST.map((v, i) => ({
          v,
          i,
          c: this.cr(i),
        })).filter((q) => q.i > N && !q.v.vac && !q.v.lv),
        hv = reg.find((q) => q.c >= 18),
        lt = hv && reg.find((q) => q.i !== hv.i && q.c > 0 && q.c <= 12),
        vc = this.ST.findIndex((v, i) => i >= N && v.vac && !v.lv && !s.rows[i].length);
      if (due)
        out.push([
          'nd' + due.i,
          1,
          '공지',
          due.left ? `저장한 공지가 ${due.left}일 뒤 마감돼요` : '저장한 공지가 오늘 마감돼요',
          due.t,
          '공지 보기',
          () => this.toNotice(due.i),
        ]);
      if (lt)
        out.push([
          'hv' + hv.i,
          0,
          '학기 부담',
          `${hv.v.f}${josa(hv.v.f, '이', '가')} ${hv.c}학점으로 빡빡해요`,
          `${lt.v.f}는 ${lt.c}학점이라 옮길 자리가 있어요`,
          '계획에서 보기',
          () => this.toSem(hv.i),
        ]);
      if (vc >= 0)
        out.push([
          'vc' + vc,
          0,
          '방학',
          `${this.ST[vc].f}이 비어 있어요`,
          '특강이나 자격증을 하나 넣기 좋은 때예요',
          '활동 추가',
          () => this.openAdd(vc),
        ]);
      if (goal && CJ[goal] && this.ST[N].y >= 2 && !raw.some((x) => /자격증/.test(x.n + x.c.cat)))
        out.push([
          'ct' + goal,
          0,
          '자격증',
          `${goal} 준비에 도움 되는 자격증이 있어요`,
          '접수 기간을 확인하세요',
          '자격증 보기',
          () =>
            setTimeout(
              () =>
                this.setState({
                  kit: 'cert',
                }),
              30,
            ),
        ]);
      const pf = raw.filter((x) => x.i < N && x.did.length && !Object.keys((s.pf || {})[x.n] || {}).length);
      if (pf.length > 2)
        out.push([
          'pf',
          0,
          '포트폴리오',
          `포트폴리오에 아직 안 옮긴 경험이 ${pf.length}개 있어요`,
          '잊기 전에 결과를 한 줄씩 적어 두세요',
          '포트폴리오 채우기',
          () => this.visit('port'),
        ]);
      return out;
    },
  });
}
