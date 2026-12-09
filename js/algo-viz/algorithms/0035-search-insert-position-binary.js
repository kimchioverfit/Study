// LeetCode 35. Search Insert Position — lower bound 이진 탐색
// code는 글의 이진 탐색 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export { parseInput, formatInput, inputLabel, inputPlaceholder, defaultInput, presets } from './0035-search-insert-position.js';

export const title = 'Search Insert Position · lower bound O(log n)';

export const code = [
  "class Solution {",
  "public:",
  "    int searchInsert(vector<int>& nums, int target) {",
  "        int left = 0, right = nums.size();",
  "        while (left < right) {",
  "            int mid = left + (right - left) / 2;",
  "            if (nums[mid] < target) left = mid + 1;",
  "            else right = mid;",
  "        }",
  "        return left;",
  "    }",
  "};",
];

const L = { init: 4, less: 7, right: 8, ret: 10 };

export const phases = ['초기 상태', '절반 버리기', '결과'];

export const roles = {
  compare: { label: '답이 있을 수 있는 칸' },
  pivot: { label: 'nums[mid]' },
  done: { label: '버린 칸' },
  result: { label: 'target이 들어갈 자리' },
};

export function run({ nums, target }) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  let left = 0;
  let right = n;
  const marks = (mid) => {
    const r = Object.fromEntries(nums.map((_, p) => [p, p >= left && p < right ? 'compare' : 'done']));
    if (mid !== undefined) r[mid] = 'pivot';
    return r;
  };
  t.record({
    phase: 0,
    line: L.init,
    vars: { left, right, target },
    pointers: { left },
    roles: marks(),
    text: `답은 0부터 ${n}까지 가능함 (${n}은 맨 뒤). 그래서 right = ${n - 1}이 아니라 ${n}에서 시작함.`,
  });
  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    const less = nums[mid] < target;
    t.record({
      phase: 1,
      line: less ? L.less : L.right,
      vars: { left, mid, right, target },
      pointers: { left, mid, right },
      roles: marks(mid),
      text: less
        ? `nums[${mid}] = ${nums[mid]} < ${target}. ${mid} 이하는 답이 될 수 없음: left = ${mid + 1}.`
        : `nums[${mid}] = ${nums[mid]} >= ${target}. ${mid}도 답일 수 있으므로 남김: right = ${mid}.`,
    });
    if (less) left = mid + 1;
    else right = mid;
  }
  t.record({
    phase: 2,
    line: L.ret,
    vars: { left, right, target },
    pointers: { left },
    roles: { ...marks(), ...(left < n ? { [left]: 'result' } : {}) },
    answer: left,
    text: left < n ? `left == right == ${left}. target 이상이 처음 나오는 자리임. return ${left}.` : `left == right == ${n}. 모든 값이 target보다 작으므로 맨 뒤. return ${n}.`,
  });
  return t.steps;
}
