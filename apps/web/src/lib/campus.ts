// 지도 위 학교 건물 안내. 한성대 누리집 '학습공간'(자원예약시스템)과 '기타시설'에 나온 것만 적는다
// 자리와 모양은 길에 맞춘 것이고, 건물 안 시설과 예약 링크는 실제다
export const CAMP_SRC: [string, string][] = [
  ['학습공간 예약 안내', 'https://www.hansung.ac.kr/hansung/6161/subview.do'],
  ['기타시설', 'https://hansung.ac.kr/hansung/6287/subview.do'],
];
const SPACE = 'https://www.hansung.ac.kr/hansung/6161/subview.do';
/** 건물 안 시설: [층, 이름, 예약(온라인 예약 / 자유 이용 / ''), 전화] */
export type Room = [string, string, string, string];
export type Camp = {
  d: string;
  rooms: Room[];
  links: [string, string][];
};
export const CAMP: Record<string, Camp> = {
  상상관: {
    d: '지하 상상베이스에 그룹스터디룸과 세미나실이 있어요',
    rooms: [
      ['지하 2층', '상상베이스 그룹스터디룸 (IB101~104)', '온라인 예약', '02-760-8000'],
      ['지하 2층', '상상베이스 세미나실', '온라인 예약', '02-760-8000'],
      ['지하 2층', '상상베이스 자유이용공간 · 프린트존', '자유 이용', ''],
      ['지하 1층', '대학일자리플러스센터 AI면접실', '온라인 예약', '02-760-4224'],
      ['2층', '카페 더베이크', '', ''],
    ],
    links: [
      ['상상베이스 예약', 'https://hansung.ac.kr/onestop/5920/subview.do'],
      ['AI면접실 예약', 'https://career.hansung.ac.kr/ko/commu/space'],
    ],
  },
  학술정보관: {
    d: '도서관이에요. 3~6층에 그룹스터디실(3~11명)이 있어요',
    rooms: [['3~6층', '그룹스터디실 (3~11명)', '온라인 예약', '02-760-5667']],
    links: [
      ['그룹스터디실 예약', 'https://hansung.ac.kr/hsel/9611/subview.do'],
      ['그룹스터디실 이용 안내', 'https://hsel.hansung.ac.kr/guide_group_study.mir'],
      ['학술정보관 홈페이지', 'https://hsel.hansung.ac.kr/'],
    ],
  },
  우촌관: {
    d: '열람실과 우편취급국, 구내서점이 있어요',
    rooms: [
      ['101호', '우촌관 열람실', '온라인 예약', ''],
      ['1층', '우편취급국', '', ''],
      ['1층 중문', '구내서점', '', '02-760-4382'],
    ],
    links: [['열람실 자리 예약', 'https://hsel.hansung.ac.kr/home_login_write.mir']],
  },
  미래관: {
    d: '영상 스튜디오와 학생생활상담센터가 있어요',
    rooms: [
      ['1층', '디지털 스튜디오 · 실기 수업 콘텐츠 제작실', '온라인 예약', '02-760-8001'],
      ['B105호', '미디어 콘텐츠 제작실', '온라인 예약', '02-760-8001'],
      ['지하 1층', '학생생활상담센터', '', ''],
      ['지하 1층', '카페 그라찌에 · 구내복사실', '', ''],
    ],
    links: [['영상 스튜디오 예약', 'https://hansung.ac.kr/cncschool/4210/subview.do']],
  },
  공학관: {
    d: '지하 상상파크플러스에 소모임실이 있어요',
    rooms: [
      ['지하 1층', '상상파크플러스 소모임실', '온라인 예약', ''],
      ['지하 1층', '상상파크플러스 오픈공간', '자유 이용', ''],
    ],
    links: [['소모임실 예약', 'https://hansung.ac.kr/cncschool/4181/subview.do']],
  },
  연구관: {
    d: '만들기 공간 상상파크가 있어요. 디지털 머신룸, 핸드크래프트룸을 빌릴 수 있어요',
    rooms: [
      ['1층', '상상라운지 · 오픈스튜디오', '자유 이용', ''],
      ['1층', 'C&C 멀티스튜디오', '수업이 없을 때 자유 이용', ''],
      ['지하 1층', '크리에이티브 스튜디오 · 디지털 머신룸 · 핸드크래프트룸', '온라인 예약', '02-760-8042'],
    ],
    links: [['상상파크 공간 예약', 'https://hansung.ac.kr/cncschool/4178/subview.do']],
  },
  인성관: {
    d: '동아리 전용 건물이에요. 동아리방, 연습실, 세미나실이 있어요',
    rooms: [],
    links: [],
  },
  창의관: { d: '', rooms: [], links: [] },
  낙산관: { d: '', rooms: [], links: [] },
};
/** 안내가 없는 건물도 학습공간 예약 안내로 잇는다 */
export const campOf = (n: string): Camp | null => {
  const c = CAMP[n];
  if (!c) return null;
  return {
    d: c.d || '빈 강의실·공간 예약은 학교 학습공간 안내에서 확인해요',
    rooms: c.rooms,
    links: [...c.links, ['학교 학습공간 예약 안내', SPACE]],
  };
};
