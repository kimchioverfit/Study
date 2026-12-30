// LeetCode 33. Search in Rotated Sorted Array — mid 기준으로 정렬된 절반을 골라 target이 그 안에 있는지 봄
// 글의 Solution 칸이 비어 있어서, 글의 "핵심 코드"를 감싸 완성한 전체 코드를 씀.
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Search in Rotated Sorted Array · binary search';

export const code = [
  'class Solution {',
  'public:',
  '    int search(vector<int>& nums, int target) {',
  '        int left = 0;',
  '        int right = nums.size() - 1;',
  '        while (left <= right) {',
  '            int mid = left + (right - left) / 2;',
  '            if (nums[mid] == target) return mid;',
  '            if (nums[left] <= nums[mid]) { // 왼쪽 절반 정렬 확인',
  '                if (nums[left] <= target && target < nums[mid]) // Target 이 영역에 있는지 체크',
  '                    right = mid - 1;',
  '                else left = mid + 1;',
  '            }',
  '            else {',
  '                if (nums[mid] < target && target <= nums[right]) left = mid + 1;',
  '                else right = mid - 1;',
  '            }',
  '        }',
  '        return -1;',
  '    }',
  '};',
];

const L = { right: 5, loop: 6, mid: 7, found: 8, leftSorted: 9, goLeft: 11, goRightA: 12, rightSorted: 14, goRight: 15, goLeftB: 16, none: 19 };

export const phases = ['초기 상태', 'mid 계산', '정렬된 절반 찾기', '범위 좁히기', '결과'];

export const roles = {
  pivot: { label: 'mid', tag: 'mid' },
  target: { label: '정렬된 절반' },
  done: { label: '버린 구간' },
  result: { label: 'target 찾음' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 1, maxLength: 12, min: -99, max: 99 },
  { name: 'target', label: 'target', type: 'int', min: -99, max: 99 },
];
export function parseInput(text) {
  const r = parseFields(text, FIELDS);
  if (!r.ok) return r;
  const a = r.value.nums;
  let drops = 0;
  for (let k = 0; k + 1 < a.length; k++) {
    if (a[k] === a[k + 1]) return { ok: false, error: '값이 서로 달라야 함' };
    if (a[k] > a[k + 1]) drops++;
  }
  if (drops > 1 || (drops === 1 && a[a.length - 1] > a[0])) {
    return { ok: false, error: '오름차순 배열을 한 번 회전한 모양이어야 함 (예: 4, 5, 6, 7, 0, 1, 2)' };
  }
  return r;
}
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; target';

export const defaultInput = { nums: [4, 5, 6, 7, 0, 1, 2], target: 0 };

export const presets = [
  { label: '기본 예시', value: { nums: [4, 5, 6, 7, 0, 1, 2], target: 0 } },
  { label: '없음', value: { nums: [4, 5, 6, 7, 0, 1, 2], target: 3 } },
  { label: '왼쪽 절반에 있음', value: { nums: [6, 7, 8, 9, 1, 2, 3, 4, 5], target: 7 } },
  { label: '회전 안 됨', value: { nums: [1, 3, 5, 7, 9, 11], target: 9 } },
  { label: '원소 하나', value: { nums: [1], target: 0 } },
];

export function run({ nums, target }) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  let left = 0;
  let right = n - 1;
  const outside = () => {
    const r = {};
    for (let p = 0; p < n; p++) if (p < left || p > right) r[p] = 'done';
    return r;
  };
  const rng = () => (left <= right ? { from: left, to: right, label: '탐색 구간' } : null);

  t.record({
    phase: 0,
    line: L.right,
    vars: { target, left, right },
    pointers: { left, right },
    range: rng(),
    text: `target = ${target}. 전체 [0, ${n - 1}]에서 시작함. 회전되어 있어도 mid로 자르면 한쪽 절반은 항상 정렬되어 있음.`,
  });

  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    const found = nums[mid] === target;
    t.record({
      phase: found ? 4 : 1,
      line: found ? L.found : L.mid,
      vars: { left, right, mid, 'nums[mid]': nums[mid], target },
      pointers: { left, right, mid },
      roles: { ...outside(), [mid]: found ? 'result' : 'pivot' },
      range: rng(),
      answer: found ? mid : undefined,
      text: found
        ? `mid = ${mid}, nums[mid] = ${nums[mid]} == target. return ${mid}.`
        : `mid = ${left} + (${right} - ${left}) / 2 = ${mid}, nums[mid] = ${nums[mid]} ≠ ${target}.`,
    });
    if (found) return t.steps;

    const leftSorted = nums[left] <= nums[mid];
    const half = {};
    if (leftSorted) for (let p = left; p < mid; p++) half[p] = 'target';
    else for (let p = mid + 1; p <= right; p++) half[p] = 'target';
    const inside = leftSorted
      ? nums[left] <= target && target < nums[mid]
      : nums[mid] < target && target <= nums[right];
    t.record({
      phase: 2,
      line: leftSorted ? L.leftSorted : L.rightSorted,
      vars: { left, right, mid, 'nums[left]': nums[left], 'nums[mid]': nums[mid], 'nums[right]': nums[right] },
      pointers: { left, right, mid },
      roles: { ...outside(), ...half, [mid]: 'pivot' },
      range: rng(),
      text: leftSorted
        ? `nums[left] = ${nums[left]} <= nums[mid] = ${nums[mid]}. 왼쪽 절반 [${left}, ${mid}]이 정렬되어 있음. target이 [${nums[left]}, ${nums[mid]}) 안에 있는지 봄.`
        : `nums[left] = ${nums[left]} > nums[mid] = ${nums[mid]}. 회전 지점이 왼쪽에 있으므로 오른쪽 절반 [${mid}, ${right}]이 정렬되어 있음. target이 (${nums[mid]}, ${nums[right]}] 안에 있는지 봄.`,
    });

    let line;
    let why;
    if (leftSorted) {
      if (inside) {
        right = mid - 1;
        line = L.goLeft;
        why = `${target}은 정렬된 왼쪽 범위 안에 있음 → right = mid - 1 = ${right}.`;
      } else {
        left = mid + 1;
        line = L.goRightA;
        why = `${target}은 정렬된 왼쪽 범위 밖임 → 오른쪽에 있을 수밖에 없음. left = mid + 1 = ${left}.`;
      }
    } else if (inside) {
      left = mid + 1;
      line = L.goRight;
      why = `${target}은 정렬된 오른쪽 범위 안에 있음 → left = mid + 1 = ${left}.`;
    } else {
      right = mid - 1;
      line = L.goLeftB;
      why = `${target}은 정렬된 오른쪽 범위 밖임 → 왼쪽에 있을 수밖에 없음. right = mid - 1 = ${right}.`;
    }
    const ptr = {};
    if (left < n) ptr.left = left;
    if (right >= 0) ptr.right = right;
    t.record({
      phase: 3,
      line,
      vars: { left, right, target },
      pointers: ptr,
      roles: outside(),
      range: rng(),
      text: why,
    });
  }

  t.record({
    phase: 4,
    line: L.none,
    vars: { left, right },
    roles: outside(),
    answer: -1,
    text: `left = ${left} > right = ${right}. 탐색 구간이 비었으므로 return -1.`,
  });
  return t.steps;
}
