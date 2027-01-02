// 디자인 시안(2차, js/ 폴더로 나뉜 것)에 적힌 고정 값을 뽑는다. 시안 코드는 파일이나 통신을 못 쓰는 빈 공간에서만 돌린다.
//   node scripts/dump_design.mjs <압축 푼 폴더> ../docs/handoff-v2/data.json
import fs from 'node:fs';
import vm from 'node:vm';

const [dir, out] = process.argv.slice(2);
const read = (f) => fs.readFileSync(`${dir}/js/${f}.js`, 'utf8');
const one = (file, name) => { // 다른 코드를 부르지 않는 상수 하나만 떼어 온다
  const src = read(file), at = src.indexOf(`${name}=`); if (at < 0) throw new Error(`${file}.js에 ${name}이 없음`);
  let i = at + name.length + 1, deep = 0, quote = '';
  for (; i < src.length; i++) { const c = src[i]; if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; } if (`'"\``.includes(c)) quote = c; else if ('[{('.includes(c)) deep++; else if (']})'.includes(c)) { deep--; if (!deep) { i++; break; } } }
  return `const ${name}=${src.slice(at + name.length + 1, i)};`;
};
const parts = [read('courses'), read('data'), one('core', 'RULE'), one('me', 'QS'), one('me', 'HL'), one('folio', 'FLD'), one('screens', 'CODE')];
const keys = ['KIND', 'KS', 'TASK', 'JOBS', 'TJ', 'COL', 'TN', 'NP', 'AREA', 'C', 'PEOPLE', 'SENIOR', 'POSTS', 'FRIENDS', 'RULE', 'QS', 'HL', 'FLD', 'CODE'];
const got = vm.runInContext(`${parts.join('\n')}\nJSON.stringify({${keys}})`, vm.createContext({ structuredClone }), { timeout: 5000 });
fs.writeFileSync(out, JSON.stringify(JSON.parse(got), null, 1));
console.log(Object.entries(JSON.parse(got)).map(([k, v]) => `${k} ${Array.isArray(v) ? v.length : Object.keys(v).length}`).join(', '));
