import { vi } from 'vitest';
import me from './me.json';
import screen from './screen.json';

/** 테스트에서 쓰는 가짜 서버. screen.json은 /api/screen, me.json은 예시 학생의 /api/me를 그대로 받아 둔 것이다 */
export const sent: { method: string; path: string; body: any }[] = [];
const copy = (v) => JSON.parse(JSON.stringify(v));
const answer = (method: string, path: string, body: any) => {
  if (path === '/api/screen') return copy(screen);
  if (path === '/api/me' && method === 'PUT') return { version: body.version + 1 };
  if (path === '/api/me') return copy(me);
  if (path === '/api/rooms') return { people: {}, mine: [], exampleAnswers: true };
  if (path === '/api/friends') return { code: 'NABI-0000', received: [], sent: [], friends: [] };
  if (path === '/api/mentoring') return { items: [] };
  if (path.startsWith('/api/ai/')) return { source: 'fallback', result: body.fallback };
  return {};
};
vi.stubGlobal('fetch', async (path: string, o: RequestInit = {}) => {
  const body = o.body ? JSON.parse(String(o.body)) : undefined,
    method = o.method || 'GET';
  sent.push({ method, path: String(path), body });
  return new Response(JSON.stringify(answer(method, String(path).split('?')[0], body)), { status: 200 });
});
