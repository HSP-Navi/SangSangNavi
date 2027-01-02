import { shortT } from './Together';
import { KS, T, hash } from '@sangsang/ui';

// 꿀수다의 실시간 느낌. 서버가 없어서 다른 나비의 접속, 입력 중, 새 이야기는 모두 예시로 흘려보낸다
export const LIVE = {
  m: {},
  un: {},
  ty: {},
  nx: {},
  ix: {},
  lk: {},
  q: [],
  on: {},
  last: 0,
};
const LVT = [
  ['솔', '다들 다음 학기 시간표 짰어요?'],
  ['모카', '저는 {a} 전공필수부터 추가했어요'],
  ['그래프', '방학 특강 신청 열렸대요. 같이 들어요!'],
  ['파란연필', '오 정보 고마워요. 바로 신청할게요'],
  ['새벽버스', '{b} 과제 같이 할 분 있나요? 상상파크에서 모여요'],
  ['구름', '저요! 내일 저녁 괜찮아요'],
  ['책갈피', '저도 내일 가요. 몇 시예요?'],
];
const LVC = [
  ['솔', '오늘 필기 정리한 분 있나요?'],
  ['그래프', '작년에는 발표가 있었어요. 자료를 미리 모아 두면 편해요', '25년 2학기'],
  ['모카', '우와 꿀팁이네요. 감사해요!'],
  ['구름', '다음 주에 같이 복습할까요?'],
  ['보리', '좋아요! 도서관 스터디룸 어때요'],
  ['느린거북', '저는 기출보다 수업 예제를 다시 푼 게 도움이 됐어요', '25년 1학기'],
];
const LVF = [
  ['책갈피', '저는 전공기초를 들어 보고 정했어요'],
  ['종이배', '듣고 싶은 수업이 많은 트랙이 결국 맞더라고요'],
  ['솔', '설명회에서 물어본 것도 도움이 됐어요'],
];
const LVR = {
  ask: ['저도 궁금했어요! 같이 기다려 봐요', '저는 학부 사무실에 물어보고 바로 답을 들었어요'],
  crew: ['저 관심 있어요. 몇 명까지 모으세요?', '저도요! 요일만 맞으면 할래요'],
  plan: ['우와 계획 깔끔해요. 저도 참고할게요', '저랑 두 개나 겹쳐요. 반가워요!'],
  talk: ['맞아요, 저도 그래요', '반가워요! 자주 이야기해요'],
  info: ['저장해 둘게요'],
};
export const LSEC = 'ABAB',
  LPROF = {
    A: '박OO',
    B: '김OO',
  },
  agoOf = (ts) => {
    const m = Math.floor((Date.now() - ts) / 60000);
    return m < 1
      ? '방금'
      : m < 60
        ? m + '분 전'
        : m < 1440
          ? Math.floor(m / 60) + '시간 전'
          : Math.floor(m / 1440) + '일 전';
  };
