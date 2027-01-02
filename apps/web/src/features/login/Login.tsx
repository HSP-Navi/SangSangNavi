import * as React from 'react';
import { BF9, Logo, WORD9 } from '@sangsang/ui';

// ===== 로그인과 로그아웃. 체험판이라 학번과 비밀번호를 받지 않는다 =====
export const OUT = 'ssnavi-out',
  isOut = () => {
    try {
      return localStorage.getItem(OUT) === '1';
    } catch (e) {
      return false;
    }
  },
  setOut = (on) => {
    try {
      if (on) localStorage.setItem(OUT, '1');
      else localStorage.removeItem(OUT);
    } catch (e) {
      /* 이번에만 */
    }
  };
// 길 끝의 나비(∞). 지도와 같은 모양을 쓴다
const LgArt = () => {
  const P = (d, c, w, k) => <path key={k} d={d} className={c} strokeWidth={w} />,
    lg = (id, a, b) => (
      <linearGradient key={id} id={id} x1={0} y1={0} x2={0} y2={1}>
        <stop offset={0} className={a} />
        <stop offset={1} className={b} />
      </linearGradient>
    );
  // 가운데가 y만큼 내려왔을 때 길의 반쪽 너비. 멀수록 좁다
  const rd = (f, a = 0, b = 1) => {
    const L = [],
      R = [];
    for (let n = 0; n <= 24; n++) {
      const t = a + ((b - a) * n) / 24,
        y = 590 + 430 * t,
        w = (15 + 215 * t ** 1.3) * f,
        x = 500;
      L.push(`${(x - w).toFixed(1)} ${y.toFixed(1)}`);
      R.unshift(`${(x + w).toFixed(1)} ${y.toFixed(1)}`);
    }
    return 'M' + [...L, ...R].join('L') + 'z';
  };
  const tree = ([x, y, r]) => (
    <g key={'t' + x}>
      <ellipse cx={x + r * 0.4} cy={y} rx={r * 1.1} ry={r * 0.32} className="a-sh" />
      <circle cx={x} cy={y - r} r={r} className="a-t1" />
      <circle cx={x - r * 0.25} cy={y - r * 1.35} r={r * 0.6} className="a-t2" />
    </g>
  );
  const bld = ([x, y, w, t]) => (
    <g key={'b' + x}>
      <path d={`M${x} ${y}V${y - t}h${w}V${y}z`} className="a-b1" />
      <path d={`M${x + w} ${y}V${y - t}l${w * 0.24} ${-w * 0.1}V${y - w * 0.1}z`} className="a-b2" />
      <path d={`M${x} ${y - t}l${w * 0.24} ${-w * 0.1}h${w}l${-w * 0.24} ${w * 0.1}z`} className="a-b3" />
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2, 3].map((c) => (
          <rect
            key={r + '-' + c}
            x={x + w * (0.1 + c * 0.22)}
            y={y - t * (0.86 - r * 0.27)}
            width={w * 0.13}
            height={t * 0.13}
            className="a-w"
          />
        )),
      )}
    </g>
  );
  return (
    <svg viewBox="0 -50 1000 1050" preserveAspectRatio="xMidYMax meet" aria-hidden>
      <defs>
        <linearGradient id="lo-s" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} className="a-s1" />
          <stop offset={1} className="a-s2" />
        </linearGradient>
        {lg('lo-l', 'a-l1', 'a-l2')}
        {lg('lo-r', 'a-r1', 'a-r2')}
        {lg('lo-d', 'a-d1', 'a-d2')}
      </defs>
      <rect x={-600} y={-900} width={2200} height={1500} fill="url(#lo-s)" />
      <path d="M-600 590q160-46 330-20t300-14 260 6 240-10 300 12 330-14 440 30v430H-600z" className="a-h" />
      <rect x={-600} y={590} width={2200} height={420} className="a-g" />
      {[
        [120, 640, 92, 70],
        [770, 636, 84, 62],
        [262, 616, 54, 38],
      ].map(bld)}
      {[
        [60, 720, 20],
        [215, 690, 14],
        [330, 660, 11],
        [395, 628, 8],
        [690, 650, 11],
        [735, 700, 17],
        [880, 700, 15],
        [950, 770, 26],
        [90, 850, 34],
        [610, 624, 7],
      ].map(tree)}
      <path d={rd(1.1)} className="a-e" />
      <path d={rd(1)} className="a-r" />
      <path d={rd(0.26)} className="a-n" />
      {[0.06, 0.17, 0.31, 0.48, 0.7].flatMap((t) =>
        [-1, 1].map((q) => {
          const y = 590 + 430 * t,
            w = 15 + 215 * t ** 1.3,
            x = 500 + q * w * 0.62;
          return (
            <path
              key={t + '' + q}
              d={`M${x - w * 0.03} ${y}h${w * 0.06}l${q * w * 0.1} ${36 * t + 9}h${-w * 0.08}z`}
              fill="#fff"
            />
          );
        }),
      )}
      <g transform={`translate(500 ${600 - BF9.H * 1.32}) scale(1.32)`} className="a-bf">
        {BF9.fe.map((d, i) => P(d, 'a-e', 0, 'e' + i))}
        {BF9.fr.map((d, i) => P(d, 'a-r', 0, 'r' + i))}
        {BF9.fb.map((d, i) => P(d, 'a-n', 0, 'n' + i))}
        {BF9.lo.map((d, i) => P(d, 'a-gp', 7, 'g' + i))}
        {BF9.li.map((d, i) => P(d, 'a-lo', 0, 'l' + i))}
        {BF9.lo.map((d, i) => P(d, 'a-n', 0, 'o' + i))}
        {P(BF9.up, 'a-gp', 25, 1)}
        {P(BF9.wl, 'a-wl', 0, 2)}
        {P(BF9.wr, 'a-wr', 0, 3)}
        {P(BF9.up, 'a-ln', 14, 4)}
        <path
          key={5}
          d={BF9.over}
          className="a-gp"
          strokeWidth={20}
          style={{
            strokeLinecap: 'butt',
          }}
        />
        {P(BF9.hi, 'a-ln', 14, 6)}
        <path
          className="lo-go"
          d={BF9.up}
          fill="none"
          strokeWidth={14}
          strokeLinecap="round"
          pathLength={100}
        />
      </g>
      <text x={500} y={62} textAnchor="middle" className="a-x">
        {WORD9}
      </text>
      <text x={500} y={128} textAnchor="middle" className="a-x2">
        <tspan className="a-x2a">상상Navi</tspan>
        <tspan className="a-x2b">gation</tspan>
      </text>
      <image href="img/boogi-back.png" x={360} y={752} width={290} height={200} />
    </svg>
  );
};
export const Login = ({ app }: any) => {
  const s = app.state,
    has = !app.fresh,
    t = React.useRef(null);
  React.useEffect(() => {
    if (t.current)
      t.current.focus({
        preventScroll: true,
      });
  }, []);
  const f = app.ST[app.nowI] && app.ST[app.nowI].f;
  return (
    <div className={'ss lo' + (s.dark ? ' dk' : '')}>
      <div className="lo-a">
        <LgArt />
      </div>
      <main className="lo-f">
        <div>
          <Logo />
          <h1 tabIndex={-1} ref={t}>
            {has ? '다시 만나서 반가워요' : '만나서 반가워요'}
          </h1>
          <p className="lo-p">
            {has
              ? '하던 계획을 그대로 이어서 볼 수 있어요'
              : '몇 가지만 답하면 졸업까지 가는 길을 그려 드려요'}
          </p>
          {has && (
            <button className="lo-u" onClick={() => app.logIn('go')}>
              <i>{s.nm.slice(0, 1)}</i>
              <span>
                <b>{s.nm}</b>
                <small>{[f, s.goal].filter(Boolean).join(' · ')}</small>
              </span>
              <em>이어서 하기</em>
            </button>
          )}
          <button className={has ? 'lo-2' : 'lo-1'} onClick={() => app.logIn('new')}>
            {has ? '처음부터 새로 시작하기' : '로그인하고 시작하기'}
          </button>
          {!has && (
            <button className="lo-2" onClick={() => app.logIn('demo')}>
              예시 학생으로 둘러보기
            </button>
          )}
          <a className="lo-ad" href="#/admin">
            학교 담당자로 들어가기
          </a>
        </div>
      </main>
    </div>
  );
};
