import * as React from 'react';
import { RZ } from './map/shapes';

// 상상나비게이션의 로고(채린이 준 그림을 선으로 옮긴 것). d 앞날개와 길, l·s 뒷날개, n 글자
export const LOGOW = {
  d: 'M451 369.9C437.5 358.4 419 353.1 388 352C350.9 350.6 334.4 345.1 316.7 328.1C292.3 304.7 279.5 271 279.5 230.5C279.5 200.5 281.5 198.5 310.5 198.5C401.9 198.5 481.5 290.7 456.9 367.9C455.3 373 454.9 373.2 451 369.9zM475.3 369.3C473.7 361.6 474.4 326.2 476.4 317C487.2 267.1 522 227.7 573 207.7C597.4 198.1 626.8 194.7 634.7 200.6C646.7 209.6 638.4 262.8 620.3 293.5C602.2 324.1 579.2 339.1 539.7 346C511.9 350.8 498.6 356.1 480.3 369.9C476.1 373.1 476.1 373.1 475.3 369.3zM196.3 508.6C176.4 502.1 166.4 479.1 175.2 460C187.1 434.1 226.2 433.5 239.1 459.1C242.2 465.3 242 465.2 253 467.4C337.4 484.2 419.1 458.2 456.5 402.8C463.5 392.3 464.1 392.3 460.1 402.7C435.4 466.5 345 505.7 252.1 492.7C240.2 491 239.6 491 238.6 492.7C231.2 505.9 211.1 513.5 196.3 508.6zM217.1 484.1C220.6 480.6 221 479.7 221 475.1C221 458.6 196.1 456.9 194.3 473.2C192.8 486 208 493.3 217.1 484.1z',
  n: 'M1162.7 374.8C1162.4 373 1162.2 353.5 1162.3 331.5L1162.5 291.5L1175.7 291.2L1188.9 290.9L1189.2 306.2L1189.5 321.5L1195.5 321.7C1209.3 322.3 1209.5 322.4 1209.4 328.3C1209.1 345.6 1210.1 344 1199.6 344C1188.4 344 1189 343 1189 363.6L1189 377L1179.1 377C1173.7 377 1167.9 377.3 1166.3 377.6C1163.5 378.2 1163.2 378 1162.7 374.8zM1313.8 337.5C1313.7 315.8 1313.6 296.5 1313.6 294.8C1313.5 291.5 1313.5 291.5 1326.8 291.2L1340 290.9L1340 306.5C1340 322 1340 322 1343.9 322C1346 322 1350.5 322.3 1353.9 322.6L1360 323.3L1360 333.6L1360 343.9L1350.2 344.2L1340.5 344.5L1340.2 360.8L1340 377L1327 377L1314 377L1313.8 337.5zM1463.2 367.8L1463.5 291.5L1468.5 291.2C1471.2 291 1477.2 291.1 1481.8 291.5L1490 292.2L1490 318.1L1490 344L1495.8 344.1C1512.2 344.4 1510.5 343.2 1510.5 355.5L1510.5 366.5L1500.2 366.8L1490 367.1L1490 405.5L1490 444L1476.5 444L1463 444L1463.2 367.8zM1620 368.1L1620 292.1L1624.2 291.5C1626.6 291.2 1632.5 291 1637.5 291.2L1646.4 291.5L1646.2 367.5L1646 443.5L1633 443.8L1620 444.1L1620 368.1zM1772.2 368.2L1772.5 291.5L1785.2 291.2L1797.9 290.9L1798.2 316.2C1798.4 330.1 1798.4 364.8 1798.2 393.2L1797.9 445L1785 445L1772 445L1772.2 368.2zM1915.2 367.8L1915.5 291.5L1928.8 291.2L1942 290.9L1942 367.5L1942 444L1928.5 444L1915 444L1915.2 367.8zM2064 379.5L2064 357L2053 357L2042 357L2042 347L2042 337.1L2052.8 336.8C2063.5 336.5 2063.5 336.5 2063.8 331.8C2064.1 326.5 2065.4 326.9 2050 326.5C2035.8 326.2 2037 327.2 2037 316L2037 306L2047.4 306C2064.2 306 2064 306.1 2064 297.9L2064 291L2077 291L2090 291L2090 346.5L2090 402L2077 402L2064 402L2064 379.5zM1738.8 403.3L1738.5 367.5L1728.1 367C1717.8 366.5 1717.8 366.5 1714.8 372.5C1707.4 387.1 1693.8 402.7 1680.6 411.6C1674.1 415.9 1674.9 416.2 1665.2 406L1656.9 397.3L1662.4 393.7C1684.5 379 1697 358 1699.6 331.4C1700.3 323.1 1700.1 323 1676.8 323L1664 323L1664 312L1664 301L1687.3 301C1700.2 301 1714.2 301.3 1718.5 301.7L1726.2 302.3L1725.7 319.9C1725.3 329.6 1724.8 339 1724.4 340.8C1723.8 344 1723.8 344 1731.4 344L1739 344L1739 318.5L1739 293L1751.5 293L1764 293L1763.8 365.8L1763.5 438.5L1751.3 438.8L1739 439.1L1738.8 403.3zM1065.9 372.7C1053.9 358.7 1054 359.6 1064.3 354C1085.7 342.3 1094 328.4 1094 304.2L1094 294.9L1107.2 295.2L1120.5 295.5L1121 309C1121.8 330.8 1127.9 339.8 1150 351.9L1155 354.7L1151.4 359.6C1140.7 373.8 1141.5 373.3 1135.7 370.3C1127.8 366.3 1117 358.7 1112.1 353.6L1107.7 349.1L1101.9 355.4C1094.8 363.1 1087.8 368.5 1077.9 373.9L1070.4 378L1065.9 372.7zM1218.7 372.8C1206.9 358.6 1206.9 359.7 1217.7 353.5C1238 341.9 1245.3 330.2 1245.8 308.8L1246.2 295L1259.5 295L1272.8 295L1273.2 308.8C1273.7 329.6 1278.5 337.4 1297.8 349.3C1307.6 355.3 1307.3 353.6 1299.9 363.8C1294.3 371.4 1293.5 372.1 1291.1 371.5C1285.6 370.2 1273.2 362.2 1266.6 355.8C1259.7 349.1 1259.6 349.1 1258.2 351.3C1253.4 358.6 1228.2 378 1223.5 378C1223.3 378 1221.2 375.6 1218.7 372.8zM1959.3 376.8L1952.2 367.7L1962.4 360.9C1983.6 346.9 1988.3 338.5 1989 313L1989.5 295.5L2002.7 295.2L2015.8 294.9L2016.2 312.7C2016.7 338.4 2020.8 346.3 2040.8 359.3C2051.4 366.2 2051.3 365.3 2042.9 375.5C2035.7 384.3 2036.4 384.2 2024.2 376.7C2016.4 371.8 2008.7 364.8 2004.8 359C2003.1 356.5 2003.1 356.5 2001.4 359C1994.3 368.8 1971.4 386.7 1966.8 386C1966.6 385.9 1963.3 381.8 1959.3 376.8zM1845.7 407C1800.2 395.5 1800 311.3 1845.5 299.5C1870.9 292.9 1893.7 308.2 1899.5 335.8C1908.8 380.4 1881.9 416.1 1845.7 407zM1864.7 382.8C1877.5 374.2 1878.7 335.8 1866.5 325.1C1855.3 315.3 1842.2 323.6 1838.9 342.4C1834 370.8 1848.6 393.6 1864.7 382.8zM1369.6 405.8C1369.3 404.5 1369 380.2 1369 351.8L1369 300L1382.4 300L1395.8 300L1396.5 323.5C1396.9 336.4 1396.9 351.2 1396.5 356.5C1396.1 361.7 1396.1 370.3 1396.5 375.7L1397.3 385.3L1414.9 384.6C1424.6 384.3 1437.2 383.4 1443 382.6C1455.6 381 1454 379.7 1454.7 392.2C1455.3 402.7 1455.3 402.7 1451.9 403.3C1423.7 408.3 1370.7 409.8 1369.6 405.8zM1520.6 403.4C1519.8 397.4 1519.8 305.3 1520.6 302.2C1521.2 300 1521.5 299.9 1533.9 300.2L1546.5 300.5L1547 316.5L1547.5 332.5L1561.5 332.5L1575.5 332.5L1575.8 316.2L1576 299.9L1588.8 300.2L1601.5 300.5L1601.8 354.2L1602 408L1561.6 408L1521.3 408L1520.6 403.4zM1575.5 370.5L1575.5 355.5L1561.2 355.2L1547 354.9L1547 369.8C1547 378 1547.3 385 1547.7 385.4C1548.1 385.7 1554.5 385.9 1561.9 385.8L1575.5 385.5L1575.5 370.5zM841.4 435.9C824.9 433.9 809.3 425 803.2 414.2C800.6 409.6 801.1 409.1 814.9 399.8L821.3 395.5L828 402.2C842.5 416.7 865.6 415 867.7 399.2C868.8 391 862.6 385.3 847.2 380.5C818.1 371.3 806.6 359.9 806.6 340.5C806.5 304.6 860.5 289.8 887.7 318.3L893.4 324.3L888.5 328.7C885.7 331.1 881.6 334.7 879.3 336.7L875 340.2L869.6 335.3C856.4 323.2 835 325.8 835 339.5C835 346.6 839.6 350 856 355C886.8 364.4 900 379.9 896.2 402.1C892.1 425.8 870 439.4 841.4 435.9zM687.7 433.3C685 432.9 685 432.9 685.2 370.2L685.5 307.5L699.5 307.5L713.5 307.5L713.8 331.2L714 354.9L723.8 355.2C729.1 355.4 739.5 355.4 746.7 355.2L760 354.8L760.2 331.2L760.5 307.5L774.5 307.5L788.5 307.5L788.5 370.5L788.5 433.5L774.5 433.5L760.5 433.5L760.2 406.8L760 380L737 380L714 380L714 406.4C714 429.5 713.8 432.9 712.4 433.4C710.7 434 692.3 434 687.7 433.3zM952 435.9C930.7 433.2 915.7 420.4 910.5 400.5C909.3 395.6 909 387 909 350.8L909 306.9L922.8 307.2L936.5 307.5L937 351C937.5 398.2 937.5 397.7 943.3 403.9C952.5 413.5 971.2 413.6 979.3 404C985.5 396.7 985.4 397.4 986 350.5L986.5 307.5L1000 307.5L1013.5 307.5L1013.8 349C1014 375.9 1013.7 392.8 1013 397.2C1008.5 424 983.4 439.9 952 435.9zM1116.1 446.5C1088 440.2 1074.9 416.6 1088.5 397C1101 379 1146.8 374.1 1173.8 387.9C1196.3 399.4 1195.9 429.3 1173.3 440.8C1160.6 447.3 1132.1 450.1 1116.1 446.5zM1155.5 424C1173.1 415.2 1161.1 400.9 1136.1 401C1109.1 401.1 1100.5 418.1 1123.5 425.7C1130.6 428 1149.5 427 1155.5 424zM1278.5 448.4C1245.5 445.2 1227.2 423.4 1238.3 400.7C1251.6 373.7 1321.9 372.8 1337.5 399.4C1353.6 426.8 1322.5 452.6 1278.5 448.4zM1306.7 424.2C1317 418.8 1316.6 408.7 1305.8 404C1297.3 400.3 1277.7 400.4 1269.9 404.2C1257.5 410.3 1260 421.3 1275 426.1C1280.5 427.9 1302.2 426.6 1306.7 424.2zM1982 416.5L1982 390L1995.5 390L2009 390L2009 404.9C2009 422.5 2008 421.4 2022.9 420.9C2028.2 420.8 2046.1 420.7 2062.8 420.8L2093 421L2093 432L2093 443L2037.5 443L1982 443L1982 416.5z',
  s: 'M512.8 454.6C499.6 449.5 487.3 431.9 481.6 410C477.2 392.7 477.2 392.8 483.2 386.3C509.8 358.2 567.8 348.3 578.8 370C594.1 400.3 542.8 466.1 512.8 454.6z',
  l: 'M325.3 452C311.8 450.2 307 445.6 307 434.8C307.1 413 326.6 386.4 351.5 374C380.8 359.6 425.1 363.1 445.8 381.7L450.1 385.5L446.3 391.8C427.1 423.4 386.2 448.4 349 451.5C333.5 452.7 331.4 452.8 325.3 452z',
};
export const Logo = () => (
  <span className="lgo">
    <svg viewBox="166 190 1934 326" role="img" aria-label="HSU 상상나비게이션">
      {Object.keys(LOGOW).map((k) => (
        <path key={k} className={'lg-' + k + '9'} d={LOGOW[k]} />
      ))}
    </svg>
  </span>
);

