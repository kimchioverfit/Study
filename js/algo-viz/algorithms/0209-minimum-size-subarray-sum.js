// LeetCode 209. Minimum Size Subarray Sum — 늘렸다가 조건을 만족하는 동안 줄이는 sliding window
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Minimum Size Subarray Sum · sliding window';

export const code = [
  "class Solution {",
  "public:",
  "    int minSubArrayLen(int target, vector<int>& nums) {",
  "        int n = nums.size();",
  "        int minLength = INT_MAX; // 최소 길이 초기화",
  "        int start = 0;           // 윈도우 시작 포인터",
  "        int sum = 0;             // 현재 윈도우의 합",
  "",
  "        // end 포인터를 이동하며 윈도우 확장",
  "        for (int end = 0; end < n; ++end) {",
  "            sum += nums[end];",
  "",
  "            // sum이 target 이상인 경우, 윈도우 크기를 줄여보며 최소 길이를 갱신",
  "            while (sum >= target) {",
  "                minLength = min(minLength, end - start + 1);",
  "                sum -= nums[start++]; // 시작 포인터를 이동하며 윈도우 축소",
  "            }",
  "        }",
  "",
  "        // 만약 최소 길이가 갱신되지 않았다면 조건을 만족하는 부분 배열이 없음",
  "        return (minLength == INT_MAX) ? 0 : minLength;",
  "    }",
  "};",
];

const L = { init: 7, add: 11, min: 15, shrink: 16, ret: 21 };

export const phases = ['초기 상태', '오른쪽 확장', '왼쪽 축소', '결과'];

export const roles = {
  compare: { label: '윈도 [start, end]' },
  pivot: { label: '방금 더한 nums[end]' },
  done: { label: '윈도에서 뺀 칸' },
  result: { label: '가장 짧은 구간' },
};

const FIELDS = [
  { name: 'target', label: 'target', type: 'int', min: 1, max: 999 },
  { name: 'nums', label: 'nums', type: 'ints', minLength: 1, maxLength: 12, min: 1, max: 99 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'target; nums';
export const inputPlaceholder = '예: 7; 2, 3, 1, 2, 4, 3';

export const defaultInput = { target: 7, nums: [2, 3, 1, 2, 4, 3] };

export const presets = [
  { label: '예시 1', value: { target: 7, nums: [2, 3, 1, 2, 4, 3] } },
  { label: '예시 2', value: { target: 4, nums: [1, 4, 4] } },
  { label: '예시 3 (없음)', value: { target: 11, nums: [1, 1, 1, 1, 1, 1, 1, 1] } },
  { label: '큰 값 하나', value: { target: 10, nums: [1, 2, 3, 12, 1, 1] } },
  { label: '전체가 답', value: { target: 15, nums: [1, 2, 3, 4, 5] } },
];

export function run({ target, nums }) {
  const t = new ArrayTrace(nums);
  let start = 0;
  let sum = 0;
  let minLength = Infinity;
  let best = null;
  const show = () => (minLength === Infinity ? 'INT_MAX' : minLength);
  const marks = (end, last) => {
    const r = {};
    for (let p = 0; p <= end; p++) r[p] = p < start ? 'done' : 'compare';
    if (last && start <= end) r[end] = 'pivot';
    return r;
  };
  const ptr = (end) => (start <= end ? { start, end } : { end });
  const span = (end) => (start <= end ? { from: start, to: end, label: `합 ${sum}` } : null);

  t.record({ phase: 0, line: L.init, vars: { target, start, sum, minLength: show() }, text: 'start = 0, sum = 0, minLength = INT_MAX(아직 못 찾음).' });

  for (let end = 0; end < nums.length; ++end) {
    sum += nums[end];
    t.record({
      phase: 1,
      line: L.add,
      vars: { target, start, end, sum, minLength: show() },
      pointers: ptr(end),
      roles: marks(end, true),
      range: span(end),
      text: `nums[${end}] = ${nums[end]} 더해서 sum = ${sum}. ${sum >= target ? `${target} 이상이므로 줄여 봄.` : `${target}보다 작으므로 더 늘림.`}`,
    });
    while (sum >= target) {
      const len = end - start + 1;
      const better = len < minLength;
      if (better) {
        minLength = len;
        best = [start, end];
      }
      t.record({
        phase: 2,
        line: L.min,
        vars: { target, start, end, sum, minLength: show() },
        pointers: ptr(end),
        roles: marks(end),
        range: { from: start, to: end, label: `길이 ${len}` },
        text: `sum ${sum} >= ${target}. 길이 ${end} - ${start} + 1 = ${len}${better ? `, minLength = ${len} 갱신.` : `, minLength = ${minLength} 유지.`}`,
      });
      const out = nums[start];
      sum -= out;
      start++;
      t.record({
        phase: 2,
        line: L.shrink,
        vars: { target, start, end, sum, minLength: show() },
        pointers: ptr(end),
        roles: marks(end),
        range: span(end),
        text: `왼쪽 값(${out})을 빼서 sum = ${sum}, start = ${start}. ${sum >= target ? '아직 target 이상이라 계속 줄임.' : 'target보다 작아져서 축소를 멈춤.'}`,
      });
    }
  }

  const answer = best ? minLength : 0;
  const fin = {};
  if (best) for (let p = best[0]; p <= best[1]; p++) fin[p] = 'result';
  t.record({
    phase: 3,
    line: L.ret,
    vars: { target, minLength: show() },
    roles: fin,
    range: best ? { from: best[0], to: best[1], label: `길이 ${answer}` } : null,
    answer,
    text: best ? `return ${answer}. 처음 찾은 최단 구간은 [${nums.slice(best[0], best[1] + 1).join(', ')}].` : 'minLength가 INT_MAX 그대로임. 조건을 만족하는 구간이 없으므로 return 0.',
  });
  return t.steps;
}
