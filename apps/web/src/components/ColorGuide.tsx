import * as React from 'react';
import { createPortal } from 'react-dom';
import { GRP, HUE, KIND6 } from '../mock/data';
import { MEAN, chipsOfKind } from '../lib/fit';
import { KS, T } from '@sangsang/ui';

// 색 안내. 성향 색이 보이는 자리 옆에 두고, 누르면 6색이 무엇을 뜻하는지 펼친다
export function ColorGuide({ dk = false, align = 'right' }: { dk?: boolean; align?: 'left' | 'right' }) {
  const [on, setOn] = React.useState(false),
    [at, setAt] = React.useState({ top: 0, left: 0, max: 400 }),
    box = React.useRef<HTMLSpanElement>(null),
    pop = React.useRef<HTMLSpanElement>(null);
  // 카드 밖으로 잘리지 않게 화면 맨 위 층에 띄우고, 화면 안에 들어오게 자리를 잡는다
  const place = () => {
    const b = box.current?.getBoundingClientRect();
    if (!b) return;
    const vw = window.innerWidth,
      vh = window.innerHeight,
      w = Math.min(320, vw * 0.86),
      want = align === 'right' ? b.right - w : b.left,
      left = Math.max(8, Math.min(vw - w - 8, want)),
      below = vh - b.bottom - 14,
      top = below >= 260 ? b.bottom + 6 : Math.max(8, vh - Math.min(vh - 16, 560) - 8);
    setAt({ top, left, max: vh - top - 8 });
  };
  React.useEffect(() => {
    if (!on) return;
    const out = (e: MouseEvent) => {
        const t = e.target as Node;
        if (!box.current?.contains(t) && !pop.current?.contains(t)) setOn(false);
      },
      esc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOn(false);
      },
      shut = () => setOn(false);
    document.addEventListener('mousedown', out);
    document.addEventListener('keydown', esc);
    window.addEventListener('resize', shut);
    return () => {
      document.removeEventListener('mousedown', out);
      document.removeEventListener('keydown', esc);
      window.removeEventListener('resize', shut);
    };
  }, [on]);
  return (
    <span ref={box} style={{ position: 'relative', display: 'inline-flex', verticalAlign: 'middle' }}>
      <button
        type="button"
        aria-expanded={on}
        aria-label="색이 뜻하는 것 보기"
        onClick={(e) => {
          e.stopPropagation();
          if (!on) place();
          setOn(!on);
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
          padding: '1px 7px 1px 5px',
          border: '1px solid var(--ln)',
          borderRadius: '999px',
          background: on ? 'var(--soft)' : 'transparent',
          color: 'var(--sub)',
          fontSize: '12px',
          lineHeight: '18px',
          fontWeight: 650,
          cursor: 'pointer',
        }}
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
        색 안내
      </button>
      {on
        ? createPortal(
            <span
              ref={pop}
              role="dialog"
              aria-label="성향 색 안내"
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'fixed',
                top: at.top + 'px',
                left: at.left + 'px',
                maxHeight: at.max + 'px',
                overflowY: 'auto',
                zIndex: 1000,
                width: 'min(320px, 86vw)',
                display: 'grid',
                gap: '8px',
                padding: '12px 14px',
                border: '1px solid var(--ln)',
                borderRadius: '14px',
                background: 'var(--pn, #fff)',
                color: 'var(--ink)',
                boxShadow: '0 10px 30px rgba(20, 30, 60, 0.16)',
                textAlign: 'left',
                fontWeight: 500,
                letterSpacing: 0,
              }}
            >
              <span style={{ fontSize: '13px', lineHeight: '19px', fontWeight: 750 }}>
                나비 색은 내가 경험한 일의 갈래예요
              </span>
              {KS.map((k) => (
                <span key={k} style={{ display: 'flex', gap: '9px', alignItems: 'flex-start' }}>
                  <span
                    aria-hidden="true"
                    style={{
                      flex: 'none',
                      width: '14px',
                      height: '14px',
                      marginTop: '3px',
                      borderRadius: '5px',
                      background: T[k][dk ? 4 : 1],
                      border: '1px solid rgba(0,0,0,0.12)',
                    }}
                  />
                  <span style={{ display: 'grid', gap: '1px', minWidth: 0 }}>
                    <span style={{ fontSize: '13px', lineHeight: '18px', fontWeight: 700 }}>
                      {HUE[k]} · {GRP[k]}{' '}
                      <span style={{ color: 'var(--sub)', fontWeight: 550 }}>{KIND6[k]}</span>
                    </span>
                    <span style={{ fontSize: '12px', lineHeight: '17px', color: 'var(--ink)' }}>
                      {MEAN[k]}
                    </span>
                    <span style={{ fontSize: '11.5px', lineHeight: '16px', color: 'var(--sub)' }}>
                      예: {chipsOfKind(k).join(', ')}
                    </span>
                  </span>
                </span>
              ))}
              <span
                style={{
                  fontSize: '11.5px',
                  lineHeight: '17px',
                  color: 'var(--sub)',
                  borderTop: '1px solid var(--ln)',
                  paddingTop: '7px',
                }}
              >
                ‘번’은 내 기록에서 센 횟수라 다른 사람과 비교하는 점수가 아니에요. 색은 진로를 정해 주는 답이
                아니라 방향을 살펴보는 힌트예요.
              </span>
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}
