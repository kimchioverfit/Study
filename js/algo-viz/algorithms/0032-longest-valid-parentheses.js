// LeetCode 32. Longest Valid Parentheses — stack에 index를 담아 길이를 잼
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Longest Valid Parentheses · index stack';

export const code = [
  "class Solution {",
  "public:",
  "    int longestValidParentheses(string s) {",
  "        int maxLen = 0; // 최장 유효 길이",
  "        stack<int> mystack;",
  "        mystack.push(-1); // 초기값으로 기준 인덱스를 넣어줌",
  "",
  "        for (int i = 0; i < s.size(); i++) {",
  "            if (s[i] == '(') {",
  "                mystack.push(i); // 여는 괄호의 인덱스를 저장",
  "            } else {",
  "                mystack.pop(); // 스택에서 여는 괄호를 제거",
  "                if (mystack.empty()) {",
  "                    mystack.push(i); // 스택이 비었으면 현재 인덱스를 기준으로 갱신",
  "                } ",
  "                else {",
  "                    maxLen = max(maxLen, i - mystack.top()); // 현재 유효한 길이를 계산",
  "                }",
  "            }",
  "        }",
  "",
  "        return maxLen;",
  "    }",
  "};",
];

const L = { init: 6, push: 10, pop: 12, base: 14, max: 17, ret: 22 };

export const phases = ['초기 상태', '쌓기 · 꺼내기', '길이 재기', '결과'];

export const roles = {
  pivot: { label: '지금 보는 괄호' },
  compare: { label: 'stack에 있는 여는 괄호' },
  target: { label: '기준이 된 닫는 괄호' },
  result: { label: '유효한 구간' },
};

export function parseInput(text) {
  const s = String(text).trim().replace(/^"(.*)"$/, '$1');
  if (s.length > 12) return { ok: false, error: `12글자 이하여야 함 (현재 ${s.length})` };
  if (!/^[()]*$/.test(s)) return { ok: false, error: '( 와 ) 만 쓸 수 있음' };
  return { ok: true, value: s };
}
export const formatInput = (s) => s;
export const inputLabel = 's';
export const inputPlaceholder = '예: )()())';

export const defaultInput = ')()())';

export const presets = [
  { label: '예시 2', value: ')()())' },
  { label: '예시 1', value: '(()' },
  { label: '중간에 끊김', value: '()(()' },
  { label: '중첩 + 이어짐', value: '(()())()' },
  { label: '빈 문자열', value: '' },
];

export function run(s) {
  const t = new ArrayTrace(s.split(''));
  const st = [-1];
  let maxLen = 0;
  let best = null;
  const row = (hot) => ({ label: 'mystack', cells: st.map((p, k) => ({ text: String(p), role: k === st.length - 1 ? hot : undefined, mark: k === st.length - 1 ? 'top' : undefined })) });
  const base = () => Object.fromEntries(st.filter((p) => p >= 0).map((p) => [p, s[p] === '(' ? 'compare' : 'target']));

  t.record({ phase: 0, line: L.init, vars: { maxLen }, aux: [row()], text: 'stack에 -1을 미리 넣음. 유효한 구간이 시작되기 바로 앞 위치(기준)를 뜻함.' });

  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      st.push(i);
      t.record({ phase: 1, line: L.push, vars: { i, maxLen }, pointers: { i }, roles: { ...base(), [i]: 'pivot' }, aux: [row('pivot')], text: `'('의 index(${i})를 쌓음.` });
      continue;
    }
    const popped = st.pop();
    if (st.length === 0) {
      st.push(i);
      t.record({
        phase: 1,
        line: L.base,
        vars: { i, maxLen },
        pointers: { i },
        roles: base(),
        aux: [row('target')],
        text: `기준이던 값(${popped})을 꺼내 stack이 빔. 짝이 없는 ')'라서 여기서 구간이 끊김. 지금 위치(${i})를 새 기준으로 넣음.`,
      });
      continue;
    }
    const top = st.at(-1);
    const len = i - top;
    const better = len > maxLen;
    if (better) {
      maxLen = len;
      best = [top + 1, i];
    }
    const roles = base();
    for (let p = top + 1; p <= i; p++) roles[p] = 'result';
    roles[i] = 'pivot';
    t.record({
      phase: 2,
      line: L.max,
      vars: { i, 'top()': top, maxLen },
      pointers: { i },
      roles,
      range: { from: top + 1, to: i, label: `길이 ${len}` },
      aux: [row()],
      text: `${popped}번 '('와 짝이 됨. 남은 맨 위가 ${top}이므로 길이는 ${i} - ${top < 0 ? `(${top})` : top} = ${len}. ${better ? `maxLen = ${maxLen} 갱신.` : `maxLen = ${maxLen} 유지.`}`,
    });
  }

  const fin = {};
  if (best) for (let p = best[0]; p <= best[1]; p++) fin[p] = 'result';
  t.record({
    phase: 3,
    line: L.ret,
    vars: { maxLen },
    roles: fin,
    range: best ? { from: best[0], to: best[1], label: `길이 ${maxLen}` } : null,
    aux: [row()],
    answer: maxLen,
    text: best ? `return ${maxLen}. 처음 찾은 최장 구간은 "${s.slice(best[0], best[1] + 1)}".` : 'return 0. 유효한 구간이 없음.',
  });
  return t.steps;
}
