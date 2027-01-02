import { KS } from '@sangsang/ui';
import { J, KIND6, TRACK } from '../../mock/data';
import { allRoads, type Sched } from '../../lib/adminOps';

// 학교 담당자 화면의 예시 자료. 서버(apps/api /api/admin/*)가 돌려주는 모양과 같게 만들어서,
// 서버를 붙일 때는 이 파일의 함수만 fetch로 바꾸면 된다. 숫자는 모두 지어낸 예시다.
export const TODAY = '2027-01-02';
export const STUDENTS = 1412;

// 늘 같은 예시가 나오게 씨앗을 고정한 난수
const rng = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const split = (n: number, w: number[]) => {
  const s = w.reduce((a, b) => a + b, 0),
    l = w.map((x) => Math.floor((n * x) / s));
  l[0] += n - l.reduce((a, b) => a + b, 0);
  return l;
};

export const day = (d: string, add = 0) => {
  const t = new Date(d + 'T00:00:00Z');
  t.setUTCDate(t.getUTCDate() + add);
  return t.toISOString().slice(0, 10);
};
export const SCHED0: Sched[] = [
  { id: 'e1', title: '2026-2학기 중간고사', from: '2026-10-19', to: '2026-10-25', ex: true },
  { id: 'e2', title: '2027-1학기 수강 꾸러미 담기', from: '2026-11-16', to: '2026-11-20', ex: true },
  { id: 'e3', title: '2026-2학기 기말고사', from: '2026-12-14', to: '2026-12-20', ex: true },
  { id: 'e4', title: '트랙 변경 신청', from: '2027-01-05', to: '2027-01-09', ex: true },
  { id: 'e5', title: '2027-1학기 수강신청', from: '2027-02-08', to: '2027-02-12', ex: true },
  { id: 'e6', title: '2027-1학기 개강', from: '2027-03-02', to: '2027-03-02', ex: true },
];

const TRN: string[] = TRACK.map((t) => t[0]);
const JOBS = Object.keys(J);

// GET /api/admin/overview
export const overview = () => {
  const r = rng(11),
    [none, think, set] = split(STUDENTS, [22, 41, 37]),
    g = split(STUDENTS, [31, 28, 23, 18]),
    // 직업 순서가 자료 순서를 따르지 않게 섞은 뒤 인기 차이를 준다
    dest = JOBS.map((n) => ({ id: n, name: n, count: 0, w: r() }))
      .sort((a, b) => a.w - b.w)
      .map(({ id, name, count }) => ({ id, name, count }));
  for (let i = 0; i < set + think; i++) dest[Math.floor(Math.pow(r(), 1.6) * dest.length)].count++;
  const tr = TRN.map((name) => ({ name, count: 0 })),
    pairs: Record<string, number> = {};
  for (let i = 0; i < STUDENTS * 0.78; i++) {
    const a = Math.floor(Math.pow(r(), 1.5) * tr.length);
    // 같은 대학 안 트랙끼리 고르는 경우가 많다 (자료에서 같은 대학 트랙이 붙어 있다)
    let b = r() < 0.7 ? (a + 1 + Math.floor(Math.pow(r(), 2) * 4)) % tr.length : Math.floor(r() * tr.length);
    if (b === a) b = (a + 1) % tr.length;
    tr[a].count++;
    tr[b].count++;
    const k = [TRN[a], TRN[b]].sort().join(' + ');
    pairs[k] = (pairs[k] || 0) + 1;
  }
  const done = Math.round(STUDENTS * 0.71),
    top = Object.fromEntries(KS.map((k, i) => [k, split(done, [23, 19, 14, 21, 12, 11])[i]]));
  return {
    students: STUDENTS,
    source: 'example',
    stages: { none, think, set },
    grades: { 1: g[0], 2: g[1], 3: g[2], 4: g[3] },
    destinations: dest.sort((a, b) => b.count - a.count),
    tracks: tr.sort((a, b) => b.count - a.count),
    trackPairs: Object.entries(pairs)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    noTrack: Math.round(STUDENTS * 0.22),
    aptitude: { done, skipped: STUDENTS - done, top },
    plansPerStudent: Object.fromEntries(['0', '1', '2', '3+'].map((k, i) => [k, split(STUDENTS, [14, 46, 27, 13])[i]])),
    shareScope: { me: 0, friends: 0, all: 0, ...Object.fromEntries(['me', 'friends', 'all'].map((k, i) => [k, split(STUDENTS, [52, 30, 18])[i]])) },
  };
};
export const KINDNM = KIND6 as Record<string, string>;

export const SCREENS = ['지도', '학기 계획', '졸업', '게시판', '꿀수다', '선배', '나비', '포트폴리오'];
// GET /api/admin/visits?days=90 를 날짜별로 모은 것
export const visits = (sched: Sched[], days = 90) => {
  const r = rng(7),
    out: { day: string; users: number; plans: number; screens: number[] }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = day(TODAY, -i),
      wd = new Date(d + 'T00:00:00Z').getUTCDay(),
      near = sched.some((s) => d >= day(s.from, -4) && d <= s.to),
      base = (wd === 0 || wd === 6 ? 120 : 230) * (d >= '2026-12-21' ? 0.62 : 1),
      users = Math.round(base * (near ? 1.9 : 1) * (0.85 + r() * 0.3)),
      plans = Math.round(users * (near ? 0.34 : 0.12) * (0.8 + r() * 0.4)),
      w = near ? [18, 30, 14, 8, 10, 6, 7, 7] : [26, 16, 10, 12, 14, 9, 8, 5];
    out.push({ day: d, users, plans, screens: split(users * 3, w.map((x) => x * (0.8 + r() * 0.4))) });
  }
  return out;
};

