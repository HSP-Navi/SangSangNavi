// 성향(6색)과 직업을 잇는 계산
// 근거: O*NET 흥미검사는 내 6개 점수와 직업의 6개 점수 모양을 상관으로 비교한다 (r ≥ .608 강한 일치, r ≥ .729 매우 강한 일치)
// 직업의 일 4개는 앞에 올수록 그 직업의 중심 일이다 (기록물관리사: 자료 선별 → 문서화 → 자료 조사 → 일정 관리)
import { KS } from '@sangsang/ui';
import { GRP, W } from '../mock/data';

/** 직업의 일 4개에 주는 비중. 앞이 중심 일. 합은 1 (예시값) */
export const JW = [0.35, 0.3, 0.2, 0.15];
/** 색이 흐릿할 때 믿음을 정하는 기준. 기록 수 n이 이만큼이면 확신 50% (예시값) */
export const CONF_K = 6;
/** 기록이 이보다 적으면 흥미 맞음을 말하지 않는다 */
export const FIT_MIN = 3;

const kindOf = (t: string) => W[t][0] as string;
const chipsOf = (line: string) => line.split(' ').filter(Boolean);

/** '또 해 보고 싶나요?' 답. 1 또 해 볼래요, 0 그저 그래요, -1 별로였어요 */
export const LIKE = [
  [1, '또 해 볼래요'],
  [0, '그저 그래요'],
  [-1, '별로였어요'],
] as const;
/** 흥미를 잴 때 답에 주는 무게 (예시값). 해 본 횟수(경험)는 답과 상관없이 그대로 센다 */
export const likeW = (lk?: number) => (lk === 1 ? 1.25 : lk === -1 ? 0.4 : 1);
/** 처음 검사 결과를 기록 몇 개만큼 믿을지 (예시값). 기록이 쌓일수록 검사 몫은 자연히 작아진다 */
export const PRIOR = 3;
/** 검사 1·2·3순위에 나눠 주는 몫 */
const PRIOR_W = [0.5, 0.33, 0.17];

/**
 * 흥미 모양. 해 본 일을 '또 해 보고 싶은지'로 무게를 달리해 세고, 처음 검사 결과를 기록 3개만큼 더한다
 * 근거: 흥미검사는 출발점(사전값), 실제 해 본 일은 쌓이는 증거 (사회인지진로이론, 디리클레 평균)
 */
export const int6Of = (recs: { did: string[]; lk?: number }[], seed: string[] = []) => {
  const o: Record<string, number> = Object.fromEntries(KS.map((k) => [k, 0]));
  recs.forEach((x) => x.did.forEach((t) => (o[kindOf(t)] += likeW(x.lk))));
  seed.slice(0, 3).forEach((k, i) => {
    if (k in o) o[k] += PRIOR * PRIOR_W[i];
  });
  return o;
};
/** 검사 결과가 나비에 남는 진하기. 기록이 없으면 1, 기록 6개면 1/3, 기록이 많을수록 옅어지지만 사라지지는 않는다 */
export const seedA = (n: number) => PRIOR / (PRIOR + n);

/** 직업의 일을 6색 비중으로 바꾼다 */
export const jobVec = (line: string) => {
  const o: Record<string, number> = Object.fromEntries(KS.map((k) => [k, 0]));
  chipsOf(line).forEach((t, i) => {
    o[kindOf(t)] += JW[i] ?? JW[JW.length - 1];
  });
  return o;
};

/** 피어슨 상관. 한쪽이 평평하면 0 */
export const pearson = (a: number[], b: number[]) => {
  const n = a.length,
    ma = a.reduce((q, x) => q + x, 0) / n,
    mb = b.reduce((q, x) => q + x, 0) / n;
  let sab = 0,
    saa = 0,
    sbb = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - ma,
      db = b[i] - mb;
    sab += da * db;
    saa += da * da;
    sbb += db * db;
  }
  return saa && sbb ? sab / Math.sqrt(saa * sbb) : 0;
};

export interface Fit {
  /** 모양 상관. 기록이 모자라면 null */
  r: number | null;
  /** 화면에 쓰는 말 */
  band: string;
  /** 0 모름, 1 거리 있음, 2 조금, 3 잘, 4 아주 잘 */
  lv: number;
}

/** 내 6색 횟수와 직업의 흥미 모양이 얼마나 닮았나 */
export const fitOf = (count6: Record<string, number>, line: string): Fit => {
  const n = KS.reduce((q, k) => q + (count6[k] || 0), 0);
  if (n < FIT_MIN) return { r: null, band: '기록이 더 필요해요', lv: 0 };
  const me = KS.map((k) => count6[k] || 0),
    jv = jobVec(line),
    r = pearson(
      me,
      KS.map((k) => jv[k]),
    );
  if (r >= 0.729) return { r, band: '흥미 아주 잘 맞음', lv: 4 };
  if (r >= 0.608) return { r, band: '흥미 잘 맞음', lv: 3 };
  if (r >= 0.3) return { r, band: '흥미 조금 맞음', lv: 2 };
  return { r, band: '흥미와 거리가 있음', lv: 1 };
};

/** 직업의 일을 얼마나 해 봤나. 중심 일일수록 크게 센다. 0~1 */
export const readyOf = (did: Set<unknown>, line: string) =>
  chipsOf(line).reduce((q, t, i) => q + (did.has(t) ? (JW[i] ?? 0) : 0), 0);

/** 추천 가산에 쓰는 중심 일 배수. 중심 일 1.0, 끝 일 약 0.7. 빠진 일을 채우는 힘은 유지하고 순서만 가른다 */
export const coreW = (i: number) => (i < 0 ? 0 : 0.5 + (0.5 * (JW[i] ?? JW[JW.length - 1])) / JW[0]);

/** 해 본 일 중 빠진 것을 중심 일 순서로 */
export const missOf = (did: Set<unknown>, line: string) => chipsOf(line).filter((t) => !did.has(t));

/** 근거가 얼마나 쌓였나. 0~1 */
export const confOf = (n: number) => n / (n + CONF_K);

/** 성향 이름. 1·2위가 가까우면 두 색을 함께 부른다 */
export const nameOf6 = (count6: Record<string, number>) => {
  const q = KS.filter((k) => count6[k]).sort((a, b) => count6[b] - count6[a]);
  if (!q.length) return '';
  const [a, b] = q,
    tot = q.reduce((s, k) => s + count6[k], 0);
  if (!b || count6[a] / tot >= 0.5 || count6[b] < count6[a] * 0.7) return GRP[a] + ' 유형';
  return GRP[a] + ' + ' + GRP[b] + ' 유형';
};

/** 각 색이 뜻하는 것. 색 안내에 쓴다 */
export const MEAN: Record<string, string> = {
  make: '손과 도구로 직접 만들고 고치면서 눈에 보이는 결과를 내는 일',
  dig: '궁금한 것을 찾아 읽고, 데이터와 실험으로 원인을 밝히는 일',
  show: '생각을 글·그림·영상·이야기로 새롭게 표현하는 일',
  with: '사람을 만나 듣고, 가르치고, 함께 맞춰 가는 일',
  lead: '목표를 세워 제안하고, 설득하고, 팀을 이끄는 일',
  sort: '자료를 분류하고, 일정·예산을 챙기고, 기록을 남기는 일',
};

/** 그 색에 속하는 해 본 일 3개 */
export const chipsOfKind = (k: string) =>
  Object.keys(W)
    .filter((t) => kindOf(t) === k)
    .map((t) => W[t][1] as string);
