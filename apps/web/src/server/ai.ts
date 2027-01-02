/* AI가 거드는 두 곳. 화면은 시안 그대로이고, 들어갈 값만 서버(/api/ai/...)에서 받는다. AI가 꺼져 있거나 답이 없으면 시안의 규칙대로 보인다.
   - 상담용 포트폴리오의 "이런 것도 물어보세요": 내 계획을 보고 쓴 질문
   - 활동을 직접 적을 때 "어떤 일을 하나요?": 이름에 어울리는 일을 미리 골라 둔다. 학생이 바꿀 수 있다 */
import { W, tk } from '../mock/data';
import { NAVI } from './index';

const N = NAVI,
  ask = (task, facts, fallback) =>
    N.api('POST', '/api/ai/' + task, { facts, fallback }).then(
      (r) => (r.source === 'fallback' ? null : r.result),
      () => null,
    );
const got = new Map();
let timer = 0,
  waiting = '';
N.ai = {
  questions(app, facts, rules) {
    if (!N.me || !facts) return rules;
    const key = JSON.stringify(facts);
    if (!got.has(key)) {
      got.set(key, null);
      ask('counsel_questions', facts, rules).then((l) => {
        if (l) {
          got.set(key, l);
          app.setState({});
        }
      });
    }
    return got.get(key) || rules;
  },
  // 화면을 그릴 때마다 불린다. 이름을 다 적고 잠깐 멈추면 한 번만 묻는다. 학생이 고른 것은 건드리지 않는다
  chips(app) {
    const f = app.state.nf,
      n = f ? f.n.trim() : '',
      free = (q) => !q.ts.length || q.ts.join() === q.aiT;
    if (!f || !N.me || n.length < 2 || f.aiN === n || !free(f)) {
      if (!f || f.aiN !== n) {
        clearTimeout(timer);
        waiting = '';
      }
      return;
    }
    if (waiting === n) return;
    clearTimeout(timer);
    waiting = n;
    timer = setTimeout(async () => {
      const l = ((await ask('chip_suggest', { 활동: n, 종류: f.cat }, [])) || [])
          .map((i) => N.chipCode[i])
          .filter((t) => W[t])
          .slice(0, 3),
        now = app.state.nf;
      if (waiting === n) waiting = '';
      if (!now || now.n.trim() !== n || !free(now)) return;
      app.setState({
        nf: {
          ...now,
          aiN: n,
          ...(l.length ? { ts: l, k: tk(l[0]), aiT: l.join() } : now.aiT ? { ts: [], aiT: '' } : {}),
        },
      });
      if (l.length && !now.aiT) app.say('AI가 어울리는 일을 골라 뒀어요. 다르면 바꿔 주세요');
    }, 700);
  },
};
