import { GradeBox } from '../components/Ask';
import { BackBar } from '../components/Back';
import { ColorGuide } from '../components/ColorGuide';
import { IfRoute } from '../features/compare/Compare';
import { ReqBox } from '../features/graduation/Requirements';
import { HomeHud, MustDo, NoteBar, PlanBtn, PrepBar } from '../features/map/MapHome';
import { FolioEdit, FolioPager, FolioTabs, SetPage, foCur } from '../features/me/Portfolio';
import { MobActs, MobGrip, MobMenu, MobMore, MobTabs, MobTop } from '../features/mobile/Mobile';
import { CmpBtn, GrowBar, JobCol } from '../features/nabi/Look';
import { AddBox } from '../features/plan/AddDialog';
import { BackBox } from '../features/plan/BackGuide';
import { CampusBox } from '../features/map/Campus';
import { CourseBox } from '../features/plan/Course';
import { DidBox } from '../features/plan/Did';
import { FirstBox } from '../features/plan/FirstYear';
import { Over } from '../features/plan/Overview';
import { CourseInfo, SemCard } from '../features/plan/SemesterCard';
import { Friends, ProfBox } from '../features/together/Friend';
import { Lounge, Senior, tgI } from '../features/together/Together';
import { Board } from '../features/track/Board';
import { AfterCard, DoneBar } from '../lib/terms';
import { Logo, Pals } from '@sangsang/ui';

const css = (t) =>
  Object.fromEntries(
    String(t || '')
      .split(';')
      .map((d) =>
        d
          .split(/:(.*)/s)
          .slice(0, 2)
          .map((x) => x.trim()),
      )
      .filter((d) => d[0])
      .map(([k, x]) => [k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), x]),
  );
