import { C, RULES, putC } from '../mock/data';

// 이 브라우저에만 저장한다. 서버가 생기면 load와 save만 바꾼다
export const STORE = 'ssnavi-1';
/** 저장하는 값. 나머지는 화면을 여닫는 값이라 저장하지 않는다 */
export const KEEP = [
  'rows',
  'lv',
  'goal',
  'way',
  'sel',
  'ph',
  'till',
  'ut',
  'gr',
  'cu',
  'nm',
  'dept',
  'tr1',
  'tr2',
  'inc',
  'gpa',
  'grd',
  'asg',
  'af',
  'pm',
  'pf',
  'pno',
  'prs',
  'poff',
  'asks',
  'okA',
  'room',
  'rmsg',
  'rhid',
  'p1',
  'p2',
  'tw',
  'pub',
  'posts',
  'frq',
  'frs',
  'fsh',
  'shp',
  'dark',
  'prof',
  'nrd',
  'nst',
  'men',
  'mnt',
  'rmm',
  'rmp',
  'rmh',
  'rmv',
  'rmj',
  'ifs',
  'rq',
  'to',
  'tsec',
  'dskip',
  'fq',
  'reg',
  'trTry',
  'bk9',
  'gok',
  'gsk',
  'frp',
  'fmt',
  'dms',
  'dmu',
  'ntS',
  'ifU',
  'obM',
  'ntX',
];
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE));
    if (!d || !Array.isArray(d.s.rows)) return null;
    (d.my || []).forEach((c) => {
      if (!C[c.n] || c.imp) putC(c);
    });
    const s = d.s;
    s.rows = s.rows.map((r) => r.filter((x) => C[x.n]));
    return s.rows.length === 2 * RULES[s.ut].tot - 1 + 2 * s.lv.length ? s : null;
  } catch (e) {
    return null;
  }
}
export function save(state: Record<string, any>) {
  const s: any = Object.fromEntries(KEEP.map((k) => [k, state[k]])),
    names = [...new Set<string>(s.rows.flat().map((x) => x.n))],
    my = names.filter((n) => C[n].my).map((n) => ({ ...C[n] }));
  try {
    localStorage.setItem(STORE, JSON.stringify({ s, my }));
  } catch (e) {
    /* 저장할 수 없는 브라우저에서는 이번에만 쓴다 */
  }
}
