import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { sent } from './server';

// 서버 자료는 앱이 켜질 때 한 번만 받는다. 그래서 로그인 표를 먼저 넣고 앱을 불러온다
vi.hoisted(() => localStorage.setItem('navi.token', 'test'));
import { routes } from '../router';
import { NAVI } from '../server';
import '../setup';
import { KEEP } from '../store/storage';
import { useAppStore } from '../store/useAppStore';

let root: Root, box: HTMLDivElement;
beforeEach(async () => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () =>
    root.render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/map'] })} />),
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  box.remove();
});

it('서버에 있는 내 계획으로 시작한다', () => {
  const s = useAppStore.getState(),
    st = NAVI.me.student;
  expect(s.nm).toBe(st.profile.name);
  expect(s.rows.flat().length).toBeGreaterThan(10);
  expect(box.textContent).toContain(st.profile.name);
});

it('서버에 보낸 것을 다시 읽으면 화면의 값이 그대로다', async () => {
  const before = JSON.parse(
    JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, useAppStore.getState()[k]]))),
  );
  await act(async () => NAVI.app.setState({ nm: '나비', gpa: '3.9', nst: ['a1'] }));
  NAVI.save();
  await act(async () => NAVI.flush());
  const put = sent.filter((q) => q.method === 'PUT' && q.path === '/api/me').at(-1)!;
  expect(put.body.student.profile).toMatchObject({ name: '나비', gpa: 3.9 });
  const again = NAVI.load();
  expect(again).toMatchObject({ nm: '나비', gpa: '3.9', nst: ['a1'] });
  // 학교 이름 줄은 이름이 바뀌면 같이 바뀐다
  ['rows', 'goal', 'tr1', 'tr2', 'lv', 'cu', 'grd', 'asg', 'rq', 'tsec'].forEach((k) =>
    expect(JSON.stringify(again[k]), k).toBe(JSON.stringify(before[k])),
  );
});
