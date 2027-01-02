import { describe, expect, it } from 'vitest';
import { SNR } from '../mock/people-data';
import { allRoads, applyOps, badWord, cleanOps, emptyOps, saveOps } from './adminOps';
import { parseCsv } from '../features/admin/Admin';

describe('학교 담당자 바꾼 것', () => {
  it('숨긴 길은 빠지고 되돌리면 다시 나온다', () => {
    const n = allRoads().length;
    applyOps({ ...emptyOps(), off: ['s1'] });
    expect(SNR.some((r) => r.id === 's1')).toBe(false);
    expect(SNR.length).toBe(n - 1);
    applyOps(emptyOps());
    expect(SNR.length).toBe(n);
  });
  it('배지를 바꾸고 빈 글자면 지운다', () => {
    applyOps({ ...emptyOps(), badge: { s1: '취업 선배' } });
    expect((SNR.find((r) => r.id === 's1') as any).bd).toBe('취업 선배');
    applyOps({ ...emptyOps(), badge: { s1: '' } });
    expect((SNR.find((r) => r.id === 's1') as any).bd).toBeUndefined();
    applyOps(emptyOps());
  });
  it('망가진 저장값도 받아 준다', () => {
    const o = cleanOps({ off: 'x', sched: [{ id: 1, title: '수강신청', from: '2027-02-08', to: '2027-02-12' }, { title: '틀림', from: '어제' }] });
    expect(o.off).toEqual([]);
    expect(o.sched?.length).toBe(1);
  });
  it('막아 둔 낱말은 띄어 써도 걸린다', () => {
    saveOps({ ...emptyOps(), words: ['대리 출석'] });
    expect(badWord('대리출석 해 줄 사람')).toBe('대리 출석');
    expect(badWord('출석 확인')).toBe('');
    saveOps(emptyOps());
  });
});

describe('CSV 읽기', () => {
  it('따옴표 안 쉼표와 줄바꿈, BOM을 읽는다', () => {
    expect(parseCsv('\ufeff아이디,과목명\r\nc1,"자료구조, 기초"\n"c2","두 줄\n설명"\n')).toEqual([
      ['아이디', '과목명'],
      ['c1', '자료구조, 기초'],
      ['c2', '두 줄\n설명'],
    ]);
  });
});
