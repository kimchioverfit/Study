// LeetCode 88. Merge Sorted Array — nums2를 nums1 뒤쪽 빈칸에 복사한 뒤 sort
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Merge Sorted Array · copy + sort';

export const code = [
  "class Solution {",
  "public:",
  "    void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {",
  "        if(m==0) nums1 = nums2;",
  "        if(n==0) return;",
  "        for(int i=0; i<n; i++){",
  "            nums1[i+m] = nums2[i];",
  "        }",
  "        sort(nums1.begin(),nums1.end());",
  "    }",
  "};",
];

const L = { m0: 4, n0: 5, loop: 6, copy: 7, sort: 9, end: 10 };

export const phases = ['초기 상태', 'nums2 복사', 'sort', '결과'];

export const roles = {
  compare: { label: '방금 복사한 칸', tag: '복사' },
  done: { label: '비어 있는 자리 (0)' },
  result: { label: '정렬된 결과' },
};

const FIELDS = [
  { name: 'a', label: 'nums1 (앞 m개)', type: 'ints', minLength: 0, maxLength: 8, min: -99, max: 99 },
  { name: 'b', label: 'nums2', type: 'ints', minLength: 0, maxLength: 8, min: -99, max: 99 },
];
const sortedOk = (xs) => xs.every((x, k) => k === 0 || xs[k - 1] <= x);
export function parseInput(text) {
  const r = parseFields(text, FIELDS);
  if (!r.ok) return r;
  const { a, b } = r.value;
  if (a.length + b.length < 1) return { ok: false, error: 'm + n은 1 이상이어야 함' };
  if (a.length + b.length > 12) return { ok: false, error: 'm + n은 12 이하로 입력해야 함' };
  if (!sortedOk(a) || !sortedOk(b)) return { ok: false, error: '두 배열 모두 오름차순(같은 값 허용)이어야 함' };
  return r;
}
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums1 앞 m개; nums2';

export const defaultInput = { a: [1, 2, 3], b: [2, 5, 6] };

export const presets = [
  { label: '기본 예시', value: { a: [1, 2, 3], b: [2, 5, 6] } },
  { label: 'n = 0', value: { a: [1], b: [] } },
  { label: 'm = 0', value: { a: [], b: [1] } },
  { label: 'nums2가 모두 작음', value: { a: [4, 5, 6], b: [1, 2, 3] } },
  { label: '음수 · 중복', value: { a: [-1, 0, 0, 3], b: [-2, 0, 5] } },
];

export function run({ a, b }) {
  const m = a.length;
  const n = b.length;
  const t = new ArrayTrace([...a, ...new Array(n).fill(0)]);
  const v = t.values;
  const nums2Row = (mark) => ({
    label: 'nums2',
    empty: '비어 있음 (n = 0)',
    cells: b.map((x, k) => ({ text: String(x), role: k === mark ? 'compare' : undefined })),
  });
  const empties = (from) => Object.fromEntries([...Array(m + n).keys()].filter((k) => k >= from).map((k) => [k, 'done']));

  t.record({
    phase: 0,
    line: L.m0,
    vars: { m, n },
    roles: empties(m),
    range: m > 0 ? { from: 0, to: m - 1, label: `앞 m = ${m}칸만 진짜 값` } : null,
    aux: [nums2Row()],
    text: `nums1의 길이는 m + n = ${m + n}. 앞 ${m}칸이 진짜 값이고 뒤 ${n}칸은 nums2를 받을 빈자리(0)임.`,
  });

  if (m === 0) {
    for (let k = 0; k < n; k++) t.set(k, b[k]);
    t.record({
      phase: 1,
      line: L.m0,
      vars: { m, n },
      aux: [nums2Row()],
      text: 'm == 0이라 nums1 = nums2로 통째로 바꿈. nums1에는 원래 진짜 값이 하나도 없었음.',
    });
  }
  if (n === 0) {
    t.record({
      phase: 3,
      line: L.n0,
      vars: { m, n },
      roles: Object.fromEntries(v.map((_, k) => [k, 'result'])),
      aux: [nums2Row()],
      answer: [...v],
      text: 'n == 0이라 합칠 것이 없음. nums1이 이미 정렬된 정답이라 바로 return.',
    });
    return t.steps;
  }

  for (let i = 0; i < n; i++) {
    t.set(i + m, b[i]);
    t.record({
      phase: 1,
      line: L.copy,
      vars: { i, 'i+m': i + m, 'nums2[i]': b[i] },
      pointers: { 'i+m': i + m },
      roles: { ...empties(i + m + 1), [i + m]: 'compare' },
      aux: [nums2Row(i)],
      text:
        m === 0
          ? `nums1[${i}] = nums2[${i}] = ${b[i]}. m == 0이라 이미 같은 값이 들어 있어서 다시 써도 그대로임.`
          : `nums1[${i} + ${m}] = nums2[${i}] = ${b[i]}. 빈자리를 앞에서부터 채움.`,
    });
  }

  t.record({
    phase: 2,
    line: L.sort,
    vars: { 'm+n': m + n },
    aux: [nums2Row()],
    text: `[${v.join(', ')}]. 두 정렬 구간이 이어 붙어 있을 뿐이라 전체는 아직 정렬되지 않았을 수 있음. sort를 부름.`,
  });

  // 같은 값의 순서를 지키는 인접 swap(삽입 정렬)로 정렬해서, 칸이 실제로 어디서 어디로 가는지 보이게 함
  for (let k = 1; k < v.length; k++) {
    for (let p = k; p > 0 && v[p - 1] > v[p]; p--) t.swap(p - 1, p);
  }
  t.record({
    phase: 3,
    line: L.end,
    roles: Object.fromEntries(v.map((_, k) => [k, 'result'])),
    range: { from: 0, to: v.length - 1, label: `m + n = ${m + n}` },
    aux: [nums2Row()],
    answer: [...v],
    text: `sort 후 nums1 = [${v.join(', ')}]. 이미 정렬된 두 배열을 다시 정렬하므로 O((m+n) log(m+n))임.`,
  });
  return t.steps;
}
