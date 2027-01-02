/* 실제 분반으로 짜는 시간표. 시안은 '요일 5개 × 시간대 3개' 칸으로 셈했지만, 여기서는 학교가 올린 분반의 진짜 시각을 쓴다.
   분반마다 번호(t)가 있고, 시안의 tsec, tb.at, whenOf가 이 번호를 주고받는다. */
import { C } from '../mock/data';
import { shutAt } from '../lib/terms';
import { TU0, tuneN } from '../features/plan/Tune';
import { recSem, ryOf } from '../features/plan/recommend';
import { NAVI } from './index';

const N = NAVI,
  { S, byId } = N,
  DAYS = '월화수목금토일',
  clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const all = [],
  by = {};
Object.entries(S.sections).forEach(([key, { list }]: any) => {
  by[key] = {};
  list.forEach(([ci, sec, prof, online, slots]) => {
    const c = S.courses[ci][0],
      q = {
        key,
        c,
        n: S.courses[ci][1],
        sec,
        p: S.professors[prof],
        online: !!online,
        slots: slots.map(([d, a, b, r]) => ({ d, a, b, room: S.rooms[r] })),
      };
    (by[key][c] = by[key][c] || []).push(all.length);
    all.push(q);
  });
});
const keys = Object.keys(by).sort();
// 그 학기의 시간표가 없으면 같은 학기 것 가운데 가장 가까운 것
const keyOfTerm = (cal) => {
  const m = /(\d+)년 (\d)학기/.exec(cal || '');
  if (!m) return '';
  const k = `${m[1]}-${m[2]}`;
  return by[k] ? k : keys.filter((x) => x.endsWith('-' + m[2])).pop() || '';
};
const secs = (c, key) => (by[key] && c.id && by[key][c.id]) || [];
const meet = (a, b) => a.slots.some((x) => b.slots.some((y) => x.d === y.d && x.a < y.b && y.a < x.b));
// 겹치지 않는 분반 조합 가운데 점수가 가장 높은 것. 갈래가 많으면 정한 수만큼만 본다
function fit(list, key, gain, first?) {
  const rows = list
      .map((c) => ({
        n: c.n,
        o: secs(c, key)
          .map((t) => [t, gain ? gain(t) : 0])
          .sort((x, y) => y[1] - x[1]),
      }))
      .filter((r) => r.o.length)
      .sort((x, y) => x.o.length - y.o.length),
    top = rows.map((r) => r.o[0][1]),
    rest = top.map((_, i) => top.slice(i).reduce((q, v) => q + v, 0));
  let best = null,
    bv = -Infinity,
    left = 4000;
  const go = (k, used, at, v) => {
    if (k === rows.length) {
      if (v > bv) {
        bv = v;
        best = { ...at };
      }
      return;
    }
    for (const [t, g] of rows[k].o) {
      if (left-- < 0 || (first && best) || v + rest[k] - top[k] + g <= bv) return;
      if (used.some((u) => meet(all[u], all[t]))) continue;
      at[rows[k].n] = t;
      go(k + 1, [...used, t], at, v + g);
      delete at[rows[k].n];
    }
  };
  go(0, [], {}, 0);
  return best;
}
// 이미 담은 수업끼리 시간이 겹치면 덜 겹치는 분반을 골라 그대로 보여 준다
function squeeze(list, key, gain) {
  const at = {},
    bad = new Set();
  list.forEach((c) => {
    const o = secs(c, key);
    if (!o.length) return;
    const hit = (t) => Object.entries(at).filter(([, u]: any) => meet(all[u], all[t])),
      t = o.slice().sort((x, y) => hit(x).length - hit(y).length || gain(y) - gain(x))[0];
    hit(t).forEach(([n]) => {
      bad.add(n);
      bad.add(c.n);
    });
    at[c.n] = t;
  });
  return { at, bad: [...bad] };
}
const gainOf = (to, saved) => (t) => {
  const q = all[t];
  return (
    q.slots.filter((x) => to.off.includes(x.d)).length * -100 +
    (to.ty && (to.ty === '온라인') === q.online ? 10 : 0) +
    (to.pf && q.p === to.pf ? 14 : 0) +
    (saved[q.n] === t ? (tuneN(to) ? 0.5 : 50) : 0)
  );
};

