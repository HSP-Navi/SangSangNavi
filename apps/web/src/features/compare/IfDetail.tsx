import * as React from 'react';
import { JT, PRE, W, josa, trOf } from '../../mock/data';
import { TRW } from '../../mock/start-data';
import { RQ } from '../graduation/Requirements';

// 다른 길 비교: 이 길에서 어디가 막히고 왜 돌아가는지 과목 이름과 졸업요건으로 풀어 보여 준다.
// 막힘: 지금 고치지 않으면 졸업이 늦어지거나 요건을 못 채우는 것
// 돌아감: 졸업은 되지만 더 들어야 하거나 따로 해야 하는 것
// 참고: 알아 두면 좋은 것
type Lv = 'stop' | 'turn' | 'note';
type Item = { lv: Lv; t: string; d?: string; l?: string[] };
const LVN: Record<Lv, string> = { stop: '막힘', turn: '돌아감', note: '참고' };
const sh = (t: string) => String(t || '').replace(/트랙$/, '');
const W0 = (t: string) => W[t][1];

export const whyItems = (x: any, b: any, isC: boolean) => {
  const r = x.r,
    semOf = (i: number) => (r.st[i].vac ? r.st[i].f : r.st[i].s),
    at: Record<string, number> = {},
    past = new Set(
      r.rows
        .slice(0, x.cu + 1)
        .flat()
        .map((c) => c.n),
    ),
    cat = (c) => (r.catP ? r.catP(c) : c.cat),
    out: { k: string; h: string; l: Item[] }[] = [];
  x.fut.forEach((l, i) => l.forEach((c) => (at[c.n] = i)));

  // 1. 졸업요건 점검
  const req: Item[] = r.chk.map((q) => {
    const sum = q.a + q.b,
      u = q.u || '학점',
      short = Math.max(0, q.of - sum);
    return {
      lv: q.ok ? 'note' : 'stop',
      t: `${q.n} ${q.of}${u}`,
      d:
        `들은 것 ${q.a}${u} + 앞으로 ${q.b}${u} = ${sum}${u}` +
        (q.ok ? ' · 채워요' : ` · ${short}${u} 모자라요`) +
        (q.x ? ` · ${q.x}` : ''),
    } as Item;
  });
  // 트랙 자체의 졸업요건 (졸업시험, 포트폴리오 같은 것)
  [x.q.t1, x.q.t2].filter(Boolean).forEach((t) => {
    const g = RQ[t];
    if (!g) return;
    req.push({
      lv: 'note',
      t: `${sh(t)} 트랙 졸업요건`,
      d: g.g
        .filter((q) => q[0] !== 'etc')
        .map((q) => `${q[2].map((y) => y[1]).join(', ')}${q[0] === 'one' ? ' 중 하나' : ''}`)
        .join(' · '),
    });
  });
  out.push({ k: 'req', h: '졸업요건', l: req });

  // 2. 남은 학기에 다 못 넣은 수업: 졸업이 늦어지는 이유
  const lost: Item[] = r.lost.map((c) => {
    const pre = (PRE[c.n] || []).filter((p) => !past.has(p)),
      why = [
        pre.length && `먼저 ${pre.join(', ')}${josa(pre[pre.length - 1], '을', '를')} 들어야 해요`,
        c.term && `${c.term}학기에만 열려요`,
        '남은 학기가 18학점으로 꽉 찼어요',
      ].filter(Boolean);
    return { lv: 'stop', t: `${c.n} (${cat(c)} ${c.cr}학점)`, d: why.join(' · ') } as Item;
  });
  if (lost.length)
    out.push({
      k: 'lost',
      h: x.delay ? `자리가 없어 졸업이 ${x.delay}학기 늦어지는 수업` : '남은 학기에 자리가 없는 수업',
      l: lost,
    });

  // 3. 트랙을 바꿔서 전공에서 빠지거나 새로 들어오는 수업
  const mv: Item[] = [];
  if (x.off.length)
    mv.push({
      lv: 'turn',
      t: `들은 전공 ${x.off.length}과목 (${x.off.reduce((q, c) => q + c.cr, 0)}학점)이 자유선택으로 바뀌어요`,
      d: '졸업 학점에는 그대로 들어가지만, 새 트랙 전공 학점은 다시 채워야 해요',
      l: x.off.map((c) => `${c.n} · ${sh(c.tr || trOf(c))} ${c.cat} ${c.cr}학점`),
    });
  // 새로 고른 트랙: 전공 39학점을 어떤 수업으로 채우는지
  const was = b ? [b.q.t1, b.q.t2] : [];
  [x.q.t1, x.q.t2]
    .filter((t) => t && !was.includes(t))
    .forEach((t) => {
      const l = x.fut.flat().filter((c) => c.c && /^전공/.test(c.cat) && (c.tr || trOf(c)) === t),
        cr = l.reduce((q, c) => q + c.cr, 0),
        ph = l.filter((c) => c.ph),
        m: Record<string, number> = {};
      ph.forEach((c) => (m[c.cat] = (m[c.cat] || 0) + 1));
      if (!l.length) return;
      mv.push({
        lv: 'turn',
        t: `${t} 전공을 앞으로 ${cr}학점 채워요`,
        d: ph.length
          ? `${Object.entries(m)
              .map(([k, n]) => `${k} ${n}과목`)
              .join(', ')}. 이 트랙은 과목 자료가 아직 없어서 자리로 표시했어요. 과목 이름은 학과 교육과정에서 확인해요`
          : '새로 들을 전공 수업이에요',
        l: ph.length ? undefined : l.map((c) => `${c.n} · ${c.cat} ${c.cr}학점`),
      });
    });
  if (x.on.length)
    mv.push({
      lv: 'note',
      t: `전에 들은 ${x.on.length}과목이 새 트랙 전공으로 들어와요`,
      l: x.on.map((c) => `${c.n} · ${c.cr}학점`),
    });
  if (mv.length) out.push({ k: 'mv', h: '트랙을 바꾸면 달라지는 전공 학점', l: mv });

  // 4. 순서와 열리는 학기 때문에 자리가 정해진 수업
  const fixed: Item[] = [];
  x.fut.forEach((l, i) =>
    l.forEach((c) => {
      if (!c.c || c.ph) return;
      const pre = (PRE[c.n] || []).filter((p) => at[p] !== undefined && at[p] < i);
      if (pre.length)
        fixed.push({
          lv: 'turn',
          t: `${c.n} (${semOf(i)})`,
          d: `먼저 ${pre.map((p) => `${p}(${semOf(at[p])})`).join(', ')}${josa(pre[pre.length - 1], '을', '를')} 들어야 해서 이 학기에 둬요`,
        });
      else if (c.term && /^전공필수|교양필수/.test(cat(c)))
        fixed.push({ lv: 'note', t: `${c.n} (${semOf(i)})`, d: `${cat(c)}이고 ${c.term}학기에만 열려요` });
    }),
  );
  if (fixed.length) out.push({ k: 'fix', h: '순서와 열리는 학기 때문에 자리가 정해진 수업', l: fixed.slice(0, 8) });

  // 5. 빡빡한 학기
  const busy: Item[] = x.load
    .map((n, i) => ({ n, i }))
    .filter((q) => q.n > 17)
    .map((q) => ({
      lv: 'turn' as Lv,
      t: `${semOf(q.i)} ${q.n}학점`,
      d: '한 학기 최대 18학점까지 꽉 채워요. 계절학기로 나누면 여유가 생겨요',
      l: x.fut[q.i].filter((c) => c.c).map((c) => `${c.n} ${c.cr}학점`),
    }));
  if (busy.length) out.push({ k: 'busy', h: '학점이 꽉 찬 학기', l: busy });

  // 6. 목적지와 트랙 연결, 트랙 수업으로 못 해 보는 일
  const link: Item[] = [];
  if (x.q.g) {
    const js = JT[x.q.g] ? JT[x.q.g].split(',') : [];
    if (x.far)
      link.push({
        lv: 'turn',
        t: `${x.q.g}${josa(x.q.g, '과', '와')} 바로 이어지는 트랙이 없어요`,
        d: `이어지는 트랙: ${js.map(sh).join(', ')}`,
      });
    else if (x.link.length)
      link.push({ lv: 'note', t: `${x.link.map(sh).join(', ')} 트랙이 ${x.q.g}${josa(x.q.g, '과', '와')} 이어져요` });
    x.stops.forEach((q) =>
      link.push({
        lv: 'turn',
        t: `${q.t.map(W0).join(', ')} 일은 트랙 수업에서 해 볼 수 없어요`,
        d: `${semOf(q.i)} ${q.c.n}에서 해 봐요`,
      }),
    );
    r.via
      .filter((v) => !v.c)
      .forEach((v) =>
        link.push({ lv: 'turn', t: `${W0(v.t)} 일을 해 볼 활동을 아직 못 찾았어요`, d: '교내외 활동을 직접 찾아 추가해 보세요' }),
      );
    const tr = [x.q.t1, x.q.t2].filter(Boolean);
    if (x.cls.length && tr.length)
      link.push({
        lv: 'note',
        t: `${x.cls.map(W0).join(', ')} 일은 트랙 수업에서 해 볼 수 있어요`,
        d: tr.filter((t) => x.cls.some((w) => (TRW[t] || []).includes(w))).map(sh).join(', '),
      });
  }
  if (link.length) out.push({ k: 'link', h: '목적지까지 해 볼 일', l: link });

  // 7. 이 길에서는 안 들어도 되는 것 (지금 길과 비교)
  if (!isC && b) {
    const nc = new Set(x.fut.flat().map((c) => c.n)),
      gone = b.fut
        .flat()
        .filter((c) => c.c && !c.ph && /^(전공|교양필수|선택필수)/.test(c.cat) && !nc.has(c.n))
        .map((c) => `${c.n} (${c.cat})`);
    if (gone.length)
      out.push({ k: 'gone', h: '지금 길에 있지만 이 길에서는 안 들어도 되는 수업', l: [{ lv: 'note', t: `${gone.length}과목`, l: gone }] });
  }
  return out;
};

