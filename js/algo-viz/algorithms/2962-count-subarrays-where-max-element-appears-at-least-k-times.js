// LeetCode 2962. Count Subarrays Where Max Element Appears at Least K Times — 창이 k개를 넘지 않게 유지하고 start를 더함
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Max Element at Least K Times · start 세기';

export const code = [
  "class Solution {",
  "public:",
  "    long long countSubarrays(vector<int>& nums, int k) {",
  "        int n = nums.size();",
  "        int M = *max_element(nums.begin(), nums.end());",
  "        ",
  "        long long result = 0;",
  "        int start = 0; ",
  "        int cntM = 0; ",
  "        ",
  "        for (int end = 0; end < n; ++end) {",
  "            if (nums[end] == M) ",
  "                ++cntM;",
  "            ",
  "            while (cntM >= k) {",
  "                if (nums[start] == M) ",
  "                    --cntM;",
  "                ++start;",
  "            }",
  "",
  "            result += start;",
  "        }",
  "        ",
  "        return result;",
  "    }",
  "};",
];

const L = { n: 4, M: 5, result: 7, start: 8, cnt: 9, loop: 11, inc: 13, cond: 15, dec: 17, shift: 18, plus: 21, ret: 24 };

export const phases = ['초기 상태', 'end 넓히기', 'start 밀기', '개수 더하기', '결과'];

export const roles = {
  pivot: { label: '최댓값 M' },
  compare: { label: '창 [start, end]' },
  result: { label: '답이 되는 시작점 0..start-1' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 1, maxLength: 10, min: 1, max: 9 },
  { name: 'k', label: 'k', type: 'int', min: 1, max: 10 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; k';
export const inputPlaceholder = '예: 1, 3, 2, 3, 3; 2';

export const defaultInput = { nums: [1, 3, 2, 3, 3], k: 2 };

export const presets = [
  { label: '예시 1', value: { nums: [1, 3, 2, 3, 3], k: 2 } },
  { label: '예시 2 (0)', value: { nums: [1, 4, 2, 1], k: 3 } },
  { label: 'k = 1', value: { nums: [2, 5, 1, 5], k: 1 } },
  { label: '최댓값만', value: { nums: [7, 7, 7], k: 2 } },
];

export function run({ nums, k }) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  const M = Math.max(...nums);
  let result = 0;
  let start = 0;
  let cntM = 0;
  const base = (end, starts = false) => {
    const r = {};
    for (let p = 0; p <= end; p++) {
      if (starts && p < start) r[p] = 'result';
      else if (p >= start) r[p] = nums[p] === M ? 'pivot' : 'compare';
      else if (nums[p] === M) r[p] = 'pivot';
    }
    return r;
  };

  const ms = {};
  nums.forEach((v, i) => v === M && (ms[i] = 'pivot'));
  t.record({ phase: 0, line: L.M, vars: { M, k, result }, roles: ms, text: `M = ${M}. M이 k번 이상 들어간 구간을 셈. 창 [start, end]는 M이 k개 미만이 되도록 유지함.` });

  for (let end = 0; end < n; ++end) {
    if (nums[end] === M) ++cntM;
    t.record({
      phase: 1,
      line: nums[end] === M ? L.inc : L.loop,
      vars: { start, end, cntM, result },
      pointers: { start: Math.min(start, end), end },
      roles: base(end),
      range: { from: start, to: end, label: `M ${cntM}개` },
      text: nums[end] === M ? `nums[${end}] = M → cntM = ${cntM}.` : `nums[${end}] = ${nums[end]}는 M이 아님. cntM = ${cntM}.`,
    });
    while (cntM >= k) {
      if (nums[start] === M) --cntM;
      ++start;
      t.record({
        phase: 2,
        line: L.shift,
        vars: { start, end, cntM, result },
        pointers: { start: Math.min(start, end), end },
        roles: base(end),
        range: start <= end ? { from: start, to: end, label: `M ${cntM}개` } : null,
        text: `M이 k개 이상이라 start를 밀어 start = ${start}, cntM = ${cntM}. 시작점 ${start - 1}에서 end까지는 M이 k개 이상이었음.`,
      });
    }
    result += start;
    t.record({
      phase: 3,
      line: L.plus,
      vars: { start, end, cntM, result },
      pointers: { start: Math.min(start, end), end },
      roles: base(end, true),
      range: start > 0 ? { from: 0, to: start - 1, label: `${start}개` } : null,
      text: start
        ? `end에서 끝나고 0~${start - 1}에서 시작하는 구간은 모두 M이 k개 이상 → result += ${start} → ${result}.`
        : `아직 M이 k개인 구간이 없음. result += 0.`,
    });
  }

  t.record({ phase: 4, line: L.ret, vars: { result }, roles: ms, answer: result, text: `return ${result}.` });
  return t.steps;
}
