// LeetCode 80. Remove Duplicates from Sorted Array II — Solution (Two Pointers)
// code는 글의 Solution (Two Pointers) 코드 블록과 글자 하나까지 같아야 함 (줄 끝 공백 포함).

import { ArrayTrace, parseIntArray } from '../trace.js';

export const title = 'Remove Duplicates II · two pointers';

export const code = [
  "class Solution {",
  "public:",
  "    int removeDuplicates(vector<int>& nums) {",
  "        int j = 1; ",
  "        int count = 1;",
  "",
  "        for (int i = 1; i < nums.size(); i++) {",
  "            if (nums[i] == nums[i - 1]) {",
  "                count++;",
  "            } else {",
  "                count = 1;",
  "            }",
  "",
  "            if (count <= 2) { ",
  "                nums[j++] = nums[i];",
  "            }",
  "        }",
  "        return j; ",
  "    }",
  "};",
];

const L = { initJ: 4, initCount: 5, compare: 8, inc: 9, reset: 11, check: 14, write: 15, ret: 18 };

export const phases = ['초기 상태', 'count 갱신', '덮어쓰기', '건너뛰기', '결과'];

export const roles = {
  compare: { label: 'i가 읽는 값', tag: 'i' },
  target: { label: '비교 대상 nums[i-1]' },
  result: { label: '남긴 구간 [0, j)' },
  pivot: { label: '쓸 자리 j', tag: 'j' },
};

const LIMITS = { minLength: 1, maxLength: 12, min: -99, max: 99 };
export function parseInput(text) {
  const r = parseIntArray(text, LIMITS);
  if (!r.ok) return r;
  for (let k = 1; k < r.value.length; k++) {
    if (r.value[k - 1] > r.value[k]) return { ok: false, error: '오름차순(같은 값 허용)으로 정렬된 배열이어야 함' };
  }
  return r;
}
export const inputLabel = '정렬된 nums';

export const defaultInput = [0, 0, 1, 1, 1, 1, 2, 3, 3];

export const presets = [
  { label: '기본 예시', value: [0, 0, 1, 1, 1, 1, 2, 3, 3] },
  { label: '짧은 예시', value: [1, 1, 1, 2, 2, 3] },
  { label: '모두 같음', value: [5, 5, 5, 5, 5] },
  { label: '중복 없음', value: [1, 2, 3, 4] },
  { label: '단일 원소', value: [7] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  const a = t.values;
  const orig = [...nums]; // nums[i-1]이 원래 값 그대로인지 보여 주려고 따로 둠
  const n = a.length;
  let j = 1;
  let count = 1;

  const kept = (extra = {}) => {
    const r = {};
    for (let k = 0; k < j; k++) r[k] = 'result';
    return { ...r, ...extra };
  };
  const ptrs = (i) => {
    const p = {};
    if (i !== undefined && i < n) p.i = i;
    if (j < n && j !== i) p.j = j;
    return p;
  };
  const range = () => ({ from: 0, to: j - 1, label: `남긴 구간 (${j}칸)` });

  t.record({
    phase: 0,
    line: L.initCount,
    vars: { j, count },
    pointers: ptrs(),
    roles: kept(),
    range: range(),
    text: `nums[0] = ${a[0]}은 무조건 남김. j = 1은 다음에 쓸 자리, count = 1은 지금 값이 연속으로 몇 번째인지임.`,
  });

  for (let i = 1; i < n; i++) {
    const same = a[i] === a[i - 1];
    count = same ? count + 1 : 1;
    if (a[i - 1] !== orig[i - 1]) throw new Error('nums[i-1]이 덮어써짐'); // 글 4-2절의 주장 검사
    t.record({
      phase: 1,
      line: same ? L.inc : L.reset,
      vars: { i, j, count, 'nums[i-1]': a[i - 1], 'nums[i]': a[i] },
      pointers: ptrs(i),
      roles: kept({ [i - 1]: 'target', [i]: 'compare', ...(j < n && j !== i ? { [j]: 'pivot' } : {}) }),
      range: range(),
      text: same
        ? `nums[${i}] = ${a[i]} == nums[${i - 1}]. 같은 값이 이어짐 → count = ${count}.`
        : `nums[${i}] = ${a[i]} ≠ nums[${i - 1}] = ${a[i - 1]}. 새 값이 시작됨 → count = 1.`,
    });

    if (count <= 2) {
      const self = j === i;
      t.set(j, a[i]);
      j++;
      t.record({
        phase: 2,
        line: L.write,
        vars: { i, j, count },
        pointers: ptrs(i),
        roles: kept({ [i]: 'compare' }),
        range: range(),
        text: self
          ? `count = ${count} ≤ 2라 남김. j == i라서 nums[${i}] = nums[${i}]는 자기 자신에 쓰는 것임. j++ → ${j}.`
          : `count = ${count} ≤ 2라 남김. nums[${j - 1}] = nums[${i}] = ${a[i]}로 덮어쓰고 j++ → ${j}.`,
      });
    } else {
      t.record({
        phase: 3,
        line: L.check,
        vars: { i, j, count },
        pointers: ptrs(i),
        roles: kept({ [i]: 'compare', ...(j < n ? { [j]: 'pivot' } : {}) }),
        range: range(),
        text: `count = ${count} > 2. ${a[i]}은 이미 두 개 남겼으므로 건너뜀. j는 그대로 ${j}.`,
      });
    }
  }

  t.record({
    phase: 4,
    line: L.ret,
    vars: { k: j },
    roles: kept(),
    range: { from: 0, to: j - 1, label: `k = ${j}` },
    answer: { k: j, prefix: a.slice(0, j) },
    text: `return j = ${j}. 앞 ${j}칸 [${a.slice(0, j).join(', ')}]에 각 값이 최대 두 번씩, 원래 순서대로 들어 있음.`,
  });
  return t.steps;
}
