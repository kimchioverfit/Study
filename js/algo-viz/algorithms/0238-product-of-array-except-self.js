// LeetCode 238. Product of Array Except Self — Solution(Advanced): 왼쪽 누적곱 → 오른쪽 누적곱을 result에 바로 곱함
// code는 글의 Solution(Advanced) 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Product of Array Except Self · 왼쪽 × 오른쪽 누적곱';

export const code = [
  "class Solution {",
  "public:",
  "    vector<int> productExceptSelf(vector<int>& nums) {",
  "        int n = nums.size();",
  "        vector<int> result(n, 1);",
  "",
  "        int left = 1;",
  "        for(int i = 0; i < n; ++i) {",
  "            result[i] = left;",
  "            left *= nums[i];",
  "        }",
  "",
  "        int right = 1;",
  "        for(int i = n - 1; i >= 0; --i) {",
  "            result[i] *= right;",
  "            right *= nums[i];",
  "        }",
  "",
  "        return result;",
  "    }",
  "};",
];

const L = { init: 5, left: 7, setL: 9, mulL: 10, right: 13, mulR: 15, stepR: 16, ret: 19 };

export const phases = ['초기 상태', '왼쪽 누적곱', '오른쪽 누적곱', '결과'];

export const roles = {
  compare: { label: '지금 index i', tag: 'i' },
  pivot: { label: 'left에 곱해진 원소 (i 왼쪽)' },
  target: { label: 'right에 곱해진 원소 (i 오른쪽)' },
  result: { label: '완성된 result' },
};

export const inputLimits = { minLength: 2, maxLength: 8, min: -9, max: 9 };
export const inputLabel = 'nums';

export const defaultInput = [1, 2, 3, 4];

export const presets = [
  { label: '기본 예시', value: [1, 2, 3, 4] },
  { label: '0과 음수', value: [-1, 1, 0, -3, 3] },
  { label: '0이 두 개', value: [2, 0, 3, 0] },
  { label: '원소 두 개', value: [5, 7] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  const result = new Array(n).fill(1);
  const done = new Set();
  const resRow = (mark) => ({
    label: 'result',
    cells: result.map((v, k) => ({ text: String(v === 0 ? 0 : v), role: k === mark ? 'compare' : done.has(k) ? 'result' : undefined })),
  });
  const leftOf = (i) => Object.fromEntries([...Array(i).keys()].map((k) => [k, 'pivot']));
  const rightOf = (i) => Object.fromEntries([...Array(n).keys()].filter((k) => k > i).map((k) => [k, 'target']));

  t.record({
    phase: 0,
    line: L.init,
    vars: { n },
    aux: [resRow()],
    text: 'answer[i] = (i 왼쪽 원소들의 곱) × (i 오른쪽 원소들의 곱). result를 1로 채우고, 두 번 훑으며 각각 곱해 넣음.',
  });

  let left = 1;
  for (let i = 0; i < n; i++) {
    result[i] = left;
    t.record({
      phase: 1,
      line: L.setL,
      vars: { i, left },
      pointers: { i },
      roles: { ...leftOf(i), [i]: 'compare' },
      aux: [resRow(i)],
      text: i === 0 ? 'result[0] = left = 1. 0번 왼쪽에는 원소가 없음 (빈 곱 = 1).' : `result[${i}] = left = ${left}. nums[0..${i - 1}]의 곱임.`,
    });
    left *= nums[i];
    t.record({
      phase: 1,
      line: L.mulL,
      vars: { i, left },
      pointers: { i },
      roles: { ...leftOf(i + 1) },
      aux: [resRow()],
      text: `left *= nums[${i}] → left = ${left}. 다음 칸을 위해 자기 자신을 곱해 둠.`,
    });
  }

  let right = 1;
  for (let i = n - 1; i >= 0; i--) {
    result[i] *= right;
    if (result[i] === 0) result[i] = 0; // -0 표시 방지
    done.add(i);
    t.record({
      phase: 2,
      line: L.mulR,
      vars: { i, right, 'result[i]': result[i] },
      pointers: { i },
      roles: { ...rightOf(i), [i]: 'compare' },
      aux: [resRow(i)],
      text:
        i === n - 1
          ? `result[${i}] *= right = 1. 마지막 칸 오른쪽에는 원소가 없음 → result[${i}] = ${result[i]} 완성.`
          : `result[${i}] *= right = ${right} → ${result[i]}. 왼쪽 곱 × nums[${i + 1}..${n - 1}]의 곱이라 완성됨.`,
    });
    right *= nums[i];
    t.record({
      phase: 2,
      line: L.stepR,
      vars: { i, right },
      pointers: { i },
      roles: rightOf(i - 1),
      aux: [resRow()],
      text: `right *= nums[${i}] → right = ${right}.`,
    });
  }

  t.record({
    phase: 3,
    line: L.ret,
    roles: Object.fromEntries(nums.map((_, k) => [k, 'result'])),
    aux: [resRow()],
    answer: result.map((v) => (v === 0 ? 0 : v)),
    text: `return [${result.join(', ')}]. 나눗셈 없이 O(n), result 말고는 변수 두 개만 씀.`,
  });
  return t.steps;
}
