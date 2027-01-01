import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NAME } from '../app/pages';
import { routes } from '../router';
import '../setup';
import { KEEP, STORE, load } from '../store/storage';
import { useAppStore } from '../store/useAppStore';

let root: Root, box: HTMLDivElement;
const open = async (path: string) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  root = createRoot(box);
  await act(async () => root.render(<RouterProvider router={router} />));
  return router;
};
const press = (text: string) =>
  act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent!.includes(text))!.click());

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
  it('둘러보기를 누르면 저장하고, 다시 읽으면 같은 값이다', async () => {
    const router = await open('/');
    await press('예시 학생으로 둘러보기');
    expect(router.state.location.pathname).toBe('/map');
    const saved = load()!;
    KEEP.forEach((k) => expect(JSON.stringify(saved[k]), k).toBe(JSON.stringify(useAppStore.getState()[k])));
  });

  it('망가진 저장 값은 무시한다', async () => {
    await open('/map');
    localStorage.setItem(STORE, '{"s":');
    expect(load()).toBeNull();
  });

  it('저장소를 바꾸면 화면도 바뀐다', async () => {
    await open('/map');
    await act(async () => useAppStore.setState({ dark: true }));
    expect(document.documentElement.classList.contains('night')).toBe(true);
  });
});
