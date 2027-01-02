/* 꿀수다, 친구, 멘토링. 시안은 상대의 말을 지어내 흘려보냈지만 여기서는 서버의 진짜 대화를 쓴다.
   열어 둔 방은 3초마다, 목록은 20초마다 물어본다. 화면이 가려져 있으면 쉰다. 바뀐 것이 없으면 서버는 짧게만 답한다. */
import { C } from '../mock/data';
import { clkOf } from '../features/together/Friend';
import { pairKey } from '../features/together/Together';
import { NAVI } from './index';

const N = NAVI,
  ROOM_EVERY = 3000,
  LIST_EVERY = 20000,
  FRIEND_EVERY = 8000;
let list: any = { people: {}, mine: [] },
  rooms = {},
  friends = { code: '', received: [], sent: [], friends: [] },
  byName = {},
  open = '',
  at = { list: 0, room: 0, friends: 0 },
  going = {},
  typedAt = 0;
const app = () => N.app,
  draw = () => N.app && N.app.forceUpdate(),
  idOf = (n) => (C[n] && !C[n].ref ? C[n].id : '') || '',
  enc = (k) => encodeURIComponent(k);
// 시안의 방 이름(p:트랙+트랙, c:과목 이름)과 서버의 방 열쇠(id)를 잇는다
const keyOf = (k) =>
    k.startsWith('c:')
      ? 'c:' + (idOf(k.slice(2)) || N.idOf(k.slice(2)))
      : k.startsWith('p:')
        ? 'p:' +
          k
            .slice(2)
            .split('+')
            .map((t) => N.trackId[t])
            .sort()
            .join('+')
        : k,
  named = (k) => (k.startsWith('c:') ? 'c:' + (N.byId[k.slice(2)] || {}).n : k.startsWith('p:') ? 'p' : k);
const once = async (k, f) => {
  if (going[k] || !N.me) return;
  going[k] = true;
  try {
    await f();
  } catch (e) {
    if (e.status && e.status !== 401 && e.status !== 404 && e.status !== 403) app().say(e.message);
  } finally {
    going[k] = false;
  }
};
const act = async (f, done?) => {
  try {
    await N.flush();
    const r = await f();
    if (done) app().say(done);
    return r === undefined || r === null ? true : r;
  } catch (e) {
    app().say(e.message);
    return null;
  }
};

// ===== 방 =====
const loadList = () =>
  once('list', async () => {
    at.list = Date.now();
    list = await N.api('GET', '/api/rooms');
    draw();
  });
const loadRoom = (k) =>
  once('room', async () => {
    at.room = Date.now();
    const was = rooms[k],
      r = await N.api('GET', `/api/rooms/${enc(k)}${was && was.rev >= 0 ? '?rev=' + was.rev : ''}`);
    const said = was && (was.here !== r.here || was.typing.join() !== r.typing.join());
    rooms[k] = { ...was, ...r };
    const m = list.mine.find((x) => x.key === k);
    if (m) m.unread = 0;
    if (k.startsWith('d:')) {
      if (r.changed || said) putTalk(k);
    } else if (r.changed || said) draw();
  });
