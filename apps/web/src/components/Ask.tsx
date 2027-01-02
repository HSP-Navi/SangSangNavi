import * as React from 'react';
import { tgI } from '../features/together/Together';
import { normC, readRows, rowsFrom } from '../lib/transcript';

// 지우거나 되돌릴 수 없는 일은 하기 전에 한 번 묻는다
export const AskBox = ({ app }: any) => {
  const q = app.state.cf,
    no = () => {
      app.setState({
        cf: null,
      });
      if (q.no) q.no();
    },
    ok = () => {
      app.setState({
        cf: null,
      });
      q.go();
    },
    r = React.useRef(null),
    b = React.useRef(typeof document === 'undefined' ? null : document.activeElement);
  React.useEffect(() => {
    if (r.current) r.current.focus();
    return () => {
      if (b.current && b.current.isConnected)
        (b.current as any).focus({
          preventScroll: true,
        });
    };
  }, []);
  return (
    <div
      className={'ss ak' + (app.state.dark ? ' dk' : '')}
      onClick={(e) => {
        if (e.target === e.currentTarget) no();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') no();
        if (e.key === 'Tab') {
          const l = [...e.currentTarget.querySelectorAll('button')],
            i = l.indexOf(document.activeElement as any);
          e.preventDefault();
          l[(i + (e.shiftKey ? l.length - 1 : 1)) % l.length].focus();
        }
      }}
    >
      <div role="alertdialog" aria-modal="true" aria-labelledby="ak-t" aria-describedby="ak-d">
        <h2 id="ak-t">{q.t}</h2>
        {q.d && <p id="ak-d">{q.d}</p>}
        <div>
          <button className="bt" ref={r} onClick={no}>
            취소
          </button>
          <button className={'bp' + (q.calm ? '' : ' ak-y')} onClick={ok}>
            {q.ok || '지우기'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ===== 성적 넣기. 끝나면 맡은 일 확인으로 이어진다 =====
export const GradeBox = ({ app, fn, fix }: any) => {
  const s = app.state,
    gate = !!app.fnNext,
    [bz, setBz] = React.useState(''),
    [msg, setMsg] = React.useState(null),
    cs = fn.l.filter((x) => x.op.length > 2);
  const load = async (e) => {
    const fs = [...e.target.files];
    e.target.value = '';
    if (!fs.length) return;
    setBz('읽는 중');
    setMsg(null);
    try {
      const r = readRows(await rowsFrom(fs, () => {})),
        fg = {
          ...app.state.fg,
        };
      let n = 0;
      cs.forEach((x) => {
        const q =
          r.list.filter((y) => normC(y.n) === normC(x.n)).pop() ||
          ((r.fail || []).toString().includes(x.n) && {
            g: 'F',
          });
        const g = q && String(q.g || '');
        if (g && x.op.some((o) => o.v === g)) {
          fg[x.n] = g;
          n++;
        }
      });
      app.setState({
        fg,
        ...(r.gpa && r.list.length > cs.length + 3
          ? {
              fgp: String(r.gpa),
            }
          : {}),
      });
      setMsg(
        n
          ? [
              1,
              `${cs.length}과목 중 ${n}과목의 성적을 찾았어요${n < cs.length ? '. 나머지는 직접 골라 주세요' : ''}`,
            ]
          : [0, '이번 학기 과목을 찾지 못했어요. 아래에서 직접 골라 주세요'],
      );
    } catch (x) {
      setMsg([0, '파일을 읽지 못했어요. 다른 파일을 올리거나 아래에서 직접 골라 주세요']);
    }
    setBz('');
  };
  return (
    <div
      className="dd"
      style={{
        position: fix,
      }}
      onClick={fn.bg}
      onKeyDown={fn.key}
    >
      <div className="dd-w" role="dialog" aria-modal="true" aria-labelledby="gd-t" tabIndex={-1} ref={fn.ref}>
        <header>
          <div>
            <small>1 / 2 성적</small>
            <h2 id="gd-t">
              {gate ? '계획을 짜기 전에 이번 성적부터 넣어요' : `${app.ST[app.CU].f} 성적을 넣어요`}
            </h2>
            <p>
              {gate
                ? '성적과 맡은 일을 넣으면 남은 학점이 정확해져요'
                : '성적은 나만 봐요. 안 나온 과목은 비워 둬도 돼요'}
            </p>
          </div>
          <button className="dd-x" aria-label="닫기" onClick={fn.no}>
            {tgI('M6 6l12 12M18 6 6 18', 20)}
          </button>
        </header>
        <div className="dd-l">
          <label className={'gd-f' + (bz ? ' bz' : '')}>
            <input type="file" accept=".pdf,image/*" multiple disabled={!!bz} onChange={load} />
            {tgI('M12 4v11M7 9l5-5 5 5M5 19h14', 24)}
            <span>
              <b>{bz ? '성적을 읽고 있어요' : '성적표 불러오기'}</b>
              <small>종정시에서 받은 PDF나 캡처 사진. 파일은 밖으로 보내지 않아요</small>
            </span>
          </label>
          {msg && (
            <p className={'gd-m' + (msg[0] ? '' : ' no')} role="status">
              {msg[1]}
            </p>
          )}
          {fn.none && <p>추가한 수업과 활동이 없어요</p>}
          {fn.l.map((x) => (
            <div key={x.n} className="fnr">
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <b>{x.n}</b>
                <small>{x.m}</small>
              </span>
              <select
                value={x.v}
                onChange={x.set}
                aria-label={x.al}
                style={{
                  borderColor: x.bd,
                  color: x.c,
                }}
              >
                {x.op.map((o) => (
                  <option
                    key={o.v}
                    value={o.v}
                    style={{
                      color: '#1B2138',
                    }}
                  >
                    {o.n}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <div className="gd-g">
            <div>
              <small>이번 학기 평점</small>
              <b>
                {fn.avg}
                {' / 4.5'}
              </b>
            </div>
            <label>
              <small>전체 평점</small>
              <input
                className="ip"
                inputMode="decimal"
                value={fn.gpa}
                onChange={fn.setG}
                placeholder="예: 3.6"
              />
            </label>
          </div>
          {fn.warn && <p className="gd-m no">{fn.warn}</p>}
        </div>
        <footer>
          <button className="bp" onClick={fn.go}>
            다음, 맡은 일 확인하기
          </button>
          {gate && s.ph === 'in' && (
            <button className="gh" onClick={() => app.gradeSkip()}>
              아직 성적이 안 나왔어요
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};
