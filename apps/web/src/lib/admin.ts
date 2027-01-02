import { C, J, JD, W } from '../mock/data';

// 학교 담당자가 직업의 중심 일 4개·설명, 과목·활동이 키우는 일을 고쳐 쓰는 자료.
// 지금은 이 브라우저에만 저장되고, 파일로 내보내 다른 컴퓨터에서 불러올 수 있다.
// 앱이 그리기 전에 반영되도록 setup.ts 맨 앞에서 불러온다.
export const ADMIN = 'snv-admin';
export type Fix = {
  j?: Record<string, string>;
  jd?: Record<string, string>;
  c?: Record<string, string[]>;
  /** 이름 바뀐 표 [구분, 예전 이름, 바뀐 이름, 알아 둘 점]. 있으면 기본 표 대신 쓴다 */
  rn?: [string, string, string, string][];
};

const ORIG = {
  j: { ...J } as Record<string, string>,
  jd: { ...JD } as Record<string, string>,
  c: Object.fromEntries(Object.keys(C).map((n) => [n, [...C[n].ts]])) as Record<string, string[]>,
};
export const origJ = (n: string) => ORIG.j[n];
export const origJD = (n: string) => ORIG.jd[n];
export const origC = (n: string) => ORIG.c[n];

const okT = (t: unknown) => typeof t === 'string' && t in W;
// 잘못 고친 파일이 들어와도 앱이 멈추지 않게, 있는 직업·과목과 있는 일만 받는다
export const clean = (x: any): Fix => {
  const o: Fix = { j: {}, jd: {}, c: {} };
  if (!x || typeof x !== 'object') return o;
  Object.entries(x.j || {}).forEach(([n, v]) => {
    const l = String(v).split(' ').filter(okT);
    if (n in ORIG.j && l.length === 4 && new Set(l).size === 4) o.j![n] = l.join(' ');
  });
  Object.entries(x.jd || {}).forEach(([n, v]) => {
    const d = String(v).trim().slice(0, 60);
    if (n in ORIG.j && d) o.jd![n] = d;
  });
  Object.entries(x.c || {}).forEach(([n, v]) => {
    const l = Array.isArray(v) ? [...new Set(v.filter(okT))] : [];
    if (n in ORIG.c && l.length) o.c![n] = l as string[];
  });
  if (Array.isArray(x.rn))
    o.rn = x.rn
      .filter((r) => Array.isArray(r) && r[1] && r[2])
      .slice(0, 80)
      .map(
        (r) =>
          [0, 1, 2, 3].map((i) =>
            String(r[i] || '')
              .trim()
              .slice(0, 60),
          ) as [string, string, string, string],
      );
  if (o.rn && !o.rn.length) delete o.rn;
  return o;
};
export const readFix = (): Fix => {
  try {
    return clean(JSON.parse(localStorage.getItem(ADMIN) || 'null'));
  } catch {
    return clean(null);
  }
};
export const fixCount = (f: Fix = readFix()) =>
  Object.keys(f.j || {}).length +
  Object.keys(f.jd || {}).length +
  Object.keys(f.c || {}).length +
  (f.rn ? 1 : 0);

export const applyFix = (f: Fix) => {
  Object.keys(ORIG.j).forEach((n) => {
    (J as any)[n] = f.j?.[n] || ORIG.j[n];
    if (n in ORIG.jd || f.jd?.[n]) (JD as any)[n] = f.jd?.[n] || ORIG.jd[n];
  });
  Object.keys(ORIG.c).forEach((n) => {
    if (C[n]) C[n].ts = [...(f.c?.[n] || ORIG.c[n])];
  });
};
// 저장하면 화면을 새로 불러와 모든 추천을 고친 자료로 다시 계산한다
export const saveFix = (f: Fix) => {
  const v = clean(f);
  try {
    if (fixCount(v)) localStorage.setItem(ADMIN, JSON.stringify(v));
    else localStorage.removeItem(ADMIN);
  } catch {
    /* 저장할 수 없는 브라우저에서는 이번에만 쓴다 */
  }
  applyFix(v);
};

// 저장소를 막아 둔 브라우저(앱 안 미리보기 등)에서는 localStorage를 읽기만 해도 오류가 나므로 감싼다
try {
  if (typeof localStorage !== 'undefined') applyFix(readFix());
} catch {
  /* 처음 자료 그대로 쓴다 */
}
