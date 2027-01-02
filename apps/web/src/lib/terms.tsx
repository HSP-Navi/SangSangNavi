import * as React from 'react';
import { DEPT, DP, Y4, josa } from '../mock/data';

// 언제 열리나. 1·2는 정규 학기, 여·겨는 방학. 활동의 시기와 계절학기 과목은 예시라 학교 자료로 바꿔야 한다
export const SEASON = {
    1: '1학기',
    2: '2학기',
    여: '여름방학',
    겨: '겨울방학',
  },
  OPENS = {
    '사고와 표현': '12여겨',
    '영어 독해·작문': '12여겨',
    '영어 청취·회화': '12여겨',
    '역사 속 사람들': '12겨',
    '통계로 보는 세상': '12여',
    '사진과 이야기': '12여',
    '심리학 첫걸음': '12여겨',
    '발표와 토론': '12여겨',
    '미디어 글쓰기': '12겨',
    '디자인 사고': '12여',
    '창업과 아이디어': '12겨',
    독서클럽: '12',
    '아카이브 자원활동': '12여겨',
    '데이터 분석 특강': '2여겨',
    '전시 서포터즈': '12',
    '동아리 회장단 연수': '12',
    '팀 프로젝트 (HSP)': '12',
    '트랙 튜터링 튜터': '12',
    '사용자 인터뷰 워크숍': '겨',
    '영상 제작 워크숍': '여겨',
    '학술제 발표': '12',
    '박물관 자원봉사': '12여겨',
    '문화기획 공모전': '1여',
    '데이터 분석 공모전': '여겨',
    '자격증 준비': '12여겨',
    현장실습: '12여겨',
    '기업 인턴': '12여겨',
    어학연수: '12여겨',
    교환학생: '12',
    '현장실습 학기': '12',
    내가그린학기: '12',
    마이크로디그리: '12',
    '교내 실험실 연구 참여': '12여겨',
    '포스터 디자인 공모전': '2여',
    '블로그에 글 연재하기': '12여겨',
  };
export const openOf = (c) => OPENS[c.n] || (c.c ? (c.term ? String(c.term) : '12') : '12여겨'),
  keyOf = (v) =>
    v.vac && !v.lv
      ? v.s.startsWith('여름')
        ? '여'
        : '겨'
      : String(v.term || (/(\d)학기/.exec(v.cal || '') || [0, 1])[1]);
export const openTx = (c) => {
  const o = openOf(c);
  return o.length > 3 ? '언제나' : o === '12' ? '매 학기' : [...o].map((q) => SEASON[q]).join(', ');
};
// 그 학기에 담을 수 없는 이유. 담을 수 있으면 빈 글자
export const shutAt = (c, v) => {
  if (v.lv && (c.c || c.sc)) return c.c ? '휴학 중에는 수업을 들을 수 없어요' : '휴학 중에는 할 수 없어요';
  if (!openOf(c).includes(keyOf(v)))
    return `${openTx(c)}에만 ${c.c ? '열려요' : '할 수 있어요'}`.replace('매 학기에만', '정규 학기에만');
  if (Y4.includes(c.n) && v.y < 4) return '4학년부터 들어요';
  return '';
};
// 1트랙은 내 단과대 안에서만. 상상력인재학부는 아직 소속을 고르기 전이라 모두 열어 둔다
// 1학년은 단과대학까지만 고를 수 있다(학부·학과는 아직). 그때 소속 값은 단과대학 이름이다
export const isColl = (dept) => !!dept && DEPT.some((c) => c.c === dept);
export const collOf = (dept) =>
    isColl(dept) ? dept : (DEPT.find((c) => c.d.some((x) => x.n === dept)) || {}).c || '',
  t1Of = (dept) => {
    const c = DEPT.find((q) => q.c === dept || q.d.some((x) => x.n === dept)),
      all = DP.filter((x) => x.n !== '예술학부').flatMap((x) => x.t);
    if (!c || dept === '상상력인재학부') return all;
    if (dept === '예술학부') return c.d.find((x) => x.n === dept).t;
    return c.d.filter((x) => x.n !== '예술학부').flatMap((x) => x.t);
  };
