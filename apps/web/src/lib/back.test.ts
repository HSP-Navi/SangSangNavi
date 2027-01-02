import { describe, expect, it } from 'vitest';
import { clean } from './admin';
import { RN0, gapOf, geOf, rnMine } from './back';

describe('복학 안내', () => {
  it('내 소속·트랙 중 바뀌는 이름만 고른다', () => {
    const m = rnMine(['ICT디자인학부', '', '디지털콘텐츠·가상현실트랙', '빅데이터트랙']);
    expect(m.map((r) => r[2])).toEqual(['AI융합디자인학부', '지능형실감미디어공학트랙']);
    expect(rnMine(['AI응용학과'])).toEqual([]);
  });
  it('마지막으로 다닌 해에 따라 바뀐 것을 알려 준다', () => {
    expect(gapOf(2022, 2027)).toHaveLength(2);
    expect(gapOf(2025, 2027)).toHaveLength(1);
    expect(gapOf(2027, 2027)).toHaveLength(0);
  });
  it('24학번 이전만 교양 기준 차이를 알려 준다', () => {
    expect(geOf(2024)).toBe('');
    expect(geOf(2021)).toContain('19~23학번');
    expect(geOf(2018)).toContain('17~18학번');
  });
  it('담당자가 고친 이름 표는 형식을 지킨 줄만 남긴다', () => {
    const f = clean({ rn: [['학과', '예전학과', '새학과', ''], ['빈 줄'], 'x'] });
    expect(f.rn).toEqual([['학과', '예전학과', '새학과', '']]);
    expect(RN0.length).toBe(10);
  });
});
