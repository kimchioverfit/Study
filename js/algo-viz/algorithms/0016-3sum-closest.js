// LeetCode 16. 3Sum Closest — 3Sum과 같은 이동, target에 가장 가까운 합을 기억
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = '3Sum Closest · 하나 고정 + two pointer';

export const code = [
  "class Solution {",
  "public:",
  "    int threeSumClosest(vector<int>& nums, int target) {",
  "        sort(nums.begin(),nums.end());",
  "        int results = nums[0]+nums[1]+nums[2];",
  "",
  "        for(int i=0; i<nums.size(); i++){",
  "            int left = i+1;",
  "            int right  = nums.size()-1;",
  "            while(left<right){",
  "                int cur_val = nums[i]+nums[left]+nums[right];",
  "                if(cur_val == target) return cur_val;",
  "                else if(cur_val > target){",
  "                    if(abs(cur_val-target)<abs(results-target)) results = cur_val;",
  "                    right--;",
  "                }",
  "                else {",
  "                    if(abs(cur_val-target)<abs(results-target)) results = cur_val;",
  "                    left++;",
  "                }",
  "            }",
  "        }",
  "        return results;",
  "    }",
  "};",
];

const L = { sort: 4, init: 5, setup: 9, hit: 12, updMore: 14, more: 15, updLess: 18, less: 19, ret: 23 };

export const phases = ['정렬 · 초기값', 'i 고정', 'left · right 이동', '결과'];

export const roles = {
  pivot: { label: '고정한 nums[i]' },
  compare: { label: 'left, right' },
  done: { label: '더 볼 필요 없는 칸' },
  result: { label: '가장 가까운 세 수' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 3, maxLength: 8, min: -50, max: 50 },
  { name: 'target', label: 'target', type: 'int', min: -150, max: 150 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; target';
export const inputPlaceholder = '예: -1, 2, 1, -4; 1';

export const defaultInput = { nums: [-1, 2, 1, -4], target: 1 };

export const presets = [
  { label: '기본 예시', value: { nums: [-1, 2, 1, -4], target: 1 } },
  { label: '모두 0', value: { nums: [0, 0, 0], target: 1 } },
  { label: '정확히 일치', value: { nums: [4, -2, 7, 1, 3], target: 8 } },
  { label: '먼 target', value: { nums: [1, 2, 5, 10, 11], target: 60 } },
];

export function run({ nums, target }) {
  const t = new ArrayTrace(nums);
  t.sort();
  const v = t.values;
  const n = v.length;
  let results = v[0] + v[1] + v[2];
  let best = [0, 1, 2];
  const gap = (x) => Math.abs(x - target);
  const finish = (line, text) =>
    t.record({ phase: 3, line, vars: { target, results }, roles: Object.fromEntries(best.map((p) => [p, 'result'])), answer: results, text });

  t.record({
    phase: 0,
    line: L.init,
    vars: { target, results },
    roles: { 0: 'result', 1: 'result', 2: 'result' },
    text: `sort → [${v.join(', ')}]. 비교 기준으로 앞의 세 수 합(${results})을 넣어 둠 (target과의 차이 ${gap(results)}).`,
  });

  for (let i = 0; i < n; i++) {
    let left = i + 1;
    let right = n - 1;
    const marks = () => {
      const r = {};
      for (let p = 0; p < n; p++) if (p < i || (p > i && p < left) || p > right) r[p] = 'done';
      if (left < right) {
        r[left] = 'compare';
        r[right] = 'compare';
      }
      r[i] = 'pivot';
      return r;
    };
    t.record({
      phase: 1,
      line: L.setup,
      vars: { i, left, right, target, results },
      pointers: left < right ? { i, left, right } : { i },
      roles: marks(),
      text: left < right ? `nums[${i}] = ${v[i]} 고정. left = ${left}, right = ${right}.` : `nums[${i}] = ${v[i]} 고정. 뒤에 남은 수가 둘보다 적어서 while을 돌지 않음.`,
    });
    while (left < right) {
      const cur = v[i] + v[left] + v[right];
      const eq = `${v[i]} + ${v[left]} + ${v[right]} = ${cur}`;
      if (cur === target) {
        results = cur;
        best = [i, left, right];
        finish(L.hit, `${eq} == target. 차이가 0이면 더 가까운 합은 없으므로 바로 return ${cur}.`);
        return t.steps;
      }
      const better = gap(cur) < gap(results);
      const old = results;
      if (better) {
        results = cur;
        best = [i, left, right];
      }
      const more = cur > target;
      t.record({
        phase: 2,
        line: more ? (better ? L.updMore : L.more) : better ? L.updLess : L.less,
        vars: { i, left, right, cur_val: cur, target, results },
        pointers: { i, left, right },
        roles: marks(),
        text:
          `${eq}, 차이 ${gap(cur)}. ` +
          (better ? `지금까지의 ${old}(차이 ${gap(old)})보다 가까워서 results = ${cur}. ` : `results = ${results}(차이 ${gap(results)}) 유지. `) +
          (more ? 'target보다 크므로 right--.' : 'target보다 작으므로 left++.'),
      });
      if (more) right--;
      else left++;
    }
  }

  finish(L.ret, `return ${results}. target ${target}과의 차이는 ${gap(results)}.`);
  return t.steps;
}