export function View({ v }: any) {
  return (
    <>
      <div
        className={v.root}
        style={{
          position: 'relative',
          ...css(v.frame),
          background: 'var(--bg)',
          color: 'var(--ink)',
          fontFamily: "'Pretendard Variable', Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
          fontSize: '16px',
          lineHeight: '24px',
          wordBreak: 'keep-all',
        }}
      >
        <div className="app">
          <nav className="side" aria-label="메뉴" onMouseLeave={v.sideOut} onMouseEnter={v.sideIn}>
            <button
              onClick={v.goHome}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                minHeight: '48px',
                marginBottom: '10px',
                padding: '0 8px',
                border: '0',
                background: 'none',
                fontSize: '17px',
                fontWeight: '800',
                letterSpacing: '-0.03em',
                whiteSpace: 'nowrap',
              }}
            >
              <Logo />
            </button>
            {v.menu?.map((m, i0) => (
              <div key={i0} onMouseEnter={m?.hov}>
                <button
                  onClick={m?.go}
                  onFocus={m?.hov}
                  aria-expanded={m?.exp}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    minHeight: '46px',
                    padding: '0 12px',
                    border: '0',
                    borderRadius: '12px',
                    background: m?.bg,
                    color: m?.fg,
                    fontSize: '16px',
                    fontWeight: '750',
                    textAlign: 'left',
                  }}
                >
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={m?.p} />
                  </svg>
                  <span
                    style={{
                      flex: '1',
                    }}
                  >
                    {m?.n}
                  </span>
                </button>
                <div
                  className="sub"
                  inert={m?.inert}
                  style={{
                    gridTemplateRows: m?.rows,
                  }}
                >
                  <div
                    style={{
                      minHeight: '0',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gap: '2px',
                        padding: '4px 0 10px',
                      }}
                    >
                      {m?.subs?.map((u, i1) => (
                        <button
                          key={i1}
                          onClick={u?.go}
                          aria-current={u?.cur}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '9px',
                            minHeight: '40px',
                            padding: '0 10px 0 22px',
                            border: '0',
                            borderRadius: '10px',
                            background: u?.bg,
                            color: u?.fg,
                            fontSize: '15px',
                            fontWeight: u?.fw,
                            textAlign: 'left',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d={u?.p} />
                          </svg>
                          {u?.n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div
              style={{
                marginTop: 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '5px',
                whiteSpace: 'nowrap',
                padding: '10px 0 0 6px',
                fontSize: '14px',
                lineHeight: '19px',
                fontWeight: '700',
              }}
            >
              <span>
                {v.meN}
                <span
                  style={{
                    display: 'block',
                    color: 'var(--sub)',
                    fontWeight: '500',
                    fontSize: '13px',
                  }}
                >
                  {v.meS}
                </span>
              </span>
              <button
                className="lout"
                style={{
                  marginLeft: 'auto',
                }}
                onClick={() => v.app9.logOut()}
                aria-label="로그아웃"
                title="로그아웃"
              >
                {tgI('M10 4H5v16h5M15 8l4 4-4 4M19 12H9', 20)}
              </button>
              <button
                onClick={v.flip}
                aria-label={v.flipL}
                title={v.flipL}
                style={{
                  display: 'grid',
                  placeItems: 'center',
                  width: '44px',
                  height: '44px',
                  padding: '0',
                  border: '1px solid var(--ln)',
                  borderRadius: '12px',
                  background: 'var(--sf)',
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={v.flipI} />
                </svg>
              </button>
            </div>
          </nav>
          <div className="col">
            <MobTop app={v.app9} />
            <main
              className="pad"
              style={{
                maxWidth: '1440px',
                width: '100%',
                margin: '0 auto',
                paddingTop: '0',
                paddingBottom: '0',
                display: v.homeD,
                flexDirection: 'column',
              }}
            >
              <h1
                style={{
                  position: 'absolute',
                  width: '1px',
                  height: '1px',
                  overflow: 'hidden',
                  clipPath: 'inset(50%)',
                }}
              >
                진로 내비게이션
              </h1>
              <div className="scr" ref={v.naviRef}>
                <section className="nvb" aria-label="진로 내비게이션">
                  <div className="tb0">
                    <label className="tgo">
                      <svg
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="var(--rt)"
                        strokeWidth="2.200"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        style={{
                          flex: 'none',
                        }}
                      >
                        <path d="M6 21V4h12l-2.500 4 2.500 4H6" />
                      </svg>
                      <span
                        className="hide"
                        style={{
                          flex: 'none',
                          color: 'var(--sub)',
                          fontSize: '14px',
                          fontWeight: '550',
                        }}
                      >
                        목적지
                      </span>
                      <select aria-label="목적지" value={v.goal} onChange={v.setGoal}>
                        <option
                          value=""
                          style={{
                            color: '#1B2138',
                          }}
                        >
                          아직 모르겠어요
                        </option>
                        {v.jobs?.map((j, i0) => (
                          <option
                            key={i0}
                            value={j}
                            style={{
                              color: '#1B2138',
                            }}
                          >
                            {j}
                          </option>
                        ))}
                      </select>
                    </label>
                    <PrepBar v={v} />
                    {v.note?.length && !v.app9.state.ntX ? (
                      <NoteBar app={v.app9} n={v.note[0]} more={v.note.length - 1} />
                    ) : null}
                  </div>
                  <div className="nav">
                    <div
                      className="map"
                      ref={v.mapRef}
                      onPointerDown={v.pd}
                      onPointerMove={v.pm}
                      onPointerUp={v.pu}
                      onPointerLeave={v.pu}
                      style={{
                        position: 'relative',
                        overflow: 'hidden',
                        touchAction: 'pan-y',
                        cursor: 'grab',
                        userSelect: 'none',
                        background: v.ground,
                      }}
                    >
                      <canvas
                        ref={v.cvRef}
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          inset: '0',
                          width: '100%',
                          height: '100%',
                        }}
                      />
                      {v.blds?.map((b, i0) => (
                        <button
                          key={i0}
                          onClick={b?.go}
                          onMouseEnter={b?.hov}
                          onMouseLeave={b?.out}
                          onFocus={b?.hov}
                          onBlur={b?.out}
                          aria-label={b?.aria}
                          style={{
                            position: 'absolute',
                            left: `${b?.x}px`,
                            top: `${b?.y}px`,
                            width: `${b?.w}px`,
                            height: `${b?.h}px`,
                            padding: '0',
                            border: '0',
                            borderRadius: '8px',
                            background: 'none',
                            cursor: 'pointer',
                          }}
                        />
                      ))}
                      {v.pins?.map((p, i0) =>
                        p.only ? (
                          <span
                            key={p.key || i0}
                            className={'pn9' + (p.up ? ' up' : '')}
                            style={{
                              left: `${p.x}px`,
                              top: `${p.y}px`,
                            }}
                          >
                            {p.nm}
                          </span>
                        ) : (
                          <div
                            key={p?.key || i0}
                            style={{
                              position: 'absolute',
                              opacity: p?.op,
                              transform: p?.sc ? `scale(${p.sc})` : undefined,
                              transformOrigin: '50% 100%',
                              left: `${p?.x}px`,
                              top: `${p?.y}px`,
                              display: 'grid',
                              placeItems: 'center',
                              width: '32px',
                              height: '32px',
                              margin: '-36px 0 0 -16px',
                              borderRadius: '50%',
                              border: `2px ${p?.ls} ${p?.bd}`,
                              background: p?.bg,
                              color: p?.fg,
                              pointerEvents: 'none',
                              boxShadow: '0 4px 12px #0B0F2240',
                            }}
                          >
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.200"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d={p?.p} />
                            </svg>
                            {p?.nm ? <span className="pn9">{p.nm}</span> : null}
                          </div>
                        ),
                      )}
                      {v.stops?.map((s, i0) => (
                        <button
                          key={s?.aria || i0}
                          className={'pt9 ' + (s?.tm || '') + (s?.gd ? ' gd' : '') + (s?.vac ? ' vc' : '')}
                          onClick={s?.go}
                          aria-pressed={s?.on}
                          aria-label={s?.aria}
                          style={{
                            position: 'absolute',
                            left: `${s?.x}px`,
                            top: `${s?.y}px`,
                            transform: `translate(-50%, -50%) scale(${s?.sc ?? 1})`,
                            opacity: s?.op,
                            pointerEvents: s?.op < 0.5 ? 'none' : undefined,
                            minWidth: `${s?.mw}px`,
                            padding: s?.pd,
                            border: `${s?.bw}px solid ${s?.bd}`,
                            borderRadius: '11px',
                            background: s?.bg,
                            color: s?.fg,
                            textAlign: 'center',
                            whiteSpace: 'nowrap',
                            boxShadow: '0 4px 14px #0B0F2226',
                          }}
                        >
                          <span
                            style={{
                              display: 'block',
                              fontSize: `${s?.fs}px`,
                              lineHeight: '18px',
                              fontWeight: '800',
                            }}
                          >
                            {s?.tm === 'now' ? <i className="nowd" /> : null}
                            {s?.n}
                          </span>
                          {s?.sub ? (
                            <>
                              <span
                                style={{
                                  display: 'block',
                                  fontSize: '13px',
                                  lineHeight: '15px',
                                  fontWeight: '550',
                                }}
                              >
                                {s?.sub}
                              </span>
                            </>
                          ) : null}
                        </button>
                      ))}
                      {v.hasGoal ? (
                        <>
                          <button
                            onClick={v.dest?.go}
                            onMouseEnter={v.dest?.hov}
                            onMouseLeave={v.dest?.out}
                            onFocus={v.dest?.hov}
                            onBlur={v.dest?.out}
                            aria-describedby={v.app9.state.dtip ? 'dst-tip' : undefined}
                            style={{
                              position: 'absolute',
                              left: `${v.dest?.x}px`,
                              top: `${v.dest?.y}px`,
                              transform: 'translate(-50%, -100%)',
                              minHeight: '48px',
                              padding: '5px 16px 6px',
                              border: '3px solid var(--sf)',
                              borderRadius: '14px',
                              background: 'var(--rt)',
                              color: 'var(--on)',
                              textAlign: 'center',
                              whiteSpace: 'nowrap',
                              boxShadow: '0 6px 24px #0B0F2240',
                            }}
                          >
                            <span
                              style={{
                                display: 'block',
                                fontSize: '13px',
                                lineHeight: '16px',
                                fontWeight: '600',
                              }}
                            >
                              {v.dest?.k}
                            </span>
                            <span
                              style={{
                                display: 'block',
                                fontSize: `${v.dest?.fs}px`,
                                lineHeight: '1.28',
                                fontWeight: '800',
                              }}
                            >
                              {v.goal}
                            </span>
                          </button>
                          {v.app9.state.dtip && v.dest?.tip ? (
                            <div
                              id="dst-tip"
                              role="tooltip"
                              style={{
                                position: 'absolute',
                                left: `${Math.max(140, Math.min((v.app9.state.W || 999) - 140, v.dest?.x))}px`,
                                top: `${v.dest?.y + 8}px`,
                                zIndex: '6',
                                transform: 'translateX(-50%)',
                                width: 'max-content',
                                maxWidth: '272px',
                                padding: '10px 14px 12px',
                                border: '1px solid var(--ln)',
                                borderRadius: '14px',
                                background: 'var(--pl)',
                                boxShadow: 'var(--sh)',
                                pointerEvents: 'none',
                              }}
                            >
                              <div style={{ fontSize: '16px', lineHeight: '22px', fontWeight: '750' }}>{v.goal}</div>
                              {v.dest.tip.d ? (
                                <div style={{ fontSize: '13px', lineHeight: '19px', color: 'var(--sub)', marginTop: '2px' }}>
                                  {v.dest.tip.d}
                                </div>
                              ) : null}
                              <div style={{ fontSize: '13px', fontWeight: '700', margin: '8px 0 4px' }}>하는 일</div>
                              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: '3px' }}>
                                {v.dest.tip.ts.map((q) => (
                                  <li
                                    key={q.n}
                                    style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', lineHeight: '20px' }}
                                  >
                                    <span aria-hidden="true" style={{ color: q.on ? 'var(--rt)' : 'var(--sub)', fontWeight: 800 }}>
                                      {q.on ? '✔' : '◯'}
                                    </span>
                                    {q.n}
                                    <span style={{ color: 'var(--sub)', fontSize: '12px' }}>{q.on ? '경험함' : '아직'}</span>
                                  </li>
                                ))}
                              </ul>
                              <div style={{ fontSize: '12px', color: 'var(--sub)', marginTop: '6px' }}>눌러서 목적지 자세히 보기</div>
                            </div>
                          ) : null}
                        </>
                      ) : null}
                      <Pals app={v.app9} b={v.mini} body={v.body} k={v.me.k} go={v.meGo} />
                      {v.tp ? (
                        <>
                          <div
                            style={{
                              position: 'absolute',
                              left: `${v.tp?.x}px`,
                              top: `${v.tp?.y}px`,
                              zIndex: '5',
                              transform: 'translate(-50%, -100%)',
                              width: 'max-content',
                              maxWidth: '256px',
                              padding: '10px 14px 12px',
                              border: '1px solid var(--ln)',
                              borderRadius: '14px',
                              background: 'var(--pl)',
                              boxShadow: 'var(--sh)',
                              pointerEvents: 'none',
                            }}
                          >
                            <div
                              style={{
                                fontSize: '16px',
                                lineHeight: '22px',
                                fontWeight: '750',
                              }}
                            >
                              {v.tp?.n}
                            </div>
                            <div
                              style={{
                                fontSize: '13px',
                                lineHeight: '18px',
                                color: 'var(--sub)',
                                fontWeight: '550',
                              }}
                            >
                              {v.tp?.m}
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '5px',
                                marginTop: '7px',
                              }}
                            >
                              {v.tp?.chips?.map((h, i0) => (
                                <span
                                  key={i0}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    padding: '2px 9px 2px 6px',
                                    borderRadius: '99px',
                                    background: h?.bg,
                                    color: h?.fg,
                                    fontSize: '13px',
                                    lineHeight: '20px',
                                    fontWeight: '650',
                                  }}
                                >
                                  <svg
                                    width="15"
                                    height="15"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.200"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d={h?.p} />
                                  </svg>
                                  {h?.n}
                                </span>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : null}
                      <HomeHud app={v.app9} v={v} />
                      <div
                        className="hd-c"
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '12px',
                          display: 'grid',
                          gridAutoFlow: 'column',
                          gap: '6px',
                        }}
                      >
                        {v.ctl?.map((c, i0) => (
                          <button
                            key={i0}
                            onClick={c?.go}
                            aria-label={c?.n}
                            title={c?.n}
                            style={{
                              display: 'grid',
                              placeItems: 'center',
                              width: '44px',
                              height: '44px',
                              padding: '0',
                              border: '1px solid var(--ln)',
                              borderRadius: '12px',
                              background: 'var(--pl)',
                            }}
                          >
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.100"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d={c?.p} />
                            </svg>
                          </button>
                        ))}
                      </div>
                      <div
                        style={{
                          position: 'absolute',
                          left: '12px',
                          right: '12px',
                          bottom: '12px',
                          display: 'flex',
                          alignItems: 'flex-end',
                          gap: '8px',
                          pointerEvents: 'none',
                        }}
                      >
                        <CmpBtn app={v.app9} go={v.ifGo} />
                      </div>
                    </div>
                    <aside
                      className="inf"
                      ref={v.infRef}
                      aria-label="자세히"
                      style={{
                        background: 'var(--pn)',
                        borderLeft: '1px solid var(--ln)',
                        padding: '18px 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                      }}
                    >
                      <MobGrip app={v.app9} />
                      {v.pn?.bk ? (
                        <>
                          <button
                            onClick={v.pn?.bkGo}
                            style={{
                              alignSelf: 'flex-start',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px',
                              minHeight: '44px',
                              margin: '-8px 0 -8px -8px',
                              padding: '0 12px 0 4px',
                              border: '0',
                              borderRadius: '12px',
                              background: 'none',
                              color: 'var(--sub)',
                              fontSize: '14px',
                              fontWeight: '700',
                            }}
                          >
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.300"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="m15 5-7 7 7 7" />
                            </svg>
                            {v.pn?.bk}
                          </button>
                        </>
                      ) : null}
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '6px',
                        }}
                      >
                        {v.pn?.tags?.map((t, i0) => (
                          <span
                            key={i0}
                            style={{
                              padding: '3px 11px',
                              borderRadius: '99px',
                              background: t?.bg,
                              color: t?.fg,
                              fontSize: '13px',
                              lineHeight: '20px',
                              fontWeight: '650',
                            }}
                          >
                            {t?.n}
                          </span>
                        ))}
                      </div>
                      <div>
                        <h2
                          style={{
                            margin: '0',
                            fontSize: '22px',
                            lineHeight: '30px',
                            fontWeight: '800',
                            letterSpacing: '-0.025em',
                          }}
                        >
                          {v.pn?.t}
                        </h2>
                        <div
                          style={{
                            fontSize: '14px',
                            lineHeight: '20px',
                            color: 'var(--sub)',
                            fontWeight: '500',
                          }}
                        >
                          {v.pn?.s}
                        </div>
                      </div>
                      <MustDo app={v.app9} v={v} />
                      {v.pn?.whyA ? (
                        <>
                          <div
                            style={{
                              padding: '12px 15px',
                              borderRadius: '14px',
                              background: 'var(--sf)',
                              border: '1px solid var(--ln)',
                              fontSize: '15px',
                              lineHeight: '23px',
                            }}
                          >
                            <div
                              style={{
                                fontSize: '13px',
                                lineHeight: '20px',
                                color: 'var(--sub)',
                                fontWeight: '600',
                              }}
                            >
                              {v.pn?.whyT}
                            </div>
                            {v.pn?.whyA}
                          </div>
                        </>
                      ) : null}
                      {v.pn?.factsA?.length ? (
                        <>
                          <div
                            style={{
                              display: 'grid',
                              gap: '7px',
                              padding: '12px 15px',
                              border: '1px solid var(--ln)',
                              borderRadius: '14px',
                              background: 'var(--sf)',
                              fontSize: '14px',
                              lineHeight: '21px',
                            }}
                          >
                            {v.pn?.factsA?.map((f, i0) => (
                              <div
                                key={i0}
                                style={{
                                  display: 'grid',
                                  gridTemplateColumns: '44px minmax(0, 1fr)',
                                  gap: '8px',
                                }}
                              >
                                <span
                                  style={{
                                    color: 'var(--sub)',
                                    fontWeight: '600',
                                  }}
                                >
                                  {f?.k}
                                </span>
                                <span
                                  style={{
                                    fontWeight: '600',
                                    wordBreak: 'keep-all',
                                  }}
                                >
                                  {f?.v}
                                </span>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : null}
                      {v.pn?.fog ? (
                        <>
                          <div>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '14px',
                                lineHeight: '20px',
                                fontWeight: '700',
                              }}
                            >
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                {v.pn?.sixT}
                                <ColorGuide align="left" />
                              </span>
                              <span>{v.pn?.sixS}</span>
                            </div>
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                                gap: '5px',
                                marginTop: '8px',
                              }}
                            >
                              {v.pn?.six?.map((t, i0) => (
                                <button
                                  key={i0}
                                  onClick={t.go}
                                  style={{
                                    minHeight: '56px',
                                    display: 'grid',
                                    placeItems: 'center',
                                    gap: '2px',
                                    padding: '6px 0 4px',
                                    borderRadius: '10px',
                                    border: `2px ${t?.ls} ${t?.bd}`,
                                    background: t?.bg,
                                    color: t?.fg,
                                    fontSize: '13px',
                                    lineHeight: '16px',
                                    fontWeight: '700',
                                    letterSpacing: '-0.06em',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.200"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d={t?.p} />
                                  </svg>
                                  {t?.n}
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : null}
                      {v.pn?.acts?.length ? (
                        <>
                          <div>
                            <div
                              style={{
                                fontSize: '14px',
                                lineHeight: '20px',
                                fontWeight: '700',
                                marginBottom: '8px',
                              }}
                            >
                              {v.pn?.actT}
                            </div>
                            <div
                              style={{
                                display: 'grid',
                                gap: '6px',
                              }}
                            >
                              {v.pn?.acts?.map((a, i0) => (
                                <div
                                  key={i0}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '5px 6px 5px 5px',
                                    border: '1px solid var(--ln)',
                                    borderRadius: '13px',
                                    background: 'var(--sf)',
                                  }}
                                >
                                  <button
                                    onClick={a?.see}
                                    style={{
                                      flex: '1',
                                      minWidth: '0',
                                      minHeight: '44px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '9px',
                                      padding: '0 0 0 8px',
                                      border: '0',
                                      background: 'none',
                                      textAlign: 'left',
                                    }}
                                  >
                                    <svg
                                      width="18"
                                      height="18"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke={a?.k}
                                      strokeWidth="2.200"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                      style={{
                                        flex: 'none',
                                      }}
                                    >
                                      <path d={a?.p} />
                                    </svg>
                                    <span
                                      style={{
                                        minWidth: '0',
                                      }}
                                    >
                                      <b
                                        style={{
                                          display: 'block',
                                          fontSize: '15px',
                                          lineHeight: '20px',
                                          fontWeight: '700',
                                        }}
                                      >
                                        {a?.n}
                                      </b>
                                      <span
                                        style={{
                                          display: 'block',
                                          fontSize: '13px',
                                          lineHeight: '18px',
                                          color: 'var(--sub)',
                                        }}
                                      >
                                        {a?.m}
                                      </span>
                                    </span>
                                  </button>
                                  <button
                                    onClick={a?.go}
                                    aria-label={a?.aria}
                                    style={{
                                      flex: 'none',
                                      minHeight: '44px',
                                      padding: '0 13px',
                                      border: '0',
                                      borderRadius: '10px',
                                      background: 'var(--soft)',
                                      fontSize: '14px',
                                      fontWeight: '700',
                                    }}
                                  >
                                    담기
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : null}
                      {v.pn?.jobT ? (
                        <>
                          <div>
                            <div
                              style={{
                                fontSize: '14px',
                                lineHeight: '20px',
                                fontWeight: '700',
                                marginBottom: '8px',
                              }}
                            >
                              {v.pn?.jobT}
                            </div>
                            <div
                              style={{
                                display: 'grid',
                                gap: '6px',
                              }}
                            >
                              {v.pn?.jobs?.map((j, i0) => (
                                <button
                                  key={i0}
                                  onClick={j?.go}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '8px',
                                    minHeight: '44px',
                                    padding: '0 14px',
                                    border: '0',
                                    borderRadius: '12px',
                                    background: 'var(--soft)',
                                    fontSize: '15px',
                                    fontWeight: '700',
                                    textAlign: 'left',
                                  }}
                                >
                                  <span
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '9px',
                                    }}
                                  >
                                    <svg
                                      width="18"
                                      height="18"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke={j?.k}
                                      strokeWidth="2.200"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                    >
                                      <path d={j?.p} />
                                    </svg>
                                    {j?.n}
                                  </span>
                                  <span
                                    style={{
                                      flex: 'none',
                                      fontSize: '13px',
                                      color: 'var(--sub)',
                                      fontWeight: '550',
                                    }}
                                  >
                                    {j?.s}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : null}
                      {v.pn?.acts2?.length ? (
                        <>
                          <div>
                            <div
                              style={{
                                fontSize: '14px',
                                lineHeight: '20px',
                                fontWeight: '700',
                                marginBottom: '8px',
                              }}
                            >
                              {v.pn?.act2T}
                            </div>
                            <div
                              style={{
                                display: 'grid',
                                gap: '6px',
                              }}
                            >
                              {v.pn?.acts2?.map((a, i0) => (
                                <div
                                  key={i0}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '5px 6px 5px 5px',
                                    border: '1px solid var(--ln)',
                                    borderRadius: '13px',
                                    background: 'var(--sf)',
                                  }}
                                >
                                  <button
                                    onClick={a?.see}
                                    style={{
                                      flex: '1',
                                      minWidth: '0',
                                      minHeight: '44px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '9px',
                                      padding: '0 0 0 8px',
                                      border: '0',
                                      background: 'none',
                                      textAlign: 'left',
                                    }}
                                  >
                                    <svg
                                      width="18"
                                      height="18"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke={a?.k}
                                      strokeWidth="2.200"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                      style={{
                                        flex: 'none',
                                      }}
                                    >
                                      <path d={a?.p} />
                                    </svg>
                                    <span
                                      style={{
                                        minWidth: '0',
                                      }}
                                    >
                                      <b
                                        style={{
                                          display: 'block',
                                          fontSize: '15px',
                                          lineHeight: '20px',
                                          fontWeight: '700',
                                        }}
                                      >
                                        {a?.n}
                                      </b>
                                      <span
                                        style={{
                                          display: 'block',
                                          fontSize: '13px',
                                          lineHeight: '18px',
                                          color: 'var(--sub)',
                                        }}
                                      >
                                        {a?.m}
                                      </span>
                                    </span>
                                  </button>
                                  <button
                                    onClick={a?.go}
                                    aria-label={a?.aria}
                                    style={{
                                      flex: 'none',
                                      minHeight: '44px',
                                      padding: '0 13px',
                                      border: '0',
                                      borderRadius: '10px',
                                      background: 'var(--soft)',
                                      fontSize: '14px',
                                      fontWeight: '700',
                                    }}
                                  >
                                    담기
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : null}
                      {v.pn?.note ? (
                        <>
                          <p
                            style={{
                              margin: '0',
                              fontSize: '13px',
                              lineHeight: '19px',
                              color: 'var(--sub)',
                            }}
                          >
                            {v.pn?.note}
                          </p>
                        </>
                      ) : null}
                      <div
                        className="ft"
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '8px',
                          marginTop: 'auto',
                        }}
                      >
                        {v.pn?.main ? (
                          <>
                            <button
                              onClick={v.pn?.mainGo}
                              style={{
                                flex: '1 0 auto',
                                minHeight: '46px',
                                padding: '0 16px',
                                border: `1px solid ${v.pn?.mbd}`,
                                borderRadius: '12px',
                                background: v.pn?.mbg,
                                color: v.pn?.mfg,
                                fontSize: '15px',
                                fontWeight: '700',
                              }}
                            >
                              {v.pn?.main}
                            </button>
                          </>
                        ) : null}
                        {v.pn?.alt ? (
                          <>
                            <button
                              onClick={v.altGo}
                              style={{
                                flex: '1 0 100%',
                                minHeight: '46px',
                                border: '0',
                                borderRadius: '12px',
                                background: 'var(--soft)',
                                fontSize: '15px',
                                fontWeight: '700',
                              }}
                            >
                              {v.pn?.alt}
                            </button>
                          </>
                        ) : null}
                        {v.pn?.op ? (
                          <>
                            <PlanBtn
                              key={v.app9.state.item + '|' + v.app9.state.sel + v.pn.op}
                              t={v.pn.op}
                              go={v.pn.opGo}
                              glow={
                                v.pn.op === '학기 계획에서 보기' &&
                                (!!v.app9.state.item || v.app9.state.sel !== v.app9.nowI)
                              }
                            />
                          </>
                        ) : null}
                      </div>
                      <label className="way9">
                        추천 기준
                        <select
                          value={v.way}
                          onChange={v.setWay}
                          style={{
                            minHeight: '42px',
                            border: '0',
                            background: 'transparent',
                            color: 'var(--ink)',
                            fontSize: '14px',
                            fontWeight: '700',
                          }}
                        >
                          {v.ways?.map((w, i0) => (
                            <option
                              key={i0}
                              value={w?.v}
                              style={{
                                color: '#1B2138',
                              }}
                            >
                              {w?.n}
                            </option>
                          ))}
                        </select>
                      </label>
                      <MobActs app={v.app9} v={v} />
                    </aside>
                  </div>
                </section>
                <button className="dn" onClick={v.downGo}>
                  <span>학기 계획 짜기</span>
                  <span className="dn-s">{v.semL}</span>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.300"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m5 9 7 7 7-7" />
                  </svg>
                </button>
              </div>
              <section className="scr pln" ref={v.planRef} aria-label="학기 계획" onKeyDown={v.keys}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'baseline',
                    gap: '2px 12px',
                    margin: '0 4px 6px',
                  }}
                >
                  <h2
                    style={{
                      margin: '0',
                      fontSize: '22px',
                      lineHeight: '30px',
                      fontWeight: '800',
                      letterSpacing: '-0.03em',
                    }}
                  >
                    학기 계획
                  </h2>
                  <span className="up">
                    <button className="bt" onClick={() => v.app9.cgOpen()} aria-haspopup="dialog">
                      코스 안내
                    </button>
                    <button className="bt" onClick={v.lvOpen} aria-haspopup="dialog">
                      + 휴학
                    </button>
                    <button className="bt b2" aria-expanded={v.ovO} onClick={v.ovGo}>
                      {v.ovO ? '한눈에 보기 접기' : '한눈에 보기'}
                    </button>
                    <button className="bt" onClick={v.upGo}>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.300"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m5 15 7-7 7 7" />
                      </svg>
                      지도로
                    </button>
                  </span>
                  <MobMenu
                    n="더 보기"
                    l={[
                      {
                        t: '코스 안내',
                        go: () => v.app9.cgOpen(),
                      },
                      {
                        t: v.ovO ? '한눈에 보기 접기' : '한눈에 보기',
                        go: v.ovGo,
                      },
                      {
                        t: '휴학 넣기',
                        go: v.lvOpen,
                      },
                      {
                        g: '지금 시기',
                      },
                      ...(v.phs || []).map((q) => ({
                        t: q.n,
                        on: q.on,
                        go: q.go,
                      })),
                    ]}
                  />
                </div>
                <div role="group" aria-label="학기 고르기" className="tl9">
                  {v.canL ? (
                    <>
                      <button
                        className="arw"
                        onClick={v.prevC}
                        aria-label="이전 학기"
                        style={{
                          position: 'absolute',
                          left: '0',
                          top: '0',
                          placeItems: 'center',
                          width: '46px',
                          height: '46px',
                          padding: '0',
                          border: '1px solid var(--ln)',
                          borderRadius: '50%',
                          background: 'var(--pl)',
                        }}
                      >
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.300"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m15 5-7 7 7 7" />
                        </svg>
                      </button>
                    </>
                  ) : null}
                  {v.canR ? (
                    <>
                      <button
                        className="arw"
                        onClick={v.nextC}
                        aria-label="다음 학기"
                        style={{
                          position: 'absolute',
                          right: '0',
                          top: '0',
                          placeItems: 'center',
                          width: '46px',
                          height: '46px',
                          padding: '0',
                          border: '1px solid var(--ln)',
                          borderRadius: '50%',
                          background: 'var(--pl)',
                        }}
                      >
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.300"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m9 5 7 7-7 7" />
                        </svg>
                      </button>
                    </>
                  ) : null}
                  <span className="mk" ref={v.mkRef} aria-hidden="true" />
                  {v.dial?.map((t, i0) => (
                    <button
                      key={i0}
                      className={'dt ' + t?.tm + (t?.on ? ' sel' : '') + (t?.chg ? ' chg' : '')}
                      data-n={t?.chg ? '+' + t.chg : undefined}
                      onClick={t?.go}
                      aria-label={t?.aria}
                      aria-pressed={t?.on}
                      style={{
                        flex: '0 1 62px',
                        minWidth: '0',
                        height: '48px',
                        padding: '0',
                        border: '0',
                        background: 'none',
                        color: t?.fg,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '5px',
                        fontSize: `${t?.fs}px`,
                        lineHeight: '18px',
                        fontWeight: t?.fw,
                        whiteSpace: 'nowrap',
                        letterSpacing: '-0.04em',
                      }}
                    >
                      {t?.n}
                      <span
                        style={{
                          width: `${t?.w}px`,
                          height: `${t?.h}px`,
                          borderRadius: '4px',
                          background: t?.bg,
                        }}
                      />
                    </button>
                  ))}
                </div>
                {v.done ? <DoneBar key="dn" v={v.done} /> : null}
                <div
                  className="st"
                  ref={v.stRef}
                  onMouseMove={v.hov}
                  onMouseLeave={v.stop}
                  onDragOver={v.dov}
                  onPointerDown={v.cdD}
                  onPointerMove={v.cdM}
                  onPointerUp={v.cdU}
                  onPointerCancel={v.cdU}
                  style={{
                    position: 'relative',
                    overflow: 'clip',
                    touchAction: 'pan-y',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                    margin: '0 -8px',
                  }}
                >
                  {v.cards?.map((c, i0) => (
                    <div key={i0} className="cd">
                      <div className="cf" inert={c?.inert}>
                        <div className="ch">
                          <h3>{c?.full}</h3>
                          {c?.now ? (
                            <>
                              <span className="cn">{c?.now}</span>
                            </>
                          ) : null}
                          <span className="sm">{c?.cal}</span>
                          <div className="ca">
                            {c?.tt ? (
                              <>
                                <button className="bt" onClick={v.ttGo} aria-haspopup="dialog">
                                  <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.200"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                    style={{
                                      flex: 'none',
                                    }}
                                  >
                                    <path d="M5 6h14v14H5zM5 10.500h14M9 3.500V7M15 3.500V7" />
                                  </svg>
                                  {c?.tt}
                                </button>
                              </>
                            ) : null}
                            {c?.cut ? (
                              <>
                                <button className="bt" onClick={c?.cutGo}>
                                  {c?.cut}
                                </button>
                              </>
                            ) : null}
                            {c?.fin ? (
                              <button className="bt" onClick={c?.finGo}>
                                {c?.fin}
                              </button>
                            ) : null}
                            {c?.main ? (
                              <button className="bp" onClick={c?.mainGo}>
                                {'+ '}
                                {c.main}
                              </button>
                            ) : null}
                          </div>
                        </div>
                        {c?.det ? (
                          <>
                            <div
                              style={{
                                flex: '1',
                                minHeight: '0',
                                overflowY: 'auto',
                              }}
                            >
                              <button
                                onClick={v.back}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  minHeight: '44px',
                                  marginLeft: '-8px',
                                  padding: '0 14px 0 6px',
                                  border: '0',
                                  borderRadius: '12px',
                                  background: 'none',
                                  color: 'var(--sub)',
                                  fontSize: '15px',
                                  fontWeight: '700',
                                }}
                              >
                                <svg
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.300"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="m15 5-7 7 7 7" />
                                </svg>
                                목록으로
                              </button>
                              <CourseInfo key={v.pn?.t} app={v.app9} pn={v.pn} i={i0} />
                            </div>
                          </>
                        ) : null}
                        {c?.lst ? <SemCard app={v.app9} c={c} i={i0} /> : null}
                      </div>
                      <button
                        className="cs"
                        inert={c?.sin}
                        onClick={c?.go}
                        onDragOver={c?.over}
                        onDrop={c?.drop}
                        aria-label={c?.aria}
                        style={{
                          background: c?.bg,
                        }}
                      >
                        <b>{c?.short}</b>
                        <span>{c?.info}</span>
                        <span className="fc">
                          {c?.faces?.map((f, i1) => (
                            <span
                              key={i1}
                              style={{
                                borderRadius: f?.r,
                                background: f?.bg,
                                border: `6px ${f?.ls} ${f?.bd}`,
                                color: f?.ic,
                              }}
                            >
                              <svg
                                width="52"
                                height="52"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.200"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                style={{
                                  flex: 'none',
                                }}
                              >
                                <path d={f?.p} />
                              </svg>
                            </span>
                          ))}
                        </span>
                      </button>
                    </div>
                  ))}
                  <AfterCard v={v.after} />
                </div>
                <div className={v.kit?.fixN ? 's2 s3f' : 's2'}>
                  <button onClick={v.pg?.sum?.go} aria-label="졸업 계산 보기">
                    <span className="sx">
                      <span className="r3g">
                        {v.pg?.sum?.rs?.map((q, i0) => (
                          <span key={i0}>
                            <svg width="42" height="42" viewBox="0 0 50 50" aria-hidden="true">
                              <circle
                                cx="25"
                                cy="25"
                                r="22"
                                fill="none"
                                stroke="var(--rti)"
                                strokeWidth="6"
                              />
                              <circle
                                cx="25"
                                cy="25"
                                r="22"
                                fill="none"
                                stroke="var(--rt)"
                                strokeWidth="6"
                                strokeDasharray={q?.d}
                                transform="rotate(-90 25 25)"
                              />
                              <text
                                x="25"
                                y="30"
                                textAnchor="middle"
                                fontSize="15"
                                fontWeight="750"
                                fill="var(--rt)"
                              >
                                {q?.p}
                              </text>
                            </svg>
                            <span>
                              <span className="sk">{q?.n}</span>
                              <span className="sv">
                                <b>{q?.v}</b> {q?.of}
                              </span>
                            </span>
                          </span>
                        ))}
                      </span>
                      <span>{v.pg?.sum?.t}</span>
                    </span>
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.400"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{
                        flex: 'none',
                      }}
                    >
                      <path d="m9 5 7 7-7 7" />
                    </svg>
                  </button>
                  <button
                    onClick={v.kit?.open}
                    aria-haspopup="dialog"
                    style={{
                      background: v.kit?.hb,
                      borderColor: v.kit?.fg,
                    }}
                  >
                    <span
                      style={{
                        flex: 'none',
                        display: 'grid',
                        placeItems: 'center',
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        background: v.kit?.fg,
                        color: 'var(--on)',
                      }}
                    >
                      <svg
                        width="23"
                        height="23"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.200"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        style={{
                          flex: 'none',
                        }}
                      >
                        <path
                          d={
                            v.kit?.n
                              ? 'M12 4 2.500 20h19zM12 10v5M12 17.500v.1'
                              : 'M5 12.500 10 17.500 19.500 7'
                          }
                        />
                      </svg>
                    </span>
                    <span className="sx">
                      <b
                        style={{
                          color: v.kit?.fg,
                        }}
                      >
                        {v.kit?.nm} {v.kit?.n}
                      </b>
                      <span
                        style={{
                          color: 'var(--ink)',
                        }}
                      >
                        {v.kit?.top} {v.kit?.more}
                      </span>
                    </span>
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.400"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{
                        flex: 'none',
                      }}
                    >
                      <path d="m9 5 7 7-7 7" />
                    </svg>
                  </button>
                  {v.kit?.fixN ? (
                    <button className="s2f" onClick={v.kit.fixGo} aria-haspopup="dialog">
                      {tgI(
                        'M14.500 5.500a4.500 4.500 0 0 0-5.700 5.700L3.500 16.500a2 2 0 0 0 0 2.800l1.200 1.200a2 2 0 0 0 2.800 0l5.300-5.300a4.500 4.500 0 0 0 5.700-5.700l-2.700 2.700-2.700-.700-.700-2.700z',
                        22,
                      )}
                      <span className="sx">
                        <b>
                          {'정비하기 '}
                          {v.kit.fixN}
                        </b>
                        <span>{v.kit.fixT}</span>
                      </span>
                    </button>
                  ) : null}
                </div>
                <div className="pf">
                  <div
                    role="group"
                    aria-label="지금 시기"
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '13px',
                      color: 'var(--sub)',
                    }}
                  >
                    <span
                      style={{
                        marginRight: '4px',
                      }}
                    >
                      지금 시기
                    </span>
                    {v.phs?.map((h, i0) => (
                      <button
                        key={i0}
                        onClick={h?.go}
                        aria-pressed={h?.on}
                        style={{
                          minHeight: '44px',
                          padding: '0 14px',
                          border: '0',
                          borderRadius: '99px',
                          background: h?.bg,
                          color: h?.fg,
                          fontSize: '14px',
                          fontWeight: '650',
                        }}
                      >
                        {h?.n}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
              {v.ovO ? <Over app={v.app9} dk={v.dk9} elRef={v.ovRef} /> : null}
            </main>
            {v.bfOn ? (
              <>
                <section
                  className="pad"
                  aria-label="나비"
                  style={{
                    maxWidth: '1440px',
                    width: '100%',
                    margin: '0 auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      gap: '10px 20px',
                    }}
                  >
                    <div>
                      <h1
                        style={{
                          margin: '0',
                          fontSize: '28px',
                          lineHeight: '38px',
                          fontWeight: '800',
                          letterSpacing: '-0.03em',
                        }}
                      >
                        나비
                      </h1>
                      <p
                        style={{
                          margin: '2px 0 0',
                          fontSize: '16px',
                          lineHeight: '24px',
                          color: 'var(--sub)',
                          fontWeight: '500',
                        }}
                      >
                        수업과 활동에서 역량을 쓸수록 그 유형의 색이 번져요
                      </p>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      <button
                        onClick={v.shape?.open}
                        aria-haspopup="dialog"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          minHeight: '46px',
                          padding: '0 16px',
                          border: '0',
                          borderRadius: '13px',
                          background: 'var(--soft)',
                          fontSize: '15px',
                          fontWeight: '700',
                        }}
                      >
                        <svg
                          width="24"
                          height="20"
                          viewBox="-262 -190 524 416"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="34"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d={v.edf} />
                          <path d={v.edh} />
                          <path d={v.edf} transform="scale(-1 1)" />
                          <path d={v.edh} transform="scale(-1 1)" />
                        </svg>
                        <span>날개 모양 고르기</span>
                      </button>
                      {v.hasGoal ? (
                        <>
                          <button
                            onClick={v.bfy?.cmpGo}
                            aria-haspopup="dialog"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              minHeight: '46px',
                              padding: '0 16px',
                              border: `1px solid ${v.bfy?.cbd}`,
                              borderRadius: '13px',
                              background: v.bfy?.cbg,
                              color: v.bfy?.cfg,
                              fontSize: '15px',
                              fontWeight: '700',
                            }}
                          >
                            <svg
                              width="19"
                              height="19"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M6 21V4h12l-2.500 4 2.500 4H6" />
                            </svg>
                            <span>{v.bfy?.cmpT}</span>
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <div
                    className="nav"
                    ref={v.bfy?.stg}
                    style={{
                      border: '1px solid var(--ln)',
                      borderRadius: '24px',
                      background: 'var(--sf)',
                      overflow: 'hidden',
                      boxShadow: 'var(--sh)',
                    }}
                  >
                    <div
                      style={{
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        minWidth: '0',
                      }}
                    >
                      <div
                        style={{
                          flex: '1',
                          display: 'grid',
                          alignItems: 'center',
                          minHeight: '0',
                          padding: '14px 14px 6px',
                          overflow: 'hidden',
                          background: v.bfy?.sky,
                        }}
                      >
                        {v.bfy?.solo ? (
                          <>
                            <div
                              className="bfw"
                              style={{
                                position: 'relative',
                              }}
                            >
                              <svg
                                className="bfs"
                                viewBox="-440 -235 880 480"
                                role="img"
                                aria-label={v.bfy?.aria}
                                onClick={v.bfy?.hit}
                              >
                                <g>
                                  <image
                                    href={v.bfy?.my?.hi}
                                    x="0"
                                    y="-6"
                                    width="232"
                                    height="246"
                                    preserveAspectRatio="none"
                                  />
                                  <path
                                    d={v.bfy?.my?.hd}
                                    fill="none"
                                    stroke={v.bfy?.my?.ln}
                                    strokeWidth={v.bfy?.my?.sw}
                                    strokeLinejoin="round"
                                  />
                                  <image
                                    href={v.bfy?.my?.fi}
                                    x="0"
                                    y="-214"
                                    width="280"
                                    height="236"
                                    preserveAspectRatio="none"
                                  />
                                  <path
                                    d={v.bfy?.my?.fd}
                                    fill="none"
                                    stroke={v.bfy?.my?.ln}
                                    strokeWidth={v.bfy?.my?.sw}
                                    strokeLinejoin="round"
                                  />
                                </g>
                                <g transform="scale(-1 1)">
                                  <image
                                    href={v.bfy?.my?.hi}
                                    x="0"
                                    y="-6"
                                    width="232"
                                    height="246"
                                    preserveAspectRatio="none"
                                  />
                                  <path
                                    d={v.bfy?.my?.hd}
                                    fill="none"
                                    stroke={v.bfy?.my?.ln}
                                    strokeWidth={v.bfy?.my?.sw}
                                    strokeLinejoin="round"
                                  />
                                  <image
                                    href={v.bfy?.my?.fi}
                                    x="0"
                                    y="-214"
                                    width="280"
                                    height="236"
                                    preserveAspectRatio="none"
                                  />
                                  <path
                                    d={v.bfy?.my?.fd}
                                    fill="none"
                                    stroke={v.bfy?.my?.ln}
                                    strokeWidth={v.bfy?.my?.sw}
                                    strokeLinejoin="round"
                                  />
                                </g>
                                <path
                                  d={v.body}
                                  fill="var(--ink)"
                                  stroke="var(--ink)"
                                  strokeWidth={v.bfy?.my?.bs}
                                />
                                <path
                                  d={v.ant}
                                  fill="none"
                                  stroke="var(--ink)"
                                  strokeWidth="2.600"
                                  strokeLinecap="round"
                                />
                                <g className="ld">
                                  {v.bfy?.tags?.map((t, i0) => (
                                    <g key={i0} opacity={t?.op}>
                                      <path
                                        d={t?.d}
                                        fill="none"
                                        stroke="var(--ink)"
                                        strokeOpacity=".45"
                                        strokeWidth="1.300"
                                      />
                                      <circle
                                        cx={t?.cx}
                                        cy={t?.cy}
                                        r="4.500"
                                        fill="#FFFFFF"
                                        stroke="#1B2138"
                                        strokeWidth="1.600"
                                      />
                                    </g>
                                  ))}
                                </g>
                              </svg>
                              {v.bfy?.tags?.map((t, i0) => (
                                <button
                                  key={i0}
                                  className="ld"
                                  onClick={t?.go}
                                  aria-pressed={t?.on}
                                  style={{
                                    position: 'absolute',
                                    left: t?.l,
                                    right: t?.r,
                                    top: t?.t,
                                    transform: 'translateY(-50%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '7px',
                                    minHeight: '46px',
                                    padding: '0 12px 0 10px',
                                    border: `2px solid ${t?.bd}`,
                                    borderRadius: '14px',
                                    background: 'var(--sf)',
                                    color: t?.x,
                                    opacity: t?.op,
                                    fontSize: '14px',
                                    lineHeight: '18px',
                                    fontWeight: '750',
                                    textAlign: 'left',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d={t?.p} />
                                  </svg>
                                  <span>
                                    {t?.n}
                                    <span
                                      style={{
                                        display: 'block',
                                        color: 'var(--sub)',
                                        fontSize: '13px',
                                        lineHeight: '16px',
                                        fontWeight: '550',
                                      }}
                                    >
                                      {t?.m}
                                    </span>
                                  </span>
                                </button>
                              ))}
                            </div>
                          </>
                        ) : null}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'center',
                          gap: '2px 20px',
                          padding: '4px 16px 14px',
                          fontSize: '14px',
                          lineHeight: '21px',
                          color: 'var(--sub)',
                          fontWeight: '550',
                        }}
                      >
                        <span>
                          <b
                            style={{
                              color: 'var(--ink)',
                            }}
                          >
                            앞날개
                          </b>
                          {' 수업'}
                        </span>
                        <span>
                          <b
                            style={{
                              color: 'var(--ink)',
                            }}
                          >
                            뒷날개
                          </b>
                          {' 비교과와 활동'}
                        </span>
                        <span>많이 자란 유형의 색이 넓게 번져요</span>
                      </div>
                      <GrowBar l={v.bfy?.time || []} calm={() => v.app9.calm()} />
                    </div>
                    <aside
                      aria-label="성향 자세히"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '14px',
                        minHeight: '610px',
                        padding: '20px',
                        borderLeft: '1px solid var(--ln)',
                        background: 'var(--pn)',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: '14px',
                            lineHeight: '20px',
                            color: 'var(--sub)',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                          }}
                        >
                          <span>{v.bfy?.k}</span>
                          <ColorGuide />
                        </div>
                        <h2
                          style={{
                            margin: '2px 0 0',
                            fontSize: '24px',
                            lineHeight: '33px',
                            fontWeight: '800',
                            letterSpacing: '-0.03em',
                          }}
                        >
                          {v.bfy?.t}
                        </h2>
                        <p
                          style={{
                            margin: '5px 0 0',
                            fontSize: '15px',
                            lineHeight: '23px',
                          }}
                        >
                          {v.bfy?.x}
                        </p>
                        {v.bfy?.ask ? (
                          <div className="rq-s" style={{ marginTop: '12px' }} aria-live="polite">
                            {!v.bfy.ask.a ? (
                              <>
                                <span>이 설명이 나와 맞나요?</span>
                                <button type="button" onClick={v.bfy.ask.yes}>
                                  맞아요
                                </button>
                                <button type="button" onClick={v.bfy.ask.no}>
                                  나와 달라요
                                </button>
                              </>
                            ) : v.bfy.ask.a === 'no' && !v.bfy.ask.pick ? (
                              <>
                                <span>나와 더 가까운 색을 골라 주세요</span>
                                {v.bfy.ask.six.map((q) => (
                                  <button
                                    type="button"
                                    key={q.n}
                                    onClick={q.go}
                                    style={{ background: q.bg, color: q.fg, borderColor: 'transparent' }}
                                  >
                                    {q.n}
                                  </button>
                                ))}
                                <button type="button" onClick={v.bfy.ask.re}>
                                  다시 고르기
                                </button>
                              </>
                            ) : (
                              <>
                                <span>{v.bfy.ask.msg}</span>
                                <button
                                  type="button"
                                  onClick={v.bfy.ask.addGo}
                                  style={{
                                    background: 'var(--rt)',
                                    color: 'var(--on)',
                                    borderColor: 'transparent',
                                  }}
                                >
                                  {v.bfy.ask.addT}
                                </button>
                                <button type="button" onClick={v.bfy.ask.re}>
                                  다시 답하기
                                </button>
                              </>
                            )}
                          </div>
                        ) : null}
                      </div>
                      {v.bfy?.all ? <MobMore app={v.app9} k="six" a="유형별로 자세히 보기" b="접기" /> : null}
                      {v.bfy?.all ? (
                        <>
                          <div
                            style={{
                              display: 'grid',
                              gap: '4px',
                              margin: '0 -8px',
                            }}
                            className="six9"
                          >
                            {v.bfy?.six?.map((k, i0) => (
                              <button
                                key={i0}
                                onClick={k?.go}
                                title={k?.mean}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '11px',
                                  minHeight: '54px',
                                  padding: '4px 8px',
                                  border: '0',
                                  borderRadius: '13px',
                                  background: 'none',
                                  textAlign: 'left',
                                }}
                              >
                                <span
                                  style={{
                                    flex: 'none',
                                    display: 'grid',
                                    placeItems: 'center',
                                    width: '38px',
                                    height: '38px',
                                    borderRadius: '12px',
                                    background: k?.ib,
                                    color: k?.x,
                                  }}
                                >
                                  <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d={k?.p} />
                                  </svg>
                                </span>
                                <span
                                  style={{
                                    flex: '1',
                                    minWidth: '0',
                                  }}
                                >
                                  <span
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      fontSize: '15px',
                                      lineHeight: '21px',
                                      fontWeight: '700',
                                    }}
                                  >
                                    <span>
                                      {k?.nn}{' '}
                                      <span
                                        style={{
                                          color: 'var(--sub)',
                                          fontSize: '13px',
                                          fontWeight: '550',
                                        }}
                                      >
                                        {k?.g}
                                      </span>
                                    </span>
                                    <span
                                      style={{
                                        color: 'var(--sub)',
                                        fontSize: '14px',
                                        fontWeight: '600',
                                      }}
                                    >
                                      {k?.c}
                                    </span>
                                  </span>
                                  <span
                                    style={{
                                      display: 'block',
                                      height: '6px',
                                      marginTop: '4px',
                                      borderRadius: '6px',
                                      background: 'var(--soft)',
                                    }}
                                  >
                                    <span
                                      style={{
                                        display: 'block',
                                        width: `${k?.w}%`,
                                        height: '100%',
                                        borderRadius: '6px',
                                        background: k?.f,
                                      }}
                                    />
                                  </span>
                                </span>
                              </button>
                            ))}
                          </div>
                        </>
                      ) : null}
                      {v.bfy?.col ? (
                        <>
                          <div>
                            <div
                              style={{
                                marginBottom: '7px',
                                fontSize: '14px',
                                lineHeight: '20px',
                                fontWeight: '700',
                              }}
                            >
                              {v.bfy?.nct}
                            </div>
                            <div
                              style={{
                                display: 'grid',
                                gap: '7px',
                              }}
                            >
                              {v.bfy?.ncs?.map((c, i0) => (
                                <div
                                  key={i0}
                                  style={{
                                    padding: '10px 13px',
                                    border: '1px solid var(--ln)',
                                    borderRadius: '13px',
                                    background: 'var(--sf)',
                                  }}
                                >
                                  <div
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      fontSize: '15px',
                                      lineHeight: '21px',
                                      fontWeight: '700',
                                    }}
                                  >
                                    {c?.n}
                                    <span
                                      style={{
                                        fontSize: '14px',
                                        color: 'var(--sub)',
                                        fontWeight: '600',
                                      }}
                                    >
                                      {c?.s}
                                    </span>
                                  </div>
                                  <div
                                    style={{
                                      display: 'grid',
                                      gridTemplateColumns: 'repeat(5, 1fr)',
                                      gap: '3px',
                                      margin: '6px 0 5px',
                                    }}
                                  >
                                    {c?.bars?.map((b, i1) => (
                                      <span
                                        key={i1}
                                        style={{
                                          height: '6px',
                                          borderRadius: '4px',
                                          background: b?.b,
                                        }}
                                      />
                                    ))}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: '13px',
                                      lineHeight: '18px',
                                      color: 'var(--sub)',
                                    }}
                                  >
                                    {c?.src}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                          {v.bfy?.hasI ? (
                            <>
                              <div>
                                <div
                                  style={{
                                    marginBottom: '4px',
                                    fontSize: '14px',
                                    lineHeight: '20px',
                                    fontWeight: '700',
                                  }}
                                >
                                  이 역량을 키워 준 경험
                                </div>
                                {v.bfy?.its?.map((i, i0) => (
                                  <button
                                    key={i0}
                                    onClick={i?.go}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: '8px',
                                      width: '100%',
                                      minHeight: '44px',
                                      padding: '0 2px',
                                      border: '0',
                                      borderBottom: '1px solid var(--ln)',
                                      background: 'none',
                                      fontSize: '15px',
                                      fontWeight: '650',
                                      textAlign: 'left',
                                    }}
                                  >
                                    {i?.n}
                                    <span
                                      style={{
                                        flex: 'none',
                                        fontSize: '13px',
                                        color: 'var(--sub)',
                                        fontWeight: '550',
                                      }}
                                    >
                                      {i?.s}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </>
                          ) : null}
                        </>
                      ) : null}
                      <div
                        style={{
                          display: 'grid',
                          gap: '8px',
                          marginTop: 'auto',
                        }}
                      >
                        {v.bfy?.main ? (
                          <>
                            <button
                              onClick={v.bfy?.mainGo}
                              style={{
                                minHeight: '48px',
                                padding: '0 16px',
                                border: '0',
                                borderRadius: '13px',
                                background: 'var(--rt)',
                                color: 'var(--on)',
                                fontSize: '15px',
                                fontWeight: '700',
                              }}
                            >
                              {v.bfy?.main}
                            </button>
                          </>
                        ) : null}
                        {v.bfy?.one ? (
                          <>
                            <button
                              onClick={v.bfy?.back}
                              style={{
                                minHeight: '46px',
                                border: '0',
                                borderRadius: '13px',
                                background: 'var(--soft)',
                                fontSize: '15px',
                                fontWeight: '700',
                              }}
                            >
                              내 나비로 돌아가기
                            </button>
                          </>
                        ) : null}
                      </div>
                    </aside>
                  </div>
                  <div
                    aria-label="진로"
                    style={{
                      marginTop: '-16px',
                    }}
                  >
                    <svg
                      className="rdl"
                      viewBox="0 0 1200 76"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      style={{
                        display: 'block',
                        width: '100%',
                        height: '76px',
                      }}
                    >
                      <defs>
                        <linearGradient id="rL" x1="1" x2="0">
                          <stop offset="0" stopColor={v.bfy?.r0} />
                          <stop offset="1" stopColor={v.bfy?.r1} />
                        </linearGradient>
                      </defs>
                      <g fill="none" strokeLinecap="round">
                        <path
                          d="M600 0C600 50 200 20 200 76M600 0V76M600 0C600 50 1000 20 1000 76"
                          stroke="var(--soft)"
                          strokeWidth="16"
                        />
                        <path d="M600 0C600 50 200 20 200 76" stroke="url(#rL)" strokeWidth="5" />
                        <path d="M600 0V76" stroke={v.bfy?.r0} strokeWidth="5" />
                        <path
                          d="M600 0C600 50 1000 20 1000 76"
                          stroke={v.bfy?.r1}
                          strokeWidth="5"
                          strokeDasharray="2 11"
                        />
                      </g>
                    </svg>
                    <h2
                      className="rdh"
                      style={{
                        margin: '0',
                        fontSize: '21px',
                        lineHeight: '30px',
                        fontWeight: '800',
                        letterSpacing: '-0.03em',
                        textAlign: 'center',
                      }}
                    >
                      이 역량들이 어떤 직업으로 이어질까요?
                    </h2>
                    <p className="rdp">
                      내가 경험한 일과 직업이 하는 일을 견줬어요. 위에 있을수록 지금 나와 가까워요
                    </p>
                    <MobTabs app={v.app9} k="jb" n="트랙 고르기" l={['1트랙', '두 트랙 모두', '2트랙']} />
                    <div
                      className="rds"
                      style={{
                        display: 'grid',
                        gap: '14px',
                        marginTop: '12px',
                      }}
                    >
                      {v.bfy?.road?.map((d, i0) => (
                        <JobCol key={i0} d={d} dk={v.dk9} />
                      ))}
                    </div>
                  </div>
                </section>
              </>
            ) : null}
            {v.manyOn ? (
              <>
                <section
                  className="pad"
                  aria-label="사람마다 다른 나비"
                  style={{
                    maxWidth: '1440px',
                    width: '100%',
                    margin: '0 auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '20px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      gap: '10px 20px',
                    }}
                  >
                    <div>
                      <h1
                        style={{
                          margin: '0',
                          fontSize: '28px',
                          lineHeight: '38px',
                          fontWeight: '800',
                          letterSpacing: '-0.03em',
                        }}
                      >
                        사람마다 다른 나비
                      </h1>
                      <p
                        style={{
                          margin: '2px 0 0',
                          fontSize: '16px',
                          lineHeight: '24px',
                          color: 'var(--sub)',
                          fontWeight: '500',
                        }}
                      >
                        색과 무늬는 경험이 만들고, 날개 모양은 직접 골라요
                      </p>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                      gap: '16px',
                    }}
                  >
                    {v.crew?.map((c, i0) => (
                      <div
                        key={i0}
                        style={{
                          padding: '14px 16px 18px',
                          border: '1px solid var(--ln)',
                          borderRadius: '22px',
                          background: 'var(--sf)',
                        }}
                      >
                        <svg
                          viewBox="-285 -228 570 474"
                          style={{
                            display: 'block',
                            width: '100%',
                          }}
                          aria-hidden="true"
                        >
                          <g>
                            <image
                              href={c?.b?.hi}
                              x="0"
                              y="-6"
                              width="232"
                              height="246"
                              preserveAspectRatio="none"
                            />
                            <path
                              d={c?.b?.hd}
                              fill="none"
                              stroke={c?.b?.ln}
                              strokeWidth={c?.b?.sw}
                              strokeLinejoin="round"
                            />
                            <image
                              href={c?.b?.fi}
                              x="0"
                              y="-214"
                              width="280"
                              height="236"
                              preserveAspectRatio="none"
                            />
                            <path
                              d={c?.b?.fd}
                              fill="none"
                              stroke={c?.b?.ln}
                              strokeWidth={c?.b?.sw}
                              strokeLinejoin="round"
                            />
                          </g>
                          <g transform="scale(-1 1)">
                            <image
                              href={c?.b?.hi}
                              x="0"
                              y="-6"
                              width="232"
                              height="246"
                              preserveAspectRatio="none"
                            />
                            <path
                              d={c?.b?.hd}
                              fill="none"
                              stroke={c?.b?.ln}
                              strokeWidth={c?.b?.sw}
                              strokeLinejoin="round"
                            />
                            <image
                              href={c?.b?.fi}
                              x="0"
                              y="-214"
                              width="280"
                              height="236"
                              preserveAspectRatio="none"
                            />
                            <path
                              d={c?.b?.fd}
                              fill="none"
                              stroke={c?.b?.ln}
                              strokeWidth={c?.b?.sw}
                              strokeLinejoin="round"
                            />
                          </g>
                          <path d={v.body} fill="var(--ink)" stroke="var(--ink)" strokeWidth={c?.b?.bs} />
                          <path
                            d={v.ant}
                            fill="none"
                            stroke="var(--ink)"
                            strokeWidth="2.600"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div
                          style={{
                            marginTop: '8px',
                            fontSize: '19px',
                            lineHeight: '27px',
                            fontWeight: '800',
                            letterSpacing: '-0.03em',
                          }}
                        >
                          {c?.t}
                        </div>
                        <div
                          style={{
                            fontSize: '14px',
                            lineHeight: '20px',
                            color: 'var(--sub)',
                            fontWeight: '550',
                          }}
                        >
                          {c?.n}
                          {', '}
                          {c?.y}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            gap: '5px',
                            marginTop: '9px',
                          }}
                        >
                          {c?.cs?.map((k, i1) => (
                            <span
                              key={i1}
                              style={{
                                padding: '3px 10px',
                                borderRadius: '99px',
                                background: k?.bg,
                                color: k?.fg,
                                fontSize: '13px',
                                lineHeight: '19px',
                                fontWeight: '700',
                              }}
                            >
                              {k?.n}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p
                    style={{
                      margin: '0',
                      fontSize: '13px',
                      lineHeight: '18px',
                      color: 'var(--sub)',
                    }}
                  >
                    예시 학생
                  </p>
                </section>
              </>
            ) : null}
            {v.st0?.on ? (
              <>
                <section
                  aria-label="시작하기"
                  className="pad"
                  style={{
                    width: '100%',
                    maxWidth: '600px',
                    margin: '0 auto',
                    paddingTop: '34px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                    }}
                  >
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '9px',
                        fontSize: '17px',
                        fontWeight: '800',
                      }}
                    >
                      <Logo />
                    </span>
                    <button className="gh" onClick={v.st0?.skip}>
                      나가기
                    </button>
                  </div>
                  <div
                    role="img"
                    aria-label={v.st0?.no}
                    style={{
                      display: 'flex',
                      gap: '6px',
                      margin: '22px 0 24px',
                    }}
                  >
                    {v.st0?.bars?.map((b, i0) => (
                      <span
                        key={i0}
                        style={{
                          flex: '1',
                          height: '6px',
                          borderRadius: '4px',
                          background: b?.bg,
                        }}
                      />
                    ))}
                  </div>
                  <h1
                    style={{
                      margin: '0',
                      fontSize: '28px',
                      lineHeight: '38px',
                      fontWeight: '800',
                      letterSpacing: '-0.03em',
                    }}
                  >
                    {v.st0?.t}
                  </h1>
                  <p
                    className="sm"
                    style={{
                      margin: '4px 0 20px',
                      fontSize: '16px',
                    }}
                  >
                    {v.st0?.s}
                  </p>
                  {v.st0?.s1 ? (
                    <>
                      <div
                        style={{
                          display: 'grid',
                          gap: '10px',
                        }}
                      >
                        {v.st0?.ty?.map((q, i0) => (
                          <button
                            key={i0}
                            className="pch"
                            onClick={q?.go}
                            aria-pressed={q?.on}
                            style={{
                              background: q?.bg,
                              borderColor: q?.bd,
                            }}
                          >
                            <b
                              style={{
                                fontSize: '18px',
                                lineHeight: '26px',
                              }}
                            >
                              {q?.n}
                            </b>
                            <span className="sm">{q?.d}</span>
                          </button>
                        ))}
                      </div>
                      <b
                        style={{
                          display: 'block',
                          margin: '24px 0 9px',
                          fontSize: '16px',
                        }}
                      >
                        지금 몇 학년인가요?
                      </b>
                      <div className="fx">
                        {v.st0?.gr?.map((q, i0) => (
                          <button
                            key={i0}
                            onClick={q?.go}
                            aria-pressed={q?.on}
                            style={{
                              minHeight: '48px',
                              padding: '0 20px',
                              border: `2px solid ${q?.bd}`,
                              borderRadius: '14px',
                              background: q?.bg,
                              fontWeight: '700',
                            }}
                          >
                            {q?.n}
                          </button>
                        ))}
                      </div>
                      <label
                        className="fld"
                        style={{
                          marginTop: '24px',
                        }}
                      >
                        이름
                        <input
                          className="ip"
                          value={v.st0?.nm}
                          onInput={v.st0?.setN}
                          placeholder="예: 김한성"
                          style={{
                            marginTop: '7px',
                          }}
                        />
                      </label>
                    </>
                  ) : null}
                  {v.st0?.s2 ? (
                    <>
                      <div
                        style={{
                          display: 'grid',
                          gap: '18px',
                        }}
                      >
                        <label className="fld">
                          소속 학부·학과
                          <select className="ip" value={v.st0?.dept} onChange={v.st0?.setD}>
                            <option
                              value=""
                              style={{
                                color: '#1B2138',
                              }}
                            >
                              골라 주세요
                            </option>
                            {v.st0?.dl?.map((g, i0) => (
                              <optgroup
                                key={i0}
                                label={g?.c}
                                style={{
                                  color: '#1B2138',
                                }}
                              >
                                {g?.d?.map((o, i1) => (
                                  <option
                                    key={i1}
                                    value={o?.n}
                                    style={{
                                      color: '#1B2138',
                                    }}
                                  >
                                    {o?.n}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </label>
                        <label className="fld">
                          1트랙
                          <select
                            className="ip"
                            value={v.st0?.t1}
                            onChange={v.st0?.setA}
                            disabled={v.st0?.noD}
                          >
                            <option
                              value=""
                              style={{
                                color: '#1B2138',
                              }}
                            >
                              아직 안 정했어요
                            </option>
                            {v.st0?.l1?.map((o, i0) => (
                              <option
                                key={i0}
                                value={o?.n}
                                style={{
                                  color: '#1B2138',
                                }}
                              >
                                {o?.n}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="fld">
                          2트랙
                          <select
                            className="ip"
                            value={v.st0?.t2}
                            onChange={v.st0?.setB}
                            disabled={v.st0?.noD}
                          >
                            <option
                              value=""
                              style={{
                                color: '#1B2138',
                              }}
                            >
                              아직 안 정했어요
                            </option>
                            {v.st0?.l2?.map((g, i0) => (
                              <optgroup
                                key={i0}
                                label={g?.c}
                                style={{
                                  color: '#1B2138',
                                }}
                              >
                                {g?.d?.map((o, i1) => (
                                  <option
                                    key={i1}
                                    value={o?.n}
                                    style={{
                                      color: '#1B2138',
                                    }}
                                  >
                                    {o?.n}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </label>
                      </div>
                      {v.st0?.tip ? (
                        <>
                          <p
                            className="nt"
                            style={{
                              marginTop: '16px',
                            }}
                          >
                            {v.st0?.tip}
                          </p>
                        </>
                      ) : null}
                    </>
                  ) : null}
                  {v.st0?.s3 ? (
                    <>
                      <button
                        className="pch"
                        onClick={v.st0?.un?.go}
                        aria-pressed={v.st0?.un?.on}
                        style={{
                          width: '100%',
                          background: v.st0?.un?.bg,
                          borderColor: v.st0?.un?.bd,
                        }}
                      >
                        <b
                          style={{
                            fontSize: '18px',
                            lineHeight: '26px',
                          }}
                        >
                          아직 모르겠어요
                        </b>
                        <span className="sm">경험한 일이 쌓이면 가까운 직업을 보여 드려요</span>
                      </button>
                      <label
                        className="fld"
                        style={{
                          marginTop: '20px',
                        }}
                      >
                        있다면 골라 주세요
                        <select className="ip" value={v.st0?.gv} onChange={v.st0?.setJ}>
                          <option
                            value=""
                            style={{
                              color: '#1B2138',
                            }}
                          >
                            직업 고르기
                          </option>
                          {v.st0?.js?.map((o, i0) => (
                            <option
                              key={i0}
                              value={o?.n}
                              style={{
                                color: '#1B2138',
                              }}
                            >
                              {o?.n}
                            </option>
                          ))}
                        </select>
                      </label>
                      {v.st0?.jd ? (
                        <>
                          <p
                            className="nt"
                            style={{
                              marginTop: '12px',
                            }}
                          >
                            {v.st0?.jd}
                          </p>
                        </>
                      ) : null}
                    </>
                  ) : null}
                  <div
                    style={{
                      display: 'flex',
                      gap: '10px',
                      marginTop: '30px',
                    }}
                  >
                    {v.st0?.back ? (
                      <>
                        <button
                          className="bt"
                          onClick={v.st0?.goB}
                          style={{
                            minHeight: '54px',
                            padding: '0 24px',
                            fontSize: '16px',
                          }}
                        >
                          {v.st0?.back}
                        </button>
                      </>
                    ) : null}
                    <button
                      className="bp"
                      onClick={v.st0?.goN}
                      disabled={v.st0?.off}
                      style={{
                        flex: '1',
                        minHeight: '54px',
                        fontSize: '17px',
                      }}
                    >
                      {v.st0?.next}
                    </button>
                  </div>
                </section>
              </>
            ) : null}
            {v.pg?.gr?.on ? (
              <>
                <section className="pad pg" aria-label="졸업 계산">
                  {v.pg.gr.rqb ? <ReqBox key={'rq' + v.pg.gr.rqb.t} {...v.pg.gr.rqb} /> : null}
                  <div className="ph">
                    <div>
                      <h1>졸업 계산</h1>
                      <p>{v.pg?.gr?.when}</p>
                    </div>
                    <div className="fx">
                      <div role="group" aria-label="어디까지 계산할지 고르기" className="sg">
                        {v.pg?.gr?.seg?.map((g, i0) => (
                          <button
                            key={i0}
                            onClick={g?.go}
                            aria-pressed={g?.on}
                            style={{
                              background: g?.bg,
                              color: g?.fg,
                            }}
                          >
                            {g?.n}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div
                    className="bx g2"
                    style={{
                      alignItems: 'center',
                      background: 'var(--rti)',
                      borderColor: 'transparent',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                      }}
                    >
                      <span className="rg">
                        <svg width="72" height="72" viewBox="0 0 56 56" aria-hidden="true">
                          <circle cx="28" cy="28" r="22" fill="none" stroke="var(--sf)" strokeWidth="7" />
                          <circle
                            cx="28"
                            cy="28"
                            r="22"
                            fill="none"
                            stroke="var(--rt)"
                            strokeWidth="7"
                            strokeDasharray={v.pg?.gr?.d}
                            transform="rotate(-90 28 28)"
                          />
                        </svg>
                        <b>{v.pg?.gr?.p}</b>
                      </span>
                      <div>
                        <div className="sm">{v.pg?.gr?.l}</div>
                        <div
                          style={{
                            fontSize: '27px',
                            lineHeight: '36px',
                            fontWeight: '800',
                            letterSpacing: '-0.03em',
                          }}
                        >
                          {v.pg?.gr?.t}
                        </div>
                        {v.pg?.gr?.fill ? (
                          <button
                            className="bp"
                            style={{
                              marginTop: '8px',
                            }}
                            onClick={v.pg.gr.fill.go}
                          >
                            {v.pg.gr.fill.t}
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <div>
                      <div className="nb">
                        <b>{v.pg?.gr?.tot}</b>
                        {' / '}
                        {v.pg?.gr?.need}학점
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          gap: '2px',
                          height: '16px',
                          margin: '8px 0',
                          borderRadius: '8px',
                          background: 'var(--sf)',
                          overflow: 'hidden',
                        }}
                      >
                        {v.pg?.gr?.st?.map((g, i0) => (
                          <span
                            key={i0}
                            style={{
                              flex: 'none',
                              width: `${g?.w}%`,
                              background: g?.c,
                            }}
                          />
                        ))}
                      </div>
                      <div
                        className="fx"
                        style={{
                          gap: '4px 14px',
                        }}
                      >
                        {v.pg?.gr?.st?.map((g, i0) => (
                          <span
                            key={i0}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '14px',
                              fontWeight: '600',
                            }}
                          >
                            <span
                              style={{
                                width: '11px',
                                height: '11px',
                                borderRadius: '3px',
                                background: g?.c,
                              }}
                            />
                            {g?.n}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="bx" ref={v.pg?.gr?.duRef}>
                    <div className="ph">
                      <h2 className="h2">전공</h2>
                      <div className="fx">
                        <span className="nb">
                          <b>{v.pg?.gr?.mj}</b>
                          {' / '}
                          {v.pg?.gr?.mjN}학점
                        </span>
                        <button onClick={v.pg?.gr?.add} className="gh">
                          전공 담기
                        </button>
                      </div>
                    </div>
                    {v.pg?.gr?.rows?.map((r, i0) => (
                      <div key={i0} className="gw">
                        <div
                          style={{
                            alignSelf: 'center',
                          }}
                        >
                          <div className="sm">{r?.k}</div>
                          <b
                            style={{
                              fontSize: '16px',
                            }}
                          >
                            {r?.n}
                          </b>
                        </div>
                        {r?.bs?.map((q, i1) => (
                          <div
                            key={i1}
                            className="qb qbh"
                            tabIndex={0}
                            style={{
                              background: q?.bg,
                            }}
                          >
                            <div className="sm">{q?.k}</div>
                            <div className="nb">
                              <b>{q?.a}</b> {q?.b}
                            </div>
                            {q?.bar ? (
                              <>
                                <span className="br">
                                  <span
                                    style={{
                                      width: `${q?.w}%`,
                                      background: q?.c,
                                    }}
                                  />
                                </span>
                              </>
                            ) : null}
                            {q?.m ? (
                              <>
                                <div
                                  style={{
                                    fontSize: '14px',
                                    lineHeight: '20px',
                                    color: q?.c,
                                    fontWeight: '700',
                                  }}
                                >
                                  {q?.m}
                                </div>
                              </>
                            ) : null}
                            <div className="qbl" role="tooltip">
                              {q?.ns?.length || q?.ad ? (
                                <ul>
                                  {q.ns.map((c) => (
                                    <li key={c.n}>
                                      <span>{c.n}</span>
                                      <small>
                                        {c.m}
                                        {c.f ? ' · 계획' : ''}
                                      </small>
                                    </li>
                                  ))}
                                  {q.ad ? (
                                    <li>
                                      {'전적대에서 인정 '}
                                      {q.ad}학점
                                    </li>
                                  ) : null}
                                </ul>
                              ) : (
                                <p>아직 들은 수업이 없어요</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                    {v.pg?.gr?.dual?.length ? (
                      <>
                        <div
                          style={{
                            marginTop: '16px',
                          }}
                        >
                          <b
                            style={{
                              fontSize: '16px',
                            }}
                          >
                            두 트랙에 모두 있는 과목
                          </b>
                          <p
                            className="sm"
                            style={{
                              margin: '0',
                            }}
                          >
                            {v.pg?.gr?.duT}
                          </p>
                          {v.pg?.gr?.dual?.map((q, i0) => (
                            <div
                              key={i0}
                              className="rw"
                              style={{
                                flexWrap: 'wrap',
                              }}
                            >
                              <div
                                className="gr"
                                style={{
                                  flex: '1 1 190px',
                                }}
                              >
                                <b>{q?.n}</b>
                                <span className="sm">{q?.m}</span>
                              </div>
                              <div role="group" aria-label="인정받을 트랙" className="sg s3">
                                {q?.sg?.map((g, i1) => (
                                  <button
                                    key={i1}
                                    onClick={g?.go}
                                    aria-pressed={g?.on}
                                    style={{
                                      background: g?.bg,
                                      color: g?.fg,
                                    }}
                                  >
                                    {g?.n}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : null}
                    {v.pg?.gr?.note2 ? (
                      <>
                        <p
                          className="nt"
                          style={{
                            marginTop: '12px',
                          }}
                        >
                          {v.pg?.gr?.note2}
                        </p>
                      </>
                    ) : null}
                  </div>
                  {v.pg?.gr?.tfOn ? (
                    <>
                      <div className="bx">
                        <h2 className="h2">전적대에서 인정받은 65학점</h2>
                        <p
                          className="sm"
                          style={{
                            margin: '2px 0 12px',
                          }}
                        >
                          종합정보시스템 이수 현황에 나온 대로 나눠 적으면 남은 학점이 정확해져요
                        </p>
                        <div className="g3">
                          {v.pg?.gr?.tf?.map((q, i0) => (
                            <label key={i0} className="fld">
                              {q?.n}
                              <input
                                className="ip"
                                inputMode="numeric"
                                value={q?.v}
                                onInput={q?.set}
                                style={{
                                  marginTop: '7px',
                                }}
                              />
                            </label>
                          ))}
                        </div>
                        <p
                          className="sm"
                          style={{
                            margin: '10px 0 0',
                          }}
                        >
                          {v.pg?.gr?.tfR}
                        </p>
                      </div>
                    </>
                  ) : null}
                  {v.pg?.gr?.bacOn ? (
                    <>
                      <p className="nt">학사편입은 교양을 꼭 듣지 않아도 되고, 새로 65학점을 채워요</p>
                    </>
                  ) : null}
                  {v.pg?.gr?.geOn ? (
                    <>
                      <div
                        className="g2"
                        style={{
                          alignItems: 'start',
                        }}
                      >
                        <div className="bx">
                          <div className="ph">
                            <h2 className="h2">교양필수</h2>
                            <button
                              className="dd-m"
                              style={{ color: 'var(--rt)', fontSize: '14px', marginRight: 'auto' }}
                              onClick={() => v.app9.fyOpen()}
                            >
                              무슨 과목인가요?
                            </button>
                            <span className="nb">
                              <b>{v.pg?.gr?.rq}</b>
                              {' / '}
                              {v.pg?.gr?.mustN}학점
                            </span>
                          </div>
                          {v.pg?.gr?.req?.map((c, i0) => (
                            <div
                              key={i0}
                              className="rw"
                              style={{
                                minHeight: '46px',
                                padding: '7px 0',
                              }}
                            >
                              <span
                                role="img"
                                aria-label={c?.aria}
                                style={{
                                  flex: 'none',
                                  display: 'grid',
                                  placeItems: 'center',
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '50%',
                                  background: c?.bg,
                                  color: c?.fg,
                                }}
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.800"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                  style={{
                                    flex: 'none',
                                  }}
                                >
                                  <path d={c?.p} />
                                </svg>
                              </span>
                              <span
                                className="gr"
                                style={{
                                  fontSize: '15px',
                                  fontWeight: '600',
                                }}
                              >
                                {c?.n}
                              </span>
                              <b
                                style={{
                                  fontSize: '15px',
                                }}
                              >
                                {c?.r}
                              </b>
                            </div>
                          ))}
                        </div>
                        <div className="bx">
                          <div className="ph">
                            <h2 className="h2">선택필수교양</h2>
                            <span className="nb">
                              <b>{v.pg?.gr?.fq}</b>
                              {' / '}
                              {v.pg?.gr?.pickN}
                              {'학점, '}
                              {v.pg?.gr?.areaN}분야 이상
                            </span>
                          </div>
                          {v.pg?.gr?.fld?.map((c, i0) => (
                            <div
                              key={i0}
                              className="rw"
                              style={{
                                minHeight: '46px',
                                padding: '7px 0',
                              }}
                            >
                              <span
                                role="img"
                                aria-label={c?.aria}
                                style={{
                                  flex: 'none',
                                  display: 'grid',
                                  placeItems: 'center',
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '50%',
                                  background: c?.bg,
                                  color: c?.fg,
                                }}
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.800"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                  style={{
                                    flex: 'none',
                                  }}
                                >
                                  <path d={c?.p} />
                                </svg>
                              </span>
                              <span
                                className="gr"
                                style={{
                                  fontSize: '15px',
                                  fontWeight: '600',
                                }}
                              >
                                {c?.n}
                              </span>
                              <b
                                style={{
                                  fontSize: '15px',
                                }}
                              >
                                {c?.r}
                              </b>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : null}
                  <div className="bx">
                    <h2 className="h2">학점 말고 필요한 것</h2>
                    <div
                      className="g4"
                      style={{
                        marginTop: '12px',
                      }}
                    >
                      {v.pg?.gr?.ex?.map((q, i0) => (
                        <button
                          key={i0}
                          onClick={q?.go}
                          className="qb"
                          style={{
                            border: '0',
                            textAlign: 'left',
                            background: q?.bg,
                          }}
                        >
                          <span className="sm">{q?.k}</span>
                          <span className="nb">
                            <b>{q?.a}</b> {q?.b}
                          </span>
                          {q?.bar ? (
                            <>
                              <span className="br">
                                <span
                                  style={{
                                    width: `${q?.w}%`,
                                    background: q?.c,
                                  }}
                                />
                              </span>
                            </>
                          ) : null}
                          <span
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              gap: '6px',
                              width: '100%',
                              fontSize: '14px',
                              lineHeight: '20px',
                            }}
                          >
                            <b
                              style={{
                                color: q?.c,
                              }}
                            >
                              {q?.m}
                            </b>
                            <span
                              style={{
                                color: 'var(--sub)',
                                fontWeight: '600',
                              }}
                            >
                              {q?.h}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="bx">
                    <h2 className="h2">졸업불가사유 코드 풀이</h2>
                    <label
                      style={{
                        display: 'block',
                        marginTop: '4px',
                        fontSize: '14px',
                        color: 'var(--sub)',
                        fontWeight: '550',
                      }}
                    >
                      종합정보시스템에 나온 코드를 그대로 적어 보세요
                      <input
                        className="ip"
                        value={v.pg?.gr?.q}
                        onInput={v.pg?.gr?.setQ}
                        placeholder="예: ANC"
                        style={{
                          marginTop: '6px',
                        }}
                      />
                    </label>
                    <div
                      className="g3"
                      style={{
                        gap: '8px',
                        marginTop: '8px',
                      }}
                    >
                      {v.pg?.gr?.qr?.map((c, i0) => (
                        <div key={i0} className="cd2">
                          <b>{c?.k}</b>
                          {c?.n}
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="nt">
                    필요한 학점은 학교 홈페이지 기준이고 교양은 학번마다 달라요. 마지막 판정은 종합정보시스템
                    졸업가사정에서 확인하세요
                  </p>
                </section>
              </>
            ) : null}
            {v.pg?.tr?.on ? <Board v={v.pg.tr} /> : null}
            {v.pg?.ifs?.on ? <IfRoute v={v.pg.ifs} /> : null}
            {v.pg?.se?.on ? <Senior v={v.pg.se} /> : null}
            {v.pg?.bo?.on ? <Lounge v={v.pg.bo} /> : null}
            {v.pg?.fr?.on ? <Friends v={v.pg.fr} /> : null}
            {v.pg?.po?.on ? (
              <>
                <section className="pad pg" aria-label="포트폴리오">
                  <div className="ph">
                    <h1>포트폴리오</h1>
                    <div role="group" aria-label="어디에 쓸지 고르기" className="sg">
                      {v.pg?.po?.seg?.map((g, i0) => (
                        <button
                          key={i0}
                          onClick={g?.go}
                          aria-pressed={g?.on}
                          style={{
                            background: g?.bg,
                            color: g?.fg,
                          }}
                        >
                          {g?.n}
                        </button>
                      ))}
                    </div>
                    <div className="fx fo-a">
                      {v.pg?.po?.cn ? (
                        <button onClick={v.pg?.po?.copy} className="bt">
                          글로 복사
                        </button>
                      ) : null}
                      <button onClick={v.pg?.po?.save} className="bp">
                        {v.pg?.po?.sv}
                      </button>
                    </div>
                  </div>
                  {v.pg?.po?.biz ? <FolioTabs app={v.app9} /> : null}
                  {v.pg?.po?.biz ? (
                    <MobTabs app={v.app9} k="po" n="포트폴리오 보기" l={['채우기', '미리보기']} />
                  ) : null}
                  <div
                    className={'pfg' + (v.pg?.po?.biz ? ' biz' : '')}
                    ref={v.pg?.po?.ref}
                    style={{
                      scrollMarginTop: '12px',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0, 1fr)',
                        gap: '18px',
                      }}
                    >
                      {v.pg?.po?.biz ? <FolioEdit app={v.app9} po={v.pg.po} /> : null}
                      {v.pg?.po?.one ? (
                        <>
                          <div className="bx">
                            <h2 className="h2">그림에 넣을 것</h2>
                            <div
                              style={{
                                marginTop: '6px',
                              }}
                            >
                              {v.pg?.po?.tg?.map((t, i0) => (
                                <button
                                  key={i0}
                                  className="swr"
                                  role="switch"
                                  aria-checked={t?.on}
                                  onClick={t?.go}
                                >
                                  {t?.n}
                                  <span
                                    style={{
                                      flex: 'none',
                                      width: '48px',
                                      height: '28px',
                                      padding: '3px',
                                      borderRadius: '99px',
                                      background: t?.tb,
                                    }}
                                  >
                                    <span
                                      style={{
                                        display: 'block',
                                        width: '22px',
                                        height: '22px',
                                        borderRadius: '50%',
                                        background: '#FFFFFF',
                                        transform: t?.tx,
                                      }}
                                    />
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      ) : null}
                      {v.pg?.po?.ask ? (
                        <>
                          <div className="bx">
                            <h2 className="h2">상담에서 물어볼 것</h2>
                            <div
                              className="fx"
                              style={{
                                marginTop: '12px',
                                flexWrap: 'nowrap',
                              }}
                            >
                              <input
                                className="ip"
                                value={v.pg?.po?.aq}
                                onInput={v.pg?.po?.setA}
                                onKeyDown={v.pg?.po?.keyA}
                                aria-label="상담에서 물어볼 것"
                                placeholder="예: 휴학하고 인턴을 해도 될까요?"
                              />
                              <button
                                className="bp"
                                onClick={v.pg?.po?.addA}
                                style={{
                                  flex: 'none',
                                }}
                              >
                                넣기
                              </button>
                            </div>
                            {v.pg?.po?.al?.map((q, i0) => (
                              <div
                                key={i0}
                                className="rw"
                                style={{
                                  borderBottomColor: 'var(--ln)',
                                }}
                              >
                                <span className="gr">{q?.q}</span>
                                <button className="gh" onClick={q?.del} aria-label={q?.aria}>
                                  빼기
                                </button>
                              </div>
                            ))}
                            {v.pg?.po?.hasS ? (
                              <>
                                <b
                                  style={{
                                    display: 'block',
                                    margin: '16px 0 6px',
                                    fontSize: '15px',
                                  }}
                                >
                                  이런 것도 물어보세요
                                </b>
                                <div
                                  style={{
                                    display: 'grid',
                                    gap: '8px',
                                  }}
                                >
                                  {v.pg?.po?.sq?.map((q, i0) => (
                                    <button
                                      key={i0}
                                      onClick={q?.go}
                                      style={{
                                        minHeight: '48px',
                                        padding: '9px 14px',
                                        border: '2px dashed var(--bd)',
                                        borderRadius: '14px',
                                        background: 'none',
                                        textAlign: 'left',
                                        fontSize: '15px',
                                        fontWeight: '600',
                                      }}
                                    >
                                      {'+ '}
                                      {q?.q}
                                    </button>
                                  ))}
                                </div>
                              </>
                            ) : null}
                          </div>
                        </>
                      ) : null}
                    </div>
                    <div className="bx">
                      <h2 className="h2">{v.pg?.po?.biz ? '미리보기' : v.pg?.po?.t}</h2>
                      {v.pg?.po?.biz ? <FolioPager app={v.app9} n={v.pg.po.P.length} /> : null}
                      <div className={'pvs' + (v.pg?.po?.biz ? ' at' : '')}>
                        {v.pg?.po?.P?.map((p, i0) => (
                          <article
                            key={i0}
                            className={'sl' + (v.pg?.po?.biz && i0 === foCur(v.app9.state) ? ' cur' : '')}
                          >
                            {p?.isC ? (
                              <>
                                <div className="dk0">
                                  <span className="k">{p?.k}</span>
                                  <h3
                                    style={{
                                      maxWidth: '80%',
                                      marginTop: '4cqw',
                                      fontSize: 'max(22px, 5cqw)',
                                    }}
                                  >
                                    {p?.t}
                                  </h3>
                                  <span
                                    style={{
                                      marginTop: '1.500cqw',
                                    }}
                                  >
                                    {p?.s}
                                  </span>
                                  <span className="d">{p?.s2}</span>
                                  <div
                                    className="r3"
                                    style={{
                                      margin: 'auto 0 0',
                                      paddingTop: '4cqw',
                                    }}
                                  >
                                    {p?.l?.map((r, i1) => (
                                      <div key={i1}>
                                        <b
                                          style={{
                                            display: 'block',
                                          }}
                                        >
                                          {r?.n}
                                        </b>
                                        <span className="d">{r?.d}</span>
                                      </div>
                                    ))}
                                  </div>
                                  <div
                                    className="f"
                                    style={{
                                      marginTop: '0',
                                    }}
                                  >
                                    <span>{p?.by}</span>
                                    <span>{p?.no}</span>
                                  </div>
                                </div>
                              </>
                            ) : null}
                            {p?.isS ? (
                              <>
                                <div>
                                  <span className="k">{p?.k}</span>
                                  <h3
                                    style={{
                                      marginBottom: '2.500cqw',
                                    }}
                                  >
                                    {p?.t}
                                  </h3>
                                  <div
                                    style={{
                                      borderTop: '2px solid #0A4595',
                                    }}
                                  >
                                    {p?.rows?.map((r, i1) => (
                                      <div key={i1} className="tr">
                                        <b>
                                          <i
                                            style={{
                                              background: r?.c,
                                            }}
                                          />
                                          {r?.n}
                                        </b>
                                        <span>{r?.v}</span>
                                        <span className="d">{r?.w}</span>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="f">
                                    <span>{p?.by}</span>
                                    <span>{p?.no}</span>
                                  </div>
                                </div>
                              </>
                            ) : null}
                            {p?.isA ? (
                              <>
                                <div>
                                  <span className="k">{p?.k}</span>
                                  <h3>{p?.t}</h3>
                                  <span className="d">{p?.s}</span>
                                  <div className="ab">
                                    <div>
                                      {p?.rows?.map((r, i1) => (
                                        <div
                                          key={i1}
                                          className={'kv' + (r?.g ? ' gh9' : '')}
                                          onClick={r?.g ? r.go : undefined}
                                        >
                                          <b
                                            style={{
                                              color: '#0A4595',
                                            }}
                                          >
                                            {r?.k}
                                          </b>
                                          <span>{r?.v}</span>
                                        </div>
                                      ))}
                                      {p?.gap ? (
                                        <>
                                          <button className="gp" onClick={p?.go} aria-label={p?.gl}>
                                            {'+ '}
                                            {p?.gap}
                                          </button>
                                        </>
                                      ) : null}
                                    </div>
                                    <div className="tb2">
                                      <b>여기서 맡은 일</b>
                                      {p?.ts?.map((t, i1) => (
                                        <span key={i1}>
                                          <i
                                            style={{
                                              background: t?.c,
                                            }}
                                          />
                                          {t?.n}
                                          {t?.g ? (
                                            <>
                                              <span
                                                style={{
                                                  display: 'block',
                                                  paddingLeft: '1.200em',
                                                  color: '#0A4595',
                                                  fontWeight: '650',
                                                  fontSize: '13px',
                                                }}
                                              >
                                                {t?.g}
                                              </span>
                                            </>
                                          ) : null}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="f">
                                    <span>{p?.by}</span>
                                    <span>{p?.no}</span>
                                  </div>
                                </div>
                              </>
                            ) : null}
                            {p?.isO ? (
                              <>
                                <div
                                  style={{
                                    aspectRatio: 'auto',
                                    gap: '3.500cqw',
                                  }}
                                >
                                  <div className="oo">
                                    {p?.b1 ? (
                                      <>
                                        <svg
                                          viewBox="-285 -228 570 474"
                                          style={{
                                            display: 'block',
                                            width: '100%',
                                          }}
                                          aria-hidden="true"
                                        >
                                          <g>
                                            <image
                                              href={v.pg?.po?.b?.hi}
                                              x="0"
                                              y="-6"
                                              width="232"
                                              height="246"
                                              preserveAspectRatio="none"
                                            />
                                            <path
                                              d={v.pg?.po?.b?.hd}
                                              fill="none"
                                              stroke={v.pg?.po?.b?.ln}
                                              strokeWidth={v.pg?.po?.b?.sw}
                                              strokeLinejoin="round"
                                            />
                                            <image
                                              href={v.pg?.po?.b?.fi}
                                              x="0"
                                              y="-214"
                                              width="280"
                                              height="236"
                                              preserveAspectRatio="none"
                                            />
                                            <path
                                              d={v.pg?.po?.b?.fd}
                                              fill="none"
                                              stroke={v.pg?.po?.b?.ln}
                                              strokeWidth={v.pg?.po?.b?.sw}
                                              strokeLinejoin="round"
                                            />
                                          </g>
                                          <g transform="scale(-1 1)">
                                            <image
                                              href={v.pg?.po?.b?.hi}
                                              x="0"
                                              y="-6"
                                              width="232"
                                              height="246"
                                              preserveAspectRatio="none"
                                            />
                                            <path
                                              d={v.pg?.po?.b?.hd}
                                              fill="none"
                                              stroke={v.pg?.po?.b?.ln}
                                              strokeWidth={v.pg?.po?.b?.sw}
                                              strokeLinejoin="round"
                                            />
                                            <image
                                              href={v.pg?.po?.b?.fi}
                                              x="0"
                                              y="-214"
                                              width="280"
                                              height="236"
                                              preserveAspectRatio="none"
                                            />
                                            <path
                                              d={v.pg?.po?.b?.fd}
                                              fill="none"
                                              stroke={v.pg?.po?.b?.ln}
                                              strokeWidth={v.pg?.po?.b?.sw}
                                              strokeLinejoin="round"
                                            />
                                          </g>
                                          <path
                                            d={v.body}
                                            fill="#1B2138"
                                            stroke="#1B2138"
                                            strokeWidth={v.pg?.po?.b?.bs}
                                          />
                                          <path
                                            d={v.ant}
                                            fill="none"
                                            stroke="#1B2138"
                                            strokeWidth="2.600"
                                            strokeLinecap="round"
                                          />
                                        </svg>
                                      </>
                                    ) : null}
                                    <div>
                                      <span className="k">{p?.n}</span>
                                      <h3
                                        style={{
                                          fontSize: 'max(24px, 5.400cqw)',
                                        }}
                                      >
                                        {p?.t}
                                      </h3>
                                      <p
                                        style={{
                                          margin: '1cqw 0 2cqw',
                                        }}
                                      >
                                        {p?.ln}
                                      </p>
                                      {p?.cs?.map((c, i1) => (
                                        <span
                                          key={i1}
                                          style={{
                                            display: 'inline-block',
                                            marginRight: '1em',
                                            fontWeight: '650',
                                            whiteSpace: 'nowrap',
                                          }}
                                        >
                                          <i
                                            style={{
                                              background: c?.c,
                                            }}
                                          />
                                          {c?.n}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                  {p?.b2 ? (
                                    <>
                                      <div className="r3">
                                        {p?.l?.map((r, i1) => (
                                          <div key={i1}>
                                            <b
                                              style={{
                                                display: 'block',
                                              }}
                                            >
                                              {r?.n}
                                            </b>
                                            <span className="d">{r?.d}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </>
                                  ) : null}
                                  {p?.b3 ? (
                                    <>
                                      <div>
                                        <b
                                          style={{
                                            fontSize: 'max(16px, 2.600cqw)',
                                          }}
                                        >
                                          지나온 길
                                        </b>
                                        {p?.years?.map((y, i1) => (
                                          <div
                                            key={i1}
                                            className="kv"
                                            style={{
                                              borderBottom: '1px solid #DCE1EC',
                                            }}
                                          >
                                            <b
                                              style={{
                                                color: '#0A4595',
                                              }}
                                            >
                                              {y?.n}
                                            </b>
                                            <span>
                                              {y?.l?.map((q, i2) => (
                                                <span
                                                  key={i2}
                                                  style={{
                                                    display: 'inline-block',
                                                    marginRight: '1.200em',
                                                  }}
                                                >
                                                  {q?.n}
                                                </span>
                                              ))}
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    </>
                                  ) : null}
                                  {p?.b4 ? (
                                    <>
                                      <div
                                        className="tb2"
                                        style={{
                                          alignSelf: 'stretch',
                                        }}
                                      >
                                        <span>
                                          <b>목적지</b> {p?.goal}
                                        </span>
                                        <span>
                                          <b>다음 학기</b> {p?.nx}
                                        </span>
                                      </div>
                                    </>
                                  ) : null}
                                </div>
                              </>
                            ) : null}
                            {p?.isQ ? (
                              <>
                                <div
                                  style={{
                                    aspectRatio: 'auto',
                                  }}
                                >
                                  <h3>{p?.t}</h3>
                                  <span className="d">{p?.s}</span>
                                  <div
                                    className="tb2"
                                    style={{
                                      alignSelf: 'stretch',
                                      margin: '3cqw 0 2cqw',
                                    }}
                                  >
                                    <b>물어볼 것</b>
                                    {p?.nq ? (
                                      <>
                                        <span className="ng d">왼쪽에서 적으면 여기에 들어가요</span>
                                      </>
                                    ) : null}
                                    {p?.qs?.map((q, i1) => (
                                      <span key={i1}>
                                        {q?.n}
                                        {'. '}
                                        {q?.q}
                                      </span>
                                    ))}
                                  </div>
                                  {p?.rows?.map((r, i1) => (
                                    <div
                                      key={i1}
                                      className="kv"
                                      style={{
                                        borderBottom: '1px solid #DCE1EC',
                                      }}
                                    >
                                      <b
                                        style={{
                                          color: '#0A4595',
                                        }}
                                      >
                                        {r?.k}
                                      </b>
                                      <span>{r?.v}</span>
                                    </div>
                                  ))}
                                </div>
                              </>
                            ) : null}
                          </article>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              </>
            ) : null}
            {v.pg?.me?.on ? <SetPage app={v.app9} me={v.pg.me} dk={!!v.dk9} /> : null}
            {v.sheet ? (
              <>
                <div
                  className="bn"
                  style={{
                    position: 'relative',
                    zIndex: '5',
                    flexDirection: 'column',
                    gap: '2px',
                    marginTop: '-10px',
                    padding: '14px 12px 8px',
                    borderTop: '1px solid var(--ln)',
                    borderRadius: '20px 20px 0 0',
                    background: 'var(--sf)',
                    boxShadow: 'var(--sh)',
                  }}
                >
                  {v.sheet?.subs?.map((u, i0) => (
                    <button
                      key={i0}
                      onClick={u?.go}
                      aria-current={u?.cur}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        minHeight: '48px',
                        padding: '0 14px',
                        border: '0',
                        borderRadius: '12px',
                        background: u?.bg,
                        color: u?.fg,
                        fontSize: '16px',
                        fontWeight: u?.fw,
                        textAlign: 'left',
                      }}
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d={u?.p} />
                      </svg>
                      {u?.n}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
            <nav
              className="bn"
              aria-label="아래 메뉴"
              style={{
                position: 'relative',
                zIndex: '6',
                borderTop: '1px solid var(--ln)',
                background: 'var(--sf)',
                padding: '6px 12px 10px',
                gap: '6px',
              }}
            >
              {v.menu?.map((m, i0) => (
                <button
                  key={i0}
                  className={m?.tf === 'var(--rt)' ? 'cur' : ''}
                  onClick={m?.tap}
                  aria-label={m?.n}
                  aria-current={m?.tf === 'var(--rt)' ? 'page' : undefined}
                  style={{
                    flex: '1',
                    display: 'grid',
                    justifyItems: 'center',
                    alignContent: 'center',
                    gap: '1px',
                    minHeight: '52px',
                    border: '0',
                    borderRadius: '12px',
                    background: m?.tb,
                    color: m?.tf,
                    fontSize: '13px',
                    lineHeight: '17px',
                    fontWeight: '700',
                  }}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={m?.p} />
                  </svg>
                </button>
              ))}
            </nav>
          </div>
        </div>
        {v.dlg ? (
          <>
            <div
              className="dv"
              onKeyDown={v.esc}
              style={{
                position: v.fix,
                inset: '0',
                zIndex: '60',
                display: 'grid',
                placeItems: 'center',
                padding: '12px',
                background: '#0B0F2299',
              }}
            >
              <div
                className="dw"
                role="dialog"
                aria-modal="true"
                aria-label={v.dl?.t}
                tabIndex={-1}
                ref={v.dlgRef}
                style={{
                  outline: 'none',
                  width: '100%',
                  maxWidth: '1000px',
                  height: 'min(720px, 100%)',
                  borderRadius: '24px',
                  background: 'var(--sf)',
                  overflow: 'hidden',
                  boxShadow: 'var(--sh)',
                }}
              >
                {v.dl?.ab ? (
                  <AddBox {...v.dl.ab} />
                ) : (
                  <div className="dg">
                    <div
                      className="dl"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: '0',
                      }}
                    >
                      <div
                        className="dh"
                        style={{
                          padding: '20px 22px 12px',
                        }}
                      >
                        <h2
                          style={{
                            margin: '0',
                            fontSize: '24px',
                            lineHeight: '32px',
                            fontWeight: '800',
                            letterSpacing: '-0.03em',
                          }}
                        >
                          {v.dl?.t}
                        </h2>
                        <div
                          style={{
                            fontSize: '14px',
                            lineHeight: '20px',
                            color: 'var(--sub)',
                            fontWeight: '500',
                          }}
                          className="dsub"
                        >
                          {v.dl?.s}
                        </div>
                      </div>
                      {v.dl?.ls ? (
                        <>
                          <div className="dtb" role="group" aria-label="수업과 활동 나누기">
                            {v.dl?.tabs?.map((t) => (
                              <button key={t.n} aria-pressed={t.on} onClick={t.go}>
                                {t.n}
                                <small>{t.c}</small>
                              </button>
                            ))}
                          </div>
                          <div
                            style={{
                              padding: '0 22px 10px',
                            }}
                          >
                            <input
                              id="addq"
                              type="search"
                              value={v.dl?.q}
                              onInput={v.setQ}
                              aria-label="과목이나 활동 찾기"
                              placeholder="과목, 활동, 하는 일로 찾기"
                              style={{
                                width: '100%',
                                minHeight: '46px',
                                padding: '0 16px',
                                border: '1px solid var(--bd)',
                                borderRadius: '14px',
                                background: 'var(--sf)',
                                color: 'var(--ink)',
                                font: 'inherit',
                              }}
                            />
                          </div>
                          <div
                            className="rowx"
                            style={{
                              display: 'flex',
                              gap: '6px',
                              padding: '0 22px 10px',
                              overflowX: 'auto',
                              flex: 'none',
                            }}
                          >
                            {v.dl?.cats?.map((k, i0) => (
                              <button
                                key={i0}
                                aria-pressed={k?.on}
                                onClick={k?.go}
                                style={{
                                  flex: 'none',
                                  minHeight: '44px',
                                  padding: '0 14px',
                                  border: `1px solid ${k?.bd}`,
                                  borderRadius: '99px',
                                  background: k?.bg,
                                  color: k?.fg,
                                  fontSize: '14px',
                                  fontWeight: '650',
                                }}
                              >
                                {k?.n}
                              </button>
                            ))}
                          </div>
                          <div
                            role="group"
                            className="tyr rowx"
                            aria-label="유형으로 거르기"
                            style={{
                              flex: 'none',
                              display: 'grid',
                              gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
                              gap: '5px',
                              padding: '0 22px 12px',
                              borderBottom: '1px solid var(--ln)',
                            }}
                          >
                            {v.dl?.types?.map((t, i0) => (
                              <button
                                key={i0}
                                aria-pressed={t?.on}
                                onClick={t?.go}
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '1px 5px',
                                  minHeight: '44px',
                                  padding: '3px 0',
                                  border: `2px solid ${t?.bd}`,
                                  borderRadius: '12px',
                                  background: t?.ti,
                                  color: t?.x,
                                  fontSize: '13px',
                                  lineHeight: '16px',
                                  fontWeight: '700',
                                  letterSpacing: '-0.04em',
                                }}
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.200"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d={t?.p} />
                                </svg>
                                {t?.n}
                              </button>
                            ))}
                          </div>
                        </>
                      ) : null}
                      <div
                        className="dlist"
                        style={{
                          flex: '1',
                          minHeight: '0',
                          overflowY: 'auto',
                          padding: '8px 14px',
                        }}
                      >
                        {v.dl?.off?.length ? (
                          <div className="doff">
                            <b>이 학기에는 담을 수 없어요</b>
                            {v.dl.off.map((t) => (
                              <p key={t}>{t}</p>
                            ))}
                          </div>
                        ) : null}
                        {v.dl?.nf?.on ? (
                          <>
                            <div
                              style={{
                                display: 'grid',
                                gap: '18px',
                                padding: '8px 8px 14px',
                              }}
                            >
                              <label className="fld">
                                무엇을 했나요, 할 건가요?
                                <input
                                  className="ip"
                                  value={v.dl?.nf?.n}
                                  onInput={v.dl?.nf?.setN}
                                  placeholder="예: 동네 서점 책 모임 열기"
                                  style={{
                                    marginTop: '7px',
                                  }}
                                />
                              </label>
                              <div>
                                <div
                                  className="fld"
                                  style={{
                                    marginBottom: '7px',
                                  }}
                                >
                                  어디에서 하나요?
                                </div>
                                <div role="group" aria-label="활동 종류" className="sg s3">
                                  {v.dl?.nf?.cats?.map((g, i0) => (
                                    <button
                                      key={i0}
                                      onClick={g?.go}
                                      aria-pressed={g?.on}
                                      style={{
                                        background: g?.bg,
                                        color: g?.fg,
                                      }}
                                    >
                                      {g?.n}
                                    </button>
                                  ))}
                                </div>
                                {v.dl?.nf?.isP ? (
                                  <>
                                    <label
                                      className="fld"
                                      style={{
                                        marginTop: '12px',
                                      }}
                                    >
                                      비교과 점수
                                      <input
                                        className="ip"
                                        inputMode="numeric"
                                        value={v.dl?.nf?.pt}
                                        onInput={v.dl?.nf?.setP}
                                        placeholder="모르면 비워 두세요"
                                        style={{
                                          marginTop: '7px',
                                        }}
                                      />
                                    </label>
                                  </>
                                ) : null}
                              </div>
                              <div>
                                <div
                                  className="fld"
                                  style={{
                                    marginBottom: '7px',
                                  }}
                                >
                                  {'어떤 일을 하나요? '}
                                  <span
                                    className="sm"
                                    style={{
                                      fontWeight: '550',
                                    }}
                                  >
                                    3개까지
                                  </span>
                                </div>
                                <div className="nfk" role="group" aria-label="유형 고르기">
                                  {v.dl?.nf?.ks?.map((t, i0) => (
                                    <button
                                      key={i0}
                                      onClick={t?.go}
                                      aria-pressed={t?.on}
                                      style={{
                                        borderColor: t?.bd,
                                        background: t?.ti,
                                        color: t?.x,
                                      }}
                                    >
                                      <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.200"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                        style={{
                                          flex: 'none',
                                        }}
                                      >
                                        <path d={t?.p} />
                                      </svg>
                                      {t?.n}
                                    </button>
                                  ))}
                                </div>
                                <div
                                  style={{
                                    display: 'grid',
                                    gap: '7px',
                                    marginTop: '9px',
                                  }}
                                >
                                  {v.dl?.nf?.ts?.map((t, i0) => (
                                    <button
                                      key={i0}
                                      onClick={t?.go}
                                      aria-pressed={t?.on}
                                      style={{
                                        padding: '9px 14px',
                                        border: `2px solid ${t?.bd}`,
                                        borderRadius: '13px',
                                        background: t?.bg,
                                        textAlign: 'left',
                                      }}
                                    >
                                      <b
                                        style={{
                                          display: 'block',
                                          fontSize: '15px',
                                          lineHeight: '22px',
                                        }}
                                      >
                                        {t?.n}
                                      </b>
                                      <span className="sm">{t?.d}</span>
                                    </button>
                                  ))}
                                </div>
                                {v.dl?.nf?.pk ? (
                                  <>
                                    <p
                                      className="sm"
                                      style={{
                                        margin: '9px 0 0',
                                      }}
                                    >
                                      {'고른 일: '}
                                      <b
                                        style={{
                                          color: 'var(--ink)',
                                        }}
                                      >
                                        {v.dl?.nf?.pk}
                                      </b>
                                    </p>
                                  </>
                                ) : null}
                              </div>
                              <div
                                style={{
                                  position: 'sticky',
                                  bottom: '-8px',
                                  display: 'flex',
                                  gap: '8px',
                                  margin: '0 -8px -14px',
                                  padding: '12px 8px 14px',
                                  background: 'var(--sf)',
                                  borderTop: '1px solid var(--ln)',
                                }}
                              >
                                <button
                                  className="bt"
                                  onClick={v.dl?.nf?.no}
                                  style={{
                                    minHeight: '48px',
                                  }}
                                >
                                  목록으로
                                </button>
                                <button
                                  className="bp"
                                  onClick={v.dl?.nf?.put}
                                  disabled={v.dl?.nf?.off}
                                  style={{
                                    flex: '1',
                                    minHeight: '48px',
                                  }}
                                >
                                  {v.dl?.nf?.ok}
                                </button>
                              </div>
                            </div>
                          </>
                        ) : null}
                        {v.dl?.mk ? (
                          <>
                            <button className="mkb" onClick={v.dl?.mkGo}>
                              <span
                                style={{
                                  display: 'grid',
                                  placeItems: 'center',
                                  width: '34px',
                                  height: '34px',
                                }}
                              >
                                <svg
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.200"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                  style={{
                                    flex: 'none',
                                  }}
                                >
                                  <path d="M12 5v14M5 12h14" />
                                </svg>
                              </span>
                              {v.dl?.mkT}
                            </button>
                          </>
                        ) : null}
                        {v.dl?.empty ? (
                          <>
                            <p
                              style={{
                                margin: '16px 8px',
                                color: 'var(--sub)',
                              }}
                            >
                              이 조건에 맞는 것이 없어요. 다른 색이나 종류로 찾아보세요
                            </p>
                          </>
                        ) : null}
                        {v.dl?.items?.map((i, i0) => (
                          <div
                            key={i0}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              border: `2px solid ${i?.bd}`,
                              borderRadius: '14px',
                              background: i?.bg,
                            }}
                          >
                            <button
                              onClick={i?.go}
                              aria-pressed={i?.on}
                              style={{
                                flex: '1',
                                minWidth: '0',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                minHeight: '56px',
                                padding: '6px 8px',
                                border: '0',
                                background: 'none',
                                textAlign: 'left',
                              }}
                            >
                              <span
                                style={{
                                  flex: 'none',
                                  display: 'grid',
                                  placeItems: 'center',
                                  width: '34px',
                                  height: '34px',
                                  border: `2px dashed ${i?.kb}`,
                                  borderRadius: i?.r,
                                  color: i?.k,
                                  opacity: i?.op,
                                }}
                              >
                                <svg
                                  width="19"
                                  height="19"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.200"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d={i?.p} />
                                </svg>
                              </span>
                              <span
                                style={{
                                  minWidth: '0',
                                }}
                              >
                                <span
                                  style={{
                                    display: 'block',
                                    fontSize: '16px',
                                    lineHeight: '22px',
                                    fontWeight: '700',
                                  }}
                                >
                                  {i?.n}
                                </span>
                                <span
                                  style={{
                                    display: 'block',
                                    fontSize: '13px',
                                    lineHeight: '18px',
                                    color: i?.mc,
                                    fontWeight: '550',
                                  }}
                                >
                                  {i?.m}
                                </span>
                              </span>
                            </button>
                            <button
                              onClick={i?.put}
                              disabled={i?.no}
                              aria-label={i?.aria}
                              title="바로 담기"
                              style={{
                                flex: 'none',
                                display: 'grid',
                                placeItems: 'center',
                                width: '44px',
                                height: '44px',
                                marginRight: '6px',
                                padding: '0',
                                border: '0',
                                borderRadius: '12px',
                                background: 'var(--soft)',
                                opacity: i?.op,
                              }}
                            >
                              <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.200"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M5 12h14M12 5v14" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div
                      className="dp"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: '0',
                        background: 'var(--pn)',
                        borderLeft: '1px solid var(--ln)',
                      }}
                    >
                      <div
                        style={{
                          position: 'relative',
                          flex: 'none',
                        }}
                      >
                        <canvas
                          className="mc"
                          ref={v.mcRef}
                          role="img"
                          aria-label="이 학기 땅 미리보기"
                          style={{
                            display: 'block',
                            width: '100%',
                          }}
                        />
                        <span
                          style={{
                            position: 'absolute',
                            left: '14px',
                            top: '14px',
                            padding: '4px 12px',
                            borderRadius: '99px',
                            background: 'var(--pl)',
                            border: '1px solid var(--ln)',
                            fontSize: '13px',
                            lineHeight: '20px',
                            fontWeight: '700',
                          }}
                        >
                          미리 세워 보기
                        </span>
                      </div>
                      <div
                        className="db"
                        style={{
                          flex: '1',
                          minHeight: '0',
                          overflowY: 'auto',
                          padding: '16px 20px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px',
                        }}
                      >
                        {v.dl?.idle ? (
                          <>
                            <div>
                              <h3
                                style={{
                                  margin: '0',
                                  fontSize: '20px',
                                  lineHeight: '28px',
                                  fontWeight: '800',
                                  letterSpacing: '-0.02em',
                                }}
                              >
                                {v.dl?.idT}
                              </h3>
                              <p
                                style={{
                                  margin: '4px 0 0',
                                  fontSize: '15px',
                                  lineHeight: '23px',
                                  color: 'var(--sub)',
                                }}
                              >
                                {v.dl?.idS}
                              </p>
                            </div>
                          </>
                        ) : null}
                        {v.dl?.g ? (
                          <>
                            <div>
                              <h3
                                style={{
                                  margin: '0',
                                  fontSize: '20px',
                                  lineHeight: '28px',
                                  fontWeight: '800',
                                  letterSpacing: '-0.02em',
                                }}
                              >
                                {v.dl?.gn}
                              </h3>
                              <div
                                style={{
                                  fontSize: '14px',
                                  lineHeight: '20px',
                                  color: 'var(--sub)',
                                  fontWeight: '500',
                                }}
                              >
                                {v.dl?.gm}
                              </div>
                              <div
                                className="dchips"
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '6px',
                                  marginTop: '9px',
                                }}
                              >
                                {v.dl?.chips?.map((h, i0) => (
                                  <span
                                    key={i0}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '5px',
                                      padding: '3px 11px 3px 8px',
                                      borderRadius: '99px',
                                      background: h?.bg,
                                      color: h?.fg,
                                      fontSize: '13px',
                                      lineHeight: '20px',
                                      fontWeight: '650',
                                    }}
                                  >
                                    <svg
                                      width="15"
                                      height="15"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.200"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                    >
                                      <path d={h?.p} />
                                    </svg>
                                    {h?.n}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div
                              className="fxb"
                              style={{
                                display: 'grid',
                                gap: '9px',
                                padding: '13px 15px',
                                border: '1px solid var(--ln)',
                                borderRadius: '14px',
                                background: 'var(--sf)',
                              }}
                            >
                              {v.dl?.fx?.map((f, i0) => (
                                <div
                                  key={i0}
                                  style={{
                                    display: 'flex',
                                    gap: '10px',
                                    fontSize: '15px',
                                    lineHeight: '22px',
                                  }}
                                >
                                  <span
                                    style={{
                                      flex: 'none',
                                      display: 'flex',
                                      gap: '6px',
                                      width: '74px',
                                      color: 'var(--sub)',
                                      fontSize: '14px',
                                      fontWeight: '650',
                                    }}
                                  >
                                    <span
                                      style={{
                                        marginTop: '2px',
                                      }}
                                    >
                                      <svg
                                        width="18"
                                        height="18"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.200"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                      >
                                        <path d={f?.p} />
                                      </svg>
                                    </span>
                                    {f?.k}
                                  </span>
                                  <span
                                    style={{
                                      fontWeight: '600',
                                    }}
                                  >
                                    {f?.v}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </>
                        ) : null}
                        <div
                          style={{
                            marginTop: 'auto',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              justifyContent: 'space-between',
                              gap: '0 12px',
                              fontSize: '14px',
                              lineHeight: '21px',
                              fontWeight: '700',
                            }}
                          >
                            <span>{v.dl?.cr}</span>
                            <span
                              style={{
                                color: 'var(--sub)',
                                fontWeight: '600',
                              }}
                            >
                              {v.dl?.pt}
                            </span>
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              height: '10px',
                              marginTop: '5px',
                              borderRadius: '8px',
                              background: 'var(--soft)',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${v.dl?.crA}%`,
                                background: 'var(--ink)',
                              }}
                            />
                            <div
                              style={{
                                width: `${v.dl?.crB}%`,
                                background: v.dl?.crK,
                              }}
                            />
                          </div>
                          <div
                            style={{
                              fontSize: '13px',
                              lineHeight: '18px',
                              color: 'var(--wr)',
                              fontWeight: '650',
                            }}
                          >
                            {v.dl?.bad} {v.dl?.over}
                          </div>
                        </div>
                        {v.dl?.has ? (
                          <>
                            <div>
                              <div
                                style={{
                                  fontSize: '13px',
                                  lineHeight: '18px',
                                  color: 'var(--sub)',
                                  fontWeight: '650',
                                  marginBottom: '6px',
                                }}
                              >
                                방금 담은 것
                              </div>
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '6px',
                                }}
                              >
                                {v.dl?.added?.map((d, i0) => (
                                  <button
                                    key={i0}
                                    onClick={d?.go}
                                    aria-label={d?.aria}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '7px',
                                      minHeight: '44px',
                                      padding: '0 11px 0 15px',
                                      border: '1px solid var(--rt)',
                                      borderRadius: '99px',
                                      background: 'var(--rti)',
                                      fontSize: '14px',
                                      fontWeight: '700',
                                    }}
                                  >
                                    {d?.n}
                                    <svg
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.200"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                    >
                                      <path d="M6.500 6.500l11 11M17.500 6.500l-11 11" />
                                    </svg>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </>
                        ) : null}
                      </div>
                      <div
                        className="dft"
                        style={{
                          flex: 'none',
                          display: 'flex',
                          gap: '8px',
                          padding: '12px 20px 18px',
                        }}
                      >
                        <button
                          onClick={v.close}
                          style={{
                            flex: '1 0 auto',
                            minHeight: '50px',
                            padding: '0 18px',
                            border: '0',
                            borderRadius: '14px',
                            background: 'var(--soft)',
                            fontSize: '15px',
                            fontWeight: '700',
                          }}
                        >
                          {v.dl?.done}
                        </button>
                        {v.dl?.ok ? (
                          <>
                            <button
                              onClick={v.dl?.put}
                              style={{
                                flex: '2 1 160px',
                                minHeight: '50px',
                                padding: '0 12px',
                                border: '0',
                                borderRadius: '14px',
                                background: 'var(--rt)',
                                color: 'var(--on)',
                                fontSize: '16px',
                                fontWeight: '750',
                              }}
                            >
                              {v.dl?.ok}
                            </button>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : null}
        {v.pop?.on ? (
          <>
            <div
              onClick={v.pop?.bg}
              onKeyDown={v.pop?.key}
              style={{
                position: v.fix,
                inset: '0',
                zIndex: '60',
                display: 'grid',
                placeItems: 'center',
                padding: '12px',
                background: '#0B0F2299',
                gridTemplateRows: 'minmax(0, 1fr)',
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label={v.pop?.t}
                tabIndex={-1}
                ref={v.pop?.ref}
                style={{
                  width: '100%',
                  maxWidth: '520px',
                  maxHeight: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: '26px',
                  background: 'var(--sf)',
                  boxShadow: 'var(--sh)',
                  outline: 'none',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    flex: '1 1 auto',
                    minHeight: '0',
                    overflowY: 'auto',
                    padding: '24px 24px 0',
                  }}
                >
                  <div
                    style={{
                      fontSize: '14px',
                      lineHeight: '20px',
                      color: 'var(--rt)',
                      fontWeight: '700',
                    }}
                  >
                    {v.pop?.k}
                  </div>
                  <h2
                    style={{
                      margin: '3px 0 0',
                      fontSize: '24px',
                      lineHeight: '33px',
                      fontWeight: '800',
                      letterSpacing: '-0.03em',
                    }}
                  >
                    {v.pop?.t}
                  </h2>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: '15px',
                      lineHeight: '23px',
                      color: 'var(--sub)',
                    }}
                  >
                    {v.pop?.d}
                  </p>
                  {v.pop?.fit ? (
                    <p
                      style={{
                        margin: '2px 0 0',
                        fontSize: '14px',
                        lineHeight: '21px',
                        color: 'var(--ink)',
                        fontWeight: 600,
                      }}
                    >
                      {v.pop.fit}
                    </p>
                  ) : null}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: '10px',
                      marginTop: '12px',
                      padding: '8px 14px 9px',
                      borderRadius: '18px',
                      background: 'var(--pn)',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        minWidth: '0',
                      }}
                    >
                      <svg
                        viewBox="-285 -222 570 466"
                        style={{
                          display: 'block',
                          width: '100%',
                          maxWidth: v.pop?.small,
                          margin: '0 auto',
                        }}
                        aria-hidden="true"
                      >
                        <g>
                          <image
                            href={v.pop?.my?.hi}
                            x="0"
                            y="-6"
                            width="232"
                            height="246"
                            preserveAspectRatio="none"
                          />
                          <path
                            d={v.pop?.my?.hd}
                            fill="none"
                            stroke={v.pop?.my?.ln}
                            strokeWidth={v.pop?.my?.sw}
                            strokeLinejoin="round"
                          />
                          <image
                            href={v.pop?.my?.fi}
                            x="0"
                            y="-214"
                            width="280"
                            height="236"
                            preserveAspectRatio="none"
                          />
                          <path
                            d={v.pop?.my?.fd}
                            fill="none"
                            stroke={v.pop?.my?.ln}
                            strokeWidth={v.pop?.my?.sw}
                            strokeLinejoin="round"
                          />
                        </g>
                        <g transform="scale(-1 1)">
                          <image
                            href={v.pop?.my?.hi}
                            x="0"
                            y="-6"
                            width="232"
                            height="246"
                            preserveAspectRatio="none"
                          />
                          <path
                            d={v.pop?.my?.hd}
                            fill="none"
                            stroke={v.pop?.my?.ln}
                            strokeWidth={v.pop?.my?.sw}
                            strokeLinejoin="round"
                          />
                          <image
                            href={v.pop?.my?.fi}
                            x="0"
                            y="-214"
                            width="280"
                            height="236"
                            preserveAspectRatio="none"
                          />
                          <path
                            d={v.pop?.my?.fd}
                            fill="none"
                            stroke={v.pop?.my?.ln}
                            strokeWidth={v.pop?.my?.sw}
                            strokeLinejoin="round"
                          />
                        </g>
                        <path d={v.body} fill="var(--ink)" stroke="var(--ink)" strokeWidth={v.pop?.my?.bs} />
                        <path
                          d={v.ant}
                          fill="none"
                          stroke="var(--ink)"
                          strokeWidth="2.600"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div
                        style={{
                          fontSize: '15px',
                          lineHeight: '22px',
                          fontWeight: '700',
                        }}
                      >
                        내 나비
                      </div>
                    </div>
                    <div
                      style={{
                        minWidth: '0',
                      }}
                    >
                      <svg
                        viewBox="-285 -222 570 466"
                        style={{
                          display: 'block',
                          width: '100%',
                          maxWidth: v.pop?.small,
                          margin: '0 auto',
                        }}
                        aria-hidden="true"
                      >
                        <g>
                          <image
                            href={v.pop?.jb?.hi}
                            x="0"
                            y="-6"
                            width="232"
                            height="246"
                            preserveAspectRatio="none"
                          />
                          <path
                            d={v.pop?.jb?.hd}
                            fill="none"
                            stroke={v.pop?.jb?.ln}
                            strokeWidth={v.pop?.jb?.sw}
                            strokeLinejoin="round"
                          />
                          <image
                            href={v.pop?.jb?.fi}
                            x="0"
                            y="-214"
                            width="280"
                            height="236"
                            preserveAspectRatio="none"
                          />
                          <path
                            d={v.pop?.jb?.fd}
                            fill="none"
                            stroke={v.pop?.jb?.ln}
                            strokeWidth={v.pop?.jb?.sw}
                            strokeLinejoin="round"
                          />
                        </g>
                        <g transform="scale(-1 1)">
                          <image
                            href={v.pop?.jb?.hi}
                            x="0"
                            y="-6"
                            width="232"
                            height="246"
                            preserveAspectRatio="none"
                          />
                          <path
                            d={v.pop?.jb?.hd}
                            fill="none"
                            stroke={v.pop?.jb?.ln}
                            strokeWidth={v.pop?.jb?.sw}
                            strokeLinejoin="round"
                          />
                          <image
                            href={v.pop?.jb?.fi}
                            x="0"
                            y="-214"
                            width="280"
                            height="236"
                            preserveAspectRatio="none"
                          />
                          <path
                            d={v.pop?.jb?.fd}
                            fill="none"
                            stroke={v.pop?.jb?.ln}
                            strokeWidth={v.pop?.jb?.sw}
                            strokeLinejoin="round"
                          />
                        </g>
                        <path d={v.body} fill="var(--ink)" stroke="var(--ink)" strokeWidth={v.pop?.jb?.bs} />
                        <path
                          d={v.ant}
                          fill="none"
                          stroke="var(--ink)"
                          strokeWidth="2.600"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div
                        style={{
                          fontSize: '15px',
                          lineHeight: '22px',
                          fontWeight: '700',
                        }}
                      >
                        {v.pop?.n}
                      </div>
                    </div>
                  </div>
                  {v.pop?.ov?.hasOld ? (
                    <>
                      <h3
                        style={{
                          margin: '16px 0 4px',
                          fontSize: '16px',
                          lineHeight: '24px',
                          fontWeight: '800',
                        }}
                      >
                        두 직업이 같이 하는 일
                      </h3>
                      {v.pop?.ov?.none ? (
                        <>
                          <p
                            className="sm"
                            style={{
                              margin: '0',
                            }}
                          >
                            겹치는 일이 없어요
                          </p>
                        </>
                      ) : null}
                      <div
                        className="fx"
                        style={{
                          gap: '7px',
                          marginTop: '6px',
                        }}
                      >
                        {v.pop?.ov?.same?.map((t, i0) => (
                          <span
                            key={i0}
                            className="cp"
                            style={{
                              flex: 'none',
                              background: t?.bg,
                              color: t?.k,
                            }}
                          >
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.200"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                              style={{
                                flex: 'none',
                              }}
                            >
                              <path d={t?.p} />
                            </svg>
                            {t?.n}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : null}
                  <h3
                    style={{
                      margin: '16px 0 4px',
                      fontSize: '16px',
                      lineHeight: '24px',
                      fontWeight: '800',
                    }}
                  >
                    이미 경험한 일
                  </h3>
                  {v.pop?.ov?.noKeep ? (
                    <>
                      <p
                        className="sm"
                        style={{
                          margin: '0',
                        }}
                      >
                        아직 없어요
                      </p>
                    </>
                  ) : null}
                  {v.pop?.ov?.keep?.map((t, i0) => (
                    <div key={i0} className="ovr">
                      <span
                        className="cp"
                        style={{
                          flex: 'none',
                          background: t?.bg,
                          color: t?.k,
                        }}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.200"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          style={{
                            flex: 'none',
                          }}
                        >
                          <path d={t?.p} />
                        </svg>
                        {t?.n}
                      </span>
                      <span>{t?.s}</span>
                    </div>
                  ))}
                  <h3
                    style={{
                      margin: '16px 0 4px',
                      fontSize: '16px',
                      lineHeight: '24px',
                      fontWeight: '800',
                    }}
                  >
                    새로 해 볼 일
                  </h3>
                  {v.pop?.ov?.noNeo ? (
                    <>
                      <p
                        className="sm"
                        style={{
                          margin: '0',
                        }}
                      >
                        없어요. 하는 일을 모두 경험했어요
                      </p>
                    </>
                  ) : null}
                  {v.pop?.ov?.neo?.map((t, i0) => (
                    <div key={i0} className="ovr">
                      <span
                        className="cp"
                        style={{
                          flex: 'none',
                          background: t?.bg,
                          color: t?.k,
                        }}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.200"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          style={{
                            flex: 'none',
                          }}
                        >
                          <path d={t?.p} />
                        </svg>
                        {t?.n}
                      </span>
                      <span>{t?.s}</span>
                    </div>
                  ))}
                  <p
                    style={{
                      margin: '10px 0 0',
                      fontSize: '14px',
                      lineHeight: '21px',
                      color: 'var(--sub)',
                    }}
                  >
                    {v.pop?.note}
                  </p>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: '14px',
                      lineHeight: '21px',
                      color: 'var(--sub)',
                    }}
                  >
                    {'이어지는 트랙: '}
                    <b
                      style={{
                        color: 'var(--ink)',
                      }}
                    >
                      {v.pop?.trs}
                    </b>
                  </p>
                </div>
                <div
                  style={{
                    flex: 'none',
                    display: 'flex',
                    gap: '8px',
                    padding: '14px 24px 20px',
                  }}
                >
                  <button
                    onClick={v.pop?.no}
                    style={{
                      flex: '1 0 auto',
                      minHeight: '52px',
                      padding: '0 22px',
                      border: '0',
                      borderRadius: '15px',
                      background: 'var(--soft)',
                      fontSize: '16px',
                      fontWeight: '700',
                    }}
                  >
                    닫기
                  </button>
                  <button
                    onClick={v.pop?.go}
                    style={{
                      flex: '3 1 200px',
                      minHeight: '52px',
                      padding: '0 16px',
                      border: '0',
                      borderRadius: '15px',
                      background: 'var(--rt)',
                      color: 'var(--on)',
                      fontSize: '16px',
                      fontWeight: '750',
                    }}
                  >
                    {v.pop?.ok}
                  </button>
                </div>
                {v.pop?.cmp ? (
                  <button
                    className="bt"
                    onClick={v.pop?.cmpGo}
                    style={{
                      flex: 'none',
                      margin: '-8px 24px 16px',
                      minHeight: '48px',
                    }}
                  >
                    {v.pop?.cmp}
                  </button>
                ) : null}
                {v.pop?.add ? (
                  <>
                    <button
                      className="gh"
                      onClick={v.pop?.addGo}
                      style={{
                        margin: '-12px 24px 14px',
                        color: 'var(--rt)',
                      }}
                    >
                      {'목적지로 정하고 '}
                      {v.pop?.add}
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
        {v.shape?.on ? (
          <>
            <div
              onClick={v.shape?.bg}
              onKeyDown={v.shape?.key}
              style={{
                position: v.fix,
                inset: '0',
                zIndex: '60',
                display: 'grid',
                placeItems: 'center',
                padding: '12px',
                background: '#0B0F2299',
                gridTemplateRows: 'minmax(0, 1fr)',
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="날개 모양 고르기"
                tabIndex={-1}
                ref={v.shape?.ref}
                style={{
                  width: '100%',
                  maxWidth: '620px',
                  maxHeight: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: '26px',
                  background: 'var(--sf)',
                  boxShadow: 'var(--sh)',
                  outline: 'none',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    flex: '1 1 auto',
                    minHeight: '0',
                    overflowY: 'auto',
                    padding: '24px 24px 4px',
                  }}
                >
                  <h2
                    style={{
                      margin: '0',
                      fontSize: '24px',
                      lineHeight: '33px',
                      fontWeight: '800',
                      letterSpacing: '-0.03em',
                    }}
                  >
                    어떤 날개가 마음에 드나요?
                  </h2>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: '15px',
                      lineHeight: '23px',
                      color: 'var(--sub)',
                    }}
                  >
                    모양은 취향대로 고르세요. 색과 무늬는 내 경험 그대로예요
                  </p>
                  <div
                    className="shg"
                    role="group"
                    aria-label="날개 모양"
                    style={{
                      display: 'grid',
                      gap: '10px',
                      marginTop: '16px',
                    }}
                  >
                    {v.shape?.l?.map((f, i0) => (
                      <button
                        key={i0}
                        onClick={f?.go}
                        aria-pressed={f?.on}
                        style={{
                          minWidth: '0',
                          padding: '10px 10px 11px',
                          border: `2px solid ${f?.bd}`,
                          borderRadius: '18px',
                          background: f?.bg,
                          color: f?.fg,
                          fontSize: '15px',
                          lineHeight: '21px',
                          fontWeight: '700',
                        }}
                      >
                        <svg
                          viewBox="-285 -228 570 474"
                          style={{
                            display: 'block',
                            width: '100%',
                            marginBottom: '4px',
                          }}
                          aria-hidden="true"
                        >
                          <g>
                            <image
                              href={f?.b?.hi}
                              x="0"
                              y="-6"
                              width="232"
                              height="246"
                              preserveAspectRatio="none"
                            />
                            <path
                              d={f?.b?.hd}
                              fill="none"
                              stroke={f?.b?.ln}
                              strokeWidth={f?.b?.sw}
                              strokeLinejoin="round"
                            />
                            <image
                              href={f?.b?.fi}
                              x="0"
                              y="-214"
                              width="280"
                              height="236"
                              preserveAspectRatio="none"
                            />
                            <path
                              d={f?.b?.fd}
                              fill="none"
                              stroke={f?.b?.ln}
                              strokeWidth={f?.b?.sw}
                              strokeLinejoin="round"
                            />
                          </g>
                          <g transform="scale(-1 1)">
                            <image
                              href={f?.b?.hi}
                              x="0"
                              y="-6"
                              width="232"
                              height="246"
                              preserveAspectRatio="none"
                            />
                            <path
                              d={f?.b?.hd}
                              fill="none"
                              stroke={f?.b?.ln}
                              strokeWidth={f?.b?.sw}
                              strokeLinejoin="round"
                            />
                            <image
                              href={f?.b?.fi}
                              x="0"
                              y="-214"
                              width="280"
                              height="236"
                              preserveAspectRatio="none"
                            />
                            <path
                              d={f?.b?.fd}
                              fill="none"
                              stroke={f?.b?.ln}
                              strokeWidth={f?.b?.sw}
                              strokeLinejoin="round"
                            />
                          </g>
                          <path d={v.body} fill="var(--ink)" stroke="var(--ink)" strokeWidth={f?.b?.bs} />
                          <path
                            d={v.ant}
                            fill="none"
                            stroke="var(--ink)"
                            strokeWidth="2.600"
                            strokeLinecap="round"
                          />
                        </svg>
                        {f?.n}
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  style={{
                    flex: 'none',
                    padding: '14px 24px 20px',
                  }}
                >
                  <button
                    onClick={v.shape?.no}
                    style={{
                      width: '100%',
                      minHeight: '52px',
                      border: '0',
                      borderRadius: '15px',
                      background: 'var(--rt)',
                      color: 'var(--on)',
                      fontSize: '16px',
                      fontWeight: '750',
                    }}
                  >
                    이 모양으로 할게요
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : null}
        {v.kit?.on ? (
          <>
            <div
              onClick={v.kit?.bg}
              onKeyDown={v.kit?.key}
              className="kb"
              style={{
                position: v.fix,
                inset: '0',
                zIndex: '60',
                display: 'flex',
                justifyContent: 'flex-end',
                background: '#0B0F2299',
              }}
            >
              <div
                className="kp"
                role="dialog"
                aria-modal="true"
                aria-label="지금 가는 길"
                tabIndex={-1}
                ref={v.kit?.ref}
                style={{
                  width: '100%',
                  maxWidth: '480px',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'var(--sf)',
                  boxShadow: 'var(--sh)',
                  outline: 'none',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    flex: 'none',
                    padding: '20px 24px 14px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: '14px',
                          lineHeight: '20px',
                          color: 'var(--rt)',
                          fontWeight: '700',
                        }}
                      >
                        {v.kit?.isAl ? '지금 가는 길' : v.hasGoal ? '목적지' : '둘러보기'}
                      </div>
                      <h2
                        style={{
                          margin: '2px 0 0',
                          fontSize: '24px',
                          lineHeight: '33px',
                          fontWeight: '800',
                          letterSpacing: '-0.03em',
                        }}
                      >
                        {v.kit?.t}
                      </h2>
                    </div>
                    <button
                      onClick={v.kit?.no}
                      aria-label="닫기"
                      style={{
                        flex: 'none',
                        display: 'grid',
                        placeItems: 'center',
                        width: '44px',
                        height: '44px',
                        border: '0',
                        borderRadius: '12px',
                        background: 'var(--soft)',
                      }}
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.200"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  </div>
                  <div
                    role="group"
                    aria-label="준비 순서, 자격증, 참고 사이트 나눠 보기"
                    style={{
                      display: v.kit?.cols ? 'grid' : 'none',
                      gridTemplateColumns: `repeat(${v.kit?.cols}, minmax(0, 1fr))`,
                      gap: '4px',
                      marginTop: '14px',
                      padding: '4px',
                      borderRadius: '14px',
                      background: 'var(--soft)',
                    }}
                  >
                    {v.kit?.tabs?.map((b, i0) => (
                      <button
                        key={i0}
                        onClick={b?.go}
                        aria-pressed={b?.on}
                        style={{
                          minHeight: '44px',
                          padding: '0 6px',
                          border: '0',
                          borderRadius: '11px',
                          background: b?.bg,
                          color: b?.fg,
                          fontSize: '15px',
                          fontWeight: '700',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {b?.n}
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  style={{
                    flex: '1 1 auto',
                    minHeight: '0',
                    overflowY: 'auto',
                    padding: '6px 24px 28px',
                  }}
                >
                  {v.kit?.isAl ? (
                    <>
                      {v.kit?.alT ? (
                        <>
                          <h3
                            className="h2"
                            style={{
                              fontSize: '17px',
                              lineHeight: '25px',
                              marginBottom: '10px',
                            }}
                          >
                            {v.kit?.alT}
                          </h3>
                        </>
                      ) : null}
                      <div
                        style={{
                          display: 'grid',
                          gap: '10px',
                        }}
                      >
                        {v.kit?.al?.map((a, i0) => (
                          <div
                            key={i0}
                            className="al"
                            style={{
                              background: a?.bg,
                              borderColor: a?.bd,
                            }}
                          >
                            <span
                              style={{
                                color: a?.c,
                                display: 'flex',
                                marginTop: '2px',
                              }}
                            >
                              <svg
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                style={{
                                  flex: 'none',
                                }}
                              >
                                <path d={a?.p} />
                              </svg>
                            </span>
                            <div
                              style={{
                                flex: '1 1 220px',
                                minWidth: '0',
                              }}
                            >
                              <div
                                style={{
                                  fontSize: '13px',
                                  lineHeight: '19px',
                                  color: a?.c,
                                  fontWeight: '700',
                                }}
                              >
                                {a?.lv}
                              </div>
                              <div
                                style={{
                                  fontSize: '17px',
                                  lineHeight: '25px',
                                  fontWeight: '750',
                                }}
                              >
                                {a?.t}
                              </div>
                              <div className="sm">{a?.d}</div>
                            </div>
                            <div
                              className="fx"
                              style={{
                                flex: '1 0 100%',
                                justifyContent: 'flex-end',
                              }}
                            >
                              <button onClick={a?.ok} aria-label={a?.okL} className="gh">
                                확인했어요
                              </button>
                              <button onClick={a?.go} className="bt">
                                {a?.a}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      {v.kit?.done ? (
                        <>
                          <button
                            onClick={v.kit?.undo}
                            className="gh"
                            style={{
                              marginTop: '8px',
                            }}
                          >
                            {v.kit?.done}
                          </button>
                        </>
                      ) : null}
                    </>
                  ) : null}
                  {v.kit?.isPrep ? (
                    <>
                      <h3
                        style={{
                          margin: '0',
                          fontSize: '17px',
                          lineHeight: '25px',
                          fontWeight: '800',
                          letterSpacing: '-0.02em',
                        }}
                      >
                        준비 순서
                      </h3>
                      <div
                        style={{
                          marginTop: '2px',
                        }}
                      >
                        {v.kit?.prep?.map((q, i0) => (
                          <div key={i0} className="pst">
                            <b
                              style={{
                                color: 'var(--rt)',
                              }}
                            >
                              {q?.k}
                            </b>
                            <span>{q?.v}</span>
                          </div>
                        ))}
                      </div>
                      <h3
                        style={{
                          margin: '26px 0 0',
                          fontSize: '17px',
                          lineHeight: '25px',
                          fontWeight: '800',
                          letterSpacing: '-0.02em',
                        }}
                      >
                        이어지는 트랙
                      </h3>
                      <div
                        style={{
                          marginTop: '2px',
                        }}
                      >
                        {v.kit?.trs?.map((q, i0) => (
                          <div
                            key={i0}
                            className="rw"
                            style={{
                              minHeight: '60px',
                            }}
                          >
                            <span className="gr">
                              <b>{q?.n}</b>
                              <span className="sm">{q?.c}</span>
                            </span>
                            {q?.my ? (
                              <>
                                <span
                                  className="cp"
                                  style={{
                                    background: 'var(--rti)',
                                    color: 'var(--rt)',
                                  }}
                                >
                                  {q?.my}
                                </span>
                              </>
                            ) : null}
                            {q?.a ? (
                              <>
                                <button className="bt" onClick={q?.go} aria-label={q?.aria}>
                                  {q?.a}
                                </button>
                              </>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {v.kit?.isCert ? (
                    <>
                      <h3
                        style={{
                          margin: '0 0 4px',
                          fontSize: '17px',
                          lineHeight: '25px',
                          fontWeight: '800',
                          letterSpacing: '-0.02em',
                        }}
                      >
                        자격증
                      </h3>
                      <p
                        style={{
                          margin: '0 0 12px',
                          fontSize: '15px',
                          lineHeight: '23px',
                          color: 'var(--sub)',
                        }}
                      >
                        {v.kit?.ct}
                      </p>
                      <div
                        style={{
                          display: 'grid',
                          gap: '9px',
                        }}
                      >
                        {v.kit?.certs?.map((c, i0) => (
                          <div
                            key={i0}
                            style={{
                              padding: '15px 16px 6px',
                              border: '1px solid var(--ln)',
                              borderRadius: '16px',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '8px',
                              }}
                            >
                              <b
                                style={{
                                  fontSize: '16px',
                                  lineHeight: '24px',
                                  fontWeight: '750',
                                }}
                              >
                                {c?.n}
                              </b>
                              {c?.m ? (
                                <>
                                  <span
                                    style={{
                                      flex: 'none',
                                      padding: '3px 11px',
                                      borderRadius: '99px',
                                      background: 'var(--wrt)',
                                      color: 'var(--wr)',
                                      fontSize: '13px',
                                      lineHeight: '20px',
                                      fontWeight: '700',
                                    }}
                                  >
                                    {c?.m}
                                  </span>
                                </>
                              ) : null}
                            </div>
                            <div
                              style={{
                                fontSize: '14px',
                                lineHeight: '21px',
                                color: 'var(--sub)',
                              }}
                            >
                              {c?.d}
                            </div>
                            {c?.x ? (
                              <>
                                <div
                                  style={{
                                    marginTop: '9px',
                                    padding: '10px 13px',
                                    borderRadius: '12px',
                                    background: 'var(--pn)',
                                    fontSize: '14px',
                                    lineHeight: '21px',
                                  }}
                                >
                                  {c?.x}
                                </div>
                              </>
                            ) : null}
                            <a
                              href={c?.u}
                              target="_blank"
                              rel="noopener"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                minHeight: '44px',
                                color: 'var(--rt)',
                                fontSize: '14px',
                                fontWeight: '700',
                                textDecoration: 'none',
                              }}
                            >
                              {c?.o}
                            </a>
                          </div>
                        ))}
                      </div>
                      {v.kit?.none ? (
                        <>
                          <div
                            style={{
                              padding: '18px',
                              borderRadius: '16px',
                              background: 'var(--pn)',
                              fontSize: '15px',
                              lineHeight: '23px',
                            }}
                          >
                            정해진 자격증이 없는 직업이에요. 직접 만든 결과물을 모아 두면 좋아요
                          </div>
                        </>
                      ) : null}
                      <p
                        style={{
                          margin: '14px 0 0',
                          fontSize: '14px',
                          lineHeight: '21px',
                          color: 'var(--sub)',
                        }}
                      >
                        시험 일정과 조건은 바뀔 수 있으니 기관에서 꼭 확인하세요
                      </p>
                    </>
                  ) : null}
                  {v.kit?.isSite ? (
                    <>
                      <h3
                        style={{
                          margin: '0',
                          fontSize: '17px',
                          lineHeight: '25px',
                          fontWeight: '800',
                          letterSpacing: '-0.02em',
                        }}
                      >
                        참고 사이트
                      </h3>
                      <div
                        style={{
                          display: 'grid',
                          gap: '7px',
                          marginTop: '10px',
                        }}
                      >
                        {v.kit?.sites?.map((u, i0) => (
                          <a
                            key={i0}
                            href={u?.u}
                            target="_blank"
                            rel="noopener"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              minHeight: '62px',
                              padding: '9px 15px',
                              border: '1px solid var(--ln)',
                              borderRadius: '14px',
                              background: 'var(--sf)',
                              color: 'var(--ink)',
                              textDecoration: 'none',
                            }}
                          >
                            <span
                              style={{
                                flex: '1',
                                minWidth: '0',
                              }}
                            >
                              <b
                                style={{
                                  display: 'block',
                                  fontSize: '15px',
                                  lineHeight: '22px',
                                  fontWeight: '750',
                                }}
                              >
                                {u?.n}
                              </b>
                              <span
                                style={{
                                  fontSize: '14px',
                                  lineHeight: '20px',
                                  color: 'var(--sub)',
                                }}
                              >
                                {u?.d}
                              </span>
                            </span>
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="var(--sub)"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                              style={{
                                flex: 'none',
                              }}
                            >
                              <path d="M9 5h10v10M19 5L6 18" />
                            </svg>
                          </a>
                        ))}
                      </div>
                      <h3
                        style={{
                          margin: '0',
                          fontSize: '17px',
                          lineHeight: '25px',
                          fontWeight: '800',
                          letterSpacing: '-0.02em',
                          marginTop: '26px',
                        }}
                      >
                        알아 두면 좋은 학교 제도
                      </h3>
                      <div
                        style={{
                          marginTop: '4px',
                        }}
                      >
                        {v.kit?.rules?.map((u, i0) => (
                          <div
                            key={i0}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '11px 0',
                              borderBottom: '1px solid var(--ln)',
                            }}
                          >
                            <span
                              style={{
                                flex: '1',
                                minWidth: '0',
                              }}
                            >
                              <b
                                style={{
                                  display: 'block',
                                  fontSize: '15px',
                                  lineHeight: '22px',
                                  fontWeight: '750',
                                }}
                              >
                                {u?.n}
                              </b>
                              <span
                                style={{
                                  fontSize: '14px',
                                  lineHeight: '20px',
                                  color: 'var(--sub)',
                                }}
                              >
                                {u?.d}
                              </span>
                            </span>
                            {u?.a ? (
                              <>
                                <button className="bt" onClick={u?.go} aria-label={u?.al}>
                                  {u?.a}
                                </button>
                              </>
                            ) : null}
                            {u?.on ? (
                              <>
                                <span
                                  className="sm"
                                  style={{
                                    color: 'var(--rt)',
                                    fontWeight: '700',
                                  }}
                                >
                                  {u?.on}
                                </span>
                              </>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          </>
        ) : null}
        {v.app9.state.didO ? <DidBox app={v.app9} fix={v.fix} /> : null}
        {v.app9.state.cgO !== null && v.app9.state.cgO !== undefined ? <CourseBox app={v.app9} fix={v.fix} /> : null}
        {v.app9.state.fyO ? <FirstBox app={v.app9} fix={v.fix} /> : null}
        {v.app9.state.bkO ? <BackBox app={v.app9} fix={v.fix} /> : null}
        {v.app9.state.camO ? <CampusBox app={v.app9} fix={v.fix} /> : null}
        {v.fn?.on ? <GradeBox app={v.app9} fn={v.fn} fix={v.fix} /> : null}
        {v.app9.state.prf ? <ProfBox app={v.app9} fix={v.fix} /> : null}
        {v.rv?.on ? (
          <>
            <div
              onClick={v.rv?.bg}
              onKeyDown={v.rv?.key}
              style={{
                position: v.fix,
                inset: '0',
                zIndex: '60',
                display: 'grid',
                placeItems: 'center',
                gridTemplateRows: 'minmax(0, 1fr)',
                padding: '12px',
                background: '#0B0F2299',
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="수업방"
                tabIndex={-1}
                ref={v.rv?.ref}
                style={{
                  width: 'min(520px, 100%)',
                  maxHeight: 'min(680px, 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: '24px',
                  background: 'var(--sf)',
                  color: 'var(--ink)',
                  boxShadow: 'var(--sh)',
                }}
              >
                <div
                  style={{
                    flex: 'none',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                    padding: '20px 24px 12px',
                    borderBottom: '1px solid var(--ln)',
                  }}
                >
                  <div
                    style={{
                      flex: '1',
                      minWidth: '0',
                    }}
                  >
                    <h2
                      className="h2"
                      style={{
                        fontSize: '21px',
                      }}
                    >
                      {v.rv?.n}
                      {' 수업방'}
                    </h2>
                    <p
                      className="sm"
                      style={{
                        margin: '2px 0 0',
                      }}
                    >
                      {v.rv?.s}
                    </p>
                  </div>
                  {v.rv?.inn ? (
                    <>
                      <button className="gh" onClick={v.rv?.leave}>
                        나가기
                      </button>
                    </>
                  ) : null}
                  <button
                    onClick={v.rv?.no}
                    aria-label="닫기"
                    style={{
                      flex: 'none',
                      display: 'grid',
                      placeItems: 'center',
                      width: '44px',
                      height: '44px',
                      padding: '0',
                      border: '0',
                      borderRadius: '12px',
                      background: 'var(--soft)',
                    }}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.300"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                {v.rv?.out ? (
                  <>
                    <div
                      style={{
                        padding: '20px 24px 24px',
                      }}
                    >
                      <div className="pst">
                        <b>누구와</b>
                        <span>이번 학기에 같은 수업을 듣는 학생</span>
                      </div>
                      <div className="pst">
                        <b>무엇을</b>
                        <span>과제, 발표 조, 수업 정리를 함께 나눠요</span>
                      </div>
                      <div className="pst">
                        <b>이름</b>
                        <span>별명만 보여요. 대화는 들어온 사람만 볼 수 있어요</span>
                      </div>
                      <button
                        className="bp"
                        onClick={v.rv?.jGo}
                        style={{
                          width: '100%',
                          minHeight: '50px',
                          marginTop: '18px',
                          fontSize: '16px',
                        }}
                      >
                        {v.rv?.join}
                      </button>
                    </div>
                  </>
                ) : null}
                {v.rv?.inn ? (
                  <>
                    <div
                      ref={v.rv?.box}
                      role="log"
                      aria-label="대화"
                      style={{
                        flex: '1 1 auto',
                        minHeight: '210px',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        padding: '16px 24px',
                      }}
                    >
                      {v.rv?.none ? (
                        <>
                          <p
                            className="sm"
                            style={{
                              margin: 'auto',
                              textAlign: 'center',
                            }}
                          >
                            아직 대화가 없어요. 먼저 인사해 보세요
                          </p>
                        </>
                      ) : null}
                      {v.rv?.l?.map((q, i0) => (
                        <div
                          key={i0}
                          className="msg"
                          style={{
                            alignSelf: q?.al,
                          }}
                        >
                          {q?.w ? (
                            <>
                              <b
                                style={{
                                  fontSize: '14px',
                                  lineHeight: '20px',
                                }}
                              >
                                {q?.w}
                              </b>
                            </>
                          ) : null}
                          <p
                            style={{
                              background: q?.bg,
                              color: q?.fg,
                            }}
                          >
                            {q?.t}
                          </p>
                          <span
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              justifyContent: q?.al,
                              fontSize: '13px',
                              lineHeight: '18px',
                              color: 'var(--sub)',
                            }}
                          >
                            {q?.d}
                            {q?.rp ? (
                              <>
                                <button
                                  onClick={q?.go}
                                  aria-label={q?.aria}
                                  style={{
                                    minWidth: '44px',
                                    minHeight: '44px',
                                    margin: '-13px 0',
                                    padding: '0',
                                    border: '0',
                                    background: 'none',
                                    color: 'var(--sub)',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                  }}
                                >
                                  신고
                                </button>
                              </>
                            ) : null}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div
                      style={{
                        flex: 'none',
                        padding: '12px 24px 18px',
                        borderTop: '1px solid var(--ln)',
                      }}
                    >
                      <div
                        className="rowx"
                        style={{
                          display: 'flex',
                          gap: '6px',
                          overflowX: 'auto',
                        }}
                      >
                        {v.rv?.qs?.map((q, i0) => (
                          <button
                            key={i0}
                            onClick={q?.go}
                            style={{
                              flex: 'none',
                              minHeight: '44px',
                              marginBottom: '10px',
                              padding: '0 14px',
                              border: '0',
                              borderRadius: '99px',
                              background: 'var(--soft)',
                              fontSize: '14px',
                              fontWeight: '650',
                            }}
                          >
                            {q?.n}
                          </button>
                        ))}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                        }}
                      >
                        <input
                          className="ip"
                          value={v.rv?.v}
                          onInput={v.rv?.set}
                          onKeyDown={v.rv?.ent}
                          aria-label="메시지 쓰기"
                          placeholder="메시지 쓰기"
                          style={{
                            flex: '1',
                            minWidth: '0',
                          }}
                        />
                        <button
                          className="bp"
                          onClick={v.rv?.send}
                          disabled={v.rv?.off}
                          style={{
                            flex: 'none',
                            minHeight: '46px',
                          }}
                        >
                          보내기
                        </button>
                      </div>
                      <p
                        className="sm"
                        style={{
                          margin: '8px 0 0',
                          fontSize: '13px',
                        }}
                      >
                        시험 문제나 답은 올리지 않아요. 연락처는 조심해서 나눠요
                      </p>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
        {v.lw?.on ? (
          <>
            <div
              onClick={v.lw?.bg}
              onKeyDown={v.lw?.key}
              style={{
                position: v.fix,
                inset: '0',
                zIndex: '60',
                display: 'grid',
                placeItems: 'center',
                padding: '12px',
                background: '#0B0F2299',
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="휴학 넣기"
                tabIndex={-1}
                ref={v.lw?.ref}
                style={{
                  width: 'min(520px, 100%)',
                  maxHeight: '100%',
                  overflowY: 'auto',
                  padding: '22px 24px',
                  borderRadius: '24px',
                  background: 'var(--sf)',
                  color: 'var(--ink)',
                  boxShadow: 'var(--sh)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <h2
                    className="h2"
                    style={{
                      fontSize: '22px',
                    }}
                  >
                    휴학 넣기
                  </h2>
                  <button
                    onClick={v.lw?.no}
                    aria-label="닫기"
                    style={{
                      display: 'grid',
                      placeItems: 'center',
                      width: '44px',
                      height: '44px',
                      padding: '0',
                      border: '0',
                      borderRadius: '12px',
                      background: 'var(--soft)',
                    }}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.300"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{
                        flex: 'none',
                      }}
                    >
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <b
                  style={{
                    display: 'block',
                    margin: '12px 0 8px',
                  }}
                >
                  언제 쉬나요?
                </b>
                <div className="fx" role="group" aria-label="휴학할 학기">
                  {v.lw?.at?.map((q, i0) => (
                    <button
                      key={i0}
                      className="pl"
                      onClick={q?.go}
                      aria-pressed={q?.on}
                      style={{
                        background: q?.bg,
                        color: q?.fg,
                        borderColor: q?.bd,
                      }}
                    >
                      {q?.n}
                    </button>
                  ))}
                </div>
                <b
                  style={{
                    display: 'block',
                    margin: '18px 0 8px',
                  }}
                >
                  얼마나 쉬나요?
                </b>
                <div className="fx" role="group" aria-label="휴학 기간">
                  {v.lw?.len?.map((q, i0) => (
                    <button
                      key={i0}
                      className="pl"
                      onClick={q?.go}
                      aria-pressed={q?.on}
                      style={{
                        background: q?.bg,
                        color: q?.fg,
                        borderColor: q?.bd,
                      }}
                    >
                      {q?.n}
                    </button>
                  ))}
                </div>
                <div
                  className="nt"
                  style={{
                    marginTop: '18px',
                    display: 'grid',
                    gap: '6px',
                  }}
                >
                  {v.lw?.chg?.map((q, i0) => (
                    <div
                      key={i0}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '92px minmax(0, 1fr)',
                        gap: '8px',
                      }}
                    >
                      <span className="sm">{q?.k}</span>
                      <span>
                        {q?.a} <span aria-label="에서">→</span>{' '}
                        <b
                          style={{
                            color: 'var(--rt)',
                          }}
                        >
                          {q?.b}
                        </b>
                      </span>
                    </div>
                  ))}
                </div>
                {v.lw?.warn ? (
                  <>
                    <p
                      style={{
                        margin: '10px 0 0',
                        padding: '12px 16px',
                        borderRadius: '14px',
                        background: 'var(--wrt)',
                        color: 'var(--wr)',
                        fontSize: '15px',
                        lineHeight: '23px',
                        fontWeight: '600',
                      }}
                    >
                      {v.lw?.warn}
                    </p>
                  </>
                ) : null}
                <button
                  className="bp"
                  onClick={v.lw?.go}
                  disabled={v.lw?.off}
                  style={{
                    width: '100%',
                    minHeight: '50px',
                    marginTop: '16px',
                    fontSize: '16px',
                  }}
                >
                  {v.lw?.ok}
                </button>
              </div>
            </div>
          </>
        ) : null}
        {v.tv?.on ? (
          <>
            <div
              onClick={v.tv?.bg}
              onKeyDown={v.tv?.key}
              style={{
                position: v.fix,
                inset: '0',
                zIndex: '60',
                display: 'grid',
                placeItems: 'center',
                padding: '12px',
                background: '#0B0F2299',
                gridTemplateRows: 'minmax(0, 1fr)',
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label={v.tv?.t}
                tabIndex={-1}
                ref={v.tv?.ref}
                style={{
                  width: '100%',
                  maxWidth: '760px',
                  maxHeight: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: '26px',
                  background: 'var(--sf)',
                  boxShadow: 'var(--sh)',
                  outline: 'none',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    flex: 'none',
                    padding: '20px 24px 12px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <h2
                        style={{
                          margin: '0',
                          fontSize: '24px',
                          lineHeight: '33px',
                          fontWeight: '800',
                          letterSpacing: '-0.03em',
                        }}
                      >
                        {v.tv?.t}
                      </h2>
                      <div className="sm">{v.tv?.s}</div>
                    </div>
                    <button
                      onClick={v.tv?.no}
                      aria-label="닫기"
                      style={{
                        flex: 'none',
                        display: 'grid',
                        placeItems: 'center',
                        width: '44px',
                        height: '44px',
                        border: '0',
                        borderRadius: '12px',
                        background: 'var(--soft)',
                      }}
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.200"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        style={{
                          flex: 'none',
                        }}
                      >
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  </div>
                  {v.tv?.modes?.length ? (
                    <>
                      <div className="tu-h">
                        <div
                          role="group"
                          aria-label="어떤 시간표를 볼지 고르기"
                          className="sg"
                          style={{
                            marginTop: '10px',
                          }}
                        >
                          {v.tv?.modes?.map((g, i0) => (
                            <button
                              key={i0}
                              onClick={g?.go}
                              aria-pressed={g?.on}
                              style={{
                                background: g?.bg,
                                color: g?.fg,
                              }}
                            >
                              {g?.n}
                            </button>
                          ))}
                        </div>
                        {v.tv.tune}
                      </div>
                    </>
                  ) : null}
                  {null}
                </div>
                <div
                  style={{
                    flex: '1 1 auto',
                    minHeight: '0',
                    overflowY: 'auto',
                    padding: '0 24px 18px',
                  }}
                >
                  {v.tv?.panel}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                      marginLeft: '34px',
                      paddingBottom: '6px',
                      textAlign: 'center',
                      fontSize: '14px',
                      fontWeight: '700',
                      color: 'var(--sub)',
                    }}
                  >
                    {v.tv?.days?.map((d, i0) => (
                      <span key={i0}>{d?.d}</span>
                    ))}
                  </div>
                  <div
                    style={{
                      position: 'relative',
                    }}
                  >
                    {v.tv?.hs?.map((h, i0) => (
                      <div
                        key={i0}
                        style={{
                          height: '44px',
                          borderTop: '1px solid var(--ln)',
                          fontSize: '13px',
                          lineHeight: '18px',
                          color: 'var(--sub)',
                        }}
                      >
                        {h?.h}
                      </div>
                    ))}
                    <div
                      style={{
                        position: 'absolute',
                        top: '0',
                        bottom: '0',
                        left: '34px',
                        right: '0',
                      }}
                    >
                      {v.tv?.bl?.map((b, i0) => (
                        <button
                          key={i0}
                          className="tb"
                          onClick={b?.go}
                          aria-label={b?.aria}
                          style={{
                            position: 'absolute',
                            left: `${b?.x}%`,
                            top: `${b?.y}px`,
                            width: 'calc(20% - 4px)',
                            height: '130px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: '2px',
                            padding: '9px 9px',
                            border: `2px ${b?.ls} ${b?.bd}`,
                            borderRadius: '12px',
                            background: b?.bg,
                            color: b?.fg,
                            textAlign: 'left',
                            overflow: 'hidden',
                          }}
                        >
                          <b
                            style={{
                              fontSize: '15px',
                              lineHeight: '20px',
                              letterSpacing: '-0.03em',
                            }}
                          >
                            {b?.n}
                          </b>
                          <span
                            className="tbw"
                            style={{
                              fontSize: '13px',
                              lineHeight: '18px',
                              fontWeight: '600',
                            }}
                          >
                            {b?.w}
                          </span>
                          {b?.i ? (
                            <span className="tbi">
                              {`${b.i.p} · ${b.i.y}`}
                              <br />
                              {`평점 ${b.i.r.toFixed(1)}`}
                            </span>
                          ) : null}
                          {b?.tag ? (
                            <>
                              <span
                                style={{
                                  fontSize: '13px',
                                  lineHeight: '18px',
                                  fontWeight: '750',
                                }}
                              >
                                {b?.tag}
                              </span>
                            </>
                          ) : null}
                        </button>
                      ))}
                    </div>
                  </div>
                  {v.tv?.facts?.length ? (
                    <>
                      <div
                        style={{
                          display: 'grid',
                          gap: '6px',
                          marginTop: '14px',
                          padding: '12px 16px',
                          borderRadius: '14px',
                          background: 'var(--pn)',
                          fontSize: '15px',
                          lineHeight: '22px',
                        }}
                      >
                        {v.tv?.facts?.map((f, i0) => (
                          <div
                            key={i0}
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '52px minmax(0, 1fr)',
                              gap: '8px',
                            }}
                          >
                            <span
                              style={{
                                color: 'var(--sub)',
                                fontWeight: '600',
                              }}
                            >
                              {f?.k}
                            </span>
                            <span
                              style={{
                                fontWeight: '600',
                              }}
                            >
                              {f?.v}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
                {v.tv?.main ? (
                  <>
                    <div
                      style={{
                        flex: 'none',
                        padding: '12px 24px 20px',
                        borderTop: '1px solid var(--ln)',
                      }}
                    >
                      <button
                        onClick={v.tv?.mainGo}
                        className="bp"
                        style={{
                          width: '100%',
                          minHeight: '50px',
                        }}
                      >
                        {v.tv?.main}
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
        {v.pg?.miss?.on ? (
          <>
            <div
              onClick={v.pg?.miss?.bg}
              onKeyDown={v.pg?.miss?.key}
              className="pg"
              style={{
                maxWidth: 'none',
                position: v.fix,
                inset: '0',
                zIndex: '60',
                display: 'grid',
                placeItems: 'center',
                padding: '12px',
                background: '#0B0F2299',
                gridTemplateRows: 'minmax(0, 1fr)',
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="신청하지 못한 수업의 다른 길"
                tabIndex={-1}
                ref={v.pg?.miss?.ref}
                style={{
                  containerType: 'inline-size',
                  width: '100%',
                  maxWidth: '780px',
                  maxHeight: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: '26px',
                  background: 'var(--sf)',
                  boxShadow: 'var(--sh)',
                  outline: 'none',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    flex: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '18px 22px 10px',
                  }}
                >
                  <h2
                    className="h2"
                    style={{
                      fontSize: '23px',
                      lineHeight: '32px',
                    }}
                  >
                    다른 길을 찾아봤어요
                  </h2>
                  <button
                    onClick={v.pg?.miss?.no}
                    aria-label="닫기"
                    style={{
                      flex: 'none',
                      display: 'grid',
                      placeItems: 'center',
                      width: '44px',
                      height: '44px',
                      border: '0',
                      borderRadius: '12px',
                      background: 'var(--soft)',
                    }}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.200"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{
                        flex: 'none',
                      }}
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </div>
                <div
                  style={{
                    flex: '1 1 auto',
                    minHeight: '0',
                    overflowY: 'auto',
                    display: 'grid',
                    gap: '14px',
                    padding: '0 22px 22px',
                  }}
                >
                  {v.pg?.miss?.has ? (
                    <>
                      <div
                        className="al"
                        style={{
                          background: 'var(--wrt)',
                          borderColor: 'transparent',
                        }}
                      >
                        <span
                          style={{
                            color: 'var(--wr)',
                            display: 'flex',
                            marginTop: '2px',
                          }}
                        >
                          <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            style={{
                              flex: 'none',
                            }}
                          >
                            <path d="M12 4 2.500 20h19zM12 10v5M12 17.500v.1" />
                          </svg>
                        </span>
                        <div
                          style={{
                            flex: '1 1 260px',
                          }}
                        >
                          <div
                            style={{
                              fontSize: '17px',
                              lineHeight: '25px',
                              fontWeight: '750',
                            }}
                          >
                            {v.pg?.miss?.t}
                          </div>
                          <div className="sm">
                            {v.pg?.miss?.must}
                            {'. '}
                            {v.pg?.miss?.md}
                          </div>
                        </div>
                        <button onClick={v.pg?.miss?.del} className="bt">
                          이 수업 빼기
                        </button>
                      </div>
                      <h2 className="h2">비슷한 일을 배울 수 있는 두 가지 방법</h2>
                      <div
                        className="bx fork"
                        style={{
                          position: 'relative',
                          padding: '18px 10px 20px',
                        }}
                      >
                        <svg
                          viewBox="0 0 1000 40"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                          style={{
                            display: 'block',
                            width: '100%',
                            height: '40px',
                          }}
                        >
                          <path
                            d="M167 32Q500-14 833 32"
                            fill="none"
                            stroke="var(--rt)"
                            strokeWidth="3"
                            strokeDasharray="9 8"
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                        <div
                          className="g3"
                          style={{
                            gap: '8px',
                            textAlign: 'center',
                          }}
                        >
                          <div>
                            <div className="sm">방법 1 · 활동</div>
                            <b>{v.pg?.miss?.one}</b>
                          </div>
                          <div>
                            <div className="sm">배우려던 일</div>
                            <b
                              style={{
                                color: 'var(--rt)',
                              }}
                            >
                              {v.pg?.miss?.w}
                            </b>
                          </div>
                          <div>
                            <div className="sm">방법 2 · 다른 수업</div>
                            <b>{v.pg?.miss?.two}</b>
                          </div>
                        </div>
                      </div>
                      <div className="g2">
                        {v.pg?.miss?.l?.map((a, i0) => (
                          <div
                            key={i0}
                            className="bx"
                            style={{
                              display: 'grid',
                              gap: '10px',
                              alignContent: 'start',
                            }}
                          >
                            <span
                              className="cp"
                              style={{
                                justifySelf: 'start',
                                background: 'var(--rti)',
                                color: 'var(--rt)',
                              }}
                            >
                              {a?.k}
                            </span>
                            <div>
                              <div
                                style={{
                                  fontSize: '22px',
                                  lineHeight: '30px',
                                  fontWeight: '800',
                                  letterSpacing: '-0.025em',
                                }}
                              >
                                {a?.n}
                              </div>
                              <div className="sm">{a?.d}</div>
                            </div>
                            <div
                              className="fx"
                              style={{
                                gap: '6px',
                              }}
                            >
                              {a?.tags?.map((c, i1) => (
                                <span
                                  key={i1}
                                  className="cp"
                                  style={{
                                    background: c?.bg,
                                    color: c?.fg,
                                  }}
                                >
                                  <svg
                                    width="15"
                                    height="15"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.200"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                    style={{
                                      flex: 'none',
                                    }}
                                  >
                                    <path d={c?.p} />
                                  </svg>
                                  {c?.n}
                                </span>
                              ))}
                            </div>
                            <div className="sm">{a?.m}</div>
                            <button
                              onClick={a?.go}
                              className="bp"
                              style={{
                                justifySelf: 'start',
                              }}
                            >
                              {a?.a}
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          </>
        ) : null}
        <BackBar app={v.app9} v={v} />
        <div
          role="status"
          className={v.toastC}
          style={{
            position: v.fix,
            left: '50%',
            bottom: '84px',
            zIndex: '70',
            transform: 'translateX(-50%)',
            display: v.toastD,
            alignItems: 'center',
            gap: '12px',
            width: 'max-content',
            maxWidth: 'calc(100% - 24px)',
            padding: '12px 20px',
            borderRadius: '14px',
            background: '#1B2138',
            color: '#FFFFFF',
            fontSize: '15px',
            fontWeight: '600',
            boxShadow: 'var(--sh)',
          }}
        >
          {v.toast}
          {null}
        </div>
      </div>
    </>
  );
}
