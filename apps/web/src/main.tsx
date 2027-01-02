import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { makeRouter } from './router';
import './setup';
import './styles/index.css';

createRoot(document.getElementById('app')!).render(<RouterProvider router={makeRouter()} />);

// 배포한 판에서만: 휴대폰 홈 화면에 설치했을 때 인터넷이 약해도 열리게 한다 (개발 중에는 옛 화면이 남지 않게 끈다)
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  window.addEventListener('load', () => {
    // 앱 안 미리보기처럼 막힌 곳에서는 읽기만 해도 오류가 나므로 감싼다
    try {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    } catch {
      /* 설치 없이 그냥 쓴다 */
    }
  });
