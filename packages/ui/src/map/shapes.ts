export const XS = [];
{
  let q = 84;
  for (let i = 0; i < 15; i++) {
    const w = i % 2 ? 62 : 128;
    q += w / 2;
    XS.push(q);
    q += w / 2 + 46;
  }
}
export const EX = XS[14] + 176; // 목적지 자리
export const RZ = (x) => 74 * Math.sin(x / 330 - 0.5); // 길의 굽이. 두세 학기에 걸쳐 한 번씩만 크고 부드럽게 휜다
export const RA = (x) => Math.atan((RZ(x + 1) - RZ(x - 1)) / 2);
export const rnd = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
export const TREES = [];
for (let i = 0; i < 46; i++) {
  const x0 = -60 + rnd(i) * (EX + 260),
    up = rnd(i + 90) > 0.42,
    z0 = up ? -190 - rnd(i + 40) * 190 : 170 + rnd(i + 40) * 170,
    n = 3 + Math.floor(rnd(i + 7) * 5);
  for (let j = 0; j < n; j++)
    TREES.push([x0 + j * 15, RZ(x0) + z0 + j * 6 * (rnd(i + 3) - 0.3), 5 + rnd(i * 9 + j) * 4]);
}
for (let i = 0; i < 26; i++) {
  const x0 = EX + 260 + rnd(i + 500) * 800,
    up = rnd(i + 590) > 0.42,
    z0 = up ? -190 - rnd(i + 540) * 190 : 170 + rnd(i + 540) * 170;
  for (let j = 0; j < 4; j++) TREES.push([x0 + j * 15, RZ(x0) + z0 + j * 2, 5 + rnd(i * 9 + j) * 4]);
}
export const PH = 0.74,
  SP = Math.sin(PH),
  CP = Math.cos(PH);
export const kind = (c) =>
  c.cat === '수상'
    ? 'cup'
    : /자격증|어학/.test(c.cat)
      ? 'medal'
      : c.c
        ? /교양/.test(c.cat)
          ? 'lib'
          : 'hall'
        : /공모전/.test(c.n)
          ? 'cup'
          : /자격증/.test(c.n)
            ? 'medal'
            : /특강|워크숍/.test(c.n)
              ? 'tent'
              : 'club';
// 건물 조각: [바닥 꼭짓점, 바닥 높이, 윗 높이, 윗면 비율, 창문 수, 색 조절]
export const box = (w, d, y0, y1, x = 0, z = 0, s = 1, win = 0, tone = 0) => ({
  b: [
    [x - w / 2, z - d / 2],
    [x + w / 2, z - d / 2],
    [x + w / 2, z + d / 2],
    [x - w / 2, z + d / 2],
  ],
  y0,
  y1,
  s,
  win,
  tone,
  c: [x, z],
});
export const poly = (r, n, y0, y1, x = 0, z = 0, s = 1, tone = 0) => ({
  b: [...Array(n)].map((_, i) => [x + r * Math.cos((i / n) * 6.283), z + r * Math.sin((i / n) * 6.283)]),
  y0,
  y1,
  s,
  win: 0,
  tone,
  c: [x, z],
});
export const gable = (w, d, y0, y1, tone = 0.12) => ({
  g: 1,
  w,
  d,
  y0,
  y1,
  tone,
});
export const SHAPE = {
  hall: [
    box(36, 30, 0, 4),
    box(30, 20, 4, 21, 0, -3, 1, 4),
    ...[-12, -4, 4, 12].map((x) => box(3, 3, 4, 21, x, 10, 1, 0, 0.35)),
    gable(36, 28, 21, 31),
  ],
  lib: [
    box(36, 30, 0, 12, 0, 0, 1, 4),
    box(28, 23, 12, 22, 0, 0, 1, 3),
    box(19, 16, 22, 31, 0, 0, 1, 2, 0.15),
  ],
  club: [
    box(34, 26, 0, 15, 0, 0, 1, 4),
    box(13, 13, 15, 26, -8, 0, 1, 1),
    poly(5, 8, 26, 34, -8, 0, 0, 0.25),
  ],
  cup: [box(24, 24, 0, 5), box(15, 15, 5, 11), poly(3, 8, 11, 20), poly(5, 10, 20, 34, 0, 0, 2, 0.2)],
  medal: [
    box(6, 9, 0, 26, -12, 0),
    box(6, 9, 0, 26, 12, 0),
    box(33, 10, 26, 32, 0, 0, 1, 0, 0.15),
    poly(6, 12, 32, 42, 0, 0, 0.8, 0.3),
  ],
  tent: [poly(18, 6, 0, 9, 0, 0, 0.94), poly(18, 6, 9, 28, 0, 0, 0, 0.18)],
  tower: [
    box(74, 66, 0, 10),
    box(56, 48, 10, 62, 0, 0, 1, 5),
    box(42, 36, 62, 104, 0, 0, 1, 4),
    box(26, 24, 104, 130, 0, 0, 1, 2, 0.15),
    poly(9, 8, 130, 152, 0, 0, 0, 0.3),
  ],
};
