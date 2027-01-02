import { describe, expect, it } from 'vitest';
import { trackWin, winTx } from './trackTime';

const S = [
  { id: 'a', title: '2027-1학기 수강신청', from: '2027-02-08', to: '2027-02-12' },
  { id: 'b', title: '겨울방학 트랙 변경 신청', from: '2027-01-11', to: '2027-01-15' },
  { id: 'c', title: '여름방학 트랙 변경 신청', from: '2027-07-05', to: '2027-07-09' },
];
const at = (s: string) => new Date(s + 'T09:00:00');

describe('트랙 변경 기간', () => {
  it('가장 가까운 트랙 일정과 남은 날을 센다', () => {
    const w = trackWin(at('2027-01-02'), S)!;
    expect(w.id).toBe('b');
    expect(w.left).toBe(9);
    expect(winTx(w)).toBe('트랙 변경 신청이 9일 남았어요');
  });
  it('기간 중이면 마감일을 알린다', () => {
    const w = trackWin(at('2027-01-13'), S)!;
    expect(w.on).toBe(true);
    expect(winTx(w)).toBe('트랙 변경 신청 기간이에요 (1월 15일까지)');
  });
  it('끝나면 다음 기간으로 넘어가고, 없으면 null', () => {
    expect(trackWin(at('2027-01-16'), S)!.id).toBe('c');
    expect(trackWin(at('2027-08-01'), S)).toBeNull();
  });
});