// 학기 i의 시간표. 담은 수업은 그대로 두고, 고른 기준에 맞는 수업을 겹치지 않게 채운다
let memo = [];
function table(app, i, way, score) {
  const s = app.state,
    refs = [i, way, s.rows, s.tsec, way ? s.to : null, s.goal, s.tr1, s.tr2, s.ut, s.inc, s.asg, N.ver],
    hit = memo.find((m) => m.refs.every((v, k) => v === refs[k]));
  if (hit) return hit.out;
  const key = keyOfTerm(app.ST[i].cal),
    own = new Set(s.rows.flatMap((r) => r.map((x) => x.n))),
    base = s.rows[i].map((x) => C[x.n]).filter((q) => q.c),
    to = way ? s.to || TU0 : TU0,
    gain = gainOf(to, s.tsec || {}),
    top = (c) => Math.max(-1e6, ...secs(c, key).map(gain)),
    open = (q) =>
      q.c &&
      !q.ph &&
      !own.has(q.n) &&
      q.cat !== '다른 트랙' &&
      secs(q, key).length > 0 &&
      !shutAt(q, app.ST[i]) &&
      !app.pre(q.n, i).length,
    ok = (l) => !!fit(l, key, null, true);
  let l = [...base],
    cr = base.reduce((q, x) => q + x.cr, 0);
  if (way) {
    const tuned = to.ty || to.pf,
      pool = Object.values(C).filter(open);
    // 조건에 더 맞는 수업이 있으면 같은 이수구분, 같은 트랙 안에서만 바꾼다. 필수는 그대로 둔다
    if (tuned)
      base
        .filter((c) => !/필수|기초/.test(c.cat))
        .forEach((b) => {
          const w = pool
            .filter(
              (q) =>
                !l.includes(q) &&
                q.cat === b.cat &&
                q.cr === b.cr &&
                app.trk(q) === app.trk(b) &&
                top(q) > top(b) + 3,
            )
            .sort((x, y) => top(y) * 3 + score(y) - top(x) * 3 - score(x))[0];
          if (w && ok([...l.filter((q) => q !== b), w])) l = l.map((q) => (q === b ? w : q));
        });
    const rec = recSem(app, i),
      rk = Object.fromEntries(
        rec.map((q, n) => [
          q.c.n,
          (q.tier === 1 ? 400 : q.tier === (way === 'grad' ? 2 : 3) ? 60 : 20) - n * 0.5,
        ]),
      ),
      need = new Set(rec.filter((q) => q.tier < 3).map((q) => q.c.n));
    // 교양은 과목이 많아서 그냥 두면 전공을 밀어낸다. 졸업에 모자란 영역이 아니면 전공 뒤에 둔다
    const v = new Map(
      pool.map((q) => [
        q,
        (rk[q.n] || 0) -
          (/교양/.test(q.cat) && !need.has(q.n) ? 300 : 0) +
          (way === 'grad'
            ? q.cat === '전공필수'
              ? 90
              : /전공/.test(q.cat)
                ? 40
                : /필수/.test(q.cat)
                  ? 30
                  : 0
            : 0) +
          score(q) +
          (tuned ? top(q) : 0) +
          (to.off.length ? top(q) / 10 : 0),
      ]),
    );
    for (const q of pool
      .filter((x) => !l.includes(x) && ryOf(x) <= app.ST[i].y)
      .sort((x, y) => v.get(y) - v.get(x))) {
      if (cr >= 15) break;
      if (cr + q.cr <= 15 && ok([...l, q])) {
        l.push(q);
        cr += q.cr;
      }
    }
  }
  const best = fit(l, key, gain),
    { at, bad } = best ? { at: best, bad: [] } : squeeze(l, key, gain),
    out = {
      l,
      at,
      cr,
      bad,
      key,
      add: l.filter((q) => !base.includes(q)),
      rem: base.filter((q) => !l.includes(q)),
    };
  memo = [{ refs, out }, ...memo].slice(0, 8);
  return out;
}

// 시간표 그림: 요일, 시각, 과목마다 실제 시각만큼의 칸
const HH = 52,
  hour = (m) => (m / 60) * HH;