// GET /api/admin/students (내려받기용, 이름 없이 번호만)
export const students = () => {
  const r = rng(23),
    st = ['아직', '찾는 중', '정함'],
    pick = <T,>(l: T[]) => l[Math.floor(r() * l.length)];
  return Array.from({ length: STUDENTS }, (_, i) => {
    const gr = 1 + Math.floor(r() * 4),
      s = Math.floor(r() * 3),
      a = pick(TRN);
    let b = pick(TRN);
    if (b === a) b = TRN[(TRN.indexOf(a) + 1) % TRN.length];
    const hasT = gr > 1 && r() > 0.2;
    return {
      학생: '학생-' + (100000 + Math.floor(r() * 900000)).toString(),
      학년: gr,
      진로단계: st[s],
      목표직업: s ? pick(JOBS) : '',
      '1트랙': hasT ? a : '',
      '2트랙': hasT ? b : '',
      흥미유형: r() < 0.71 ? KINDNM[pick(KS)] : '검사 안 함',
      계획수: Math.floor(Math.pow(r(), 1.4) * 4),
      들은학점: Math.min(130, (gr - 1) * 34 + Math.floor(r() * 18)),
      최근접속: day(TODAY, -Math.floor(Math.pow(r(), 2) * 80)),
      _i: i,
    };
  });
};

// GET /api/admin/moderation 의 신고 목록
export const REPORTS = [
  { id: 'p1', kind: 'post', where: '꿀수다', text: '이 수업 족보 팔아요. 쪽지 주세요', why: '거래·광고', n: 4, at: '2027-01-01' },
  { id: 'p2', kind: 'post', where: '트랙방 · 빅데이터트랙', text: '교수님 수업 진짜 최악이에요 ○○○ 교수 절대 듣지 마세요', why: '특정인 비방', n: 3, at: '2026-12-30' },
  { id: 'p3', kind: 'post', where: '꿀수다', text: '기말 끝나고 같이 스터디할 사람 구해요', why: '기타', n: 1, at: '2026-12-28' },
  { id: 'm1', kind: 'message', where: '쪽지', text: '연락처 알려 주면 과제 대신 해 줄게요', why: '부정행위 권유', n: 2, at: '2026-12-31' },
  { id: 'm2', kind: 'message', where: '선배 대화', text: '(욕설이 섞인 쪽지)', why: '욕설', n: 1, at: '2026-12-27' },
];

// GET /api/admin/mentoring : 실제 졸업생에게 간 질문 중 아직 답이 없는 것
export const asks = () => {
  const real = allRoads().filter((r) => !r.c),
    q = [
      ['학생-204871', 2, '2학년 때 트랙 수업이랑 교양 중에 뭘 먼저 채우셨어요?', '2026-12-29'],
      ['학생-553102', 3, '포트폴리오에 수업 과제를 넣어도 괜찮을까요?', '2026-12-30'],
      ['학생-771940', 1, '1학년인데 트랙을 아직 못 정했어요. 언제까지 정하면 늦지 않을까요?', '2027-01-01'],
      ['학생-318566', 4, '졸업 전에 인턴을 꼭 해야 할까요?', '2027-01-02'],
    ] as const;
  return q.map(([student, grade, text, at], i) => ({ id: 'q' + (i + 1), student, grade, text, at, to: real[(i * 3) % real.length] }));
};

// 자료 올리기 : 서버 apps/api 의 엑셀 양식과 같은 열 이름
export const KINDS: { id: string; nm: string; d: string; cols: string[]; opt?: string[] }[] = [
  { id: 'courses', nm: '교육과정', d: '과목, 학점, 트랙, 권장 학년', cols: ['아이디', '과목명', '학점', '구분', '트랙', '공유트랙', '모듈', '권장학년', '개설학기', '업무', '필수', '선수과목', '개설확인', '설명', '전체트랙'], opt: ['설명', '전체트랙'] },
  { id: 'offerings', nm: '개설과목', d: '이번 학기에 실제로 열리는 과목', cols: ['연도', '학기', '과목아이디', '과목명', '개설확인', '비고'] },
  { id: 'programs', nm: '비교과', d: '비교과 프로그램과 점수', cols: ['아이디', '이름', '점수', '규모', '운영학기', '대상', '주관', '업무', '운영확인'] },
  { id: 'jobs', nm: '직업·업무', d: '직업과 그 직업의 중심 업무', cols: ['아이디', '직업명', '분야색', '설명', '준비', '관련트랙', '출처'] },
  { id: 'rules', nm: '졸업요건·트랙', d: '입학 연도별 졸업 학점, 트랙 소개', cols: ['아이디', '이름', '입학유형', '입학년도부터', '입학년도까지', '총학점', '1트랙', '2트랙', '교양', '일반선택', '비교과점수', '학기상한', '안내', '출처'] },
  { id: 'timetable', nm: '시간표', d: '분반, 요일, 시간, 강의실', cols: ['연도', '학기', '과목아이디', '과목명', '분반', '요일', '시작', '끝', '교수', '강의실', '예시', '온라인시간'], opt: ['교수', '강의실', '예시', '온라인시간'] },
  { id: 'notices', nm: '공지', d: '공모전, 모집, 마감 공지', cols: ['아이디', '제목', '종류', '마감일', '게시일', '주소', '게시판', '트랙', '업무', '비교과아이디'], opt: ['비교과아이디'] },
  { id: 'plans', nm: '센터 추천 계획', d: '트랙별 추천 로드맵, 우수 졸업생 로드맵', cols: ['계획아이디', '계획이름', '1트랙', '2트랙', '관심직업', '소개', '학기', '구분', '항목아이디', '직접적은이름'] },
];
