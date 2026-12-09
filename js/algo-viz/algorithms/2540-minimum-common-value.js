// LeetCode 2540. Minimum Common Value — 정렬된 두 배열에서 작은 쪽을 전진
// code는 글의 Two pointer 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Minimum Common Value · 두 배열의 two pointer';

export const code = [
  "class Solution {",
  "public:",
  "    int getCommon(vector<int>& nums1, vector<int>& nums2) {",
  "        int i = 0, j = 0;",
  "        // Two-pointer approach",
  "        while (i < nums1.size() && j < nums2.size()) {",
  "            if (nums1[i] == nums2[j]) {",
  "                return nums1[i]; ",
  "            } else if (nums1[i] < nums2[j]) {",
  "                i++;",
  "            } else {",
  "                j++;",
  "            }",
  "        }",
  "",
  "        return -1; ",
  "    }",
  "};",
];

const L = { init: 4, hit: 8, i: 10, j: 12, none: 16 };

export const phases = ['초기 상태', '작은 쪽 전진', '결과'];

export const roles = {
  compare: { label: '비교 중인 nums1[i], nums2[j]' },
  done: { label: '지나간 값' },
  result: { label: '가장 작은 공통 값' },
};

const LIMIT = { type: 'ints', minLength: 1, maxLength: 12, min: 1, max: 999 };
const FIELDS = [
  { name: 'a', label: 'nums1', ...LIMIT },
  { name: 'b', label: 'nums2', ...LIMIT },
];
export function parseInput(text) {
  const r = parseFields(text, FIELDS);
  const sorted = (xs) => xs.every((x, k) => k === 0 || xs[k - 1] <= x);
  if (r.ok && !(sorted(r.value.a) && sorted(r.value.b))) return { ok: false, error: '두 배열 모두 오름차순(같은 값 허용)이어야 함' };
  return r;
}
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums1; nums2';
export const inputPlaceholder = '예: 1, 2, 3; 2, 4';

export const defaultInput = { a: [1, 3, 5, 8, 9], b: [2, 4, 6, 8, 9] };

export const presets = [
  { label: '번갈아 전진', value: { a: [1, 3, 5, 8, 9], b: [2, 4, 6, 8, 9] } },
  { label: '예시 1', value: { a: [1, 2, 3], b: [2, 4] } },
  { label: '예시 2', value: { a: [1, 2, 3, 6], b: [2, 3, 4, 5] } },
  { label: '없음', value: { a: [1, 3, 5], b: [2, 4, 6] } },
  { label: '중복 값', value: { a: [1, 1, 2, 2], b: [2, 2, 3] } },
];

export function run({ a, b }) {
  const t = new ArrayTrace(a);
  let i = 0;
  let j = 0;
  const marks = (role) => {
    const r = {};
    for (let p = 0; p < i; p++) r[p] = 'done';
    if (i < a.length) r[i] = role;
    return r;
  };
  const bRow = (role) => ({ label: 'nums2', cells: b.map((x, k) => ({ text: String(x), role: k < j ? 'done' : k === j ? role : undefined, mark: k === j ? 'j' : undefined })) });

  t.record({ phase: 0, line: L.init, vars: { i, j }, pointers: { i }, roles: marks('compare'), aux: [bRow('compare')], text: '큰 배열은 nums1, 아래 줄은 nums2임. 둘 다 정렬되어 있으므로 맨 앞(가장 작은 값)부터 비교함.' });

  while (i < a.length && j < b.length) {
    const x = a[i];
    const y = b[j];
    if (x === y) {
      t.record({
        phase: 2,
        line: L.hit,
        vars: { i, j },
        pointers: { i },
        roles: marks('result'),
        aux: [bRow('result')],
        answer: x,
        text: `nums1[${i}] == nums2[${j}] == ${x}. 작은 값부터 봤으므로 처음 만난 공통 값이 최솟값임. return ${x}.`,
      });
      return t.steps;
    }
    const goI = x < y;
    t.record({
      phase: 1,
      line: goI ? L.i : L.j,
      vars: { i, j },
      pointers: { i },
      roles: marks('compare'),
      aux: [bRow('compare')],
      text: goI ? `${x} < ${y}. nums2에 남은 값은 모두 ${y} 이상이라 nums1[${i}]는 공통 값이 될 수 없음. i++.` : `${x} > ${y}. nums1에 남은 값은 모두 ${x} 이상이라 nums2[${j}]는 공통 값이 될 수 없음. j++.`,
    });
    if (goI) i++;
    else j++;
  }

  t.record({
    phase: 2,
    line: L.none,
    vars: { i, j },
    pointers: i < a.length ? { i } : {},
    roles: marks(undefined),
    aux: [bRow()],
    answer: -1,
    text: `${i === a.length ? 'nums1' : 'nums2'} 끝까지 봄. 공통 값이 없으므로 return -1.`,
  });
  return t.steps;
}
