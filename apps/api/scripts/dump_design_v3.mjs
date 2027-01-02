// 디자인 시안(3차, js/data.js에 값이 모여 있는 것)의 고정 값을 뽑는다. 시안 코드는 파일이나 통신을 못 쓰는 빈 공간에서만 돌린다.
//   node scripts/dump_design_v3.mjs <압축 푼 폴더> ../docs/handoff-v3/data.json
import fs from 'node:fs';
import vm from 'node:vm';

const [dir, out] = process.argv.slice(2);
const src = fs.readFileSync(`${dir}/js/data.js`, 'utf8');
const keys = ['RAW', 'J', 'JD', 'JT', 'W', 'EASY', 'S0', 'Y4', 'CERT', 'CJ', 'PREP', 'SITE', 'RULE', 'RULES', 'CODE', 'SENIOR', 'POST', 'FRIEND', 'ROOM', 'TALK', 'F7', 'F7N', 'FME', 'PF0', 'FORM', 'PRE', 'FIELD', 'KIND6', 'DEPT', 'TRACK'];
const got = vm.runInContext(`${src}\nJSON.stringify({${keys}})`, vm.createContext({}), { timeout: 5000 });
fs.writeFileSync(out, JSON.stringify(JSON.parse(got), null, 1));
console.log(Object.entries(JSON.parse(got)).map(([k, v]) => `${k} ${Array.isArray(v) ? v.length : Object.keys(v).length}`).join(', '));
