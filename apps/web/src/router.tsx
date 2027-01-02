import { lazy, Suspense } from 'react';
import { Navigate, createHashRouter, useLocation, useNavigate } from 'react-router';
import { App } from './app/App';
import { ErrorScreen } from './app/ErrorScreen';
import { NAME } from './app/pages';

// 학교 담당자 화면은 학생이 받지 않아도 되게 따로 나눠 불러온다
const AdminPage = lazy(() => import('./features/admin/Admin'));

function Shell() {
  const { pathname } = useLocation(),
    go = useNavigate();
  // 처음 그릴 때 부른 이동은 라우터가 무시하므로 바로 다음 차례로 미룬다
  return <App slug={pathname.slice(1)} go={(s) => queueMicrotask(() => go('/' + s))} />;
}

// 주소에 #을 쓴다. 서버 설정 없이 어디에 올려도 새로고침이 되고, 예전 주소(#map)도 그대로 열린다
export const routes = [
  {
    path: '/admin',
    errorElement: <ErrorScreen />,
    element: (
      <Suspense fallback={null}>
        <AdminPage />
      </Suspense>
    ),
  },
  { path: '/find', element: <Navigate to="/nabi" replace /> }, // 없앤 화면의 옛 주소
  {
    element: <Shell />,
    errorElement: <ErrorScreen />,
    children: [
      { index: true, element: null },
      ...Object.keys(NAME).map((path) => ({ path: '/' + path, element: null })),
    ],
  },
  { path: '*', element: <Navigate to="/map" replace /> },
];

export const makeRouter = () => createHashRouter(routes);
