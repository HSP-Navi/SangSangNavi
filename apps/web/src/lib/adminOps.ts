import { SNR } from '../mock/people-data';

// 학교 담당자 화면에서 바꾼 것 (추천 길 배지·숨김, 신고 처리, 선배 답, 학사 일정, 올린 자료 기록).
// 서버를 붙이기 전까지는 이 브라우저에만 남는다. 서버를 붙이면 같은 모양으로 /api/admin/* 에 보낸다.
// 앱이 그리기 전에 반영되도록 setup.ts 맨 앞에서 불러온다.
export const OPS = 'ssnavi-admin-ops';
export type Sched = { id: string; title: string; from: string; to: string; ex?: boolean };
export type Up = { kind: string; file: string; rows: number; mode: string; at: string };
export type Ops = {
  /** 선배 길 id → 배지. 빈 글자는 배지 없음 */
  badge: Record<string, string>;
  /** 학생 화면에서 숨긴 선배 길 */
  off: string[];
  /** null이면 예시 일정을 쓴다 */
  sched: Sched[] | null;
  /** 숨긴 신고 글·쪽지 id */
  hide: string[];
  /** '문제없음'으로 닫은 신고 id */
  ok: string[];
  /** 막을 낱말 */
  words: string[];
  /** 선배 질문 id → 올린 답 */
  ans: Record<string, string>;
  ups: Up[];
};
/** 담당자가 아직 일정을 넣지 않았을 때 쓰는 예시 학사 일정 */
export const SCHED0: Sched[] = [
  { id: 'e1', title: '2026-2학기 중간고사', from: '2026-10-19', to: '2026-10-25', ex: true },
  { id: 'e2', title: '2027-1학기 수강 꾸러미 담기', from: '2026-11-16', to: '2026-11-20', ex: true },
  { id: 'e3', title: '2026-2학기 기말고사', from: '2026-12-14', to: '2026-12-20', ex: true },
  { id: 'e4', title: '겨울방학 트랙 변경 신청', from: '2027-01-11', to: '2027-01-15', ex: true },
  { id: 'e5', title: '2027-1학기 수강신청', from: '2027-02-08', to: '2027-02-12', ex: true },
  { id: 'e6', title: '2027-1학기 개강', from: '2027-03-02', to: '2027-03-02', ex: true },
  { id: 'e7', title: '여름방학 트랙 변경 신청', from: '2027-07-05', to: '2027-07-09', ex: true },
];
export const emptyOps = (): Ops => ({ badge: {}, off: [], sched: null, hide: [], ok: [], words: [], ans: {}, ups: [] });

const arr = (x: unknown) => (Array.isArray(x) ? x.map(String) : []);
const obj = (x: unknown) =>
  x && typeof x === 'object' && !Array.isArray(x)
    ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, String(v ?? '')]))
    : {};
export const cleanOps = (x: any): Ops => {
  const o = emptyOps();
  if (!x || typeof x !== 'object') return o;
  o.badge = obj(x.badge);
  o.off = arr(x.off);
  o.hide = arr(x.hide);
  o.ok = arr(x.ok);
  o.words = arr(x.words).slice(0, 200);
  o.ans = obj(x.ans);
  if (Array.isArray(x.sched))
    o.sched = x.sched
      .filter((s) => s && s.title && /^\d{4}-\d\d-\d\d$/.test(s.from) && /^\d{4}-\d\d-\d\d$/.test(s.to))
      .map((s) => ({ id: String(s.id), title: String(s.title).slice(0, 40), from: s.from, to: s.to, ex: !!s.ex }));
  if (Array.isArray(x.ups)) o.ups = x.ups.slice(0, 50);
  return o;
};

// 숨겨도 되돌릴 수 있게 처음 목록과 처음 배지를 따로 둔다
const ALL = SNR.slice();
const BD0: Record<string, string | undefined> = Object.fromEntries(ALL.map((r: any) => [r.id, r.bd]));
export const allRoads = () => ALL as any[];
export const origBadge = (id: string) => BD0[id];
/** 숨긴 선배라도 이미 나눈 대화는 열리게, 전체에서 찾는다 */
export const roadById = (id: string) => ALL.find((r) => r.id === id);

export const applyOps = (o: Ops) => {
  SNR.length = 0;
  ALL.forEach((r: any) => {
    const b = o.badge[r.id];
    r.bd = b === undefined ? BD0[r.id] : b || undefined;
    if (!o.off.includes(r.id)) SNR.push(r);
  });
};

export const readOps = (): Ops => {
  try {
    return cleanOps(JSON.parse(localStorage.getItem(OPS) || 'null'));
  } catch {
    return emptyOps();
  }
};
export const saveOps = (o: Ops) => {
  applyOps(o);
  try {
    localStorage.setItem(OPS, JSON.stringify(o));
  } catch {
    /* 저장이 막힌 곳에서는 이번에 연 동안만 반영된다 */
  }
};

try {
  if (typeof localStorage !== 'undefined') applyOps(readOps());
} catch {
  /* 처음 자료 그대로 쓴다 */
}

/** 학교가 막아 둔 낱말이 글에 있으면 그 낱말을 돌려준다 */
export const badWord = (t: string) => {
  const s = t.replace(/\s+/g, '');
  return readOps().words.find((w) => w && s.includes(w.replace(/\s+/g, ''))) || '';
};
export const badSay = (w: string) => `학교에서 막아 둔 말(‘${w}’)이 있어서 올릴 수 없어요`;
