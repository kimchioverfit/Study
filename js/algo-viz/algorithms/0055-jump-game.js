// LeetCode 55. Jump Game — Solution (Recursion): 가능한 점프를 모두 재귀로 시도함 (시간 초과 풀이)
// code는 글의 Solution (Recurssion) 코드 블록과 글자 하나까지 같아야 함.
// 호출이 지수적으로 늘 수 있어서 step 수에 상한을 둠.

import { ArrayTrace } from '../trace.js';

export const title = 'Jump Game · 재귀로 모든 점프 시도';

export const code = [
  "class Solution {",
  "public:",
  "    bool canJump(vector<int>& nums) {",
  "        return possibility(nums, 0);",
  "    }",
  "    ",
  "    bool possibility(vector<int>& nums, int index) {",
  "        if (index >= nums.size() - 1) {",
  "            // 마지막 위치를 초과하거나 도달하면 true 반환",
  "            return true;",
  "        }",
  "        if (nums[index] == 0) {",
  "            // 현재 위치에서 이동할 수 없는 경우 false 반환",
  "            return false;",
  "        }",
  "        int maxJump = nums[index];",
  "        // 현재 위치에서 가능한 모든 점프를 시도",
  "        for (int jump = 1; jump <= maxJump; ++jump) {",
  "            if (possibility(nums, index + jump)) {",
  "                return true;",
  "            }",
  "        }",
  "        return false;",
  "    }",
  "};",
];

const L = { start: 4, fn: 7, reach: 10, zero: 14, max: 16, loop: 18, call: 19, yes: 20, no: 23 };
const MAX_STEPS = 240;

export const phases = ['재귀 호출', '끝 도달', '막힘 (0)', '점프 시도', '실패 반환', '결과'];

export const roles = {
  compare: { label: '지금 호출 index', tag: 'index' },
  pivot: { label: '호출 스택에 있는 index' },
  target: { label: '점프해 볼 칸' },
  done: { label: '전에 실패했던 index' },
  result: { label: '마지막 index' },
};

export const inputLimits = { minLength: 1, maxLength: 8, min: 0, max: 5 };
export const inputLabel = 'nums';

export const defaultInput = [2, 3, 1, 1, 4];

export const presets = [
  { label: '기본 예시', value: [2, 3, 1, 1, 4] },
  { label: '0에 막힘', value: [3, 2, 1, 0, 4] },
  { label: '되돌아가며 재시도', value: [2, 0, 2, 0, 1] },
  { label: '원소 하나', value: [0] },
  { label: '같은 칸 반복 호출', value: [4, 3, 2, 1, 0, 1] },
];

class Stop extends Error {}

export function run(nums) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  const stack = [];
  const failed = new Set();
  let calls = 0;
  let truncated = false;

  const view = (extra = {}) => {
    const r = {};
    for (const p of failed) r[p] = 'done';
    for (const p of stack) r[p] = 'pivot';
    if (stack.length) r[stack.at(-1)] = 'compare';
    return { ...r, ...extra };
  };
  const stackRow = () => ({
    label: '호출 스택',
    empty: '비어 있음',
    cells: stack.map((p, k) => ({ text: `p(${p})`, role: k === stack.length - 1 ? 'compare' : 'pivot' })),
  });
  const rec = (s) => {
    if (t.steps.length >= MAX_STEPS) throw new Stop();
    t.record({ ...s, vars: { 호출: calls, ...s.vars }, aux: [stackRow()] });
  };
  const ptr = (index) => (index < n ? { index } : {});

  function possibility(index) {
    calls++;
    stack.push(index);
    const again = failed.has(index);
    rec({
      phase: 0,
      line: L.fn,
      vars: { index },
      pointers: ptr(index),
      roles: view(),
      text: again
        ? `possibility(${index}) 호출. index ${index}은 이미 실패한 적이 있는데도 기억하지 않아서 처음부터 다시 계산함.`
        : `possibility(${index}) 호출.`,
    });
    if (index >= n - 1) {
      rec({
        phase: 1,
        line: L.reach,
        vars: { index },
        pointers: ptr(index),
        roles: view(index < n ? { [index]: 'result' } : {}),
        text: `index ${index} >= ${n - 1}. 마지막 위치에 도달(또는 넘김)했으므로 true.`,
      });
      stack.pop();
      return true;
    }
    if (nums[index] === 0) {
      rec({
        phase: 2,
        line: L.zero,
        vars: { index, 'nums[index]': 0 },
        pointers: ptr(index),
        roles: view(),
        text: `nums[${index}] == 0. 여기서는 움직일 수 없으므로 false.`,
      });
      failed.add(index);
      stack.pop();
      return false;
    }
    const maxJump = nums[index];
    for (let jump = 1; jump <= maxJump; jump++) {
      const to = index + jump;
      rec({
        phase: 3,
        line: L.call,
        vars: { index, maxJump, jump, '다음 index': to },
        pointers: ptr(index),
        roles: view(to < n ? { [to]: 'target' } : {}),
        text: `jump = ${jump}: index ${index} → ${to}로 가 봄 (최대 ${maxJump}칸).`,
      });
      if (possibility(to)) {
        rec({
          phase: 1,
          line: L.yes,
          vars: { index, jump },
          pointers: ptr(index),
          roles: view({ [n - 1]: 'result' }),
          text: `possibility(${to})가 true라서 possibility(${index})도 true를 반환함.`,
        });
        stack.pop();
        return true;
      }
    }
    rec({
      phase: 4,
      line: L.no,
      vars: { index, maxJump },
      pointers: ptr(index),
      roles: view(),
      text: `index ${index}에서 1~${maxJump}칸 점프가 모두 실패. false를 반환함.`,
    });
    failed.add(index);
    stack.pop();
    return false;
  }

  t.record({
    phase: 0,
    line: L.start,
    vars: { n },
    aux: [stackRow()],
    text: `possibility(nums, 0)부터 시작함. 각 칸에서 1칸 ~ nums[index]칸 점프를 차례로 재귀 호출해 봄.`,
  });

  let ok;
  try {
    ok = possibility(0);
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
    truncated = true;
  }

  // 상한에 걸리면 답은 Greedy(가장 멀리 갈 수 있는 위치)로 따로 구해 보여 줌
  if (truncated) {
    let far = 0;
    for (let i = 0; i < n && i <= far; i++) far = Math.max(far, i + nums[i]);
    ok = far >= n - 1;
  }
  stack.length = 0;
  t.record({
    phase: 5,
    line: L.start,
    vars: { 호출: calls },
    roles: ok ? { [n - 1]: 'result' } : {},
    aux: [stackRow()],
    answer: ok,
    truncated,
    text: truncated
      ? `호출이 너무 많아져서 ${calls}번째 호출에서 시각화를 멈춤. 이렇게 같은 칸을 계속 다시 계산하는 것이 시간 초과의 원인임. (답은 ${ok})`
      : `return ${ok}. 재귀 호출은 모두 ${calls}번. ${ok ? '마지막 index에 도달하는 경로가 있음.' : '어떤 경로로도 마지막 index에 닿지 못함.'}`,
  });
  return t.steps;
}
