import { SCHED0, readOps, type Sched } from './adminOps';

// 트랙 변경 신청 기간. 학교 담당자가 넣은 학사 일정에서 '트랙'이 들어간 일정을 찾는다.
// 담당자가 아직 넣지 않았으면 예시 일정을 쓰고, 화면에도 예시라고 적는다
export type TrackWin = Sched & {
  /** 시작까지 남은 날. 0 이하면 기간 중 */
  left: number;
  /** 지금 신청할 수 있나 */
  on: boolean;
};
const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayN = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 864e5;
};
export const isTrackEv = (s: Sched) => /트랙/.test(s.title) && /변경|신청|선택|포기/.test(s.title);

/** 아직 끝나지 않은 가장 가까운 트랙 변경 기간 */
export const trackWin = (now = new Date(), sched: Sched[] = readOps().sched ?? SCHED0): TrackWin | null => {
  const t = ymd(now),
    e = sched
      .filter((s) => isTrackEv(s) && s.to >= t)
      .sort((a, b) => a.from.localeCompare(b.from))[0];
  if (!e) return null;
  const left = dayN(e.from) - dayN(t);
  return { ...e, left, on: left <= 0 };
};
export const mdOf = (s: string) => `${+s.slice(5, 7)}월 ${+s.slice(8)}일`;
export const spanOf = (e: Sched) => (e.from === e.to ? mdOf(e.from) : `${mdOf(e.from)} ~ ${mdOf(e.to)}`);
/** 알림에 쓰는 한 줄 */
export const winTx = (w: TrackWin) =>
  w.on ? `트랙 변경 신청 기간이에요 (${mdOf(w.to)}까지)` : w.left === 1 ? '트랙 변경 신청이 내일 시작해요' : `트랙 변경 신청이 ${w.left}일 남았어요`;
