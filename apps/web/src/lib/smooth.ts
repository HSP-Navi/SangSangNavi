// ===== 부드러운 움직임과 카드 누르기 =====
// 움직임 줄이기를 켠 사람에게는 모두 쉰다
export const EASE = 'cubic-bezier(.22,1,.36,1)',
  still9 = () => matchMedia('(prefers-reduced-motion:reduce)').matches,
  slide9 = (e, k, o) => {
    if (e && e.animate && !still9())
      e.animate(k, {
        duration: 320,
        easing: EASE,
        ...o,
      });
  };
// 창이 닫힐 때도 서서히: 사라진 창의 겉모습만 잠깐 남겨 흐려지게 한다
const ghost9 = () => {
  const root = document.getElementById('app'),
    pos = new WeakMap();
  if (!root || typeof MutationObserver === 'undefined') return;
  document.addEventListener(
    'scroll',
    (e) => {
      if ((e.target as any).nodeType === 1) pos.set(e.target, (e.target as any).scrollTop);
    },
    true,
  );
  const over = (n) =>
    n.nodeType === 1 &&
    (n.classList.contains('dd') ||
      n.classList.contains('if-o') ||
      (n.style.position === 'fixed' && n.style.inset === '0px'));
  new MutationObserver((l) => {
    if (still9()) return;
    l.forEach((m) =>
      m.removedNodes.forEach((n) => {
        if (!over(n)) return;
        const ss = document.querySelector('.ss');
        if (!ss) return;
        const w = document.createElement('div'),
          c = n.cloneNode(true),
          a = [n, ...(n as any).querySelectorAll('*')],
          b = [c, ...(c as any).querySelectorAll('*')];
        w.className = ss.className + ' gone9';
        w.setAttribute('aria-hidden', 'true');
        w.inert = true;
        {
          const f = getComputedStyle(ss);
          w.style.fontFamily = f.fontFamily;
          w.style.color = f.color;
          w.style.letterSpacing = f.letterSpacing;
        }
        b.forEach((e) => {
          e.removeAttribute('id');
          e.removeAttribute('role');
        });
        w.appendChild(c);
        document.body.appendChild(w);
        a.forEach((e, i) => {
          const y = pos.get(e);
          if (y) b[i].scrollTop = y;
        });
        // 다른 창이 바로 이어서 열리면 어두운 바탕은 겹쳐 두지 않는다
        const box = (c as any).firstElementChild,
          side = (c as any).classList.contains('kb');
        setTimeout(() => {
          const next = [
            ...document.querySelectorAll('.ss:not(.gone9) .dd,.ss:not(.gone9) .dv,.ss:not(.gone9) .kb'),
          ];
          if (next.length) {
            (c as any).style.setProperty('background', 'transparent', 'important');
            next.forEach((e) => {
              (e as any).style.animation = 'none';
            });
          }
        }, 0);
        (c as any).animate(
          [
            {
              opacity: 1,
            },
            {
              opacity: 0,
            },
          ],
          {
            duration: 230,
            easing: 'ease-out',
            fill: 'forwards',
          },
        ).onfinish = () => w.remove();
        if (box)
          box.animate(
            [
              {
                transform: 'none',
              },
              {
                transform: side
                  ? innerWidth <= 760
                    ? 'translateY(70px)'
                    : 'translateX(60px)'
                  : 'translateY(14px) scale(.985)',
              },
            ],
            {
              duration: 230,
              easing: 'ease-in',
              fill: 'forwards',
            },
          );
        setTimeout(() => w.remove(), 600);
      }),
    );
  }).observe(root, {
    childList: true,
    subtree: true,
  });
};
// 카드는 어디를 눌러도 그 카드의 할 일로 간다. 안에 있는 버튼과 글자 고르기는 그대로 둔다
const TAP9 = [
    ['.sr-l>li', 'h2 button'],
    ['.kp .al', '.bt'],
    ['.nb-r li', 'h3 a'],
    ['.nb-l li', 'h3 a'],
    ['.ov-s', '.ov-b'],
    ['.it', '.im'],
    ['.kp .rw', '.bt'],
    ['.se-m', '.bt'],
    ['.g2', '.bp'],
    ['.sr-r', '.bt'],
    ['.mn-nt', '.bt'],
  ],
  TAPS = TAP9.map((q) => q[0]).join(',');
export function installSmooth(Component: any) {
  {
    const up = Component.prototype.componentDidUpdate,
      fp0 = Component.prototype.fpGo;
    // 고른 것이 바뀌면 오른쪽 안내판의 글이 스르르 바뀐다
    Component.prototype.componentDidUpdate = function (...a) {
      const was = this.was && this.was.at;
      up.apply(this, a);
      if (was && was !== this.was.at && this.inf && !this.away())
        [...this.inf.children].forEach((e) => {
          if (getComputedStyle(e).position === 'static' || e.matches('div'))
            slide9(
              e,
              [
                {
                  opacity: 0.2,
                  transform: 'translateY(7px)',
                },
                {
                  opacity: 1,
                  transform: 'none',
                },
              ],
              {
                duration: 300,
              },
            );
        });
    };
    // 지도와 1인칭을 오갈 때
    Component.prototype.fpGo = function (on) {
      fp0.call(this, on);
      slide9(
        this.map,
        [
          {
            opacity: 0.15,
          },
          {
            opacity: 1,
          },
        ],
        {
          duration: 480,
          easing: 'ease-out',
        },
      );
    };
  }
  document.addEventListener('click', (e) => {
    if (
      e.defaultPrevented ||
      e.button ||
      !(e.target as any).closest ||
      (e.target as any).closest('button,a,input,select,textarea,label,summary,[role=button],[role=switch]')
    )
      return;
    const c = (e.target as any).closest(TAPS);
    if (!c || String(getSelection()).trim()) return;
    const q = TAP9.find((x) => c.matches(x[0])),
      b = q && c.querySelector(q[1]);
    if (b && !b.disabled) b.click();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ghost9);
  else ghost9();
}
