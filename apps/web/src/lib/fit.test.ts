import { describe, expect, it } from 'vitest';
import { J, W } from '../mock/data';
import { JW, confOf, fitOf, int6Of, jobVec, likeW, missOf, nameOf6, pearson, readyOf, seedA } from './fit';

const six = (o: Partial<Record<string, number>>) => ({
  make: 0,
  dig: 0,
  show: 0,
  with: 0,
  lead: 0,
  sort: 0,
  ...o,
});
// 예시 학생 지우: 정리 39, 표현 35, 함께 12, 파고듦 9, 이끎 5, 만듦 0
const jiwoo = six({ sort: 39, show: 35, with: 12, dig: 9, lead: 5 });

describe('흥미 모양 맞춤', () => {
  it('상관은 같은 모양이면 1, 반대면 -1', () => {
    expect(pearson([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
    expect(pearson([1, 2, 3], [3, 2, 1])).toBeCloseTo(-1);
    expect(pearson([1, 1, 1], [1, 2, 3])).toBe(0);
  });
  it('직업 비중은 합이 1이고 중심 일이 가장 크다', () => {
    Object.values(J).forEach((line) => {
      const v = jobVec(line);
      expect(Object.values(v).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    });
    expect(JW[0]).toBeGreaterThan(JW[JW.length - 1]);
  });
  it('지우와 기록물관리사는 O*NET 기준 "잘 맞음"', () => {
    const f = fitOf(jiwoo, J['기록물관리사']);
    expect(f.r).toBeGreaterThan(0.608);
    expect(f.lv).toBe(3);
  });
  it('지우에게 제작 중심 직업은 정리 중심 직업보다 덜 맞는다', () => {
    const a = fitOf(jiwoo, J['임베디드 개발자']).r ?? 0,
      b = fitOf(jiwoo, J['기록물관리사']).r ?? 0;
    expect(a).toBeLessThan(b);
  });
  it('기록이 3개 미만이면 맞음을 말하지 않는다', () => {
    const f = fitOf(six({ sort: 2 }), J['기록물관리사']);
    expect(f.r).toBeNull();
    expect(f.lv).toBe(0);
  });
});

describe('준비 정도', () => {
  const line = J['기록물관리사'],
    chips = line.split(' ');
  it('해 본 일이 늘면 절대 내려가지 않는다', () => {
    const did = new Set<string>();
    let prev = 0;
    chips.forEach((t) => {
      did.add(t);
      const v = readyOf(did, line);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    });
    expect(prev).toBeCloseTo(1);
  });
  it('중심 일을 해 본 쪽이 끝 일을 해 본 쪽보다 높다', () => {
    expect(readyOf(new Set([chips[0]]), line)).toBeGreaterThan(readyOf(new Set([chips[3]]), line));
  });
  it('관계없는 일은 준비에 안 들어간다', () => {
    const other = Object.keys(W).find((t) => !chips.includes(t))!;
    expect(readyOf(new Set([other]), line)).toBe(0);
  });
  it('빠진 일은 중심 일 순서로 나온다', () => {
    expect(missOf(new Set([chips[1]]), line)).toEqual([chips[0], chips[2], chips[3]]);
  });
});

describe('믿음과 이름', () => {
  it('근거가 늘수록 믿음이 오르고 1을 넘지 않는다', () => {
    expect(confOf(0)).toBe(0);
    expect(confOf(6)).toBeCloseTo(0.5);
    expect(confOf(3)).toBeLessThan(confOf(12));
    expect(confOf(1000)).toBeLessThan(1);
  });
  it('1·2위가 비슷하면 두 색을 함께, 차이가 크면 하나로', () => {
    expect(nameOf6(jiwoo)).toBe('기록·정리 + 표현·창작 유형');
    expect(nameOf6(six({ sort: 10, show: 3 }))).toBe('기록·정리 유형');
    expect(nameOf6(six({}))).toBe('');
  });
});

describe('추천 가산', () => {
  it('중심 일이 더 크지만 끝 일도 빠진 일을 채우는 힘이 남는다', async () => {
    const { coreW } = await import('./fit');
    expect(coreW(0)).toBe(1);
    expect(coreW(3)).toBeGreaterThan(0.6);
    expect(coreW(3)).toBeLessThan(coreW(0));
    expect(coreW(-1)).toBe(0);
  });
});

describe('흥미 모양: 검사 + 기록 + 또 해 보고 싶은지', () => {
  it('기록이 없으면 검사 결과 상위 3색만 남는다', () => {
    const o = int6Of([], ['sort', 'show', 'with']);
    expect(o.sort).toBeGreaterThan(o.show);
    expect(o.show).toBeGreaterThan(o.with);
    expect(o.make + o.dig + o.lead).toBe(0);
    expect(o.sort + o.show + o.with).toBeCloseTo(3);
  });
  it('또 해 보고 싶은 기록은 더 크게, 별로였던 기록은 작게 센다', () => {
    const a = int6Of([{ did: ['m1'], lk: 1 }]),
      b = int6Of([{ did: ['m1'] }]),
      c = int6Of([{ did: ['m1'], lk: -1 }]);
    expect(a.make).toBeGreaterThan(b.make);
    expect(c.make).toBeLessThan(b.make);
    expect(c.make).toBeGreaterThan(0);
    expect(likeW(undefined)).toBe(1);
  });
  it('기록이 쌓일수록 검사 결과는 옅어지지만 사라지지 않는다', () => {
    expect(seedA(0)).toBe(1);
    expect(seedA(6)).toBeCloseTo(1 / 3);
    expect(seedA(100)).toBeGreaterThan(0);
    expect(seedA(10)).toBeLessThan(seedA(5));
  });
});