// ===== 지도 위의 상상부기와 내 나비 =====
// 상상부기는 한성대학교 공식 캐릭터 그림을 바탕만 지우고 그대로 쓴다. 나비는 내가 해 본 일로 물든 나비다
export const Pals = ({ app, b, body, k, go }: any) => {
  const A = React.useRef(null),
    B = React.useRef(null),
    WL = React.useRef(null),
    WR = React.useRef(null),
    im = React.useRef({}),
    st = React.useRef({
      t: 0,
      f: 0,
      click: null,
      hop: 0,
    });
  const frame = (now, still?) => {
    const s = app.state,
      q = st.current,
      W = s.W,
      H = s.H;
    if (!A.current || !B.current || !W) return;
    const dt = still ? 1 : Math.min(0.05, (now - (q.t || now)) / 1000);
    q.t = now;
    const t = now / 1000,
      cur = app.nowI,
      L = app.L,
      home = app.XS[cur] - 60;
    // 상상부기: 지금 학기에 서 있다가, 학기가 바뀌면 걸어간다
    if ((q as any).bx === undefined || still || Math.abs(home - (q as any).bx) > 900) (q as any).bx = home;
    const gap = home - (q as any).bx,
      walk = !s.fp && Math.abs(gap) > 1;
    if (walk) (q as any).bx += Math.sign(gap) * Math.min(Math.abs(gap), dt * 95);
    const fp = s.fp;
    if (fp) {
      const w9 = 60 - app.stepA();
      (q as any).sx =
        (q as any).sx === undefined || still
          ? w9
          : (q as any).sx + (w9 - (q as any).sx) * Math.min(1, dt * 6);
      (q as any).bx = app.fx + (q as any).sx * Math.abs(app.lk || 0);
    }
    const p = app.pj((q as any).bx, 0, RZ((q as any).bx)),
      big = fp ? 1.25 : Math.max(1, Math.min(1.5, app.cam.k / (W < 600 ? 0.9 : 0.95))),
      hh = fp ? 37 * p[3] : (W < 600 ? 74 : 92) * big,
      ride = fp && app.moving;
    const spot = (n) => {
        const o = app.scene && app.scene.b.find((x) => x.n === n);
        return o && app.pj(o.x, 62, o.z);
      },
      orb = (c, r, y) => [
        c[0] + Math.cos(t * 1.7) * r,
        c[1] + Math.sin(t * 1.7) * r * 0.42 + Math.sin(t * 3.1) * 5 - (y || 0),
      ],
      far = !fp && s.sel !== cur && s.sel <= L ? app.pj(app.XS[s.sel], 0, RZ(app.XS[s.sel])) : null,
      dest = s.view === 'dest' && s.goal ? app.pj(app.EX + 30, 130, RZ(app.EX) - 6) : null,
      seen = spot(s.tip) || spot(s.item);
    const lk9 = app.lk || 0,
      sd9 = fp && Math.abs(lk9) > 0.5,
      dir9 = fp && app.moving ? app.fpD || 1 : 0;
    if (dir9 < 0) (q as any).tn = Math.min(1, ((q as any).tn || 0) + dt * 5);
    else (q as any).tn = Math.max(0, ((q as any).tn || 0) - dt * 4);
    const look = fp
        ? sd9
          ? -Math.sign(lk9) * dir9
          : (q as any).tn
            ? 1
            : 0
        : walk
          ? gap * Math.cos(app.cam.yaw)
          : dest
            ? 0
            : seen || far
              ? (seen || far)[0] - p[0]
              : 0,
      face = fp
        ? sd9
          ? dir9
            ? 'side'
            : 'back'
          : (q as any).tn > 0.7
            ? 'front'
            : (q as any).tn > 0.05
              ? 'side'
              : 'back'
        : walk
          ? 'side'
          : dest
            ? 'back'
            : Math.abs(look) > 46
              ? 'side'
              : s.view === 'me'
                ? 'half'
                : 'front';
    Object.keys(im.current).forEach((n) => {
      const e = im.current[n];
      if (e) e.style.opacity = n === face ? 1 : 0;
    });
    const flip = face === 'side' && look > 0 ? -1 : 1;
    q.hop = Math.max(0, q.hop - dt * 2.4);
    const up = walk || ride ? Math.abs(Math.sin(t * 9)) * 5 : Math.sin(q.hop * Math.PI) * 16,
      rot = walk || ride ? Math.sin(t * 9) * 4 : 0,
      br = still || walk ? 1 : 1 + Math.sin(t * 2) * 0.012;
    A.current.style.transform = `translate(${p[0]}px,${p[1]}px)`;
    A.current.style.setProperty('--h', hh + 'px');
    const bd = A.current.firstChild.nextSibling;
    bd.style.transform = `translateY(${-up}px) rotate(${rot}deg) scale(${flip * (2 - br)},${br})`;
    // 나비: 누른 곳, 고른 건물, 고른 학기 둘레를 돌고, 아무 일이 없으면 상상부기 곁과 길 위를 오간다
    let g;
    const cy = t % 19;
    if (still) g = [p[0] + hh * 0.95, p[1] - hh * 1.5];
    else if (!fp && q.click && now < q.click.end) g = orb([q.click.x, q.click.y], 46, 58);
    else if (seen && !fp) g = orb(seen, 50 * big, 52);
    else if (dest) g = orb(dest, 52 * big, 20);
    else if (far) g = orb(far, 80 * big, 128 * big);
    else if (!fp && cy > 11) {
      const u = (cy - 11) / 8,
        x = (q as any).bx + Math.sin(u * Math.PI) * 460,
        z = RZ(x) + Math.sin(u * Math.PI * 4) * 60,
        w = app.pj(Math.min(x, app.XS[L]), 70, z);
      g = [w[0], w[1] + Math.sin(t * 3) * 7];
    } else if (fp)
      g = sd9
        ? orb([W * 0.5, H * 0.2], W * 0.12, 0)
        : orb([p[0] - hh * 1.75, p[1] - hh * 2.35], hh * 0.34, 0);
    else g = orb([p[0] + hh * 0.2, p[1] - hh * 1.55], hh * 0.95, 0);
    g[0] = Math.max(26, Math.min(W - 26, g[0]));
    g[1] = Math.max(34, Math.min(H - 20, g[1]));
    if ((q as any).x === undefined || still) {
      (q as any).x = g[0];
      (q as any).y = g[1];
    }
    const e = 1 - Math.exp(-dt * 3.4),
      vx = (g[0] - (q as any).x) * e,
      vy = (g[1] - (q as any).y) * e;
    (q as any).x += vx;
    (q as any).y += vy;
    const sp = Math.hypot(vx, vy) / Math.max(dt, 0.001);
    q.f += dt * (9 + Math.min(16, sp / 26));
    (q as any).a =
      ((q as any).a || 0) +
      (Math.max(-26, Math.min(26, vx / Math.max(dt, 0.001) / 9)) - ((q as any).a || 0)) * e;
    const fl = still ? 0.92 : 0.68 + 0.32 * Math.cos(q.f),
      sz = fp ? 0.62 : Math.max(0.66, Math.min(0.9, big * 0.7));
    B.current.style.zIndex = (q as any).y < p[1] - hh * 0.72 ? 0 : 2;
    B.current.style.transform = `translate(${(q as any).x}px,${(q as any).y}px) rotate(${(q as any).a}deg) scale(${sz})`;
    WR.current.setAttribute('transform', `scale(${fl} 1)`);
    WL.current.setAttribute('transform', `scale(${-fl} 1)`);
  };
  React.useLayoutEffect(() => {
    if (app.calm()) frame(performance.now(), true);
  });
  React.useEffect(() => {
    if (app.calm()) return;
    let r;
    const tick = (n) => {
      r = requestAnimationFrame(tick);
      if (document.hidden || app.state.sub !== 'navi' || app.away()) {
        st.current.t = n;
        return;
      }
      frame(n);
    };
    r = requestAnimationFrame(tick);
    const m = app.map,
      up = (e) => {
        if (app.moved || !m) return;
        const c = m.getBoundingClientRect(),
          z = c.width / m.clientWidth || 1;
        st.current.click = {
          x: (e.clientX - c.left) / z,
          y: (e.clientY - c.top) / z,
          end: performance.now() + 2800,
        };
      };
    if (m) m.addEventListener('pointerup', up);
    return () => {
      cancelAnimationFrame(r);
      if (m) m.removeEventListener('pointerup', up);
    };
  }, []);
  const wing = () => [
    <image key={1} href={b.hi} x={0} y={-6} width={232} height={246} preserveAspectRatio="none" />,
    <path key={2} d={b.hd} fill="none" stroke={b.ln} strokeWidth={b.sw} strokeLinejoin="round" />,
    <image key={3} href={b.fi} x={0} y={-214} width={280} height={236} preserveAspectRatio="none" />,
    <path key={4} d={b.fd} fill="none" stroke={b.ln} strokeWidth={b.sw} strokeLinejoin="round" />,
  ];
  return (
    <div className="pal9">
      <div className="bg9" ref={A}>
        <i aria-hidden />
        <button
          onClick={() => {
            st.current.hop = 1;
            go();
          }}
          aria-label="상상부기가 서 있는 곳, 지금 여기. 내 상태 보기"
        >
          {['front', 'half', 'side', 'back'].map((n) => (
            <span
              key={n}
              className={'b3 b3-' + n}
              ref={(e) => {
                im.current[n] = e;
              }}
              style={{
                opacity: n === 'front' ? 1 : 0,
              }}
            >
              <img src={`img/boogi-${n}.png`} alt="" draggable={false} />
            </span>
          ))}
        </button>
      </div>
      <div
        className="bf9"
        ref={B}
        aria-hidden
        style={{
          filter: `drop-shadow(0 5px 7px ${k}66)`,
        }}
      >
        <svg width={70} height={59} viewBox="-275 -218 550 460">
          <g ref={WR}>{wing()}</g>
          <g ref={WL} transform="scale(-1 1)">
            {wing()}
          </g>
          <path d={body} fill="#14203C" stroke="#14203C" strokeWidth={b.bs} />
        </svg>
      </div>
    </div>
  );
};