const dayTx9 = (t) => {
  const d = new Date(t),
    n = new Date(),
    y = new Date(Date.now() - 864e5);
  return d.toDateString() === n.toDateString()
    ? '오늘'
    : d.toDateString() === y.toDateString()
      ? '어제'
      : `${d.getMonth() + 1}월 ${d.getDate()}일`;
};
const label = (m) => m.author + (m.anon ? '(익명)' : '');
// 시안의 말풍선 모양으로
function room(k, nm) {
  const r = rooms[keyOf(k)];
  if (!r || !r.messages)
    return {
      flat: [],
      info: [],
      here: 0,
      people: 0,
      typing: '',
      tags: [],
      term: null,
      took: false,
      nick: '',
      ready: !N.me,
    };
  if (r.made === r.messages && r.nm === nm) return r.out;
  const by = Object.fromEntries(r.messages.map((m) => [m.id, m])),
    one = (m) => {
      const ts = +new Date(m.at),
        o = m.replyTo && by[m.replyTo];
      return {
        id: m.id,
        k: m.kind,
        t: m.body,
        y: m.term,
        tag: [...m.tags, label(m)],
        me: m.mine,
        q: o ? { n: o.mine ? '나' : label(o), t: o.body } : null,
        pl: m.plan && { n: m.plan.name, l: m.plan.items.map((x) => x.name) },
        ts,
        day: dayTx9(ts),
        at: clkOf(ts),
        n: m.likes,
        on: m.liked,
        friend: m.friend,
        asked: m.asked,
        live: Date.now() - ts < 8000,
      };
    };
  const flat = r.messages.filter((m) => m.kind !== 'info').map(one);
  if (r.me) {
    const ts = +new Date(r.me.joinedAt),
      i = flat.findIndex((m) => m.ts > ts);
    flat.splice(i < 0 ? flat.length : i, 0, {
      id: 'sys',
      sys: 1,
      ts,
      day: dayTx9(ts),
      tag: [''],
      t: `${r.me.anon ? r.me.nick + '(익명)' : nm} 이름으로 참여했어요`,
    });
  }
  const out = {
    flat,
    info: r.messages
      .filter((m) => m.kind === 'info')
      .map((m) => ({
        id: m.id,
        c: m.category,
        t: m.body,
        tags: m.tags,
        y: m.term,
        n: m.likes,
        on: m.liked,
        me: m.mine,
      }))
      .sort((a, b) => b.n - a.n),
    get here() {
      return rooms[keyOf(k)].here;
    },
    people: r.people,
    get typing() {
      return rooms[keyOf(k)].typing[0] || '';
    },
    tags: r.myTags,
    term: r.myTerm,
    took: r.canInform,
    nick: r.suggest,
    ready: true,
  };
  Object.assign(r, { made: r.messages, nm, out });
  return out;
}
const mine = () =>
  Object.fromEntries(
    list.mine.map((m) => [
      m.key.startsWith('p:')
        ? 'p:' +
          (pairKey as any)(
            ...m.key
              .slice(2)
              .split('+')
              .map((t) => N.trackName[t]),
          )
        : named(m.key),
      { anon: m.anon, nick: m.nick, ts: +new Date(m.joinedAt), unread: m.unread, last: m.last },
    ]),
  );
const again = (k) => {
  if (rooms[k]) rooms[k].rev = -1;
  return Promise.all([loadRoom(k), loadList()]);
};

// ===== 친구 =====
const loadFriends = () =>
  once('friends', async () => {
    at.friends = Date.now();
    const was = friends.friends.length,
      asked = friends.sent.map((f) => f.id);
    friends = await N.api('GET', '/api/friends');
    putFriends();
    const now = friends.friends.find((f) => asked.includes(f.id));
    if (now && was < friends.friends.length) app().say(`${now.name} 나비와 친구가 됐어요`);
  });
function putFriends() {
  byName = {};
  friends.friends.forEach((f) => {
    let n = f.name;
    for (let k = 2; byName[n]; k++) n = `${f.name} ${k}`;
    byName[n] = f;
  });
  const names = Object.keys(byName),
    s = app().state,
    each = (g) => Object.fromEntries(names.map((n) => [n, g(byName[n], n)])),
    full = (f) => f.name + (f.anon ? '(익명)' : '');
  app().setState({
    frs: names,
    fsh: names.filter((n) => byName[n].shows),
    frq: friends.received.map((f) => ({ id: f.id, n: f.name, full: full(f), d: f.about })),
    frp: friends.sent.map((f) => ({ id: f.id, n: f.name, full: full(f) })),
    dmu: each((f, n) => (app().dmSee === n ? 0 : f.unread)),
    fmt: each((f) => ({
      full: full(f),
      d: f.plan
        ? [f.plan.destination && '목적지 ' + f.plan.destination.name, `같이 듣는 수업 ${f.plan.same}개`]
            .filter(Boolean)
            .join(' · ')
        : f.about,
      c: f.plan ? f.plan.items.map((x) => x.name) : null,
    })),
    dms: each((f, n) => {
      const old = (s.dms || {})[n] || [];
      return rooms['d:' + f.id] && old.length
        ? old
        : f.last
          ? [{ me: f.last.mine, t: f.last.body, ts: +new Date(f.last.at) }]
          : [];
    }),
  });
}
function putTalk(k) {
  const r = rooms[k],
    n = Object.keys(byName).find((x) => 'd:' + byName[x].id === k);
  if (!n || !r.messages) return;
  app().setState((s) => ({
    dms: { ...s.dms, [n]: r.messages.map((m) => ({ me: m.mine, t: m.body, ts: +new Date(m.at) })) },
    dmt: r.typing.length ? n : '',
    dmu: { ...s.dmu, [n]: 0 },
  }));
}

