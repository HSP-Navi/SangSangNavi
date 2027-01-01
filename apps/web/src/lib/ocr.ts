import { rowsOf } from './transcript';

// 사진에서 글자 읽기. 글자 인식 프로그램(Tesseract)을 처음 쓸 때만 내려받고, 사진은 이 브라우저 밖으로 나가지 않는다
let ocrW = null;
const ocrGet = async () => {
  if (ocrW) return ocrW;
  const at = (f) => new URL('vendor/' + f, document.baseURI).href;
  if (!(window as any).Tesseract)
    await new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = at('tesseract.min.js');
      s.onload = ok;
      s.onerror = () => no(new Error('ocr'));
      document.head.append(s);
    });
  const [kor, eng] = await Promise.all(
    ['kor', 'eng'].map(async (code) => ({
      code,
      data: Uint8Array.from(atob((await import(/* @vite-ignore */ at(`tess-${code}.js`))).default), (c) =>
        c.charCodeAt(0),
      ),
    })),
  );
  // 한글만 읽는 것과 영문을 섞어 읽는 것을 따로 둔다. 과목명은 앞, 성적(A+, B0)은 뒤가 정확하다
  const mk = async (l) => {
    const w = await window.Tesseract.createWorker(l, 1, {
      workerPath: at('tesseract-worker.min.js'),
      corePath: at('tesseract-core.js'),
      workerBlobURL: false,
      cacheMethod: 'none',
      errorHandler: () => {},
    });
    await w.setParameters({
      tessedit_pageseg_mode: '6',
      preserve_interword_spaces: '1',
      user_defined_dpi: '300',
    });
    return w;
  };
  ocrW = await Promise.all([mk([kor]), mk([kor, eng])]);
  return ocrW;
};
// 큰 사진은 줄이고 작은 캡처는 키운다. 기울기를 바로잡고 표의 선을 지운다
const ocrPrep = async (file) => {
  let im;
  try {
    im = await createImageBitmap(file, {
      imageOrientation: 'from-image',
    });
  } catch (e) {
    throw new Error('img');
  }
  const W = im.width,
    H = im.height;
  if (W < 200 || H < 60) throw new Error('small');
  const k = Math.min(2.6, 2400 / W, Math.sqrt(11e6 / (W * H)));
  const make = (w, h) => {
      const c = document.createElement('canvas');
      c.width = Math.round(w);
      c.height = Math.round(h);
      return c;
    },
    gray = (g, w, h) => {
      const d = g.getImageData(0, 0, w, h).data,
        o = new Uint8Array(w * h);
      for (let i = 0; i < o.length; i++) o[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8;
      return o;
    };
  // 둘레보다 어두운 점만 글자로 본다 (그늘진 사진)
  const ink = (a, w, h, r, t) => {
    const S = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) {
      let q = 0;
      for (let x = 0; x < w; x++) {
        q += a[y * w + x];
        S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + q;
      }
    }
    const o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - r),
        y1 = Math.min(h, y + r + 1);
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - r),
          x1 = Math.min(w, x + r + 1),
          m =
            (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) /
            ((y1 - y0) * (x1 - x0));
        o[y * w + x] = a[y * w + x] < m * t ? 1 : 0;
      }
    }
    return o;
  };
  const sw = 700,
    sh = Math.round((H * 700) / W),
    sc = make(sw, sh),
    sg = sc.getContext('2d', {
      willReadFrequently: true,
    });
  sg.drawImage(im, 0, 0, sw, sh);
  const sb = ink(gray(sg, sw, sh), sw, sh, 12, 0.86),
    pts = [];
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x += 2) if (sb[y * sw + x]) pts.push(x, y);
  const sharp = (deg) => {
    const t = Math.tan((deg * Math.PI) / 180),
      b = new Float64Array(sh + 200);
    for (let i = 0; i < pts.length; i += 2) {
      const q = Math.round(pts[i + 1] - (pts[i] - sw / 2) * t) + 100;
      if (q >= 0 && q < b.length) b[q]++;
    }
    let s = 0;
    for (let i = 1; i < b.length; i++) s += (b[i] - b[i - 1]) ** 2;
    return s;
  };
  let best = 0,
    bv = sharp(0) * 1.02;
  const tryA = (a) => {
    const v = sharp(a);
    if (v > bv) {
      bv = v;
      best = a;
    }
  };
  for (let a = -7; a <= 7; a += 0.5) tryA(a);
  const c0 = best;
  for (let a = -0.4; a <= 0.4; a += 0.1) tryA(c0 + a);
  const w = Math.round(W * k),
    h = Math.round(H * k),
    cv = make(w, h),
    g = cv.getContext('2d', {
      willReadFrequently: true,
    });
  g.fillStyle = '#FFF';
  g.fillRect(0, 0, w, h);
  g.imageSmoothingQuality = 'high';
  g.translate(w / 2, h / 2);
  g.rotate((-best * Math.PI) / 180);
  g.drawImage(im, -w / 2, -h / 2, w, h);
  g.setTransform(1, 0, 0, 1, 0, 0);
  im.close();
  const a = gray(g, w, h),
    b = ink(a, w, h, 30, 0.9),
    cut = new Uint8Array(w * h),
    run = Math.round(w / 24),
    gap = 3;
  const scan = (n, m, id) => {
    for (let i = 0; i < n; i++) {
      let s = -1,
        l = -9;
      for (let j = 0; j <= m + gap; j++) {
        if (j < m && b[id(i, j)]) {
          if (s < 0) s = j;
          l = j;
        } else if (s >= 0 && j - l > gap) {
          if (l - s > run) for (let q = s; q <= l; q++) cut[id(i, q)] = 1;
          s = -1;
        }
      }
    }
  };
  scan(h, w, (y, x) => y * w + x);
  scan(w, h, (x, y) => y * w + x);
  const im2 = g.createImageData(w, h),
    o = im2.data;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let v = a[i];
      if (
        cut[i] ||
        (x && cut[i - 1]) ||
        (x + 1 < w && cut[i + 1]) ||
        (y && cut[i - w]) ||
        (y + 1 < h && cut[i + w])
      )
        v = 255;
      else if (!b[i]) {
        let near = 0;
        for (let q = -1; q <= 1 && !near; q++)
          for (let p = -1; p <= 1; p++)
            if (
              x + p >= 0 &&
              x + p < w &&
              y + q >= 0 &&
              y + q < h &&
              b[i + q * w + p] &&
              !cut[i + q * w + p]
            ) {
              near = 1;
              break;
            }
        if (!near) v = 255;
      }
      o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = v;
      o[i * 4 + 3] = 255;
    }
  g.putImageData(im2, 0, 0);
  // 두 단이면 나눠 읽는다. 가운데쯤의 빈 세로줄 가운데 왼쪽과 오른쪽의 줄 높이가 가장 어긋나는 곳이 단의 경계다. 표가 하나면 어긋나지 않는다
  const T = new Uint8Array(w * h);
  for (let i = 0; i < T.length; i++) T[i] = b[i] && o[i * 4] < 255 ? 1 : 0;
  let y0 = h,
    y1 = 0;
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2)
      if (T[y * w + x]) {
        y0 = Math.min(y0, y);
        y1 = y;
      }
  const gaps = [];
  for (let x = Math.round(w * 0.38), s = x; x < w * 0.62; x++) {
    let q = 0;
    for (let y = y0; y < y1; y++) q += T[y * w + x];
    if (q > (y1 - y0) * 0.02 || x + 1 >= w * 0.62) {
      if (x - s > w * 0.012) gaps.push([s, x]);
      s = x + 1;
    }
  }
  const pf = (p, z) => {
    const l = [];
    let at = -1;
    for (let y = y0; y <= y1; y++) {
      let v = 0;
      if (y < y1) for (let x = p; x < z; x++) v += T[y * w + x];
      if (v > 2 && at < 0) at = y;
      else if (v <= 2 && at >= 0) {
        if (y - at > w / 200) l.push([at, y]);
        at = -1;
      }
    }
    return l;
  };
  const cand = gaps
    .map(([s, e]) => {
      const m = (s + e) >> 1,
        L1 = pf(0, m),
        L2 = pf(m, w);
      let near = 0,
        all = 0;
      L1.forEach(([p, q]) => {
        const z = L2.filter(([c, d]) => c < q && d > p);
        if (!z.length) return;
        all++;
        if (z.some(([c, d]) => Math.abs(c + d - (p + q)) < (q - p) * 0.5)) near++;
      });
      return {
        s,
        e,
        m,
        v: all > 3 ? near / all : 1,
      };
    })
    .sort((p, q) => p.v - q.v || q.e - q.s - p.e + p.s)[0];
  const boxes = [];
  if (cand && cand.v < 0.88) {
    const { s, e, m } = cand,
      pad = Math.round(w / 110),
      hit = [];
    for (let y = 0; y < h; y++) {
      let q = 0;
      for (let x = Math.round(m - (e - s) / 5); x < m + (e - s) / 5; x++) q += T[y * w + x];
      hit.push(q > 0);
    }
    let r = null;
    for (let y = Math.max(0, y0 - pad); y < Math.min(h, y1 + pad); y++) {
      let q = false;
      for (let j = Math.max(0, y - pad); j < Math.min(h, y + pad) && !q; j++) q = hit[j];
      if (r && r.q === q) r.b = y;
      else {
        r = {
          q,
          a: y,
          b: y,
        };
        boxes.push(r);
      }
    }
    boxes
      .splice(0)
      .filter((q) => q.b - q.a > w / 110)
      .forEach((q) =>
        q.q
          ? boxes.push([0, q.a, w, q.b - q.a])
          : boxes.push([0, q.a, m, q.b - q.a], [m, q.a, w - m, q.b - q.a]),
      );
  }
  const m = cand ? cand.m : 0,
    okB = boxes.length > 1 && boxes.length < 16;
  return {
    cv,
    m: okB ? m : 0,
    boxes: okB ? boxes : [[0, 0, w, h]],
  };
};
export const readImage = async (file, say) => {
  if (file.size > 30e6) throw new Error('big');
  const { cv, m, boxes } = await ocrPrep(file);
  let ws;
  try {
    ws = await ocrGet();
  } catch (e) {
    throw new Error('ocr');
  }
  let n = 0;
  const run = async (w) => {
      const o = [];
      for (const [left, top, width, height] of boxes) {
        const { data } = await w.recognize(cv, {
          rectangle: {
            left,
            top,
            width,
            height,
          },
        });
        o.push(...(data.words || []));
        if (say) say(++n / boxes.length / 2);
      }
      return o;
    },
    [K, E] = await Promise.all(ws.map(run));
  const ok = (q) => q.confidence > 1 && /[가-힣A-Za-z0-9]/.test(q.text),
    tr = (t) => t.replace(/^[|\\、。，,.：:;*'"]+|[|、。，：;*'"_]+$/g, ''),
    hs = K.filter(ok)
      .map((q) => q.bbox.y1 - q.bbox.y0)
      .sort((a, b) => a - b),
    H = Math.max(12, hs[hs.length >> 1] || 30);
  const box = (q) => {
      const t = tr(q.text),
        _0 = 0;
      return {
        s: t,
        x: q.bbox.x0,
        y: -(q.bbox.y0 + q.bbox.y1) / 2,
        w: q.bbox.x1 - q.bbox.x0,
        h: H,
        sp: H * 0.36,
      };
    },
    en = E.filter(ok).map(box);
  // 영문 쪽에서만 읽힌 낱말도 자리를 잃지 않게 더한다
  const ko = K.filter(ok).map(box),
    over = (a, b) =>
      Math.abs(a.y - b.y) < H * 0.6 &&
      Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > Math.min(a.w, b.w) * 0.3;
  en.forEach((q) => {
    if (!ko.some((k) => over(k, q)))
      ko.push({
        ...q,
      });
  });
  // 두 단이면 왼쪽 단을 다 읽고 오른쪽 단을 읽는다
  const mk = (l) =>
    rowsOf(l).map((r) =>
      r.map((c) => {
        const l = en
          .filter(
            (q) =>
              Math.abs(q.y - c.y) < H * 0.6 && q.x + q.w / 2 > c.x - H * 0.3 && q.x + q.w / 2 < c.e + H * 0.3,
          )
          .sort((a, b) => a.x - b.x);
        return {
          ...c,
          o: true,
          alt: l.map((q, i) => (i && q.x - l[i - 1].x - l[i - 1].w > q.sp ? ' ' : '') + q.s).join(''),
        };
      }),
    );
  if (!m) return [mk(ko)];
  const cut = boxes.filter((q) => q[2] < cv.width),
    top = Math.min(...cut.map((q) => q[1])),
    wide = (q) => boxes.some((b) => b[2] === cv.width && -q.y >= b[1] && -q.y <= b[1] + b[3]),
    up = ko.filter((q) => wide(q) && -q.y < top),
    dn = ko.filter((q) => wide(q) && -q.y >= top),
    sd = ko.filter((q) => !wide(q));
  return [mk(up), mk(sd.filter((q) => q.x < m)), mk(sd.filter((q) => q.x >= m)), mk(dn)].filter(
    (q) => q.length,
  );
};
