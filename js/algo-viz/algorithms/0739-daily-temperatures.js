// LeetCode 739. Daily Temperatures — 아직 답을 모르는 날을 쌓아 두는 monotonic stack
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Daily Temperatures · monotonic stack';

export const code = [
  "class Solution {",
  "public:",
  "    vector<int> dailyTemperatures(vector<int>& temperatures) {",
  "        stack<int> s;",
  "        vector<int> results(temperatures.size(),0);",
  "        for(int i=0; i<temperatures.size(); i++){",
  "            ",
  "            while(!s.empty() && temperatures[s.top()]<temperatures[i]){",
  "                results[s.top()]=i-s.top();",
  "                s.pop();",
  "            }",
  "            s.push(i);",
  "        }",
  "        return results;",
  "    }",
  "};",
];

const L = { init: 5, set: 9, pop: 10, push: 12, ret: 14 };

export const phases = ['초기 상태', '답 확정 · 꺼내기', '쌓기', '결과'];

export const roles = {
  pivot: { label: '오늘 i' },
  compare: { label: '기다리는 날 (stack)' },
  target: { label: '방금 답이 정해진 날' },
  done: { label: '답이 정해진 날' },
  result: { label: '더 따뜻한 날이 있음' },
};

export const inputLimits = { minLength: 1, maxLength: 12, min: 30, max: 100 };
export const inputLabel = 'temperatures';

export const defaultInput = [73, 74, 75, 71, 69, 72, 76, 73];

export const presets = [
  { label: '예시 1', value: [73, 74, 75, 71, 69, 72, 76, 73] },
  { label: '예시 2 (오르막)', value: [30, 40, 50, 60] },
  { label: '내리막', value: [90, 80, 70, 60] },
  { label: '한 번에 해결', value: [80, 75, 70, 65, 60, 90] },
  { label: '같은 기온', value: [70, 70, 71] },
];

export function run(temps) {
  const t = new ArrayTrace(temps);
  const st = [];
  const results = new Array(temps.length).fill(0);
  const solved = new Set();
  const rows = (hotResult) => [
    { label: 's', cells: st.map((p, k) => ({ text: String(p), mark: `${temps[p]}°`, role: k === st.length - 1 ? 'compare' : undefined })) },
    { label: 'results', cells: results.map((v, k) => ({ text: String(v), role: k === hotResult ? 'target' : solved.has(k) ? 'done' : undefined })) },
  ];
  const marks = (i) => {
    const r = {};
    for (const p of solved) r[p] = 'done';
    for (const p of st) r[p] = 'compare';
    if (i !== undefined) r[i] = 'pivot';
    return r;
  };

  t.record({ phase: 0, line: L.init, aux: rows(), text: 's에는 아직 더 따뜻한 날을 못 만난 날의 index를 쌓음. results는 모두 0으로 시작함.' });

  for (let i = 0; i < temps.length; i++) {
    while (st.length && temps[st.at(-1)] < temps[i]) {
      const p = st.pop();
      results[p] = i - p;
      solved.add(p);
      t.record({
        phase: 1,
        line: L.pop,
        vars: { i, 's.top()': p },
        pointers: { i },
        roles: { ...marks(i), [p]: 'target' },
        range: { from: p, to: i, label: `${i} - ${p} = ${i - p}일` },
        aux: rows(p),
        text: `${p}번 날 ${temps[p]}° < 오늘 ${temps[i]}°. 기다리던 날이 왔으므로 results[${p}] = ${i - p}, stack에서 꺼냄.`,
      });
    }
    const top = st.at(-1);
    st.push(i);
    t.record({
      phase: 2,
      line: L.push,
      vars: { i },
      pointers: { i },
      roles: marks(i),
      aux: rows(),
      text: top === undefined ? `stack이 비어 있음. 오늘(${i}번, ${temps[i]}°)을 쌓음.` : `맨 위 ${temps[top]}° >= 오늘 ${temps[i]}°. 더 풀리는 날이 없으므로 오늘(${i}번)을 쌓음.`,
    });
  }

  t.record({
    phase: 3,
    line: L.ret,
    roles: Object.fromEntries(temps.map((_, p) => [p, solved.has(p) ? 'result' : 'compare'])),
    aux: rows(),
    answer: results.slice(),
    text: `stack에 남은 ${st.length}일은 더 따뜻한 날이 없어서 0 그대로임. return [${results.join(', ')}].`,
  });
  return t.steps;
}
