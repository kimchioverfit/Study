// LeetCode 3442. Maximum Difference Between Even and Odd Frequency I — 홀수 빈도의 최댓값 - 짝수 빈도의 최솟값
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Even and Odd Frequency · 최대 홀수 - 최소 짝수';

export const code = [
  "class Solution {",
  "public:",
  "    int maxDifference(string s) {",
  "        map<int,int> temp;",
  "        int a = 0;",
  "        int b = INT_MAX;",
  "        for(auto c:s){",
  "            temp[c]++;",
  "        }",
  "        for(auto c:s){",
  "            if(temp[c]%2==1 && temp[c]>a) a = temp[c];",
  "            else if(temp[c]%2==0 && temp[c]<b) b = temp[c];",
  "        }",
  "        cout << a <<endl;",
  "        cout << b <<endl;",
  "        return (a-b);",
  "    }",
  "};",
];

const L = { map: 4, a: 5, b: 6, count: 8, odd: 11, even: 12, ret: 16 };

export const phases = ['빈도 세기', '홀수 · 짝수 확인', '결과'];

export const roles = {
  compare: { label: '지금 글자', tag: 'c' },
  pivot: { label: '홀수 빈도 최댓값 a' },
  target: { label: '짝수 빈도 최솟값 b' },
};

export function parseInput(text) {
  const s = String(text).trim().replace(/^"(.*)"$/, '$1');
  if (!/^[a-z]{3,12}$/.test(s)) return { ok: false, error: '영어 소문자 3~12글자여야 함' };
  const f = {};
  for (const c of s) f[c] = (f[c] || 0) + 1;
  const vals = Object.values(f);
  if (!vals.some((v) => v % 2) || !vals.some((v) => v % 2 === 0)) return { ok: false, error: '빈도가 홀수인 글자와 짝수인 글자가 하나 이상씩 있어야 함' };
  return { ok: true, value: s };
}
export const formatInput = (s) => s;
export const inputLabel = 's';
export const inputPlaceholder = '예: aaaaabbc';

export const defaultInput = 'aaaaabbc';

export const presets = [
  { label: '예시 1', value: 'aaaaabbc' },
  { label: '예시 2', value: 'abcabcab' },
  { label: '음수 답', value: 'aabbbbc' },
  { label: '여러 짝수', value: 'zzzzyyxxxxw' },
];

export function run(s) {
  const chars = s.split('');
  const t = new ArrayTrace(chars);
  const temp = new Map();
  for (const c of chars) temp.set(c, (temp.get(c) || 0) + 1);
  const keys = [...temp.keys()].sort();
  let a = 0;
  let b = Infinity;
  let aKey = null;
  let bKey = null;
  const show = (x) => (x === Infinity ? 'INT_MAX' : x);
  const mapRow = (hot) => ({
    label: 'temp',
    cells: keys.map((c) => ({ text: `${c}→${temp.get(c)}`, role: c === hot ? 'compare' : c === aKey ? 'pivot' : c === bKey ? 'target' : undefined })),
  });
  const marks = (hot) => {
    const r = {};
    chars.forEach((c, i) => {
      if (c === aKey) r[i] = 'pivot';
      else if (c === bKey) r[i] = 'target';
    });
    if (hot !== undefined) r[hot] = 'compare';
    return r;
  };

  t.record({
    phase: 0,
    line: L.count,
    vars: { a, b: show(b) },
    aux: [mapRow()],
    text: `빈도: ${keys.map((c) => `${c}=${temp.get(c)}`).join(', ')}. 차이를 최대로 하려면 홀수 빈도는 가장 크게, 짝수 빈도는 가장 작게 골라야 함.`,
  });

  chars.forEach((c, i) => {
    const f = temp.get(c);
    let text;
    let line;
    if (f % 2 === 1 && f > a) {
      a = f;
      aKey = c;
      line = L.odd;
      text = `'${c}'의 빈도 ${f}는 홀수이고 a보다 커서 a = ${a}.`;
    } else if (f % 2 === 0 && f < b) {
      b = f;
      bKey = c;
      line = L.even;
      text = `'${c}'의 빈도 ${f}는 짝수이고 b보다 작아서 b = ${b}.`;
    } else {
      line = f % 2 ? L.odd : L.even;
      text = `'${c}'의 빈도 ${f}는 ${f % 2 ? `홀수지만 a = ${a}보다 크지 않음` : `짝수지만 b = ${show(b)}보다 작지 않음`}.`;
    }
    t.record({ phase: 1, line, vars: { c, 'temp[c]': f, a, b: show(b) }, pointers: { c: i }, roles: marks(i), aux: [mapRow(c)], text });
  });

  t.record({ phase: 2, line: L.ret, vars: { a, b }, roles: marks(), aux: [mapRow()], answer: a - b, text: `return a - b = ${a} - ${b} = ${a - b}.` });
  return t.steps;
}
