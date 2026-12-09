// LeetCode 3024. Type of Triangle — 정렬 후 삼각형 조건, 같은 변 개수로 판정
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Type of Triangle · 정렬 후 판정';

export const code = [
  "class Solution {",
  "public:",
  "    string triangleType(vector<int>& nums) {",
  "        sort(nums.begin(), nums.end()); ",
  "        if (nums[0] + nums[1] <= nums[2]) {",
  "            return \"none\";",
  "        }",
  "        if (nums[0] == nums[1] && nums[1] == nums[2]) {",
  "            return \"equilateral\";",
  "        }",
  "        if (nums[0] == nums[1] || nums[1] == nums[2] || nums[0] == nums[2]) {",
  "            return \"isosceles\";",
  "        }",
  "        return \"scalene\";",
  "    }",
  "};",
];

const L = { sort: 4, none: 6, eq: 9, iso: 12, sca: 14 };

export const phases = ['초기 상태', 'sort', '삼각형 조건', '종류 판정'];

export const roles = {
  compare: { label: '짧은 두 변' },
  pivot: { label: '가장 긴 변' },
  target: { label: '같은 길이' },
  result: { label: '판정 완료' },
  done: { label: '삼각형 아님' },
};

export const inputLimits = { minLength: 3, maxLength: 3, min: 1, max: 99 };
export const inputLabel = 'nums';

export const defaultInput = [3, 4, 5];

export const presets = [
  { label: 'scalene', value: [3, 4, 5] },
  { label: 'equilateral', value: [3, 3, 3] },
  { label: 'isosceles', value: [5, 3, 5] },
  { label: 'none', value: [1, 2, 3] },
  { label: 'none (긴 변)', value: [10, 2, 3] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  t.record({ phase: 0, line: L.sort, text: `세 변 [${nums.join(', ')}]. 가장 긴 변만 확인하면 되도록 먼저 정렬함.` });
  t.sort();
  const [a, b, c] = t.values;
  t.record({ phase: 1, line: L.sort, roles: { 2: 'pivot' }, text: `sort → [${a}, ${b}, ${c}]. 가장 긴 변은 nums[2] = ${c}.` });

  const ok = a + b > c;
  t.record({
    phase: 2,
    line: L.none,
    vars: { 'nums[0]+nums[1]': a + b, 'nums[2]': c },
    roles: ok ? { 0: 'compare', 1: 'compare', 2: 'pivot' } : { 0: 'done', 1: 'done', 2: 'done' },
    text: ok
      ? `${a} + ${b} = ${a + b} > ${c}. 짧은 두 변의 합이 가장 긴 변보다 크면 나머지 두 조건은 저절로 성립함.`
      : `${a} + ${b} = ${a + b} <= ${c}. 삼각형이 안 됨 → return "none".`,
    answer: ok ? undefined : 'none',
  });
  if (!ok) return t.steps;

  let type;
  let line;
  let roles;
  if (a === b && b === c) {
    type = 'equilateral';
    line = L.eq;
    roles = { 0: 'target', 1: 'target', 2: 'target' };
  } else if (a === b || b === c || a === c) {
    type = 'isosceles';
    line = L.iso;
    roles = a === b ? { 0: 'target', 1: 'target', 2: 'result' } : { 0: 'result', 1: 'target', 2: 'target' };
  } else {
    type = 'scalene';
    line = L.sca;
    roles = { 0: 'result', 1: 'result', 2: 'result' };
  }
  t.record({
    phase: 3,
    line,
    roles,
    answer: type,
    text: { equilateral: '세 변이 모두 같음 → "equilateral".', isosceles: '두 변만 같음 → "isosceles".', scalene: '세 변이 모두 다름 → "scalene".' }[type],
  });
  return t.steps;
}