const livePool = (k) => (k.startsWith('c:') ? LVC : k === 'f' ? LVF : LVT);
const liveMsg = (k, trs, [w, t, y], i, re?) => {
  const c = k.startsWith('c:') ? k.slice(2) : '',
    z = LSEC[i % 4],
    sw = i % 2 && trs.length === 2 ? [trs[1], trs[0]] : trs;
  return {
    id: 'v' + Date.now() + i,
    ts: Date.now(),
    k: /\?$/.test(t) ? 'ask' : 'talk',
    t: t.replace('{a}', shortT(trs[0] || '우리')).replace('{b}', shortT(trs[1] || trs[0] || '우리')),
    y: c ? y || '' : null,
    sec: z,
    tag: c
      ? [c, z + '분반', LPROF[z] + ' 교수님', w + '(익명)']
      : [
          `${2 + (i % 3)}학년`,
          ...(k.startsWith('p') && sw.length
            ? [sw.map((q, j) => `${j + 1}트랙 ${shortT(q)}`).join(' · ')]
            : []),
          w + '(익명)',
        ],
    live: 1,
    r: [],
    ...(re
      ? {
          re,
        }
      : {}),
  };
};
// 1초마다: 열어 둔 방에는 입력 중 표시 뒤에 이야기가 오고, 다른 방에는 가끔 새 이야기가 쌓인다
export const liveTick = (cur, rooms, trs) => {
  const now = Date.now();
  if (typeof document !== 'undefined' && document.hidden) return false;
  let ch = false;
  const next = (k) => {
      const p = livePool(k),
        i = LIVE.ix[k] === undefined ? Math.floor(hash(k) * 2) : LIVE.ix[k];
      return i < p.length ? [p[i], i] : null;
    },
    push = (k, m) => {
      LIVE.m[k] = [...(LIVE.m[k] || []), m];
      ch = true;
    };
  if (cur) {
    LIVE.un[cur] = 0;
    if (LIVE.nx[cur] === undefined) LIVE.nx[cur] = now + 3500;
    const ty = LIVE.ty[cur],
      q = LIVE.q.find((x) => x.k === cur && x.at <= now);
    if (ty && ty.end <= now) {
      push(cur, ty.m());
      LIVE.ty[cur] = null;
      LIVE.nx[cur] = now + 9000 + Math.random() * 7000;
    } else if (!ty && q) {
      LIVE.q = LIVE.q.filter((x) => x !== q);
      LIVE.ty[cur] = {
        w: q.w,
        end: now + 2600,
        m: () => liveMsg(cur, trs, [q.w, q.t] as any, q.i, q.re),
      };
      ch = true;
    } else if (!ty && LIVE.nx[cur] <= now) {
      const n = next(cur);
      if (n) {
        LIVE.ix[cur] = n[1] + 1;
        LIVE.ty[cur] = {
          w: n[0][0],
          end: now + 2200,
          m: () => liveMsg(cur, trs, n[0], n[1]),
        };
        ch = true;
      } else LIVE.nx[cur] = Infinity;
    }
  }
  if (now - LIVE.last > 7500) {
    LIVE.last = now;
    const o = rooms.filter((k) => k !== cur && next(k));
    if (o.length) {
      const k = o[Math.floor(Math.random() * o.length)],
        n = next(k);
      LIVE.ix[k] = n[1] + 1;
      push(k, liveMsg(k, trs, n[0], n[1]));
      LIVE.un[k] = (LIVE.un[k] || 0) + 1;
    }
    if (cur) {
      const b = LIVE.on[cur] || 5;
      LIVE.on[cur] = Math.max(3, Math.min(9, b + (Math.random() > 0.45 ? 1 : -1)));
    }
    ch = true;
  }
  return ch;
};
export const liveMine = (k, m) => {
  const l = LVR[m.k] || LVR.talk,
    a = [
      ['솔', 1],
      ['모카', 2],
    ];
  l.forEach((t, i) =>
    LIVE.q.push({
      k,
      at: Date.now() + 1800 + i * 7000,
      w: a[i][0],
      i: a[i][1],
      t,
      re: m.re || m.id,
    }),
  );
  setTimeout(() => {
    LIVE.lk[m.id] = 1;
  }, 3000);
  setTimeout(() => {
    LIVE.lk[m.id] = 3;
  }, 9000);
};
export const FlyI = ({ n, z = 34 }: any) => {
  const k = KS[Math.floor(hash(n) * 6) % 6];
  return (
    <span
      className="lg-a"
      style={{
        width: z,
        height: z,
        background: T[k][3],
      }}
      aria-hidden
    >
      <svg width={z * 0.66} height={z * 0.66} viewBox="0 0 24 24">
        <path
          d="M12 11C9 4 3 3.500 2.500 7.500 2 11.500 6 13.500 11 13 7 14 5.500 17 7.500 19.500 9.500 21.500 11.700 18 12 14.500 12.300 18 14.500 21.500 16.500 19.500 18.500 17 17 14 13 13 18 13.500 22 11.500 21.500 7.500 21 3.500 15 4 12 11z"
          fill={T[k][1]}
        />
      </svg>
    </span>
  );
};
