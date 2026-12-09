// LeetCode 628. Maximum Product of Three Numbers — 정렬 후 두 후보만 비교
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Maximum Product of Three · 정렬 후 두 후보';

export const code = [
  "class Solution {",
  "public:",
  "    int maximumProduct(vector<int>& nums) {",
  "        sort(nums.begin(),nums.end());",
  "        int n = nums.size();",
  "        return max(nums[n-1]*nums[n-2]*nums[n-3], nums[n-1]*nums[0]*nums[1]);",
  "    }",
  "};",
];

const L = { sort: 4, n: 5, ret: 6 };

export const phases = ['초기 상태', 'sort', '후보 1: 큰 수 셋', '후보 2: 작은 수 둘 × 가장 큰 수', '결과'];

export const roles = {
  target: { label: '후보 1 (가장 큰 셋)' },
  pivot: { label: '후보 2 (가장 작은 둘 + 가장 큰 수)' },
  result: { label: '선택된 세 수' },
};

export const inputLimits = { minLength: 3, maxLength: 10, min: -99, max: 99 };
export const inputLabel = 'nums';

export const defaultInput = [-10, -4, 1, 3, 5];

export const presets = [
  { label: '음수 둘이 이김', value: [-10, -4, 1, 3, 5] },
  { label: '예시 2', value: [1, 2, 3, 4] },
  { label: '모두 음수', value: [-1, -2, -3] },
  { label: '0 포함', value: [-5, 0, 2, 3] },
  { label: '섞임', value: [4, -7, 2, 9, -1, 6] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  const n = nums.length;

  t.record({ phase: 0, line: L.sort, text: `원소 ${n}개 중 곱이 최대인 세 수를 고름. 음수 둘을 곱하면 양수가 된다는 점이 함정임.` });

  t.sort();
  const s = t.values;
  t.record({
    phase: 1,
    line: L.sort,
    vars: { n },
    text: `sort → [${s.join(', ')}]. 큰 수는 오른쪽 끝, 절댓값이 큰 음수는 왼쪽 끝에 모임.`,
  });

  const a = s[n - 1] * s[n - 2] * s[n - 3];
  const c1 = { [n - 1]: 'target', [n - 2]: 'target', [n - 3]: 'target' };
  t.record({
    phase: 2,
    line: L.ret,
    vars: { n, '후보 1': a },
    roles: c1,
    text: `nums[n-1]*nums[n-2]*nums[n-3] = ${s[n - 1]} × ${s[n - 2]} × ${s[n - 3]} = ${a}.`,
  });

  const b = s[n - 1] * s[0] * s[1];
  const c2 = { 0: 'pivot', 1: 'pivot', [n - 1]: 'pivot' };
  t.record({
    phase: 3,
    line: L.ret,
    vars: { n, '후보 1': a, '후보 2': b },
    roles: c2,
    text: `nums[n-1]*nums[0]*nums[1] = ${s[n - 1]} × (${s[0]}) × (${s[1]}) = ${b}. 가장 작은 두 수가 음수면 곱이 커질 수 있음.`,
  });

  const best = Math.max(a, b);
  const pick = a >= b ? c1 : c2;
  t.record({
    phase: 4,
    line: L.ret,
    vars: { '후보 1': a, '후보 2': b },
    roles: Object.fromEntries(Object.keys(pick).map((k) => [k, 'result'])),
    answer: best,
    text: `return max(${a}, ${b}) = ${best}. ${a >= b ? '큰 수 셋' : '작은 수 둘 × 가장 큰 수'}가 이김.`,
  });
  return t.steps;
}
