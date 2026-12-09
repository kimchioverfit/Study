// LeetCode 20. Valid Parentheses — 여는 괄호를 쌓고 닫는 괄호로 꺼냄
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Valid Parentheses · stack';

export const code = [
  "class Solution {",
  "public:",
  "    bool isValid(string s) {",
  "        unordered_map<char, char> um = {{')', '('}, {']', '['}, {'}', '{'}};",
  "        stack<char> stack;",
  "        for (char& c : s) {",
  "            if (um.find(c) != um.end()) { ",
  "                //find함수는 찾고자하는 타겟이 없으면 .end()를 반환한다.",
  "                if (!stack.empty() && stack.top() == um[c]) {",
  "                    stack.pop();",
  "                } else {",
  "                    return false;",
  "                }",
  "            } else {",
  "                stack.push(c);",
  "            }",
  "        }",
  "        return stack.empty();",
  "    }",
  "};",
];

const L = { init: 5, pop: 10, bad: 12, push: 15, ret: 18 };

export const phases = ['초기 상태', '쌓기 · 꺼내기', '결과'];

export const roles = {
  pivot: { label: '지금 보는 괄호' },
  compare: { label: 'stack에 있는 여는 괄호' },
  result: { label: '짝이 맞은 괄호' },
  target: { label: '짝이 맞지 않음' },
};

export function parseInput(text) {
  const s = String(text).trim().replace(/^"(.*)"$/, '$1');
  if (s.length < 1 || s.length > 12) return { ok: false, error: `1~12글자여야 함 (현재 ${s.length})` };
  if (!/^[()[\]{}]+$/.test(s)) return { ok: false, error: '( ) [ ] { } 만 쓸 수 있음' };
  return { ok: true, value: s };
}
export const formatInput = (s) => s;
export const inputLabel = 's';
export const inputPlaceholder = '예: ([]){}';

export const defaultInput = '([{}])()';

export const presets = [
  { label: '중첩', value: '([{}])()' },
  { label: '나란히', value: '()[]{}' },
  { label: '종류가 다름', value: '(]' },
  { label: '순서가 다름', value: '([)]' },
  { label: '안 닫힘', value: '((' },
  { label: '먼저 닫힘', value: ')(' },
];

const PAIR = { ')': '(', ']': '[', '}': '{' };

export function run(s) {
  const t = new ArrayTrace(s.split(''));
  const stack = []; // s의 index를 담아 두고 글자로 보여 줌
  const matched = {};
  const row = (topRole) => ({
    label: 'stack',
    cells: stack.map((p, k) => ({ text: s[p], role: k === stack.length - 1 && topRole ? topRole : 'compare', mark: k === stack.length - 1 ? 'top' : undefined })),
  });
  const base = () => ({ ...matched, ...Object.fromEntries(stack.map((p) => [p, 'compare'])) });

  t.record({ phase: 0, line: L.init, aux: [row()], text: '빈 stack에서 시작함. um은 닫는 괄호에서 짝이 되는 여는 괄호를 찾는 표임.' });

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const open = PAIR[c];
    if (!open) {
      stack.push(i);
      t.record({ phase: 1, line: L.push, vars: { c }, pointers: { c: i }, roles: { ...base(), [i]: 'pivot' }, aux: [row('pivot')], text: `'${c}'는 여는 괄호. stack에 쌓음.` });
      continue;
    }
    const top = stack.at(-1);
    if (top !== undefined && s[top] === open) {
      stack.pop();
      matched[top] = 'result';
      matched[i] = 'result';
      t.record({ phase: 1, line: L.pop, vars: { c, 'um[c]': open }, pointers: { c: i }, roles: base(), aux: [row()], text: `'${c}'의 짝은 '${open}'. stack의 맨 위와 같으므로 꺼냄.` });
      continue;
    }
    t.record({
      phase: 2,
      line: L.bad,
      vars: { c, 'um[c]': open },
      pointers: { c: i },
      roles: { ...base(), [i]: 'target', ...(top !== undefined ? { [top]: 'target' } : {}) },
      aux: [row('target')],
      answer: false,
      text: top === undefined ? `'${c}'를 만났는데 stack이 비어 있음. 열린 괄호가 없으므로 return false.` : `'${c}'의 짝은 '${open}'인데 맨 위는 '${s[top]}'. return false.`,
    });
    return t.steps;
  }

  const ok = stack.length === 0;
  t.record({
    phase: 2,
    line: L.ret,
    roles: ok ? base() : { ...matched, ...Object.fromEntries(stack.map((p) => [p, 'target'])) },
    aux: [row(ok ? undefined : 'target')],
    answer: ok,
    text: ok ? 'stack이 비었음. 모든 괄호의 짝이 맞으므로 return true.' : `닫히지 않은 괄호가 ${stack.length}개 남음. return false.`,
  });
  return t.steps;
}
