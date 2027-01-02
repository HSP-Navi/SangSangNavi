import { C, DUAL, HASD, J, PRE, W, Y4, josa } from '../mock/data';
import { areaOf } from './roadmap';
import { openOf } from './terms';

// 코스 안내: 자동으로 깔린 계획의 과목·활동마다 "왜 여기 있는지"를 학생 말로 풀어 준다.
// 이유는 저장하지 않고 지금 상태(트랙, 목적지, 입학 유형)로 매번 다시 계산해서, 진로를 바꿔도 설명이 맞게 따라간다.

/** 이유 꼬리표. [이름, 한 줄 뜻] */
export const TAG = {
  must: ['교양필수', '졸업하려면 누구나 꼭 들어야 하는 교양'],
  base: ['전공기초', '트랙 수업을 듣기 전에 바탕이 되는 수업'],
  req: ['트랙 필수', '트랙을 마치려면 꼭 들어야 하는 전공 수업'],
  goal: ['목적지', '목적지 직업이 하는 일을 미리 해 보는 수업·활동'],
  trk: ['트랙 수업', '트랙 전공 39학점을 채우는 전공선택'],
  wide: ['넓히기', '다른 트랙 수업으로 자유선택 학점을 채우며 경험을 넓힘'],
  area: ['교양 분야', '선택필수교양 분야를 고르게 채움'],
  gen: ['교양', '관심 가는 주제로 골라 듣는 교양'],
  free: ['빈자리', '졸업 학점을 채우려고 남겨 둔 자리. 듣고 싶은 수업으로 바꿔서 추가하기'],
  pt: ['비교과 점수', '졸업에 필요한 비교과 점수를 채움'],
  out: ['교외 활동', '학교 밖에서 해 보는 활동'],
  mine: ['내가 고름', '직접 추가한 것'],
} as const;
export type TagK = keyof typeof TAG;
/** 안내에서 꼬리표를 보여 줄 순서 */
export const TAGS: TagK[] = [
  'must',
  'base',
  'req',
  'goal',
  'trk',
  'area',
  'wide',
  'gen',
  'free',
  'pt',
  'out',
  'mine',
];

const isMaj = (c) => /^전공|다른 트랙/.test(c.cat);
const tr0 = (t) => String(t || '').replace(/트랙$/, ' 트랙');
const seaTx = (c) => {
  const o = openOf(c);
  return o === '1' || o === '2' ? `${o}학기에만 열려요` : '';
};

/**
 * 과목·활동 하나가 그 학기에 있는 이유.
 * k: 꼬리표, t: 한 줄 이유, more: 그 학기에 놓인 까닭(먼저 들을 수업, 열리는 학기 등), src: 어떻게 들어왔는지
 */
