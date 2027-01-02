import * as React from 'react';
import { C, J, W, josa, tk } from '../../mock/data';
import { reqOf } from '../graduation/Requirements';
import { MobTabs } from '../mobile/Mobile';
import { didDue } from './Did';
import { ReqSum } from './ReqSum';
import { RoadSheet } from './recommend';
import { DT, T } from '@sangsang/ui';

// 한눈에 보기: 학기 계획의 버튼을 누르면 전체 학기 계획과 맡은 일 기록이 한 판에 펼쳐진다
export const Over = ({ app, dk, elRef }: any) => {
  const [fl, setFl] = React.useState('all'),
    s = app.state,
    G = s.goal ? J[s.goal].split(' ') : [],
    past = (i) => i < app.nowI || (i === app.CU && s.ph === 'end'),
    all = app.ST.map((v, i) => ({
      v,
      i,
      l: s.rows[i].map((x) => ({
        ...x,
        c: C[x.n],
      })),
    })),
    cr = (l) => l.reduce((q, x) => q + x.c.cr, 0),
    tot = app.RU.base + all.reduce((q, r) => q + cr(r.l), 0),
    done = all.flatMap((q) =>
      q.l
        .filter((x) => x.did.length)
        .map((x) => ({
          ...x,
          i: q.i,
        })),
    ),
    todo = all
      .filter((q) => past(q.i))
      .flatMap((q) =>
        q.l
          .filter((x) => didDue(s, q.i, x))
          .map((x) => ({
            ...x,
            i: q.i,
          })),
      ),
    years = [...new Set(app.ST.map((v) => v.y))];
  const chip = (t) => {
    const k = tk(t);
    return (
      <span
        key={t}
        className={'ov-c' + (G.includes(t) ? ' g' : '')}
        style={{
          background: dk ? DT[k] : T[k][3],
          color: T[k][dk ? 4 : 2],
        }}
      >
        {W[t][1]}
      </span>
    );
  };
  const copy = () => {
    const no = () => app.say('복사하지 못했어요'),
      t = all
        .filter((q) => q.l.length)
        .map(
          (q) =>
            `[${q.v.f}]\n` +
            q.l
              .map((x) => `- ${x.n}${x.did.length ? ': ' + x.did.map((d) => W[d][1]).join(', ') : ''}`)
              .join('\n'),
        )
        .join('\n\n');
    try {
      navigator.clipboard.writeText(t).then(() => app.say('전체 계획과 기록을 글로 복사했어요'), no);
    } catch (e) {
      no();
    }
  };
  // 거르기: 교과, 비교과, 교외활동, 졸업에 필요한 것
  const FL = [
      ['all', '전체', () => true],
      ['c', '교과', (c) => c.c],
      ['a', '비교과', (c) => !c.c && c.cat !== '교외활동'],
      ['o', '교외활동', (c) => c.cat === '교외활동'],
      ['g', '졸업에 필요한 것', (c) => (c.c ? /기초|필수/.test(app.catT(c)) : c.pt > 0)],
    ],
    fit = FL.find((f) => f[0] === fl)[2];
  // 학기 중 점검: 지금 어디까지 왔는지
  const got = app.RU.base + all.filter((q) => past(q.i)).reduce((q, r) => q + cr(r.l), 0),
    pts = (l) => l.reduce((q, x) => q + (x.c.pt || 0), 0),
    gp = all.filter((q) => past(q.i)).reduce((q, r) => q + pts(r.l.filter((x) => x.did.length)), 0),
    pp = all.reduce((q, r) => q + pts(r.l), 0),
    rq = [s.tr1, s.tr2].filter(Boolean).map((t) => reqOf(app, t)),
    rn = rq.reduce((q, r) => q + r.n, 0),
    rd = rq.reduce((q, r) => q + r.done, 0),
    nx = app.ST.findIndex((v, i) => i > app.nowI && !v.vac),
    mu = Object.values(C).filter(
      (c) => c.c && [s.tr1, s.tr2].includes(app.trk(c)) && /전공(기초|필수)/.test(app.catT(c)),
    ),
    mh = new Set(all.flatMap((q) => q.l.map((x) => x.n))),
    md = mu.filter((c) => mh.has(c.n)).length;
  const kp = [
    ['들은 학점', got, app.RU.need, `계획까지 ${tot}`, () => app.visit('grad')],
    ['비교과', gp, app.RU.pt, `계획까지 ${pp}`, () => app.visit('grad')],
    mu.length && [
      '트랙 필수 추가',
      md,
      mu.length,
      md < mu.length ? `${mu.length - md}과목 남음` : '모두 추가함',
      () => (md < mu.length && nx > 0 ? app.openAdd(nx, '전공') : app.visit('grad')),
    ],
    rn > 0 && ['트랙 졸업요건', rd, rn, rd < rn ? `${rn - rd}개 남음` : '모두 마침', () => app.visit('grad')],
  ].filter(Boolean);
  const row = (x, i) => (
    <li key={x.n} className={x.c.c ? '' : 'a'}>
      <button onClick={() => app.openCard(i, x.n)}>{x.n}</button>
      {x.did.length ? (
        <span className="ov-d">{x.did.map(chip)}</span>
      ) : (
        past(i) && (
          <button
            className="ov-w"
            aria-label={`${x.n}에서 맡은 일 적기`}
            onClick={() => app.openCard(i, x.n)}
          >
            적기
          </button>
        )
      )}
    </li>
  );
  const cell = ({ v, i, l: l0 }: any) => {
    const l = l0.filter((x) => (fit as any)(x.c)),
      now = i === app.nowI;
    return (
      <div key={i} className={'ov-s' + (v.vac ? ' vac' : '') + (past(i) ? ' past' : now ? ' now' : '')}>
        <button className="ov-b" onClick={() => app.toSem(i)} aria-label={`${v.f} 카드 보기`}>
          <b>{v.lv ? '휴학' : v.s}</b>
          {now && <em>지금</em>}
          <span>{v.vac ? (l.length ? l.length + '개' : '') : cr(l0) + '학점'}</span>
        </button>
        {l.length ? (
          <ul>{[...l.filter((x) => x.c.c), ...l.filter((x) => !x.c.c)].map((x) => row(x, i))}</ul>
        ) : (
          <p>{l0.length ? '해당하는 것이 없어요' : v.vac ? '비어 있어요' : '아직 추가하지 않았어요'}</p>
        )}
      </div>
    );
  };
  return (
    <section className="ov" id="ov" ref={elRef} aria-label="전체 계획과 내 기록">
      <div className="ov-h">
        <div>
          <h2>전체 계획과 내 기록</h2>
          <p>{`계획까지 더해 ${tot} / ${app.RU.need}학점, 맡은 일을 적은 경험 ${done.length}개`}</p>
        </div>
        <div className="ov-a">
          <button className="gh" onClick={copy}>
            글로 복사
          </button>
          <button className="bt" onClick={() => app.saveFolio('road')}>
            PDF 저장
          </button>
          <button className="bt" onClick={() => app.shutOver()}>
            접기
          </button>
          {todo.length > 0 && (
            <button
              className="bp"
              onClick={() => app.openDid()}
            >{`맡은 일 ${todo.length}개 확인하기`}</button>
          )}
        </div>
      </div>
      <div className="ov-m" role="group" aria-label="학기 중 점검">
        {kp.map(([k, a, b, d, go]) => (
          <button key={k} onClick={go}>
            <span>{k}</span>
            <b>
              {a}
              <small>{` / ${b}`}</small>
            </b>
            <i aria-hidden>
              <i
                style={{
                  width: Math.min(100, (a / b) * 100) + '%',
                }}
              />
            </i>
            <small>{d}</small>
          </button>
        ))}
      </div>
      <ReqSum app={app} />
      <div className="ov-f" role="group" aria-label="골라 보기">
        {FL.map(([k, n]) => (
          <button key={k as any} aria-pressed={fl === k} onClick={() => setFl(k)}>
            {n as any}
          </button>
        ))}
      </div>
      <RoadSheet app={app} />
      <div className="ov-k">
        <span>
          <i />
          수업
        </span>
        <span>
          <i className="a" />
          활동
        </span>
        {G.length > 0 && done.length > 0 && (
          <span>
            <i className="g" />
            {`테두리는 ${s.goal}${josa(s.goal, '과', '와')} 이어지는 일`}
          </span>
        )}
      </div>
      <MobTabs
        app={app}
        k="yr"
        n="학년 고르기"
        d={Math.max(0, years.indexOf(app.ST[app.nowI].y))}
        l={years.map((y) => y + '학년')}
      />
      {years.map((y, yi) => (
        <div
          key={y as any}
          className={
            'ov-y' +
            (yi === ((s.mt || {}).yr ?? Math.max(0, years.indexOf(app.ST[app.nowI].y))) ? '' : ' off')
          }
        >
          <h3>{y + '학년'}</h3>
          <div className="ov-g">{all.filter((q) => q.v.y === y).map(cell)}</div>
        </div>
      ))}
    </section>
  );
};
