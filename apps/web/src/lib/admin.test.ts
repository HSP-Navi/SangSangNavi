import { describe, expect, it } from 'vitest';
import { C, J } from '../mock/data';
import { applyFix, clean, fixCount, origJ } from './admin';

describe('학교 담당자 자료 고치기', () => {
  const j0 = Object.keys(J)[0],
    c0 = Object.keys(C)[0];
  it('없는 직업·없는 일·4개가 아닌 목록은 버린다', () => {
    const f = clean({
      j: { [j0]: 'o1 o2 o3 m1', 없는직업: 'o1 o2 o3 m1', [Object.keys(J)[1]]: 'o1 o2 zz m1' },
      c: { [c0]: ['d1', 'qq'], 없는과목: ['d1'] },
      jd: { [j0]: '  새 설명  ' },
    });
    expect(f.j).toEqual({ [j0]: 'o1 o2 o3 m1' });
    expect(f.c).toEqual({ [c0]: ['d1'] });
    expect(f.jd).toEqual({ [j0]: '새 설명' });
    expect(fixCount(f)).toBe(3);
    expect(fixCount(clean('망가진 파일'))).toBe(0);
  });
  it('반영하고 되돌리면 처음 자료로 돌아온다', () => {
    const was = [...C[c0].ts];
    applyFix({ j: { [j0]: 'o1 o2 o3 m1' }, c: { [c0]: ['d1'] } });
    expect(J[j0]).toBe('o1 o2 o3 m1');
    expect(C[c0].ts).toEqual(['d1']);
    applyFix({});
    expect(J[j0]).toBe(origJ(j0));
    expect(C[c0].ts).toEqual(was);
  });
});
