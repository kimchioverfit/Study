// LeetCode 2302. Count Subarrays With Score Less Than K — 양수 배열이라 sliding window
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Score Less Than K · sliding window';

export const code = [
  "class Solution {",
  "public:",
  "    long long countSubarrays(vector<int>& nums, long long k) {",
  "        long long count = 0;",
  "        long long sum = 0;",
  "        int left = 0;",
  "        ",
  "        for (int right = 0; right < nums.size(); ++right) {",
  "            sum += nums[right];",
  "            ",
  "            while (sum * (right - left + 1) >= k) {",
  "                sum -= nums[left];",
  "                ++left;",
  "            }",
  "            ",
  "            count += (right - left + 1);",
  "        }",
  "        ",
  "        return count;",
  "    }",
  "};",
];

const L = { count: 4, sum: 5, left: 6, loop: 8, add: 9, cond: 11, shrinkSum: 12, shrink: 13, plus: 16, ret: 19 };

export const phases = ['초기 상태', '오른쪽 넓히기', '왼쪽 줄이기', '개수 더하기', '결과'];

export const roles = {
  compare: { label: '창 [left, right]' },
  pivot: { label: '방금 들어온 right', tag: 'right' },
  done: { label: '창에서 빠진 칸' },
  result: { label: 'right에서 끝나는 답의 시작점' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 1, maxLength: 10, min: 1, max: 9 },
  { name: 'k', label: 'k', type: 'int', min: 1, max: 200 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; k';
export const inputPlaceholder = '예: 2, 1, 4, 3, 5; 10';

export const defaultInput = { nums: [2, 1, 4, 3, 5], k: 10 };

export const presets = [
  { label: '예시 1', value: { nums: [2, 1, 4, 3, 5], k: 10 } },
  { label: '예시 2', value: { nums: [1, 1, 1], k: 5 } },
  { label: 'k가 큼', value: { nums: [3, 1, 2, 4], k: 60 } },
  { label: '하나도 없음', value: { nums: [5, 6], k: 3 } },
];

export function run({ nums, k }) {
  const t = new ArrayTrace(nums);
  let count = 0;
  let sum = 0;
  let left = 0;
  const win = (right, top) => {
    const r = {};
    for (let p = 0; p < left; p++) r[p] = 'done';
    for (let p = left; p <= right; p++) r[p] = top;
    return r;
  };
  const span = (right) => (left <= right ? { from: left, to: right, label: `score ${sum}×${right - left + 1}` } : null);

  t.record({ phase: 0, line: L.left, vars: { k, count, sum, left }, text: '원소가 모두 양수라 창을 넓히면 score가 커지고 줄이면 작아짐. 그래서 sliding window가 됨.' });

  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    t.record({
      phase: 1,
      line: L.add,
      vars: { left, right, sum, score: sum * (right - left + 1), k, count },
      pointers: { left, right },
      roles: { ...win(right, 'compare'), [right]: 'pivot' },
      range: span(right),
      text: `sum += ${nums[right]} → ${sum}. score = ${sum} × ${right - left + 1} = ${sum * (right - left + 1)}${sum * (right - left + 1) >= k ? ` ≥ ${k}` : ` < ${k}`}.`,
    });
    while (sum * (right - left + 1) >= k) {
      const out = nums[left];
      sum -= nums[left];
      ++left;
      t.record({
        phase: 2,
        line: L.shrink,
        vars: { left, right, sum, score: sum * (right - left + 1), k, count },
        pointers: left <= right ? { left, right } : { right },
        roles: win(right, 'compare'),
        range: span(right),
        text: `score가 k 이상이라 nums[${left - 1}] = ${out}을 빼고 left = ${left}. score = ${sum * (right - left + 1)}.`,
      });
    }
    const add = right - left + 1;
    count += add;
    t.record({
      phase: 3,
      line: L.plus,
      vars: { left, right, add, count },
      pointers: left <= right ? { left, right } : { right },
      roles: win(right, 'result'),
      range: span(right),
      text: add
        ? `[left..right]의 score < k이면 그 안에서 right로 끝나는 구간도 모두 < k임. 시작점 ${left}~${right}의 ${add}개 → count = ${count}.`
        : `nums[${right}] 하나만으로도 score ≥ k. 더할 구간 없음.`,
    });
  }

  t.record({ phase: 4, line: L.ret, vars: { count }, answer: count, text: `return ${count}. left와 right가 각각 한 번씩만 지나가므로 O(n).` });
  return t.steps;
}
