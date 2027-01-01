import * as React from 'react';
import { svg9 } from '../features/map/MapHome';

export const BackBar = ({ app, v }: any) => {
  const s = app.state,
    b = s.bk,
    open = s.dlg !== null || s.fnO || !!s.didO || s.ttOn || !!s.rqO,
    was = React.useRef(false),
    pg = v.pg || {},
    n = b && (b.k === 'fix' ? pg.fixN : pg.alertN);
  // 담기 창이나 확인 창을 그냥 닫아도 돌아온다. 창이 이어서 열리는 사이에는 기다린다
  React.useEffect(() => {
    if (!b) {
      was.current = false;
      return;
    }
    if (open) {
      was.current = true;
      return;
    }
    if (!was.current) return;
    const t = setTimeout(() => {
      was.current = false;
      app.goBk();
    }, 90);
    return () => clearTimeout(t);
  }, [open, !!b]);
  React.useEffect(() => {
    if (b && s.kit)
      app.setState({
        bk: null,
      });
  }, [s.kit, !!b]);
  if (!b || open || s.kit || s.cf) return null;
  return (
    <div className="bk9">
      <button onClick={() => app.goBk()}>
        {svg9('M15 5l-7 7 7 7')}
        <span>
          {!b.k ? '지도로 돌아가기' : b.k === 'fix' ? '정비하기로 돌아가기' : '경로 이탈로 돌아가기'}
          {b.k && n > 0 && <small>{`${n}개 남음`}</small>}
        </span>
      </button>
      <button
        className="x"
        aria-label="돌아가기 버튼 닫기"
        onClick={() =>
          app.setState({
            bk: null,
          })
        }
      >
        {svg9('M6 6l12 12M18 6L6 18')}
      </button>
    </div>
  );
};
export function installBack(Component: any) {
  // ===== 알림에서 떠난 뒤 돌아오기 =====
  // 경로 이탈이나 정비하기에서 버튼을 누르면 어디서 왔는지 적어 두고, 해결하면 그 자리로 돌아온다
  Object.assign(Component.prototype, {
    leaveFor(go) {
      const k = this.state.kit,
        bk = {
          k: k === 'al' || k === 'fix' ? k : '',
          at: this.slug === 'plan' ? 'plan' : 'map',
          y: ((e) => (e ? e.scrollTop : 0))(
            document.querySelector('.kp') && document.querySelector('.kp').lastElementChild,
          ),
        };
      this.popEl = null;
      this.setState({
        kit: '',
      });
      go();
      this.setState({
        bk,
      });
    },
    goBk() {
      const b = this.state.bk;
      if (!b) return;
      const same = this.state.sub === 'navi' && (this.slug === 'plan') === (b.at === 'plan');
      this.setState({
        bk: null,
        item: '',
        card: false,
        rqO: '',
      });
      if (b.at === 'plan') this.goPlan();
      else this.goMap();
      if (b.k)
        setTimeout(
          () => {
            this.popBack = null;
            this.setState(
              {
                kit: b.k,
              },
              () => {
                const e = document.querySelector('.kp');
                if (e && b.y) e.lastElementChild.scrollTop = b.y;
              },
            );
          },
          this.calm() ? 0 : same ? 0 : 340,
        );
    },
  });
}
