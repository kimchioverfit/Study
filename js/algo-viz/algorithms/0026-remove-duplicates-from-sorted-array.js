// LeetCode 26. Remove Duplicates from Sorted Array — 느린 포인터 i, 빠른 포인터 j
// code는 글 옆 .cc 파일의 풀이와 글자 하나까지 같아야 함 (줄 끝 공백 포함).

import { ArrayTrace, parseIntArray } from '../trace.js';

export const title = 'Remove Duplicates · two pointers';

export const code = [
  "class Solution {",
  "public:",
  "    int removeDuplicates(std::vector<int>& nums) {",
  "        if (nums.empty()) return 0;",
  "        int i = 0; ",
  "        for (int j = 1; j < nums.size(); ++j) {",
  "            if (nums[j] != nums[i]) {",
  "                ++i;                 ",
  "                nums[i] = nums[j];  ",
  "            }",
  "        }",
  "        return i + 1;",
  "    }",
  "};",
];

const L = { empty: 4, initI: 5, compare: 7, inc: 8, write: 9, ret: 12 };

export const phases = ['초기 상태', 'nums[j] 비교', '덮어쓰기', '결과'];

export const roles = {
  compare: { label: 'j가 보는 값', tag: 'j' },
  pivot: { label: 'i: 마지막 고유 값', tag: 'i' },
  result: { label: '고유 값 구간' },
  done: { label: '지나간 값' },
};

const LIMITS = { minLength: 0, maxLength: 12, min: -99, max: 99 };
export function parseInput(text) {
  const r = parseIntArray(text, LIMITS);
  if (!r.ok) return r;
  for (let k = 1; k < r.value.length; k++) {
    if (r.value[k - 1] > r.value[k]) return { ok: false, error: '오름차순(같은 값 허용)으로 정렬된 배열이어야 함' };
  }
  return r;
}
export const inputLabel = '정렬된 nums';

export const defaultInput = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4];

export const presets = [
  { label: '기본 예시', value: [0, 0, 1, 1, 1, 2, 2, 3, 3, 4] },
  { label: '짧은 예시', value: [1, 1, 2] },
  { label: '중복 없음', value: [1, 2, 3, 4] },
  { label: '모두 같음', value: [5, 5, 5, 5] },
  { label: '빈 배열', value: [] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  const a = t.values;
  const n = a.length;
  const unique = (i, extra = {}) => {
    const r = {};
    for (let k = 0; k <= i; k++) r[k] = 'result';
    return { ...r, ...extra };
  };

  if (n === 0) {
    t.record({
      phase: 0,
      line: L.empty,
      answer: { k: 0, prefix: [] },
      text: 'nums가 비어 있어 바로 return 0. (문제 조건은 길이 1 이상이지만 코드가 이 경우도 막아 둠)',
    });
    t.record({ phase: 3, line: L.empty, answer: { k: 0, prefix: [] }, text: '고유 값 0개.' });
    return t.steps;
  }

  let i = 0;
  t.record({
    phase: 0,
    line: L.initI,
    vars: { i },
    pointers: { i },
    roles: unique(0, { 0: 'pivot' }),
    range: { from: 0, to: 0, label: '고유 구간' },
    text: `nums[0] = ${a[0]}은 그 자체로 첫 고유 값임. i = 0은 "고유 값 구간의 마지막 자리"를 가리킴.`,
  });

  for (let j = 1; j < n; j++) {
    const diff = a[j] !== a[i];
    const passed = {};
    for (let k = i + 1; k < j; k++) passed[k] = 'done';
    t.record({
      phase: 1,
      line: L.compare,
      vars: { i, j, 'nums[i]': a[i], 'nums[j]': a[j] },
      pointers: { i, j },
      roles: unique(i, { ...passed, [i]: 'pivot', [j]: 'compare' }),
      range: { from: 0, to: i, label: '고유 구간' },
      text: diff
        ? `nums[${j}] = ${a[j]} ≠ nums[${i}] = ${a[i]}. 정렬되어 있으므로 처음 보는 새 값임.`
        : `nums[${j}] = ${a[j]} == nums[${i}] = ${a[i]}. 마지막 고유 값과 같으므로 중복임 → 건너뜀.`,
    });
    if (diff) {
      i++;
      t.set(i, a[j]);
      t.record({
        phase: 2,
        line: L.write,
        vars: { i, j },
        pointers: { i, j },
        roles: unique(i, { ...passed, [i]: 'pivot', [j]: 'compare' }),
        range: { from: 0, to: i, label: '고유 구간' },
        text:
          i === j
            ? `++i → i = ${i}. nums[${i}] = nums[${j}]는 자기 자신에 쓰는 것이라 값이 그대로임. 아직 중복을 만나지 않았다는 뜻임.`
            : `++i → i = ${i}, nums[${i}] = nums[${j}] = ${a[j]}. 새 값을 고유 구간 바로 뒤에 붙임. 원래 있던 값은 이미 앞에 있는 중복이라 덮어써도 됨.`,
      });
    }
  }

  const k = i + 1;
  t.record({
    phase: 3,
    line: L.ret,
    vars: { k },
    roles: unique(i),
    range: { from: 0, to: i, label: `k = ${k}` },
    answer: { k, prefix: a.slice(0, k) },
    text: `return i + 1 = ${k}. 앞 ${k}칸 [${a.slice(0, k).join(', ')}]이 고유 값을 순서대로 담고 있음. 뒤쪽 값은 채점에서 보지 않음.`,
  });
  return t.steps;
}
