import * as React from 'react';
import { C } from '../../mock/data';
import { MUSTC } from '../../mock/start-data';
import { tgI } from '../together/Together';

// 졸업요건 한눈에: 트랙마다 전공기초·전공필수·전공선택을 얼마나 채웠는지, 어떤 과목을 들었는지, 아직 안 들은 전공필수는 무엇인지.
// 색은 하나만 쓰고, 상태는 아이콘으로 나눈다 (✔ 수강 완료, 달력 계획에 있음, 빈 동그라미 아직)
const IC = {
  done: 'M5 12.500l4.500 4.500L19 7',
  plan: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4',
  no: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16',
};
const TX = { done: '수강 완료', plan: '계획', no: '아직' };
export const ReqSum = ({ app }: any) => {
  const s = app.state,
    inc = s.inc || {},
    past = (i) => i < app.nowI || (i === app.CU && s.ph === 'end'),
    where = {} as Record<string, number>;
  s.rows.forEach((r, i) => r.forEach((x) => (where[x.n] = i)));
  const st = (n) => (where[n] === undefined ? 'no' : past(where[n]) ? 'done' : 'plan'),
    cr = (l, f = 'done') => l.filter((c) => st(c.n) === f).reduce((q, c) => q + c.cr, 0),
    mine = Object.keys(where)
      .map((n) => C[n])
      .filter((c) => c && c.c);
  const tried = ![s.tr1, s.tr2].some(Boolean) && (s.trTry || []).length > 0,
    trs = ([s.tr1, s.tr2].some(Boolean) ? [s.tr1, s.tr2] : s.trTry || []).filter(Boolean);
  const mark = (k, sz = 16) => (
    <span
      aria-hidden="true"
      style={{ display: 'inline-flex', color: k === 'done' ? 'var(--rt)' : 'var(--sub)', flex: 'none' }}
    >
      {tgI(IC[k], sz)}
    </span>
  );
  const item = (c) => {
    const k = st(c.n);
    return (
      <li
        key={c.n}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '14px',
          lineHeight: '20px',
          color: k === 'no' ? 'var(--sub)' : 'var(--ink)',
        }}
      >
        {mark(k)}
        <span style={{ fontWeight: k === 'done' ? 650 : 500 }}>{c.n}</span>
        <span style={{ fontSize: '12px', color: 'var(--sub)' }}>
          {k === 'plan' ? app.ST[where[c.n]].f : TX[k]}
        </span>
      </li>
    );
  };
  const bar = (a, b) => (
    <i
      aria-hidden="true"
      style={{
        display: 'block',
        height: '6px',
        borderRadius: '9px',
        background: 'var(--ln)',
        overflow: 'hidden',
      }}
    >
      <i
        style={{
          display: 'block',
          height: '100%',
          width: Math.min(100, b ? (a / b) * 100 : 0) + '%',
          background: 'var(--rt)',
          borderRadius: '9px',
        }}
      />
    </i>
  );
  // 한 줄: 이름, 채운 학점 / 기준, 과목 목록
  const line = (k, a, b, l, more?) => (
    <div key={k} style={{ display: 'grid', gap: '6px', padding: '12px 0', borderTop: '1px solid var(--ln)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
        <b style={{ fontSize: '15px', margin: 0 }}>{k}</b>
        <span style={{ fontSize: '15px', fontWeight: 750 }}>
          {a}
          <small style={{ color: 'var(--sub)', fontWeight: 550 }}>{b ? ` / ${b}학점` : '학점'}</small>
        </span>
        {b > 0 && (
          <span style={{ marginLeft: 'auto', fontSize: '13px', color: a >= b ? 'var(--rt)' : 'var(--sub)' }}>
            {a >= b ? '채웠어요' : `${b - a}학점 남음`}
          </span>
        )}
      </div>
      {b > 0 && bar(a, b)}
      {l.length > 0 && (
        <ul
          style={{
            margin: 0,
            padding: 0,
            listStyle: 'none',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '4px 14px',
          }}
        >
          {l.map(item)}
        </ul>
      )}
      {more}
    </div>
  );
  const track = (t, i) => {
    const my = (cat) => mine.filter((c) => app.trk(c) === t && app.catT(c) === cat),
      all = Object.values(C).filter(
        (c: any) => c.c && app.trk(c) === t && app.catT(c) === '전공필수',
      ) as any[],
      must = [...new Map([...all, ...my('전공필수')].map((c) => [c.n, c])).values()],
      left = must.filter((c) => st(c.n) !== 'done'),
      base = my('전공기초'),
      pick = my('전공선택'),
      ad = i === 0 && !tried ? inc.m || 0 : 0,
      a = cr(base),
      b = cr(must),
      e = cr(pick) + ad;
    return (
      <div
        key={t}
        className="rq-t"
        style={{ padding: '14px 16px 4px', border: '1px solid var(--ln)', borderRadius: '16px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '8px',
            flexWrap: 'wrap',
            paddingBottom: '10px',
          }}
        >
          <small style={{ fontSize: '13px', color: 'var(--sub)', fontWeight: 700 }}>
            {tried ? '추천 트랙' : i ? '2트랙' : '1트랙'}
          </small>
          <b style={{ fontSize: '17px', margin: 0 }}>{t}</b>
          <span style={{ marginLeft: 'auto', fontSize: '14px', fontWeight: 700 }}>
            {`전공 ${a + b + e}`}
            <small style={{ color: 'var(--sub)', fontWeight: 550 }}> / 39학점</small>
          </span>
        </div>
        {line('전공기초', a, 3, base)}
        {line(
          '전공필수',
          b,
          15,
          must.filter((c) => st(c.n) === 'done'),
          left.length > 0 ? (
            <div style={{ display: 'grid', gap: '4px', marginTop: '2px' }}>
              <span
                style={{ fontSize: '13px', fontWeight: 700 }}
              >{`아직 안 들은 전공필수 ${left.length}과목`}</span>
              <ul
                style={{
                  margin: 0,
                  padding: 0,
                  listStyle: 'none',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px 14px',
                }}
              >
                {left.map(item)}
              </ul>
            </div>
          ) : must.length ? (
            <span style={{ fontSize: '13px', color: 'var(--rt)', fontWeight: 650 }}>
              전공필수를 모두 들었어요
            </span>
          ) : null,
        )}
        {line(
          '전공선택',
          e,
          0,
          pick.filter((c) => st(c.n) === 'done'),
          ad > 0 ? (
            <span style={{ fontSize: '12px', color: 'var(--sub)' }}>{`시작할 때 적은 ${ad}학점 포함`}</span>
          ) : null,
        )}
      </div>
    );
  };
  const ge = MUSTC.map((n) => C[n]).filter(Boolean),
    geA = cr(ge) + (inc.must || 0),
    geLeft = ge.filter((c) => st(c.n) !== 'done');
  return (
    <section aria-label="졸업요건 채운 만큼" style={{ display: 'grid', gap: '12px', margin: '4px 0 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
        <h3 style={{ margin: 0, fontSize: '18px' }}>졸업요건 채운 만큼</h3>
        <span style={{ display: 'flex', gap: '12px', fontSize: '13px', color: 'var(--sub)' }}>
          {(['done', 'plan', 'no'] as const).map((k) => (
            <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              {mark(k, 14)}
              {TX[k]}
            </span>
          ))}
        </span>
      </div>
      {trs.length ? (
        <div
          style={{
            display: 'grid',
            gap: '12px',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          }}
        >
          {trs.map(track)}
        </div>
      ) : (
        <p style={{ margin: 0, fontSize: '14px', color: 'var(--sub)' }}>
          트랙을 정하면 트랙별 전공 학점이 보여요
        </p>
      )}
      <div style={{ padding: '14px 16px 4px', border: '1px solid var(--ln)', borderRadius: '16px' }}>
        {line(
          '교양필수',
          geA,
          app.RU.must || 13,
          ge.filter((c) => st(c.n) === 'done'),
          geLeft.length ? (
            <div style={{ display: 'grid', gap: '4px' }}>
              <span
                style={{ fontSize: '13px', fontWeight: 700 }}
              >{`아직 안 들은 교양필수 ${geLeft.length}과목`}</span>
              <ul
                style={{
                  margin: 0,
                  padding: 0,
                  listStyle: 'none',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px 14px',
                }}
              >
                {geLeft.map(item)}
              </ul>
            </div>
          ) : null,
        )}
      </div>
      {tried && (
        <p style={{ margin: 0, fontSize: '13px', color: 'var(--sub)' }}>
          아직 트랙을 정하지 않아서, 코스를 짤 때 쓴 추천 트랙으로 보여 줘요
        </p>
      )}
    </section>
  );
};
