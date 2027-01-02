import React from 'react';
import { C, J, JD, W } from '../mock/data';
import { ADMIN, clean, fixCount, origC, origJ, origJD, readFix, saveFix, type Fix } from '../lib/admin';
import { RN0 } from '../lib/back';

// 학교 담당자용: 직업의 중심 일과 설명, 과목·활동이 키우는 일을 고친다.
// 고친 것은 이 브라우저에만 남고, 파일로 내보내 다른 컴퓨터에 옮길 수 있다
const TS = Object.keys(W);
const wrap: React.CSSProperties = { display: 'grid', gap: '10px', padding: '4px 12px 12px' };
const row: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' };
const lab: React.CSSProperties = { fontSize: '14px', fontWeight: 700, color: 'var(--sub)' };
const on: React.CSSProperties = { background: 'var(--rti)', color: 'var(--rt)' };

export const AdminBox = ({ Row }: { Row: any }) => {
  const [open, setOpen] = React.useState(false),
    [f, setF] = React.useState<Fix>(() => readFix()),
    [j, setJ] = React.useState(Object.keys(J)[0]),
    [c, setC] = React.useState(Object.keys(C)[0]),
    [msg, setMsg] = React.useState(''),
    file = React.useRef<HTMLInputElement>(null),
    jl = (f.j?.[j] || origJ(j) || '').split(' '),
    jd = f.jd?.[j] ?? origJD(j) ?? '',
    cl = f.c?.[c] || origC(c) || [],
    put = (o: Fix) => {
      setF(o);
      setMsg('');
    },
    setJT = (i: number, t: string) => {
      const l = [...jl];
      const at = l.indexOf(t);
      if (at >= 0) l[at] = l[i];
      l[i] = t;
      const same = l.join(' ') === origJ(j),
        nj = { ...f.j };
      if (same) delete nj[j];
      else nj[j] = l.join(' ');
      put({ ...f, j: nj });
    },
    // 이름 바뀐 표: 줄마다 '구분 | 예전 이름 | 바뀐 이름 | 알아 둘 점'
    rnTx = (f.rn || RN0).map((r) => r.join(' | ')).join('\n'),
    [rnEd, setRnEd] = React.useState<string | null>(null),
    setRn = (t: string) => {
      setRnEd(t);
      const l = t
        .split('\n')
        .map((q) => q.split('|').map((x) => x.trim()))
        .filter((q) => q[1] && q[2])
        .map((q) => [q[0] || '', q[1], q[2], q[3] || ''] as [string, string, string, string]);
      const same = JSON.stringify(l) === JSON.stringify(RN0),
        o = { ...f };
      if (same || !l.length) delete o.rn;
      else o.rn = l;
      put(o);
    },
    setJD = (d: string) => {
      const nd = { ...f.jd };
      if (d.trim() === '' || d === origJD(j)) delete nd[j];
      else nd[j] = d;
      put({ ...f, jd: nd });
    },
    togC = (t: string) => {
      const l = cl.includes(t) ? cl.filter((q) => q !== t) : [...cl, t];
      if (!l.length) return setMsg('키우는 일은 하나 이상 남겨 주세요');
      const nc = { ...f.c };
      if (l.slice().sort().join() === [...origC(c)].sort().join()) delete nc[c];
      else nc[c] = l;
      put({ ...f, c: nc });
    },
    done = (o: Fix, t: string) => {
      saveFix(o);
      setMsg(t + ' 화면을 새로 불러와요');
      setTimeout(() => location.reload(), 700);
    },
    down = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(clean(f), null, 2)], { type: 'application/json' }),
      );
      a.download = '상상나비게이션_고친자료.json';
      a.click();
      URL.revokeObjectURL(a.href);
    },
    load = (e: React.ChangeEvent<HTMLInputElement>) => {
      const x = e.target.files?.[0];
      e.target.value = '';
      if (!x) return;
      x.text().then((t) => {
        try {
          const o = clean(JSON.parse(t));
          if (!fixCount(o)) return setMsg('이 파일에서 고칠 내용을 찾지 못했어요');
          done(o, `${fixCount(o)}곳을 불러왔어요.`);
        } catch {
          setMsg('이 파일은 읽을 수 없어요. 내보내기로 만든 파일인지 확인해 주세요');
        }
      });
    },
    n = fixCount(f),
    saved = fixCount(readFix());
  if (!open)
    return (
      <Row
        p="M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4"
        t="직업·과목 자료 고치기"
        d={`학교 담당자용. 직업의 중심 일, 과목과 활동이 키우는 일을 고쳐요${saved ? ` · 지금 ${saved}곳 고쳐져 있어요` : ''}`}
        go={() => setOpen(true)}
      />
    );
  return (
    <div style={wrap} aria-label="직업·과목 자료 고치기">
      <p className="sm" style={{ margin: 0 }}>
        지금은 이 브라우저에만 반영돼요. 다른 컴퓨터에서 쓰려면 파일로 내보낸 뒤 그곳에서 불러오세요
      </p>

      <label style={lab} htmlFor="ad-j">
        직업
      </label>
      <select id="ad-j" className="ip" value={j} onChange={(e) => setJ(e.target.value)}>
        {Object.keys(J).map((q) => (
          <option key={q}>{q}</option>
        ))}
      </select>
      <span style={lab}>중심 일 4개 (중요한 순서)</span>
      {jl.map((t, i) => (
        <select
          key={i}
          className="ip"
          aria-label={`${i + 1}번째 중심 일`}
          value={t}
          onChange={(e) => setJT(i, e.target.value)}
        >
          {TS.map((q) => (
            <option key={q} value={q}>
              {i + 1}. {W[q][1]}
            </option>
          ))}
        </select>
      ))}
      <label style={lab} htmlFor="ad-d">
        한 줄 설명
      </label>
      <input id="ad-d" className="ip" maxLength={60} value={jd} onChange={(e) => setJD(e.target.value)} />

      <label style={lab} htmlFor="ad-c">
        과목·활동
      </label>
      <select id="ad-c" className="ip" value={c} onChange={(e) => setC(e.target.value)}>
        {Object.keys(C).map((q) => (
          <option key={q}>{q}</option>
        ))}
      </select>
      <span style={lab}>이 과목·활동에서 해 보는 일</span>
      <div style={row}>
        {TS.map((t) => (
          <button
            key={t}
            type="button"
            className="dd-c"
            aria-pressed={cl.includes(t)}
            style={cl.includes(t) ? on : undefined}
            onClick={() => togC(t)}
          >
            {W[t][1]}
          </button>
        ))}
      </div>

      <label style={lab} htmlFor="ad-rn">
        학과·트랙 이름 바뀐 표
      </label>
      <p className="sm" style={{ margin: 0 }}>
        줄마다 ‘구분 | 예전 이름 | 바뀐 이름 | 알아 둘 점’으로 적어요. 복학생 안내에 그대로 보여요
      </p>
      <textarea
        id="ad-rn"
        className="ip"
        rows={6}
        value={rnEd ?? rnTx}
        onChange={(e) => setRn(e.target.value)}
        style={{
          minHeight: '140px',
          padding: '10px 12px',
          fontSize: '14px',
          lineHeight: '21px',
          resize: 'vertical',
        }}
      />
      {msg && (
        <p className="sm" role="status" style={{ margin: 0, color: 'var(--rt)', fontWeight: 650 }}>
          {msg}
        </p>
      )}
      <div style={row}>
        <button
          className="bp"
          disabled={JSON.stringify(clean(f)) === JSON.stringify(readFix())}
          onClick={() => done(f, `${n}곳 고친 것을 저장했어요.`)}
        >
          저장
        </button>
        <button className="bt" onClick={down} disabled={!n}>
          파일로 내보내기
        </button>
        <button className="bt" onClick={() => file.current?.click()}>
          파일 불러오기
        </button>
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={load} />
        <button
          className="bt"
          disabled={!saved && !n}
          onClick={() => {
            if (confirm('고친 자료를 모두 지우고 처음 자료로 되돌릴까요?')) {
              try {
                localStorage.removeItem(ADMIN);
              } catch {
                /* 넘어간다 */
              }
              done({}, '처음 자료로 되돌렸어요.');
            }
          }}
        >
          처음 자료로
        </button>
        <button className="bt" onClick={() => setOpen(false)}>
          접기
        </button>
      </div>
    </div>
  );
};
