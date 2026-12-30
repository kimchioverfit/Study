// LeetCode 35. Search Insert Position — 앞에서부터 훑는 풀이
// code는 글의 첫 번째 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Search Insert Position · 앞에서부터 훑기 O(n)';

export const code = [
  "class Solution {",
  "public:",
  "    int searchInsert(vector<int>& nums, int target) {",
  "        for(int i=0; i<nums.size(); i++){",
  "            if(target == nums[i]){",
  "                return i;",
  "            }",
  "            if(target < nums[i]){",
  "                return i;",
  "            }",
  "            else if (target > nums[i] && i==nums.size()-1){",
  "                return i+1;",
  "            }",
  "        }",
  "        return 0;",
  "    }",
  "};",
];

const L = { loop: 4, eq: 6, less: 9, end: 12 };

export const phases = ['초기 상태', '하나씩 비교', '결과'];

export const roles = {
  compare: { label: '비교 중인 nums[i]' },
  done: { label: 'target보다 작은 값' },
  result: { label: 'target이 들어갈 자리' },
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
export const inputPlaceholder = '예: 1, 3, 5, 6; 5';

export const defaultInput = { nums: [1, 3, 5, 6], target: 5 };

export const presets = [
  { label: '예시 1 (있음)', value: { nums: [1, 3, 5, 6], target: 5 } },
  { label: '예시 2 (사이)', value: { nums: [1, 3, 5, 6], target: 2 } },
  { label: '예시 3 (맨 뒤)', value: { nums: [1, 3, 5, 6], target: 7 } },
  { label: '맨 앞', value: { nums: [1, 3, 5, 6], target: 0 } },
  { label: '긴 배열', value: { nums: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19], target: 18 } },
];

export function run({ nums, target }) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  const passed = (i) => Object.fromEntries(nums.slice(0, i).map((_, p) => [p, 'done']));
  t.record({ phase: 0, line: L.loop, vars: { target }, text: 'target 이상인 값이 처음 나오는 자리를 앞에서부터 찾음.' });

  for (let i = 0; i < n; i++) {
    const v = nums[i];
    if (target <= v) {
      t.record({
        phase: 2,
        line: target === v ? L.eq : L.less,
        vars: { i, target },
        pointers: { i },
        roles: { ...passed(i), [i]: 'result' },
        answer: i,
        text: target === v ? `nums[${i}] == ${target}. return ${i}.` : `target ${target} < nums[${i}] = ${v}. 바로 이 자리에 들어가야 하므로 return ${i}.`,
      });
      return t.steps;
    }
    if (i === n - 1) {
      t.record({
        phase: 2,
        line: L.end,
        vars: { i, target },
        pointers: { i },
        roles: passed(n),
        answer: n,
        text: `마지막 값 ${v}보다도 큼. 맨 뒤에 붙어야 하므로 return ${i} + 1 = ${n}.`,
      });
      return t.steps;
    }
    t.record({ phase: 1, line: L.loop, vars: { i, target }, pointers: { i }, roles: { ...passed(i), [i]: 'compare' }, text: `target ${target} > nums[${i}] = ${v}. 다음 칸으로 감.` });
  }
  return t.steps;
}
