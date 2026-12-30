// LeetCode 162. Find Peak Element — binary search: 오르막 쪽으로 가면 반드시 봉우리가 있음
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseIntArray } from '../trace.js';

export const title = 'Find Peak Element · binary search';

export const code = [
  "class Solution {",
  "public:",
  "    int findPeakElement(vector<int>& nums) {",
  "        int left = 0;",
  "        int right = nums.size()-1;",
  "        while(left<right){",
  "            int mid = left + (right-left)/2;",
  "            if(nums[mid]<nums[mid+1]){",
  "                left = mid +1;",
  "            }",
  "            else right = mid;",
  "        }",
  "        return left;",
  "    }",
  "};",
];

const L = { right: 5, loop: 6, mid: 7, cmp: 8, goRight: 9, goLeft: 11, ret: 13 };

export const phases = ['초기 상태', 'mid 비교', '범위 좁히기', '결과'];

export const roles = {
  pivot: { label: 'mid', tag: 'mid' },
  compare: { label: 'mid + 1', tag: 'mid+1' },
  done: { label: '버린 구간' },
  result: { label: '봉우리' },
};

const LIMITS = { minLength: 1, maxLength: 12, min: -99, max: 99 };
export function parseInput(text) {
  const r = parseIntArray(text, LIMITS);
  if (!r.ok) return r;
  for (let k = 0; k + 1 < r.value.length; k++) {
    if (r.value[k] === r.value[k + 1]) return { ok: false, error: '이웃한 두 값은 서로 달라야 함 (문제 조건)' };
  }
  return r;
}
export const inputLabel = 'nums';

export const defaultInput = [1, 2, 1, 3, 5, 6, 4];

export const presets = [
  { label: '기본 예시', value: [1, 2, 1, 3, 5, 6, 4] },
  { label: '짧은 예시', value: [1, 2, 3, 1] },
  { label: '계속 상승', value: [1, 2, 3, 4, 5] },
  { label: '계속 하락', value: [5, 4, 3, 2, 1] },
  { label: '원소 하나', value: [7] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  let left = 0;
  let right = n - 1;
  const outside = () => {
    const r = {};
    for (let p = 0; p < n; p++) if (p < left || p > right) r[p] = 'done';
    return r;
  };
  const ptr = () => (left === right ? { 'left=right': left } : { left, right });

  t.record({
    phase: 0,
    line: L.right,
    vars: { left, right },
    pointers: ptr(),
    range: { from: left, to: right, label: '봉우리가 반드시 있는 구간' },
    text: '양 끝 바깥은 -∞로 봄. 그래서 [left, right] 안에는 항상 봉우리가 하나 이상 있음.',
  });

  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    const up = nums[mid] < nums[mid + 1];
    t.record({
      phase: 1,
      line: L.cmp,
      vars: { left, right, mid, 'nums[mid]': nums[mid], 'nums[mid+1]': nums[mid + 1] },
      pointers: { ...ptr(), mid },
      roles: { ...outside(), [mid]: 'pivot', [mid + 1]: 'compare' },
      range: { from: left, to: right, label: '봉우리가 반드시 있는 구간' },
      text: up
        ? `nums[${mid}] = ${nums[mid]} < nums[${mid + 1}] = ${nums[mid + 1]}. 오른쪽으로 오르막임. 계속 올라가다 보면 언젠가 내려가거나 끝(-∞)에 닿으므로 오른쪽에 봉우리가 있음.`
        : `nums[${mid}] = ${nums[mid]} > nums[${mid + 1}] = ${nums[mid + 1]}. 오른쪽으로 내리막임. mid 자신이 봉우리이거나 왼쪽에 봉우리가 있음.`,
    });
    if (up) left = mid + 1;
    else right = mid;
    t.record({
      phase: 2,
      line: up ? L.goRight : L.goLeft,
      vars: { left, right },
      pointers: ptr(),
      roles: outside(),
      range: { from: left, to: right, label: '봉우리가 반드시 있는 구간' },
      text: up ? `left = mid + 1 = ${left}. mid는 봉우리가 아니므로 버림.` : `right = mid = ${right}. mid는 봉우리일 수 있으므로 남김.`,
    });
  }

  t.record({
    phase: 3,
    line: L.ret,
    vars: { left },
    pointers: { peak: left },
    roles: { ...outside(), [left]: 'result' },
    answer: left,
    text: `left == right = ${left}. 구간에 하나 남은 칸이 봉우리임. nums[${left}] = ${nums[left]}은 양쪽 이웃(${left > 0 ? nums[left - 1] : '-∞'}, ${left < n - 1 ? nums[left + 1] : '-∞'})보다 큼.`,
  });
  return t.steps;
}
