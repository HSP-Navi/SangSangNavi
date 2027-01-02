import { NAVI } from '../../server';
import * as React from 'react';
import { seqOf } from '../../lib/roadmap';
import { catIn, shutAt } from '../../lib/terms';
import { normC } from '../../lib/transcript';
import { C, HASD, LC, NF0, PRE, SC, W, josa, putC } from '../../mock/data';
import { TIERN } from './SemesterCard';
import { recActs, recSem } from './recommend';

// 담기 창. 왼쪽에서 누르면 바로 담기고, 오른쪽에 이 학기 계획이 쌓인다. 꽉 찼으면 무엇과 바꿀지 고른다
export const AddBox = ({ app, score, G, did }: any) => {
  const s = app.state,
    i = s.dlg,
    v = app.ST[i],
    [sw, setSw] = React.useState(''),
    [more, setMore] = React.useState([]),
    [open, setOpen] = React.useState(false),
    mine = [s.tr1, s.tr2],
    trk = (c) => app.trk(c),
    sh = (t) => String(t || '').replace(/트랙$/, ''),
    row = s.rows[i],
    old = new Set(((app.dlg0 || s.rows)[i] || []).map((x) => x.n)),
    own = {};
  s.rows.forEach((r, k) =>
    r.forEach((x) => {
      own[x.n] = k;
    }),
  );
  const top = app.capX(i),
    cr = app.cr(i),
    cap = cr > app.cap(i) ? top : app.cap(i),
    pt = row.reduce((q, x) => q + C[x.n].pt, 0),
    qq = s.q.trim(),
    cat = (s.cat || (v.vac ? 'A' : 'M'))[0],
    tab = (k) =>
      app.setState({
        cat: k,
        q: '',
        ty: '',
      });
  const lvl = v.lv ? ['A'] : v.vac ? ['G', 'A'] : ['M', 'G', 'A'],
    TN = {
      M: '전공',
      G: v.vac ? '계절학기 교양' : '교양',
      A: '비교과활동',
    },
    pool = [...Object.values(SC), ...Object.values(LC), ...Object.values(C)].filter(
      (c) =>
        (v.vac || !LC[c.n]) && (own[c.n] === undefined || (own[c.n] === i && !old.has(c.n))) && !shutAt(c, v),
    ),
    by = (a, b) => (own[a.n] === i ? 1 : 0) * 0 || score(b) - score(a);
  // 과목 이름이 없는 트랙은 이수구분마다 한 줄로 모은다
  const ph = (t, k) => {
    const all = seqOf(t).filter((c) => c.cat === k),
      l = all.filter((c) => own[c.n] === undefined),
      here = all.filter((c) => own[c.n] === i && !old.has(c.n));
    return all.length && (l.length || here.length)
      ? [
          {
            ph: 1,
            n: `${sh(t)} ${k}`,
            cat: k,
            cr: 3,
            c: true,
            next: l[0],
            last: here[here.length - 1],
            left: l.length,
            here: here.length,
          },
        ]
      : [];
  };
  const maj = (t, k) =>
      !t ? [] : HASD.includes(t) ? pool.filter((c) => c.c && c.cat === k && trk(c) === t).sort(by) : ph(t, k),
    S = (t, d, l, fold?) => ({
      t,
      d,
      l,
      fold,
    });
  const secs =
    cat === 'M'
      ? [
          ...mine.map(
            (t) =>
              t &&
              S(`${sh(t)} 필수`, '졸업하려면 꼭 들어야 해요', [...maj(t, '전공기초'), ...maj(t, '전공필수')]),
          ),
          ...mine.map((t) => t && S(`${sh(t)} 선택`, '트랙마다 39학점을 채워요', maj(t, '전공선택'))),
          S(
            '다른 트랙',
            '자유선택 학점으로 들어가요',
            pool.filter((c) => catIn(c, 'M9', trk, mine)).sort(by),
            1,
          ),
        ]
      : cat === 'G'
        ? [
            S(
              '교양필수',
              '졸업하려면 꼭 들어야 해요',
              pool.filter((c) => c.cat === '교양필수'),
            ),
            S(
              '선택필수교양',
              `${app.RU.pick}학점, ${app.RU.area}개 영역 이상 채워요`,
              pool.filter((c) => c.cat === '선택필수교양').sort(by),
            ),
            S('자율교양', '남는 학점을 채워요', pool.filter((c) => c.cat === '자율교양').sort(by)),
          ]
        : [
            S(
              '비교과',
              `점수가 쌓여요. 졸업까지 ${app.RU.pt}점`,
              pool.filter((c) => c.cat === '비교과').sort(by),
            ),
            S(
              '교외활동',
              '공모전, 봉사, 인턴 같은 활동',
              pool.filter((c) => c.cat === '교외활동' && !c.my).sort(by),
            ),
            S(
              '학사제도',
              '교환학생, 현장실습 학기 같은 제도',
              pool.filter((c) => c.cat === '학사제도'),
              1,
            ),
          ];
  // 창을 연 순간의 추천 순서를 붙잡아 둔다. 담아도 자리가 바뀌지 않는다
  const top9 = React.useMemo(
      () =>
        cat === 'A'
          ? recActs(app, i).slice(0, 3)
          : recSem(app, i)
              .filter((q) => C[q.c.n] && (cat === 'M') === /^전공/.test(q.c.cat))
              .slice(0, 4),
      [i, cat],
    ),
    why9 = Object.fromEntries(top9.map((q) => [q.c.n, TIERN[q.tier]]));
  secs.forEach((q) => {
    if (q) q.l = q.l.filter((c) => !why9[c.n]);
  });
  if (top9.length)
    secs.unshift(
      S(
        '이 학기 추천',
        '졸업에 꼭 필요한 것부터 보여요',
        top9.map((q) => q.c),
      ),
    );
  const hit = (c) => normC(c.n + c.cat + c.ts.map((t) => W[t][1]).join('')).includes(normC(qq)),
    found = qq
      ? [
          ...pool.filter(hit).sort(by),
          ...mine
            .filter((t) => t && !HASD.includes(t))
            .flatMap((t) => ['전공기초', '전공필수', '전공선택'].flatMap((k) => ph(t, k)))
            .filter((c) => normC(c.n).includes(normC(qq))),
        ]
      : [],
    else9 = qq
      ? Object.values(C)
          .filter((c) => normC(c.n).includes(normC(qq)) && !found.includes(c) && own[c.n] !== i)
          .slice(0, 5)
      : [];
  const add = (c) => {
      const n = c.n;
      if (!C[n]) putC(c);
      if (c.c && app.cr(i) + c.cr > top) {
        setSw(n);
        setOpen(true);
        return;
      }
      setSw('');
      app.edit((r) =>
        r[i].push({
          n,
          did: [],
        }),
      );
    },
    drop = (n) => {
      const go = () => {
        setSw('');
        app.edit((r) => {
          r[i] = r[i].filter((x) => x.n !== n);
        });
      };
      if (old.has(n))
        app.ask({
          t: `${n}${josa(n, '을', '를')} 뺄까요?`,
          d: `${v.f} 계획에서 사라져요`,
          ok: '빼기',
          go,
        });
      else go();
    },
    swap = (n) => {
      app.edit((r) => {
        r[i] = [
          ...r[i].filter((x) => x.n !== n),
          {
            n: sw,
            did: [],
          },
        ];
      });
      setSw('');
    },
    bring = (c) =>
      app.edit((r) => {
        r[own[c.n]] = r[own[c.n]].filter((x) => x.n !== c.n);
        r[i].push({
          n: c.n,
          did: [],
        });
      });
  const item = (c) => {
    const on = c.ph ? false : own[c.n] === i,
      goal = c.ts && !NAVI.general(c) && (c.ts.some((t) => G.includes(t)) || NAVI.core(c, s.goal) > 0);
    return (
      <li key={c.n} className={on ? 'on' : ''}>
        <div>
          <b>{c.n}</b>
          <small>
            {c.ph
              ? `3학점 · 과목 이름은 아직 없어요${c.here ? ` · 여기에 ${c.here}개 담음` : ''}`
              : [
                  c.c ? c.cr + '학점' : c.pt ? c.pt + '점' : c.cat,
                  !qq && why9[c.n],
                  qq && c.c && c.cat,
                  c.c && !v.vac && PRE[c.n] && app.pre(c.n, i).length
                    ? `${app.pre(c.n, i)[0]}부터 들으면 좋아요`
                    : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
            {goal && !c.ph && !(why9[c.n] && !qq) && <em>목적지에 도움</em>}
          </small>
        </div>
        {c.ph ? (
          <span className="ab-n">
            {c.here > 0 && (
              <button onClick={() => drop(c.last.n)} aria-label={c.n + ' 하나 빼기'}>
                빼기
              </button>
            )}
            {c.next && (
              <button className="ab-a" onClick={() => add(c.next)} aria-label={c.n + ' 담기'}>
                담기
              </button>
            )}
          </span>
        ) : (
          <button
            className={on ? 'ab-o' : 'ab-a'}
            aria-pressed={on}
            onClick={() => (on ? drop(c.n) : add(c))}
            aria-label={`${c.n} ${on ? '빼기' : '담기'}`}
          >
            {on ? '담음 ✓' : '담기'}
          </button>
        )}
      </li>
    );
  };
  const cs = row.filter((x) => C[x.n].c),
    ac = row.filter((x) => !C[x.n].c),
    nAdd = row.filter((x) => !old.has(x.n)).length,
    line = (x) => (
      <li key={x.n} className={old.has(x.n) ? '' : 'nw'}>
        <span>
          {x.n}
          <small>{C[x.n].c ? C[x.n].cr + '학점' : C[x.n].pt ? C[x.n].pt + '점' : ''}</small>
        </span>
        {sw ? (
          C[x.n].c && (
            <button className="ab-a" onClick={() => swap(x.n)}>
              이것과 바꾸기
            </button>
          )
        ) : (
          <button onClick={() => drop(x.n)} aria-label={x.n + ' 빼기'}>
            빼기
          </button>
        )}
      </li>
    );
  const typed = () =>
    app.setState({
      nf: {
        ...NF0,
        n: qq,
        cat: '교외활동',
      },
      pick: '',
    });
  return (
    <div className="ab">
      <div className="ab-l">
        <header>
          <h2>{`${v.f}에 담기`}</h2>
          <p>
            {v.lv
              ? '휴학 때 할 수 있는 활동이에요'
              : v.vac
                ? `${v.cal}방학에 할 수 있는 것만 보여요`
                : +v.s[2] === v.term
                  ? `${v.term}학기에 열리는 수업과 활동만 보여요 (${v.cal})`
                  : `휴학해서 ${v.f}를 ${v.cal}에 다녀요. 그래서 ${v.term}학기에 열리는 것만 보여요`}
          </p>
        </header>
        <input
          id="addq"
          className="ip"
          type="search"
          value={s.q}
          aria-label="수업이나 활동 찾기"
          placeholder="이름으로 찾기"
          onChange={(e) =>
            app.setState({
              q: e.target.value,
            })
          }
        />
        {!qq && (
          <div className="dtb" role="group" aria-label="수업과 활동 나누기">
            {lvl.map((k) => (
              <button key={k} aria-pressed={cat === k} onClick={() => tab(k)}>
                {TN[k]}
              </button>
            ))}
          </div>
        )}
        <div className="ab-s">
          {qq ? (
            <section>
              <h3>{`찾은 것 ${found.length}개`}</h3>
              <ul>{found.map(item)}</ul>
              {else9.map((c) => {
                const w = shutAt(c, v);
                return (
                  <div key={c.n} className="ab-e">
                    <div>
                      <b>{c.n}</b>
                      <small>{w || `${app.ST[own[c.n]].f}에 담겨 있어요`}</small>
                    </div>
                    {!w && own[c.n] > app.nowI && (!c.c || cr + c.cr <= top) && (
                      <button onClick={() => bring(c)}>이 학기로 옮기기</button>
                    )}
                  </div>
                );
              })}
              <button className="ab-t" onClick={typed}>{`‘${qq}’ 활동으로 직접 적기`}</button>
            </section>
          ) : (
            <>
              {secs
                .filter((q) => q && q.l.length)
                .map((q) => {
                  const o = !q.fold || more.includes(q.t);
                  return (
                    <section key={q.t}>
                      <h3>
                        {q.fold ? (
                          <button
                            aria-expanded={o}
                            onClick={() => setMore(o ? more.filter((x) => x !== q.t) : [...more, q.t])}
                          >{`${q.t} ${q.l.length}개 ${o ? '접기' : '보기'}`}</button>
                        ) : (
                          q.t
                        )}
                        <small>{q.d}</small>
                      </h3>
                      {o && <ul>{q.l.map(item)}</ul>}
                    </section>
                  );
                })}
              {!secs.some((q) => q && q.l.length) && (
                <p
                  className="sm"
                  style={{
                    padding: '18px 4px',
                  }}
                >
                  이 학기에 더 담을 수 있는 것이 없어요
                </p>
              )}
              {cat === 'A' && (
                <button className="ab-t" onClick={typed}>
                  목록에 없는 활동 직접 적기
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <div className={'ab-r' + (open ? ' op' : '')}>
        <button className="ab-h" aria-expanded={open} onClick={() => setOpen(!open)}>
          <b>이 학기 계획</b>
          <span>{v.lv ? `활동 ${ac.length}개` : `${cr} / ${cap}학점`}</span>
        </button>
        {!v.lv && (
          <div className="ab-m" aria-hidden>
            <i
              style={{
                width: Math.min(100, (cr / cap) * 100) + '%',
              }}
            />
          </div>
        )}
        {top > app.cap(i) && cr >= 16 && !sw && (
          <p className="ab-n">{`앞 학기에 덜 들은 ${top - app.cap(i)}학점이 이월돼 ${top}학점까지 담을 수 있어요`}</p>
        )}
        <div className="ab-c">
          {sw ? (
            <div className="ab-w" role="status">
              <b>{`${top}학점까지 담을 수 있어요`}</b>
              <p>{`${sw}${josa(sw, '을', '를')} 담으려면 무엇과 바꿀지 골라 주세요`}</p>
              <button onClick={() => setSw('')}>안 바꿀래요</button>
            </div>
          ) : null}
          {!v.lv && (
            <section>
              <h3>수업</h3>
              {cs.length ? <ul>{cs.map(line)}</ul> : <p>아직 없어요</p>}
            </section>
          )}
          {!sw && (
            <section>
              <h3>비교과활동{pt > 0 && <small>{`${pt} / 200점`}</small>}</h3>
              {ac.length ? <ul>{ac.map(line)}</ul> : <p>아직 없어요</p>}
              {pt > 200 && <p className="ab-x">한 학기에 200점까지만 인정돼요</p>}
            </section>
          )}
        </div>
        <button className="bp" onClick={() => app.shut()}>
          {nAdd ? `${nAdd}개 담고 끝내기` : '끝내기'}
        </button>
      </div>
    </div>
  );
};
