// LeetCode 2537. Count the Number of Good Subarrays — 같은 값 쌍의 개수로 sliding window
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Good Subarrays · 쌍 개수 sliding window';

export const code = [
  "class Solution {",
  "public:",
  "    long long countGood(vector<int>& nums, int k) {",
  "        unordered_map<int, int> freq;",
  "        long long pairCount = 0;",
  "        long long result = 0;",
  "        int left = 0;",
  "",
  "        for (int right = 0; right < nums.size(); ++right) {",
  "            pairCount += freq[nums[right]];",
  "            freq[nums[right]]++;",
  "",
  "            while (pairCount >= k) {",
  "                result += nums.size() - right;",
  "                freq[nums[left]]--;",
  "                pairCount -= freq[nums[left]];",
  "                left++;",
  "            }",
  "        }",
  "",
  "        return result;",
  "    }",
  "};",
];

const L = { freq: 4, pair: 5, result: 6, left: 7, loop: 9, addPair: 10, inc: 11, cond: 13, plus: 14, dec: 15, subPair: 16, shift: 17, ret: 21 };

export const phases = ['초기 상태', '오른쪽 넓히기', 'good이면 세고 줄이기', '결과'];

export const roles = {
  compare: { label: '창 [left, right]' },
  pivot: { label: '방금 들어온 right', tag: 'right' },
  done: { label: '창에서 빠진 칸' },
  result: { label: '창을 오른쪽으로 늘린 끝 (모두 good)' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 1, maxLength: 10, min: 1, max: 9 },
  { name: 'k', label: 'k', type: 'int', min: 1, max: 45 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; k';
export const inputPlaceholder = '예: 3, 1, 4, 3, 2, 2, 4; 2';

export const defaultInput = { nums: [3, 1, 4, 3, 2, 2, 4], k: 2 };

export const presets = [
  { label: '예시 2', value: { nums: [3, 1, 4, 3, 2, 2, 4], k: 2 } },
  { label: '예시 1', value: { nums: [1, 1, 1, 1, 1], k: 10 } },
  { label: 'k = 1', value: { nums: [1, 2, 1, 2], k: 1 } },
  { label: '없음', value: { nums: [1, 2, 3], k: 1 } },
];

export function run({ nums, k }) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  const freq = new Map();
  let pairCount = 0;
  let result = 0;
  let left = 0;
  const freqRow = (hot) => ({
    label: 'freq',
    cells: [...freq].filter(([, c]) => c > 0).sort((a, b) => a[0] - b[0]).map(([v, c]) => ({ text: `${v}→${c}`, role: v === hot ? 'compare' : undefined })),
  });
  const win = (right, extra = {}) => {
    const r = {};
    for (let p = 0; p < left; p++) r[p] = 'done';
    for (let p = left; p <= right; p++) r[p] = 'compare';
    return { ...r, ...extra };
  };

  t.record({ phase: 0, line: L.left, vars: { k, pairCount, result }, aux: [freqRow()], text: '같은 값이 c개 있는 창에 그 값이 하나 더 들어오면 새 쌍이 c개 생김. 쌍 수가 k 이상이면 good.' });

  for (let right = 0; right < n; right++) {
    const v = nums[right];
    const add = freq.get(v) || 0;
    pairCount += add;
    freq.set(v, add + 1);
    t.record({
      phase: 1,
      line: L.inc,
      vars: { left, right, pairCount, k, result },
      pointers: { left, right },
      roles: win(right, { [right]: 'pivot' }),
      range: { from: left, to: right, label: `쌍 ${pairCount}` },
      aux: [freqRow(v)],
      text: `${v}가 창에 ${add}개 있었으므로 새 쌍 ${add}개 → pairCount = ${pairCount}.`,
    });
    while (pairCount >= k) {
      result += n - right;
      const roles = win(right);
      for (let p = right + 1; p < n; p++) roles[p] = 'result';
      t.record({
        phase: 2,
        line: L.plus,
        vars: { left, right, pairCount, result },
        pointers: { left, right },
        roles,
        range: { from: left, to: n - 1, label: `${n - right}개` },
        aux: [freqRow()],
        text: `[${left}..${right}]가 good이므로 끝을 ${right}~${n - 1}로 늘린 ${n - right}개도 모두 good. result = ${result}.`,
      });
      const out = nums[left];
      freq.set(out, freq.get(out) - 1);
      pairCount -= freq.get(out);
      left++;
      t.record({
        phase: 2,
        line: L.shift,
        vars: { left, right, pairCount, result },
        pointers: { left, right },
        roles: win(right),
        range: left <= right ? { from: left, to: right, label: `쌍 ${pairCount}` } : null,
        aux: [freqRow(out)],
        text: `nums[${left - 1}] = ${out}을 빼면 그와 짝이던 ${freq.get(out)}쌍이 사라짐 → pairCount = ${pairCount}, left = ${left}.`,
      });
    }
  }

  t.record({ phase: 3, line: L.ret, vars: { result }, aux: [freqRow()], answer: result, text: `return ${result}. left는 시작점, 셀 때마다 시작점 하나에 대한 good 구간을 한 번에 더함.` });
  return t.steps;
}