// ===== 멘토링 =====
const thread = (t) => ({
  s: t.alumniId,
  t: t.topic,
  pl: t.showsPlan,
  st: t.waiting ? 'wait' : 'ok',
  example: t.example,
  ap: t.appointment ? { way: t.appointment.way, w: t.appointment.when } : null,
  lg: t.messages.map((m) => ({
    id: m.id,
    me: m.mine ? 1 : 0,
    t: m.body,
    ts: +new Date(m.at),
    q: m.question,
    plan: m.plan,
    hi: m.greeting ? 1 : 0,
    l: (m.items || []).map((i) => (N.byId[i] || N.things[i] || {}).n).filter(Boolean),
  })),
  get kp() {
    return this.lg.map((m, i) => (t.kept.includes(m.id) ? i : -1)).filter((i) => i >= 0);
  },
});
const putThread = (t) =>
  app().setState((s) => {
    const x = thread(t),
      had = s.men.some((m) => m.s === x.s);
    return { men: had ? s.men.map((m) => (m.s === x.s ? x : m)) : [...s.men, x] };
  });
const loadMentoring = () =>
  once('men', async () => {
    const r = await N.api('GET', '/api/mentoring');
    app().setState({ men: r.items.map(thread) });
  });

// ===== 쉬지 않고 묻는 시계 =====
function tick() {
  const a = app();
  if (!a || !N.me || document.hidden) return;
  const s = a.state,
    sub = s.sub,
    now = Date.now();
  if (s.lgn) return;
  if (open && (sub === 'board' || sub === 'friend') && now - at.room > ROOM_EVERY) loadRoom(open);
  if (sub === 'board' && now - at.list > LIST_EVERY) loadList();
  if ((sub === 'friend' || (sub === 'board' && friends.sent.length)) && now - at.friends > FRIEND_EVERY)
    loadFriends();
}
const begin = () => {
  if (!N.me) return;
  loadList();
  loadFriends();
  loadMentoring();
};

