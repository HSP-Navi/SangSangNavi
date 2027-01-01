import fontUrl from '../fonts/Pretendard.woff2?url';

// 포트폴리오 미리보기를 파일로 만든다. 그림은 PNG, 나머지는 한 장이 한 쪽인 PDF
const PAPER = 960;
let fontCss = null;
const b64 = (blob) =>
  new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = no;
    r.readAsDataURL(blob);
  });

// 보이는 모양을 그대로 옮기려고 계산된 스타일을 태그마다 적는다
function freeze(from, to) {
  const cs = getComputedStyle(from);
  let t = '';
  for (const k of cs) t += `${k}:${cs.getPropertyValue(k)};`;
  to.setAttribute('style', t);
  [...from.children].forEach((c, i) => freeze(c, to.children[i]));
}
async function paperToCanvas(article, host) {
  const live = article.cloneNode(true);
  live.querySelectorAll('.gp,.gh9').forEach((b) => b.remove()); // 비운 칸은 파일에 넣지 않는다
  live.querySelectorAll('.ng').forEach((b) => {
    b.textContent = ' ';
  });
  live.style.border = '0';
  live.style.borderRadius = '0';
  host.replaceChildren(live);
  await new Promise(requestAnimationFrame);
  const h = Math.ceil(live.getBoundingClientRect().height),
    copy = live.cloneNode(true);
  freeze(live, copy);
  const xml = new XMLSerializer().serializeToString(copy);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PAPER}" height="${h}"><style>${fontCss}</style><foreignObject width="100%" height="100%">${xml}</foreignObject></svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  await new Promise((r) => setTimeout(r, 120)); // 글꼴이 그림 안에서 준비될 시간
  const cv = document.createElement('canvas');
  cv.width = PAPER * 2;
  cv.height = h * 2;
  const g = cv.getContext('2d');
  g.fillStyle = '#FFFFFF';
  g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(img, 0, 0, cv.width, cv.height);
  return cv;
}
async function toPdf(pages) {
  const enc = new TextEncoder(),
    parts = [],
    at = [];
  let size = 0;
  const put = (x) => {
    const u = typeof x === 'string' ? enc.encode(x) : x;
    parts.push(u);
    size += u.length;
  };
  const obj = (n, head, data?) => {
    at[n] = size;
    put(`${n} 0 obj\n${head}\n`);
    if (data) {
      put('stream\n');
      put(data);
      put('\nendstream\n');
    }
    put('endobj\n');
  };
  put('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`);
  for (let i = 0; i < pages.length; i++) {
    const cv = pages[i],
      n = 3 + i * 3,
      w = 720,
      h = +((720 * cv.height) / cv.width).toFixed(2);
    const jpg = new Uint8Array(
        await ((await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.93))) as any).arrayBuffer(),
      ),
      draw = enc.encode(`q ${w} 0 0 ${h} 0 0 cm /I Do Q`);
    obj(
      n,
      `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`,
    );
    obj(n + 1, `<</Length ${draw.length}>>`, draw);
    obj(
      n + 2,
      `<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`,
      jpg,
    );
  }
  const x = size;
  put(
    `xref\n0 ${at.length}\n0000000000 65535 f \n` +
      at
        .slice(1)
        .map((o) => String(o).padStart(10, '0') + ' 00000 n \n')
        .join('') +
      `trailer<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`,
  );
  return new Blob(parts, {
    type: 'application/pdf',
  });
}
export async function folioFile(kind) {
  if (fontCss === null) {
    try {
      fontCss = `@font-face{font-family:'Pretendard Variable';font-weight:45 920;src:url(${await b64(await (await fetch(fontUrl)).blob())}) format('woff2')}`;
    } catch (e) {
      fontCss = '';
    }
  }
  const host = document.createElement('div');
  host.style.cssText = `position:absolute;left:-9999px;top:0;width:${PAPER}px`;
  document.querySelector('.ss').appendChild(host);
  try {
    const cvs = [];
    for (const a of document.querySelectorAll(kind === 'road' ? '.rmx .sl' : '.pvs .sl'))
      cvs.push(await paperToCanvas(a, host));
    return kind === 'one'
      ? {
          filename: '나의 한 장.png',
          data: await new Promise((r) => cvs[0].toBlob(r, 'image/png')),
        }
      : {
          filename:
            kind === 'road' ? '나의 로드맵.pdf' : kind === 'ask' ? '상담용 한 장.pdf' : '포트폴리오.pdf',
          data: await toPdf(cvs),
        };
  } finally {
    host.remove();
  }
}
