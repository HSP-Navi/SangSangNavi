import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NAME } from '../app/pages';
import { routes } from '../router';
import '../setup';
import { NAVI } from '../server';
import { C, J } from '../mock/data';
import { useAppStore } from '../store/useAppStore';
import { sent } from './server';

let root: Root, box: HTMLDivElement;
const open = async (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  root = createRoot(box);
  await act(async () => root.render(<RouterProvider router={router} />));
  return router;
};

beforeEach(() => {
  localStorage.clear();
  box = document.body.appendChild(document.createElement('div'));
});
afterEach(async () => {
  await act(async () => root.unmount());
  box.remove();
});

describe('주소', () => {
  it('처음 오면 로그인 화면으로 간다', async () => {
    const router = await open('/');
    expect(router.state.location.pathname).toBe('/login');
    expect(box.textContent).toContain('로그인하고 시작하기');
  });

  it.each(Object.entries(NAME).filter(([s]) => s !== 'login'))('/%s 화면이 열린다', async (slug, name) => {
    const router = await open('/' + slug);
    expect(box.textContent).not.toContain('화면을 열지 못했어요');
    expect(router.state.location.pathname).toBe(slug === 'record' ? '/plan' : '/' + slug); // 한눈에 보기는 학기 계획 안에 펼친다
    expect(document.title).toContain(name);
  });

  it('없는 주소는 홈으로, 없앤 화면은 나비로 보낸다', async () => {
    const router = await open('/nowhere');
    expect(router.state.location.pathname).toBe('/map');
    await act(async () => void (await router.navigate('/find')));
    expect(router.state.location.pathname).toBe('/nabi');
  });
});

describe('저장소', () => {
  it('저장소를 바꾸면 화면도 바뀐다', async () => {
    await open('/map');
    await act(async () => useAppStore.setState({ dark: true }));
    expect(document.documentElement.classList.contains('night')).toBe(true);
  });
});

describe('서버 자료', () => {
  it('예시 값 대신 서버의 과목과 직업을 쓴다', () => {
    expect(Object.keys(J).length).toBe(Object.keys(NAVI.S.J).length);
    expect(Object.values(C).filter((c) => c.c && c.id).length).toBeGreaterThan(900);
    expect(C['사고와 표현']?.my).toBeUndefined();
  });

  it('로그인하기 전에는 아무것도 저장하지 않는다', async () => {
    await open('/map');
    await act(async () => useAppStore.setState({ dark: false }));
    await NAVI.flush();
    expect(sent.filter((q) => q.method === 'PUT')).toHaveLength(0);
  });
});
