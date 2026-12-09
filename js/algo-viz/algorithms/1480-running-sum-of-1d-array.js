// LeetCode 1480. Running Sum of 1d Array — 누적합을 nums에 바로 덮어씀
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Running Sum · in-place 누적합';

export const code = [
  "class Solution {",
  "public:",
  "int temp = 0;",
  "    vector<int> runningSum(vector<int>& nums) {",
  "        for(int i=0; i<nums.size(); i++){",
  "            temp +=nums[i];",
  "            nums[i] = temp;",
  "        }",
  "        return nums;",
  "    }",
  "};",
];

const L = { temp: 3, loop: 5, add: 6, write: 7, ret: 9 };

export const phases = ['초기 상태', 'temp에 더하기', '덮어쓰기', '결과'];

export const roles = {
  compare: { label: '지금 index i', tag: 'i' },
  result: { label: '누적합으로 바뀐 칸' },
};

export const inputLimits = { minLength: 1, maxLength: 10, min: -99, max: 99 };
export const inputLabel = 'nums';

export const defaultInput = [1, 2, 3, 4];

export const presets = [
  { label: '기본 예시', value: [1, 2, 3, 4] },
  { label: '모두 1', value: [1, 1, 1, 1, 1] },
  { label: '예시 3', value: [3, 1, 2, 10, 1] },
  { label: '음수 포함', value: [5, -2, -3, 4] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  let temp = 0;
  const done = (i) => Object.fromEntries([...Array(i).keys()].map((k) => [k, 'result']));

  t.record({
    phase: 0,
    line: L.temp,
    vars: { temp },
    text: 'temp = 0. 지금까지의 합을 담을 변수 하나만 두고, 결과는 nums에 바로 덮어씀.',
  });

  for (let i = 0; i < nums.length; i++) {
    const before = temp;
    temp += nums[i];
    t.record({
      phase: 1,
      line: L.add,
      vars: { i, 'nums[i]': nums[i], temp },
      pointers: { i },
      roles: { ...done(i), [i]: 'compare' },
      text: `temp += nums[${i}] → ${before} + ${nums[i]} = ${temp}. nums[0..${i}]의 합임.`,
    });
    t.set(i, temp);
    t.record({
      phase: 2,
      line: L.write,
      vars: { i, temp },
      pointers: { i },
      roles: done(i + 1),
      text: `nums[${i}] = temp = ${temp}. 원래 값은 이미 temp에 들어갔으므로 덮어써도 됨.`,
    });
  }

  t.record({
    phase: 3,
    line: L.ret,
    roles: done(nums.length),
    answer: [...t.values],
    text: `return [${t.values.join(', ')}]. 한 번 훑고 추가 배열 없이 끝남.`,
  });
  return t.steps;
}
