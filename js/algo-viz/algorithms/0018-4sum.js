// LeetCode 18. 4Sum — 둘을 고정하고 나머지 둘은 two pointer
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = '4Sum · 둘 고정 + two pointer';

export const code = [
  "class Solution {",
  "public:",
  "    vector<vector<int>> fourSum(vector<int>& nums, int target) {",
  "        sort(nums.begin(), nums.end());",
  "        vector<vector<int>> result;",
  "",
  "        for (int i = 0; i < nums.size(); i++) {",
  "            if (i > 0 && nums[i] == nums[i - 1]) continue;",
  "",
  "            for (int j = i + 1; j < nums.size(); j++) {",
  "                if (j > i + 1 && nums[j] == nums[j - 1]) continue;",
  "",
  "                int left = j + 1, right = nums.size() - 1;",
  "                while (left < right) {",
  "                    long long sum = (long long)nums[i] + nums[j] + nums[left] + nums[right];",
  "",
  "                    if (sum == target) {",
  "                        result.push_back({nums[i], nums[j], nums[left], nums[right]});",
  "",
  "                        while (left < right && nums[left] == nums[left + 1]) left++;",
  "                        while (left < right && nums[right] == nums[right - 1]) right--;",
  "",
  "                        left++;",
  "                        right--;",
  "                    } else if (sum < target) {",
  "                        left++;",
  "                    } else {",
  "                        right--;",
  "                    }",
  "                }",
  "            }",
  "        }",
  "        return result;",
  "    }",
  "};",
];

const L = { sort: 4, skipI: 8, skipJ: 11, init: 13, push: 18, moveBoth: 24, less: 26, more: 28, ret: 33 };

export const phases = ['정렬', 'i, j 고정', 'left · right 이동', '결과'];

export const roles = {
  pivot: { label: '고정한 nums[i], nums[j]' },
  compare: { label: 'left, right' },
  result: { label: '합이 target인 네 수' },
  done: { label: '더 볼 필요 없는 칸' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 1, maxLength: 8, min: -50, max: 50 },
  { name: 'target', label: 'target', type: 'int', min: -200, max: 200 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; target';
export const inputPlaceholder = '예: 1, 0, -1, 0, -2, 2; 0';

export const defaultInput = { nums: [1, 0, -1, 0, -2, 2], target: 0 };

export const presets = [
  { label: '기본 예시', value: { nums: [1, 0, -1, 0, -2, 2], target: 0 } },
  { label: '모두 같음', value: { nums: [2, 2, 2, 2, 2], target: 8 } },
  { label: '없음', value: { nums: [1, 2, 3, 4], target: 50 } },
  { label: '원소 부족', value: { nums: [1, 2, 3], target: 6 } },
];

export function run({ nums, target }) {
  const t = new ArrayTrace(nums);
  const result = [];
  t.sort();
  const v = t.values;
  const n = v.length;
  const resRow = (hot) => ({ label: 'result', cells: result.map((r, k) => ({ text: r.join(', '), role: hot === 'all' || (hot && k === result.length - 1) ? 'result' : undefined })) });
  t.record({ phase: 0, line: L.sort, vars: { target }, aux: [resRow()], text: `sort → [${v.join(', ')}]. 앞의 두 수 i, j를 고정하면 나머지는 정렬된 Two Sum임.` });

  for (let i = 0; i < n; i++) {
    if (i > 0 && v[i] === v[i - 1]) {
      t.record({ phase: 1, line: L.skipI, vars: { i }, pointers: { i }, roles: { [i]: 'done' }, aux: [resRow()], text: `nums[${i}] = ${v[i]}. 앞에서 고정한 i와 같은 값이라 건너뜀.` });
      continue;
    }
    for (let j = i + 1; j < n; j++) {
      if (j > i + 1 && v[j] === v[j - 1]) {
        t.record({ phase: 1, line: L.skipJ, vars: { i, j }, pointers: { i, j }, roles: { [i]: 'pivot', [j]: 'done' }, aux: [resRow()], text: `nums[${j}] = ${v[j]}. 앞에서 고정한 j와 같은 값이라 건너뜀.` });
        continue;
      }
      let left = j + 1;
      let right = n - 1;
      const marks = (role = 'compare') => {
        const r = {};
        for (let p = 0; p < n; p++) if (p < left || p > right) r[p] = 'done';
        if (left < right) {
          r[left] = role;
          r[right] = role;
        }
        r[i] = role === 'result' ? 'result' : 'pivot';
        r[j] = r[i];
        return r;
      };
      const ptr = () => (left < right ? { i, j, left, right } : { i, j });
      // 남은 수가 둘보다 적으면 while을 돌지 않으므로 단계로 보여 주지 않음
      if (left >= right) continue;
      t.record({
        phase: 1,
        line: L.init,
        vars: { i, j, left, right, target },
        pointers: ptr(),
        roles: marks(),
        aux: [resRow()],
        text: `${v[i]}, ${v[j]} 고정. 나머지 둘의 합이 ${target} - (${v[i] + v[j]}) = ${target - v[i] - v[j]}이면 됨.`,
      });
      while (left < right) {
        const sum = v[i] + v[j] + v[left] + v[right];
        const eq = `${v[i]} + ${v[j]} + ${v[left]} + ${v[right]} = ${sum}`;
        if (sum === target) {
          result.push([v[i], v[j], v[left], v[right]]);
          t.record({ phase: 2, line: L.push, vars: { i, j, left, right, sum }, pointers: ptr(), roles: marks('result'), aux: [resRow(true)], text: `${eq} == target. result에 추가함.` });
          while (left < right && v[left] === v[left + 1]) left++;
          while (left < right && v[right] === v[right - 1]) right--;
          left++;
          right--;
          t.record({
            phase: 2,
            line: L.moveBoth,
            vars: { i, j, left, right },
            pointers: ptr(),
            roles: marks(),
            aux: [resRow()],
            text: `같은 값을 지나친 뒤 양쪽을 한 칸씩 옮김.${left < right ? '' : ' 두 포인터가 만나거나 엇갈려 끝남.'}`,
          });
        } else {
          const less = sum < target;
          t.record({
            phase: 2,
            line: less ? L.less : L.more,
            vars: { i, j, left, right, sum, target },
            pointers: ptr(),
            roles: marks(),
            aux: [resRow()],
            text: less ? `${eq} < ${target}. left++.` : `${eq} > ${target}. right--.`,
          });
          if (less) left++;
          else right--;
        }
      }
    }
  }

  t.record({
    phase: 3,
    line: L.ret,
    aux: [resRow('all')],
    answer: result,
    text: result.length ? `return ${result.length}개: ${result.map((r) => `[${r.join(', ')}]`).join(', ')}.` : 'return []. 조건을 만족하는 네 수가 없음.',
  });
  return t.steps;
}