// 계획의 묶음: 전공, 교양(자유선택 포함), 비교과, 교외활동
export const GRPN = {
    M: '전공',
    G: '교양',
    A: '비교과',
    B: '교외활동',
  },
  catIn = (c, k, trk, mine) => {
    const t = c.c ? trk(c) : '';
    return {
      M: /^전공|다른/.test(c.cat),
      M1: /^전공/.test(c.cat) && t === mine[0],
      M2: /^전공/.test(c.cat) && t === mine[1],
      M9: /다른/.test(c.cat) || (/^전공/.test(c.cat) && !mine.includes(t)),
      G: /교양|자유/.test(c.cat),
      G1: c.cat === '교양필수',
      G2: c.cat === '선택필수교양',
      G3: /자율|자유/.test(c.cat),
      A: !c.c,
      A1: c.cat === '비교과',
      A2: !c.c && !/^비교과$|학사제도/.test(c.cat),
      A3: c.cat === '학사제도',
    }[k];
  };

// 4-2 다음에 오는 졸업 후 카드
export const AfterCard = ({ v }: any) => {
  const y = +(/^(\d+)/.exec(v.end) || [0, 0])[1],
    g = v.goal,
    ex = [
      g ? `예: ${g}${josa(g, '으로', '로')} 첫 일을 시작하기` : '예: 관심 있는 분야에서 첫 일을 시작하기',
      '예: 자격증을 따고 내 분야를 정하기',
      '예: 내가 기획한 일을 직접 맡기',
    ];
  return (
    <div className="cd">
      <div className="cf" inert={!v.on}>
        <div className="ch">
          <h3>졸업 후</h3>
          <span className="sm">{`${v.end} 졸업${g ? `, 목적지 ${g}` : ''}`}</span>
        </div>
        <p
          className="sm"
          style={{
            margin: '6px 0 14px',
          }}
        >
          한 줄씩만 적어도 돼요. 상담용 한 장에 같이 들어가요
        </p>
        <ol className="aft">
          {[1, 3, 5].map((n, i) => (
            <li key={n}>
              <label>
                <div>
                  <b>{n + '년 뒤'}</b>
                  <span>{y ? y + n + '년' : ''}</span>
                </div>
                <textarea
                  id={'af' + n}
                  className="ip"
                  rows={2}
                  maxLength={200}
                  value={v.af[i]}
                  placeholder={ex[i]}
                  onChange={(e) => v.set(i, e.target.value)}
                />
              </label>
            </li>
          ))}
        </ol>
      </div>
      <button
        className="cs"
        inert={v.on}
        onClick={v.go}
        aria-label="졸업 후 카드 보기"
        style={{
          background: 'var(--rti)',
        }}
      >
        <b>졸업 후</b>
        <span>
          {v.af.some((q) => q.trim()) ? `${v.af.filter((q) => q.trim()).length}개 적음` : '1년, 3년, 5년 뒤'}
        </span>
      </button>
    </div>
  );
};
// 방금 바꾼 것을 알려 주는 줄. 여러 학기에 나눠 담았으면 학기마다 가서 볼 수 있다
export const DoneBar = ({ v }: any) => {
  const n = v.l.length,
    left = v.l.filter((q) => !v.seen.includes(q.i) && q.i !== v.cs).length;
  React.useEffect(() => {
    const t = setTimeout(() => v.see(v.cs), 500);
    return () => clearTimeout(t);
  }, [v.cs]);
  React.useEffect(() => {
    if (left || n < 2) return;
    const t = setTimeout(v.no, 4500);
    return () => clearTimeout(t);
  }, [left]);
  return n < 2 ? null : (
    <div className={'dnb' + (left ? '' : ' ok')} role="status">
      <i aria-hidden />
      <b>{left ? `계획에 바뀐 내용이 있어요` : '바뀐 내용을 모두 봤어요'}</b>
      <span>{left ? `빛나는 학기 ${left}곳을 눌러 확인해 보세요` : v.msg}</span>
      <button onClick={v.no}>확인</button>
    </div>
  );
};
