import { vi } from 'vitest';

// jsdom에 없는 것만 흉내 낸다
const ctx: any = new Proxy({} as any, {
  get(o, k) {
    if (k in o) return o[k];
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'createImageData' || k === 'getImageData')
      return (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
    return () => ({ addColorStop: () => {} });
  },
  set(o, k, v) {
    o[k] = v;
    return true;
  },
});
HTMLCanvasElement.prototype.getContext = (() => ctx) as any;
HTMLCanvasElement.prototype.toDataURL = () => 'data:,';
Element.prototype.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
class Path {
  constructor(_d?: any) {
    return new Proxy(this, { get: () => () => {} });
  }
}
vi.stubGlobal('ResizeObserver', Observer);
vi.stubGlobal('IntersectionObserver', Observer);
vi.stubGlobal('Path2D', Path);
vi.stubGlobal('scrollTo', () => {});
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

import './server';
