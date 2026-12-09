// LeetCode 34. Find First and Last Position — 찾은 뒤에도 멈추지 않는 이진 탐색 두 번
// code는 글의 "이진 탐색 두 번" 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'First and Last Position · 이진 탐색 두 번';

export const code = [
  "class Solution {",
  "public:",
  "    vector<int> searchRange(vector<int>& nums, int target) {",
  "        int first = findBound(nums, target, true);",
  "        if (first == -1) return {-1, -1};",
  "        int last = findBound(nums, target, false);",
  "        return {first, last};",
  "    }",
  "",
  "private:",
  "    int findBound(vector<int>& nums, int target, bool findFirst) {",
  "        int left = 0;",
  "        int right = nums.size()-1;",
  "        int found = -1;",
  "        while(left<=right){",
  "            int mid = left + (right-left)/2;",
  "            if(nums[mid]>target) right = mid-1;",
  "            else if(nums[mid]<target) left = mid+1;",
  "            else {",
  "                found = mid;",
  "                if(findFirst) right = mid-1;",
  "                else left = mid+1;",
  "            }",
  "        }",
  "        return found;",
  "    }",
  "};",
];

const L = { none: 5, ret: 7, init: 14, more: 17, less: 18, goLeft: 21, goRight: 22, found: 25 };

export const phases = ['첫 위치 찾기', '마지막 위치 찾기', '결과'];

export const roles = {
  pivot: { label: 'nums[mid]' },
  target: { label: '지금까지 찾은 위치 found' },
  done: { label: '탐색 범위 밖' },
  result: { label: 'target 구간' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 0, maxLength: 12, min: -99, max: 99 },
  { name: 'target', label: 'target', type: 'int', min: -99, max: 99 },
];
export function parseInput(text) {
  const r = parseFields(text, FIELDS);
  if (r.ok && r.value.nums.some((x, k, a) => k > 0 && a[k - 1] > x)) return { ok: false, error: 'nums는 오름차순(같은 값 허용)이어야 함' };
  return r;
}
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; target';
export const inputPlaceholder = '예: 5, 7, 7, 8, 8, 10; 8';

export const defaultInput = { nums: [5, 7, 7, 8, 8, 10], target: 8 };

export const presets = [
  { label: '예시 1', value: { nums: [5, 7, 7, 8, 8, 10], target: 8 } },
  { label: '예시 2 (없음)', value: { nums: [5, 7, 7, 8, 8, 10], target: 6 } },
  { label: '빈 배열', value: { nums: [], target: 0 } },
  { label: '긴 구간', value: { nums: [1, 4, 4, 4, 4, 4, 4, 9, 9], target: 4 } },
  { label: '모두 같음', value: { nums: [2, 2, 2, 2], target: 2 } },
];

export function run({ nums, target }) {
  const t = new ArrayTrace(nums);
  const n = nums.length;

  const findBound = (findFirst) => {
    const phase = findFirst ? 0 : 1;
    let left = 0;
    let right = n - 1;
    let found = -1;
    const marks = (mid) => {
      const r = {};
      for (let p = 0; p < n; p++) if (p < left || p > right) r[p] = 'done';
      if (found >= 0) r[found] = 'target';
      if (mid !== undefined) r[mid] = 'pivot';
      return r;
    };
    t.record({
      phase,
      line: L.init,
      vars: { findFirst, left, right, found },
      pointers: { left, right },
      roles: marks(),
      text: findFirst ? 'findFirst = true. target을 찾아도 멈추지 않고 왼쪽에 더 있는지 확인함.' : 'findFirst = false. 처음부터 다시 탐색하되, 이번에는 찾으면 오른쪽을 더 확인함.',
    });
    while (left <= right) {
      const mid = left + Math.floor((right - left) / 2);
      const v = nums[mid];
      const before = { left, mid, right };
      const roles = marks(mid);
      let line;
      let text;
      if (v > target) {
        line = L.more;
        text = `nums[${mid}] = ${v} > ${target}. 왼쪽만 남김: right = ${mid - 1}.`;
        right = mid - 1;
      } else if (v < target) {
        line = L.less;
        text = `nums[${mid}] = ${v} < ${target}. 오른쪽만 남김: left = ${mid + 1}.`;
        left = mid + 1;
      } else {
        found = mid;
        line = findFirst ? L.goLeft : L.goRight;
        text = `nums[${mid}] == ${target}. found = ${mid} 기록. ${findFirst ? `더 앞을 찾아 right = ${mid - 1}` : `더 뒤를 찾아 left = ${mid + 1}`}.`;
        if (findFirst) right = mid - 1;
        else left = mid + 1;
      }
      t.record({ phase, line, vars: { ...before, found }, pointers: before, roles, text });
    }
    t.record({
      phase,
      line: L.found,
      vars: { left, right, found },
      roles: marks(),
      text: found === -1 ? 'left > right. target을 한 번도 못 만나서 found = -1.' : `left > right. ${findFirst ? '첫' : '마지막'} 위치는 ${found}.`,
    });
    return found;
  };

  const first = findBound(true);
  if (first === -1) {
    t.record({ phase: 2, line: L.none, vars: { first }, answer: [-1, -1], text: 'first == -1이면 마지막 위치도 없음. return [-1, -1].' });
    return t.steps;
  }
  const last = findBound(false);
  const fin = {};
  for (let p = first; p <= last; p++) fin[p] = 'result';
  t.record({
    phase: 2,
    line: L.ret,
    vars: { first, last },
    roles: fin,
    range: { from: first, to: last, label: `${last - first + 1}개` },
    answer: [first, last],
    text: `return [${first}, ${last}].`,
  });
  return t.steps;
}
