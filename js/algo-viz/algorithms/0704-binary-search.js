// LeetCode 704. Binary Search — 가운데와 비교해 절반씩 버림
// code는 글의 반복문 풀이(class Solution)와 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Binary Search · 절반씩 버리기';

export const code = [
  "class Solution {",
  "public:",
  "    int search(vector<int>& nums, int target) {",
  "        int first = 0, last = nums.size() - 1;",
  "",
  "        while (first <= last) {",
  "            int mid = first + (last - first) / 2; ",
  "            if (nums[mid] == target) {",
  "                return mid;",
  "            } else if (nums[mid] < target) {",
  "                first = mid + 1; // Move to the right half",
  "            } else {",
  "                last = mid - 1; // Move to the left half",
  "            }",
  "        }",
  "        return -1; // Target not found",
  "    }",
  "};",
];

const L = { init: 4, mid: 7, hit: 9, first: 11, last: 13, none: 16 };

export const phases = ['초기 상태', '가운데와 비교', '결과'];

export const roles = {
  compare: { label: '탐색 범위 [first, last]' },
  pivot: { label: 'nums[mid]' },
  done: { label: '버린 절반' },
  result: { label: '찾은 target' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 1, maxLength: 12, min: -99, max: 99 },
  { name: 'target', label: 'target', type: 'int', min: -99, max: 99 },
];
export function parseInput(text) {
  const r = parseFields(text, FIELDS);
  if (r.ok && r.value.nums.some((x, k, a) => k > 0 && a[k - 1] >= x)) return { ok: false, error: 'nums는 서로 다른 값의 오름차순이어야 함' };
  return r;
}
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; target';
export const inputPlaceholder = '예: -1, 0, 3, 5, 9, 12; 9';

export const defaultInput = { nums: [-1, 0, 3, 5, 9, 12], target: 9 };

export const presets = [
  { label: '예시 1', value: { nums: [-1, 0, 3, 5, 9, 12], target: 9 } },
  { label: '예시 2 (없음)', value: { nums: [-1, 0, 3, 5, 9, 12], target: 2 } },
  { label: '맨 앞', value: { nums: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23], target: 1 } },
  { label: '맨 뒤', value: { nums: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23], target: 23 } },
  { label: '원소 하나', value: { nums: [5], target: 5 } },
];

export function run({ nums, target }) {
  const t = new ArrayTrace(nums);
  let first = 0;
  let last = nums.length - 1;
  const marks = (mid, role) => {
    const r = Object.fromEntries(nums.map((_, p) => [p, p >= first && p <= last ? 'compare' : 'done']));
    if (mid !== undefined) r[mid] = role;
    return r;
  };
  t.record({ phase: 0, line: L.init, vars: { first, last, target }, pointers: { first, last }, roles: marks(), text: `first = 0, last = ${last}. target이 있다면 반드시 이 안에 있음.` });
  while (first <= last) {
    const mid = first + Math.floor((last - first) / 2);
    const v = nums[mid];
    const vars = { first, mid, last, target };
    const pointers = { first, mid, last };
    if (v === target) {
      t.record({ phase: 2, line: L.hit, vars, pointers, roles: marks(mid, 'result'), answer: mid, text: `nums[${mid}] == ${target}. return ${mid}.` });
      return t.steps;
    }
    const less = v < target;
    t.record({
      phase: 1,
      line: less ? L.first : L.last,
      vars,
      pointers,
      roles: marks(mid, 'pivot'),
      text: less
        ? `nums[${mid}] = ${v} < ${target}. ${mid}번과 그 왼쪽은 모두 작으므로 버림: first = ${mid + 1}.`
        : `nums[${mid}] = ${v} > ${target}. ${mid}번과 그 오른쪽은 모두 크므로 버림: last = ${mid - 1}.`,
    });
    if (less) first = mid + 1;
    else last = mid - 1;
  }
  t.record({ phase: 2, line: L.none, vars: { first, last, target }, roles: marks(), answer: -1, text: `first ${first} > last ${last}. 남은 범위가 없으므로 return -1.` });
  return t.steps;
}
