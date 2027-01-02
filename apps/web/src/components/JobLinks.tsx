import * as React from 'react';

// 직업을 더 알아볼 곳. 커리어넷 직업백과는 주소로 바로 검색할 수 없어서, 직업 이름을 복사해 두고 연다
const CNET = 'https://www.career.go.kr/cloud/w/job/list';
const NAVER = (n: string) => 'https://search.naver.com/search.naver?query=' + encodeURIComponent(n + ' 직업 정보');

const a9: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  minHeight: '38px',
  padding: '0 12px',
  borderRadius: '99px',
  border: '1px solid var(--ln)',
  background: 'var(--sf)',
  color: 'var(--rt)',
  fontSize: '14px',
  fontWeight: 700,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
};
const out = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

export const JobLinks = ({ n }: { n: string }) => {
  const [cp, setCp] = React.useState(false);
  if (!n) return null;
  return (
    <div style={{ display: 'grid', gap: '4px', marginTop: '10px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        <a
          href={CNET}
          target="_blank"
          rel="noreferrer"
          style={a9}
          onClick={() => {
            try {
              navigator.clipboard?.writeText(n).then(
                () => setCp(true),
                () => {},
              );
            } catch {
              /* 복사가 막힌 곳에서는 그냥 연다 */
            }
          }}
          aria-label={`${n}, 커리어넷 직업백과에서 알아보기 (새 창)`}
        >
          커리어넷 직업백과{out}
        </a>
        <a href={NAVER(n)} target="_blank" rel="noreferrer" style={a9} aria-label={`${n}, 네이버에서 직업 정보 찾기 (새 창)`}>
          네이버에서 찾기{out}
        </a>
      </div>
      <small style={{ fontSize: '13px', lineHeight: '19px', color: 'var(--sub)' }} aria-live="polite">
        {cp ? `‘${n}’을 복사했어요. 직업백과 검색 칸에 붙여 넣어 주세요` : '하는 일, 준비 방법, 임금과 전망을 볼 수 있어요'}
      </small>
    </div>
  );
};