N.talk = {
  begin: () => {
    setInterval(tick, 1000);
    setTimeout(begin, 300);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) tick();
    });
  },
  reset: () => {
    list = { people: {}, mine: [] };
    rooms = {};
    friends = { code: '', received: [], sent: [], friends: [] };
    begin();
  },
  stale: () => {
    at.list = at.friends = 0;
    if (open && rooms[open]) rooms[open].rev = -1;
  }, // 분반과 목적지가 바뀌면 소개와 친구에게 보이는 것도 바뀐다
  room,
  mine,
  people: (k) => list.people[keyOf(k)] || 0,
  example: () => !!list.exampleAnswers,
  get code() {
    return friends.code || '불러오는 중';
  },
  watch: (k) => {
    open = k ? keyOf(k) : '';
    if (open) loadRoom(open);
  },
  join: async (k, anon) => {
    const key = keyOf(k),
      r = await act(() => N.api('PUT', `/api/rooms/${enc(key)}/me`, { anon }));
    if (r) {
      rooms[key] = r;
      await loadList();
    }
    return !!r;
  },
  leave: async (k) => {
    const key = keyOf(k);
    if (await act(() => N.api('DELETE', `/api/rooms/${enc(key)}/me`))) await again(key);
  },
  say: async (k, m) => {
    const key = keyOf(k),
      r = await act(() => N.api('POST', `/api/rooms/${enc(key)}/messages`, m));
    if (r) await again(key);
    return !!r;
  },
  // 다른 길 비교에서 길을 트랙방에 올린다
  share: async (k, t, p) => {
    const plan = N.talk.plan(p);
    if (!plan.items.length) return app().say('앞으로의 계획이 비어 있어요');
    if (!mine()[k] && !(await N.talk.join(k, true))) return;
    if (!(await N.talk.say(k, { body: t, kind: 'plan', plan }))) return;
    app().setState({ rm: 'p' });
    app().visit('board');
    app().say('트랙방에 올렸어요');
  },
  plan: (p) => ({
    name: p.n.slice(0, 60),
    items: p.l
      .map(N.refOf)
      .filter((i) => i && !i.startsWith('custom-'))
      .slice(0, 20),
  }),
  typing: (k) => {
    if (Date.now() - typedAt > 2500) {
      typedAt = Date.now();
      N.api('POST', `/api/rooms/${enc(k.startsWith('d:') ? k : keyOf(k))}/typing`).catch(() => {});
    }
  },
  like: async (k, m) => {
    const key = keyOf(k);
    if (await act(() => N.api(m.on ? 'DELETE' : 'PUT', `/api/rooms/${enc(key)}/messages/${m.id}/like`)))
      await again(key);
  },
  drop: async (k, m) => {
    const key = keyOf(k);
    if (await act(() => N.api('DELETE', `/api/rooms/${enc(key)}/messages/${m.id}`))) await again(key);
  },
  report: async (k, m) => {
    const key = keyOf(k);
    if (
      await act(
        () => N.api('POST', `/api/rooms/${enc(key)}/messages/${m.id}/reports`, {}),
        '신고했어요. 이 말은 더 이상 보이지 않아요',
      )
    )
      await again(key);
  },
  // 다른 방에 방금(10분 안) 올라온 말
  hot: (k) => {
    const key = k && keyOf(k),
      m = list.mine
        .filter(
          (x) =>
            x.key !== key && x.unread && x.last && !x.last.mine && Date.now() - +new Date(x.last.at) < 6e5,
        )
        .sort((a, b) => b.last.id - a.last.id)[0];
    return m && { k: named(m.key), m: { id: m.last.id, t: m.last.body } };
  },

  talkTo: (n) => {
    const f = byName[n];
    open = f ? 'd:' + f.id : '';
    if (open) loadRoom(open);
  },
  dm: async (n, t) => {
    const f = byName[n];
    if (f && (await act(() => N.api('POST', `/api/rooms/d:${f.id}/messages`, { body: t })))) {
      rooms['d:' + f.id] = { ...rooms['d:' + f.id], rev: -1, typing: [] };
      await loadRoom('d:' + f.id);
    }
  },
  dmTyping: (n) => byName[n] && N.talk.typing('d:' + byName[n].id),
  nameOf: (id) => (id && Object.keys(byName).find((n) => byName[n].id === id)) || '',
  meet: async (p) => {
    const r = await act(() => N.api('POST', '/api/friends/requests', { messageId: p.id }));
    if (r) {
      app().setState({ prf: null });
      app().say(
        r.status === 'accepted' ? '서로 신청해서 바로 친구가 됐어요' : `${p.n} 나비에게 친구 요청을 보냈어요`,
      );
      await loadFriends();
      if (open) await again(open);
    }
  },
  byCode: async (code) => {
    const r = await act(() => N.api('POST', '/api/friends/requests', { code }));
    if (r) {
      app().setState({ fc: '' });
      app().say(r.status === 'accepted' ? '서로 신청해서 바로 친구가 됐어요' : '친구 요청을 보냈어요');
      await loadFriends();
    }
  },
  yes: async (q) => {
    if (await act(() => N.api('POST', `/api/friends/requests/${q.id}/accept`), `${q.n} 나비와 친구가 됐어요`))
      await loadFriends();
  },
  no: async (q) => {
    if (await act(() => N.api('DELETE', `/api/friends/requests/${q.id}`))) await loadFriends();
  },
  show: async (n, on) => {
    const f = byName[n];
    if (f && (await act(() => N.api('PATCH', `/api/friends/${f.id}`, { shows: on })))) {
      await loadFriends();
      if (on && app().state.pub === '나만') app().say('설정에서 계획 공개를 ‘친구만’으로 바꿔야 보여요');
    }
  },
  cut: async (n) => {
    const f = byName[n];
    if (f && (await act(() => N.api('DELETE', `/api/friends/${f.id}`)))) {
      app().setState({ fcur: '' });
      open = '';
      await loadFriends();
    }
  },

  ask: async (r, m) => {
    const t = await act(() =>
      N.api('POST', `/api/mentoring/${enc(r.id)}/messages`, {
        body: m.t,
        topic: m.topic,
        showsPlan: m.pl,
        question: m.q,
        plan: !!m.plan,
        ...(m.w ? { appointment: { way: m.way, when: m.w } } : {}),
      }),
    );
    if (t) putThread(t);
    return !!t;
  },
  answer: async (r, l) => {
    try {
      putThread(
        await N.api('POST', `/api/mentoring/${enc(r.id)}/answers`, {
          messages: l.slice(0, 5).map((x) => ({
            body: x.t,
            question: x.q,
            greeting: !!x.hi,
            items: (x.l || []).map(N.refOf).filter((i) => !i.startsWith('custom-')),
          })),
        }),
      );
    } catch (e) {
      loadMentoring();
    }
  },
  keep: async (m, kp) => {
    const t = await act(() =>
      N.api('PATCH', `/api/mentoring/${enc(m.s)}`, { kept: kp.map((i) => m.lg[i].id) }),
    );
    if (t) putThread(t);
  },
  forget: async (m) => {
    if (await act(() => N.api('DELETE', `/api/mentoring/${enc(m.s)}`)))
      app().setState((s) => ({ men: s.men.filter((x) => x.s !== m.s), mnO: false }));
  },
};