function draw(tb) {
  const on = tb.l.map((q) => ({ q, t: tb.at[q.n] })).filter((x) => x.t !== undefined),
    slots = on.flatMap(({ q, t }) => all[t].slots.map((x) => ({ q, t, x }))),
    nd = Math.max(5, ...slots.map((o) => o.x.d + 1)),
    end = Math.max(18, ...slots.map((o) => Math.ceil(o.x.b / 60)));
  return {
    days: [...DAYS.slice(0, nd)].map((d) => ({ d })),
    hs: [...Array(end - 8)].map((_, k) => ({ h: 9 + k })),
    hh: HH + 'px',
    cols: `repeat(${nd}, minmax(0, 1fr))`,
    slots: slots.map(({ q, t, x }) => ({
      q,
      t,
      x: (x.d * 100) / nd,
      y: hour(x.a - 540),
      wd: `calc(${100 / nd}% - 4px)`,
      ht: `${Math.max(40, hour(x.b - x.a) - 4)}px`,
      w: `${clock(x.a)}–${clock(x.b)}`,
      room: x.room,
    })),
  };
}
// 그림에 없는 것과 알아 둘 것
function notes(tb) {
  const no = tb.l.filter((q) => tb.at[q.n] === undefined).map((q) => q.n),
    on = tb.l.filter((q) => tb.at[q.n] !== undefined && !all[tb.at[q.n]].slots.length).map((q) => q.n);
  return [
    tb.bad.length && { k: '겹침', v: `${tb.bad.join(', ')}은 어느 분반을 골라도 시간이 겹쳐요` },
    on.length && { k: '온라인', v: `${on.join(', ')}은 정해진 시간이 없어요` },
    no.length && { k: '시간 미정', v: `${no.join(', ')}은 이 학기에 열린 분반을 찾지 못했어요` },
    S.sections[tb.key] &&
      S.sections[tb.key].sample && {
        k: '안내',
        v: `${N.next[0]}년 ${N.next[1]}학기 시간표가 아직 안 나와서 작년 같은 학기의 시간과 교수님으로 보여 드려요. 바뀔 수 있어요`,
      },
  ].filter(Boolean);
}
const whenTx = (t, full) => {
  const q = all[t];
  if (!q) return '';
  return q.slots.length
    ? q.slots.map((x) => `${DAYS[x.d]} ${clock(x.a)}${full ? '–' + clock(x.b) : ''}`).join(', ')
    : q.online
      ? '온라인 수업'
      : '시간 미정';
};
const info = (t) => {
  const q = all[t];
  return (
    q && {
      p: q.p || '미정',
      y: !q.online ? '대면' : q.slots.length ? '대면+온라인' : '온라인',
      sec: q.sec,
      room: [...new Set(q.slots.map((x) => x.room).filter(Boolean))].join(', '),
    }
  );
};

N.time = {
  table,
  draw,
  notes,
  when: whenTx,
  info,
  all,
  secs: (c, cal) => secs(c, keyOfTerm(cal)),
  load: (saved) => {
    const out = {};
    Object.entries(saved || {}).forEach(([key, l]: any) =>
      l.forEach((x) => {
        const t = ((by[key] || {})[x.refId] || []).find((k) => all[k].sec === x.section);
        if (t !== undefined) out[all[t].n] = t;
      }),
    );
    return out;
  },
  save: (tsec, old) => {
    const out = {};
    Object.entries(old || {}).forEach(([k, l]) => {
      if (!by[k]) out[k] = l;
    });
    Object.entries(tsec || {}).forEach(([n, t]: any) => {
      const q = all[t];
      if (q && C[n] && N.app.state.rows.some((r) => r.some((x) => x.n === n)))
        (out[q.key] = out[q.key] || []).push({ refId: q.c, section: q.sec });
    });
    Object.keys(out).forEach((k) => {
      out[k] = out[k].slice(0, 30);
    });
    return out;
  },
  // 고른 조건이 얼마나 지켜졌는지
  said: (tb, to) => {
    const l = tb.l.map((c) => all[tb.at[c.n]]).filter(Boolean),
      out = [],
      nm = (a) => a.map((d) => DAYS[d] + '요일').join(', ');
    if (!l.length) return out;
    if (to.off.length) {
      const bad = to.off.filter((d) => l.some((q) => q.slots.some((x) => x.d === d))),
        ok = to.off.filter((d) => !bad.includes(d));
      out.push(
        [ok.length && `${nm(ok)}을 비웠어요`, bad.length && `${nm(bad)}은 시간이 겹쳐서 못 비웠어요`]
          .filter(Boolean)
          .join('. '),
      );
    }
    if (to.ty)
      out.push(
        `${l.length}과목 중 ${l.filter((q) => q.online === (to.ty === '온라인')).length}과목이 ${to.ty === '온라인' ? '온라인이 섞인' : '대면'} 수업이에요`,
      );
    if (to.pf) {
      const k = l.filter((q) => q.p === to.pf).length;
      out.push(k ? `${to.pf} 교수님 수업 ${k}개` : `${to.pf} 교수님 수업은 시간이 안 맞아요`);
    }
    return out;
  },
  // 지금 시간표에 있는 수업을 가르치는 교수님
  teachers: (tb) => {
    const out = {};
    tb.l.forEach((c) =>
      secs(c, tb.key).forEach((t) => {
        const p = all[t].p;
        if (p) (out[p] = out[p] || new Set()).add(c.n);
      }),
    );
    return out;
  },
  byId,
};