export const IfDetail = ({ x, b, isC }: { x: any; b: any; isC: boolean }) => {
  const g = React.useMemo(() => whyItems(x, b, isC), [x, b, isC]),
    n = (lv: Lv) => g.reduce((q, s) => q + s.l.filter((i) => i.lv === lv).length, 0),
    [all, setAll] = React.useState(false);
  return (
    <section className="if-b iw" id="if-why" aria-labelledby="iw-h">
      <h2 className="h2" id="iw-h">
        {isC ? '지금 길에서 챙길 곳' : '막히는 곳과 돌아가는 이유'}
      </h2>
      <div className="iw-sum">
        {(['stop', 'turn', 'note'] as Lv[]).map((lv) => (
          <span key={lv} className={'iw-' + lv}>
            <i aria-hidden="true" />
            {`${LVN[lv]} ${n(lv)}`}
          </span>
        ))}
        <small>막힘은 졸업이 늦어지거나 요건을 못 채우는 것, 돌아감은 더 들어야 하거나 따로 해야 하는 것이에요</small>
      </div>
      <div className="iw-g">
        {g.map((s) => {
          const l = all || s.k !== 'req' ? s.l : s.l.filter((i) => i.lv !== 'note' || /트랙 졸업요건/.test(i.t));
          return (
            <section key={s.k} className="iw-s">
              <h3>{s.h}</h3>
              <ul>
                {l.map((i, j) => (
                  <li key={j} className={'iw-' + i.lv}>
                    <em>{LVN[i.lv]}</em>
                    <div>
                      <b>{i.t}</b>
                      {i.d && <p>{i.d}</p>}
                      {i.l && i.l.length > 0 && (
                        <ul className="iw-l">
                          {i.l.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </li>
                ))}
                {s.k === 'req' && l.length < s.l.length && (
                  <li className="iw-more">
                    <button className="bt" onClick={() => setAll(true)}>{`채운 요건 ${s.l.length - l.length}개도 보기`}</button>
                  </li>
                )}
                {s.k === 'req' && !s.l.some((i) => i.lv === 'stop') && <li className="iw-ok">학점 요건을 모두 채워요</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
};