export const whyOf = (app, x: { n: string; au?: any }, i: number) => {
  const s = app.state,
    c = C[x.n],
    RU = app.RU,
    mine = [s.tr1, s.tr2].filter(Boolean),
    goal = s.goal,
    gl = goal && J[goal] ? J[goal].split(' ') : [],
    hit = c ? c.ts.filter((t) => gl.includes(t)) : [],
    task = (l) => (l.length ? `'${W[l[0]][1]}'` : ''),
    past = i < app.nowI || (i === app.CU && s.ph === 'end'),
    src = past ? 'past' : x.au ? 'auto' : 'mine';
  if (!c) return { k: 'mine' as TagK, t: '', more: [], src };
  const more: string[] = [];
  let k: TagK, t: string;
  const cat = c.c ? app.catT(c) : c.cat,
    tr = c.c && isMaj(c) ? app.trk(c) : '';
  if (cat === '교양필수') {
    k = 'must';
    t = '졸업하려면 누구나 꼭 들어야 하는 교양필수예요. 1학년 때 먼저 들어 두면 뒤 학기가 편해요';
  } else if (cat === '전공기초') {
    k = 'base';
    t = `${tr0(tr)} 수업의 바탕이 되는 전공기초예요. 전공 수업보다 먼저 들어요`;
  } else if (isMaj(c) && !mine.length) {
    k = hit.length ? 'goal' : 'trk';
    t = `${tr0(tr)} 수업이에요. 아직 트랙을 정하기 전이라, 들어 보고 트랙을 고를 때 참고해요`;
  } else if (isMaj(c) && !mine.includes(tr)) {
    k = 'wide';
    t = `다른 트랙 수업이지만 자유선택 학점으로 인정돼요${hit.length ? `. 목적지가 하는 ${task(hit)} 일을 해 봐요` : `. ${task(c.ts)} 일을 넓혀 봐요`}`;
  } else if (cat === '전공필수') {
    k = 'req';
    t = `${tr0(tr)}을 마치려면 꼭 들어야 하는 전공필수예요`;
  } else if (isMaj(c)) {
    k = hit.length ? 'goal' : 'trk';
    t = hit.length
      ? `${tr0(tr)} 전공선택 중 ${goal}${josa(goal, '이', '가')} 하는 ${task(hit)} 일을 해 보는 수업이에요`
      : `${tr0(tr)} 전공 39학점을 채우는 전공선택이에요. ${task(c.ts)} 일을 해 봐요`;
  } else if (cat === '선택필수교양') {
    const a = areaOf(c);
    k = 'area';
    t =
      `선택필수교양 ${a ? a + ' 분야' : ''}를 채워요` +
      (RU.area ? `. ${RU.nm}은 ${RU.area}개 분야 이상, ${RU.pick}학점을 들어야 해요` : '');
  } else if (cat === '자율교양') {
    k = 'gen';
    t = '자율교양이에요. 관심 가는 주제가 있으면 다른 교양으로 바꿔도 돼요';
  } else if (cat === '자유선택') {
    k = 'free';
    t = `졸업 ${RU.need}학점을 채우려고 남겨 둔 빈자리예요. 듣고 싶은 수업이 생기면 바꿔서 추가하세요`;
  } else if (!c.c && c.pt > 0) {
    k = hit.length ? 'goal' : 'pt';
    t =
      `비교과 ${c.pt}점을 받아요. 졸업하려면 비교과 ${RU.pt}점이 필요해요` +
      (hit.length ? `. ${goal}${josa(goal, '이', '가')} 하는 ${task(hit)} 일도 해 봐요` : '');
  } else if (!c.c) {
    k = hit.length ? 'goal' : 'out';
    t = hit.length
      ? `${goal}${josa(goal, '이', '가')} 하는 ${task(hit)} 일을 학교 밖에서 해 보는 활동이에요`
      : `${task(c.ts)} 일을 학교 밖에서 해 보는 활동이에요`;
  } else {
    k = 'gen';
    t = `${task(c.ts)} 일을 해 보는 수업이에요`;
  }
  // 그 학기에 놓인 까닭
  const pre = (PRE[x.n] || []).filter((q) => s.rows.slice(0, i).some((r) => r.some((y) => y.n === q)));
  if (pre.length) more.push(`${pre[0]}${josa(pre[0], '을', '를')} 먼저 듣고 그다음에 놓았어요`);
  const sea = seaTx(c);
  if (sea && c.c) more.push(sea);
  if (Y4.includes(x.n)) more.push('4학년이 되어야 들을 수 있어요');
  if (DUAL.includes(x.n) && mine.filter((q) => HASD.includes(q)).length > 1)
    more.push('두 트랙 어느 쪽으로도 인정받을 수 있어요');
  if (c.ph && isMaj(c)) more.push('과목 이름은 학과 교육과정표에서 확인하세요');
  return { k, t, more, src };
};

/** 학기 한 장의 한 줄 요약: 그 학기에 가장 많은 꼬리표로 */
export const semTheme = (ks: TagK[]) => {
  const n = (k) => ks.filter((q) => q === k).length;
  if (!ks.length) return '아직 비어 있어요. 듣고 싶은 수업이나 해 보고 싶은 활동을 추가해 보세요';
  if (n('must') + n('base') >= 2) return '교양필수와 전공기초로 바탕을 다지는 학기예요';
  if (n('req') >= 2) return '트랙 필수 수업을 챙기는 학기예요';
  if (n('goal') >= 2) return '목적지와 이어지는 일을 본격적으로 해 보는 학기예요';
  if (n('area') >= 2) return '교양 분야를 고르게 채우는 학기예요';
  if (n('free') >= 2) return '빈자리가 많아요. 듣고 싶은 수업으로 채워 보세요';
  if (ks.every((k) => k === 'pt' || k === 'out' || k === 'goal')) return '활동으로 경험을 쌓는 시간이에요';
  return '전공과 교양을 고르게 듣는 학기예요';
};
/** 로드맵 정류장에 붙이는 짧은 이름 */
export const semWord = (ks: TagK[]) => {
  const n = (k) => ks.filter((q) => q === k).length;
  if (!ks.length) return '비어 있음';
  if (n('must') + n('base') >= 2) return '바탕 다지기';
  if (n('req') >= 2) return '트랙 필수';
  if (n('goal') >= 2) return '목적지 준비';
  if (n('area') >= 2) return '교양 채우기';
  if (n('free') >= 2) return '빈자리 많음';
  if (ks.every((k) => k === 'pt' || k === 'out' || k === 'goal')) return '활동 쌓기';
  return '고르게 듣기';
};
/** 꼬리표 아이콘 (24칸 선 그림) */
export const TAG_IC: Record<TagK, string> = {
  must: 'M9 12l2 2 4-4M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z',
  base: 'M3 10l9-6 9 6M5 10v9M19 10v9M9 10v9M15 10v9M3 20h18',
  req: 'M12 3l2.600 5.600 6 .700-4.500 4.100 1.200 6L12 16.500 6.700 19.400l1.200-6L3.400 9.300l6-.700z',
  goal: 'M6 21V4h12l-2.500 4 2.500 4H6',
  trk: 'M12 21v-8M12 13 5 5M12 13l7-8',
  wide: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  area: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  gen: 'M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM8 7h7',
  free: 'M12 5v14M5 12h14',
  pt: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10M9 13l-2 8 5-3 5 3-2-8',
  out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  mine: 'M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10',
};
