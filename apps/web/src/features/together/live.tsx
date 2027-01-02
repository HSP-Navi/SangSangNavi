import { KS, T, hash } from '@sangsang/ui';

export const LSEC = 'ABAB',
  LPROF = {
    A: '박OO',
    B: '김OO',
  },
  agoOf = (ts) => {
    const m = Math.floor((Date.now() - ts) / 60000);
    return m < 1
      ? '방금'
      : m < 60
        ? m + '분 전'
        : m < 1440
          ? Math.floor(m / 60) + '시간 전'
          : Math.floor(m / 1440) + '일 전';
  };
export const FlyI = ({ n, z = 34 }: any) => {
  const k = KS[Math.floor(hash(n) * 6) % 6];
  return (
    <span
      className="lg-a"
      style={{
        width: z,
        height: z,
        background: T[k][3],
      }}
      aria-hidden
    >
      <svg width={z * 0.66} height={z * 0.66} viewBox="0 0 24 24">
        <path
          d="M12 11C9 4 3 3.500 2.500 7.500 2 11.500 6 13.500 11 13 7 14 5.500 17 7.500 19.500 9.500 21.500 11.700 18 12 14.500 12.300 18 14.500 21.500 16.500 19.500 18.500 17 17 14 13 13 18 13.500 22 11.500 21.500 7.500 21 3.500 15 4 12 11z"
          fill={T[k][1]}
        />
      </svg>
    </span>
  );
};
