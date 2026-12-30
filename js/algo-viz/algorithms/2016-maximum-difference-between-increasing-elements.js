// LeetCode 2016. Maximum Difference Between Increasing Elements — 지금까지의 최솟값만 기억
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Maximum Difference · 최솟값 기억';

export const code = [
  "class Solution {",
  "public:",
  "    int maximumDifference(vector<int>& nums) {",
  "        int diff = -1;",
  "        int minval = nums[0];",
  "        for (int i = 1; i < nums.size(); ++i) {",
  "            if (nums[i] > minval) {",
  "                diff = max(diff, nums[i] - minval);",
  "            } else {",
  "                minval = nums[i];",
  "            }",
  "        }",
  "        return diff;",
  "    }",
  "};",
];

const L = { diff: 4, min: 5, loop: 6, cmp: 7, upd: 8, newMin: 10, ret: 13 };

export const phases = ['초기 상태', '차이 갱신', '최솟값 갱신', '결과'];

export const roles = {
  pivot: { label: 'minval (지금까지 최솟값)', tag: 'min' },
  compare: { label: '지금 j', tag: 'j' },
  target: { label: '최대 차이의 i, j' },
  done: { label: '지나간 칸' },
  result: { label: '정답 i, j' },
};

export const inputLimits = { minLength: 2, maxLength: 12, min: 1, max: 99 };
export const inputLabel = 'nums';

export const defaultInput = [7, 1, 5, 4];

export const presets = [
  { label: '기본 예시', value: [7, 1, 5, 4] },
  { label: '계속 감소 (-1)', value: [9, 4, 3, 2] },
  { label: '예시 3', value: [1, 5, 2, 10] },
  { label: '같은 값만', value: [3, 3, 3] },
  { label: '최솟값이 늦게 옴', value: [4, 9, 2, 5, 1, 3] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  let diff = -1;
  let minval = nums[0];
  let minAt = 0;
  let best = null;
  const marks = (j, extra = {}) => {
    const r = {};
    for (let p = 0; p < j; p++) r[p] = 'done';
    if (best) {
      r[best[0]] = 'target';
      r[best[1]] = 'target';
    }
    r[minAt] = 'pivot';
    return { ...r, ...extra };
  };

  t.record({
    phase: 0,
    line: L.min,
    vars: { diff, minval },
    pointers: { min: 0 },
    roles: { 0: 'pivot' },
    text: `diff = -1 (아직 조건을 만족하는 쌍 없음), minval = nums[0] = ${minval}.`,
  });

  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > minval) {
      const d = nums[i] - minval;
      const better = d > diff;
      if (better) {
        diff = d;
        best = [minAt, i];
      }
      t.record({
        phase: 1,
        line: L.upd,
        vars: { j: i, 'nums[j]': nums[i], minval, diff },
        pointers: { min: minAt, j: i },
        roles: marks(i, { [i]: 'compare' }),
        range: best ? { from: best[0], to: best[1], label: `+${diff}` } : null,
        text: better
          ? `${nums[i]} > minval ${minval}. 차이 ${d}가 지금까지 최대라 diff = ${diff}.`
          : `${nums[i]} > minval ${minval}. 차이 ${d}는 diff = ${diff}보다 크지 않음.`,
      });
    } else {
      const old = minval;
      minval = nums[i];
      minAt = i;
      t.record({
        phase: 2,
        line: L.newMin,
        vars: { j: i, 'nums[j]': nums[i], minval, diff },
        pointers: { min: minAt },
        roles: marks(i),
        range: best ? { from: best[0], to: best[1], label: `+${diff}` } : null,
        text:
          nums[i] === old
            ? `${nums[i]} == minval. 같은 값은 nums[i] < nums[j] 조건을 못 만족함. minval은 그대로 ${minval}.`
            : `${nums[i]} < minval ${old}. 더 작은 값이라 minval = ${minval}. 앞으로의 j는 이 값과 비교하는 게 유리함.`,
      });
    }
  }

  t.record({
    phase: 3,
    line: L.ret,
    vars: { diff },
    roles: best ? { [best[0]]: 'result', [best[1]]: 'result' } : {},
    range: best ? { from: best[0], to: best[1], label: `+${diff}` } : null,
    answer: diff,
    text: best
      ? `return ${diff}. i = ${best[0]} (${nums[best[0]]}), j = ${best[1]} (${nums[best[1]]}).`
      : 'return -1. 뒤에 더 큰 값이 오는 쌍이 하나도 없음.',
  });
  return t.steps;
}
