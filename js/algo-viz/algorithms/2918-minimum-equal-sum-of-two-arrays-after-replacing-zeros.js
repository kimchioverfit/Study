// LeetCode 2918. Minimum Equal Sum of Two Arrays After Replacing Zeros — 0을 1로 보고 최소 합을 비교
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.
// 위 배열은 nums1, 아래 줄은 nums2.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Minimum Equal Sum · 0을 1로 보고 비교';

export const code = [
  "class Solution {",
  "public:",
  "    long long minSum(std::vector<int>& nums1, std::vector<int>& nums2) {",
  "        long long sum1 = 0, sum2 = 0;",
  "        int zeroCount1 = 0, zeroCount2 = 0;",
  "",
  "        for (int num : nums1) {",
  "            if (num == 0) {",
  "                zeroCount1++;",
  "                sum1 += 1;",
  "            } else {",
  "                sum1 += num;",
  "            }",
  "        }",
  "",
  "        for (int num : nums2) {",
  "            if (num == 0) {",
  "                zeroCount2++;",
  "                sum2 += 1;",
  "            } else {",
  "                sum2 += num;",
  "            }",
  "        }",
  "",
  "        if (sum1 == sum2) {",
  "            return sum1;",
  "        }",
  "",
  "        if (sum1 < sum2) {",
  "            if (zeroCount1 == 0) {",
  "                return -1;",
  "            }",
  "            return sum2;",
  "        }",
  "",
  "        // sum2가 더 작은 경우",
  "        if (zeroCount2 == 0) {",
  "            return -1;",
  "        }",
  "        return sum1;",
  "    }",
  "};",
];

const L = { one1: 10, one2: 19, retEq: 26, no1: 31, ret2: 33, no2: 38, ret1: 40 };

export const phases = ['nums1 합', 'nums2 합', '비교', '결과'];

export const roles = {
  compare: { label: '지금 원소', tag: 'num' },
  pivot: { label: '0 → 최소 1로 셈' },
  target: { label: '더 키울 수 있는 0' },
  done: { label: '키울 0이 없음' },
};

const FIELDS = [
  { name: 'nums1', label: 'nums1', type: 'ints', minLength: 1, maxLength: 8, min: 0, max: 9 },
  { name: 'nums2', label: 'nums2', type: 'ints', minLength: 1, maxLength: 8, min: 0, max: 9 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums1; nums2';
export const inputPlaceholder = '예: 3, 2, 0, 1, 0; 6, 5, 0';

export const defaultInput = { nums1: [3, 2, 0, 1, 0], nums2: [6, 5, 0] };

export const presets = [
  { label: '예시 1', value: { nums1: [3, 2, 0, 1, 0], nums2: [6, 5, 0] } },
  { label: '예시 2 (-1)', value: { nums1: [2, 0, 2, 0], nums2: [1, 4] } },
  { label: '처음부터 같음', value: { nums1: [1, 0, 2], nums2: [4] } },
  { label: '0이 없음', value: { nums1: [1, 2], nums2: [3] } },
];

export function run({ nums1, nums2 }) {
  const t = new ArrayTrace(nums1);
  let sum1 = 0;
  let sum2 = 0;
  let zeroCount1 = 0;
  let zeroCount2 = 0;
  const zeros1 = {};
  nums1.forEach((v, i) => v === 0 && (zeros1[i] = 'pivot'));
  const row2 = (hot, zeroRole) => ({
    label: 'nums2',
    cells: nums2.map((v, i) => ({ text: String(v), role: i === hot ? 'compare' : v === 0 && zeroRole ? zeroRole : undefined })),
  });

  for (let i = 0; i < nums1.length; i++) {
    const num = nums1[i];
    if (num === 0) {
      zeroCount1++;
      sum1 += 1;
    } else sum1 += num;
  }
  t.record({
    phase: 0,
    line: L.one1,
    vars: { sum1, zeroCount1 },
    roles: zeros1,
    aux: [row2()],
    text: `nums1: 0은 양수로 바꿔야 하므로 최소 1로 셈. sum1 = ${sum1} (0이 ${zeroCount1}개). 0이 있으면 sum1 이상 어떤 값이든 만들 수 있음.`,
  });

  for (const num of nums2) {
    if (num === 0) {
      zeroCount2++;
      sum2 += 1;
    } else sum2 += num;
  }
  t.record({
    phase: 1,
    line: L.one2,
    vars: { sum1, zeroCount1, sum2, zeroCount2 },
    roles: zeros1,
    aux: [row2(undefined, 'pivot')],
    text: `nums2도 같은 방식으로 sum2 = ${sum2} (0이 ${zeroCount2}개).`,
  });

  let ans;
  let line;
  let text;
  let r1 = zeros1;
  let z2 = 'pivot';
  if (sum1 === sum2) {
    ans = sum1;
    line = L.retEq;
    text = `sum1 == sum2 = ${sum1}. 모든 0을 1로 바꾸면 이미 같음.`;
  } else if (sum1 < sum2) {
    r1 = Object.fromEntries(Object.keys(zeros1).map((i) => [i, zeroCount1 ? 'target' : 'done']));
    if (zeroCount1 === 0) {
      ans = -1;
      line = L.no1;
      text = `sum1 ${sum1} < sum2 ${sum2}인데 nums1에 0이 없어서 sum1을 키울 수 없음. return -1.`;
    } else {
      ans = sum2;
      line = L.ret2;
      text = `sum1 ${sum1} < sum2 ${sum2}. nums1의 0 하나를 ${sum2 - sum1 + 1}로 바꾸면 sum1 = ${sum2}. return ${sum2}.`;
    }
  } else {
    z2 = zeroCount2 ? 'target' : 'done';
    if (zeroCount2 === 0) {
      ans = -1;
      line = L.no2;
      text = `sum2 ${sum2} < sum1 ${sum1}인데 nums2에 0이 없어서 sum2를 키울 수 없음. return -1.`;
    } else {
      ans = sum1;
      line = L.ret1;
      text = `sum2 ${sum2} < sum1 ${sum1}. nums2의 0 하나를 ${sum1 - sum2 + 1}로 바꾸면 sum2 = ${sum1}. return ${sum1}.`;
    }
  }
  t.record({ phase: 2, line, vars: { sum1, sum2, zeroCount1, zeroCount2 }, roles: r1, aux: [row2(undefined, z2)], text });
  t.record({ phase: 3, line, vars: { answer: ans }, roles: r1, aux: [row2(undefined, z2)], answer: ans, text: `답: ${ans}. 두 합 중 큰 쪽이 하한이고, 작은 쪽에 0이 있어야 따라갈 수 있음.` });
  return t.steps;
}
