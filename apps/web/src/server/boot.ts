/* 서버와 주고받기. 앱이 켜지기 전에 화면 자료(/api/screen)와 내 기록(/api/me)을 먼저 받는다.
   이 파일은 앱의 다른 파일을 불러오지 않는다. */
const TOKEN = 'navi.token';
export const box: any = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  set: (k, v) => {
    try {
      if (v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch (e) {
      /* 저장할 수 없는 브라우저 */
    }
  },
};
let token: string | null = box.get(TOKEN);
if (token && !/^[\x21-\x7e]+$/.test(token)) token = null;
export const keepToken = (t) => {
  token = t;
  box.set(TOKEN, t);
};

// ===== 서버와 주고받기 =====
const why = (d, status) =>
  (typeof d === 'string' ? d : d && d.message) ||
  (status === 422 ? '적은 내용을 다시 확인해 주세요' : `서버가 답하지 못했어요 (${status})`);
const gone = () => {
  keepToken(null);
  location.hash = 'login';
  location.reload();
}; // 로그인이 끝났다
export async function api(method: string, path: string, body?: any, keepalive?: boolean) {
  let r;
  const auth: any = token ? { Authorization: 'Bearer ' + token } : {};
  try {
    r = await fetch(path, {
      method,
      keepalive,
      headers: { ...auth, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body && JSON.stringify(body),
    });
  } catch (e) {
    throw Object.assign(new Error('서버에 연결하지 못했어요'), { status: 0 });
  }
  if (r.status === 401 && token) {
    gone();
    throw Object.assign(new Error('다시 로그인해 주세요'), { status: 401 });
  }
  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(why(data && data.detail, r.status)), { status: r.status });
  return data;
}

// 화면의 코드는 값이 이미 있다고 보고 시작한다. 그래서 두 가지를 받은 뒤에 앱을 켠다
async function first(path: string, mine?: boolean) {
  let r: Response | null = null;
  try {
    r = await fetch(path, mine ? { headers: { Authorization: 'Bearer ' + token } } : undefined);
  } catch (e) {
    /* 아래에서 알린다 */
  }
  if (mine && r && r.status === 401) {
    keepToken(null);
    return null;
  }
  if (!r || !r.ok) {
    const p = document.createElement('p');
    p.style.cssText = 'font:16px/1.6 sans-serif;padding:30vh 24px 0;text-align:center';
    p.textContent = '서버가 답하지 않아요. 잠시 뒤 새로고침해 주세요.';
    document.body.replaceChildren(p);
    throw new Error(`${path} ${r ? r.status : '연결 안 됨'}`);
  }
  return r.json();
}
export const [S, me]: any[] = await Promise.all([
  first('/api/screen'),
  token ? first('/api/me', true) : null,
]);
