// LeetCode 15. 3Sum — 정렬 후 하나를 고정하고 나머지 둘은 two pointer
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = '3Sum · 하나 고정 + two pointer';

export const code = [
  "class Solution {",
  "public:",
  "    vector<vector<int>> threeSum(vector<int>& nums) {",
  "        sort(nums.begin(), nums.end());",
  "        vector<vector<int>> results;",
  "",
  "        int n = nums.size();",
  "",
  "        for (int i = 0; i < n; i++) {",
  "            // i 중복 제거",
  "            if (i > 0 && nums[i] == nums[i - 1]) {",
  "                continue;",
  "            }",
  "",
  "            int left = i + 1;",
  "            int right = n - 1;",
  "",
  "            while (left < right) {",
  "                int sum = nums[i] + nums[left] + nums[right];",
  "",
  "                if (sum == 0) {",
  "                    results.push_back({nums[i], nums[left], nums[right]});",
  "",
  "                    left++;",
  "                    right--;",
  "",
  "                    // left 중복 제거",
  "                    while (left < right && nums[left] == nums[left - 1]) {",
  "                        left++;",
  "                    }",
  "",
  "                    // right 중복 제거",
  "                    while (left < right && nums[right] == nums[right + 1]) {",
  "                        right--;",
  "                    }",
  "                }",
  "                else if (sum < 0) {",
  "                    left++;",
  "                }",
  "                else {",
  "                    right--;",
  "                }",
  "            }",
  "        }",
  "        return results;",
  "    }",
  "};",
];

const L = { sort: 4, skip: 12, init: 16, push: 22, dedupe: 34, less: 38, more: 41, ret: 45 };

export const phases = ['정렬', 'i 고정', 'left · right 이동', '결과'];

export const roles = {
  pivot: { label: '고정한 nums[i]' },
  compare: { label: 'left, right' },
  result: { label: '합이 0인 세 수' },
  done: { label: '더 볼 필요 없는 칸' },
};

export const inputLimits = { minLength: 3, maxLength: 10, min: -20, max: 20 };
export const inputLabel = 'nums';

export const defaultInput = [-1, 0, 1, 2, -1, -4];

export const presets = [
  { label: '기본 예시', value: [-1, 0, 1, 2, -1, -4] },
  { label: '없음', value: [0, 1, 1] },
  { label: '모두 0', value: [0, 0, 0, 0] },
  { label: '중복 많음', value: [-2, -2, 0, 0, 2, 2] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  const results = [];
  t.sort();
  const v = t.values;
  const n = v.length;
  const resRow = (hot) => ({ label: 'results', cells: results.map((r, k) => ({ text: r.join(', '), role: hot && k === results.length - 1 ? 'result' : undefined })) });
  t.record({ phase: 0, line: L.sort, aux: [resRow()], text: `sort → [${v.join(', ')}]. index가 아니라 값을 반환하므로 정렬해도 됨.` });

  for (let i = 0; i < n; i++) {
    if (i > 0 && v[i] === v[i - 1]) {
      t.record({
        phase: 1,
        line: L.skip,
        vars: { i },
        pointers: { i },
        roles: { [i]: 'done', [i - 1]: 'done' },
        aux: [resRow()],
        text: `nums[${i}] = nums[${i - 1}] = ${v[i]}. 같은 값을 다시 고정하면 같은 조합이 나오므로 건너뜀.`,
      });
      continue;
    }
    let left = i + 1;
    let right = n - 1;
    const marks = (role = 'compare') => {
      const r = {};
      for (let p = 0; p < n; p++) if (p < i || (p > i && p < left) || p > right) r[p] = 'done';
      if (left < right) {
        r[left] = role;
        r[right] = role;
      }
      r[i] = role === 'result' ? 'result' : 'pivot';
      return r;
    };
    const ptr = () => (left < right ? { i, left, right } : { i });
    t.record({
      phase: 1,
      line: L.init,
      vars: { i, left, right },
      pointers: ptr(),
      roles: marks(),
      aux: [resRow()],
      text:
        left < right
          ? `nums[${i}] = ${v[i]} 고정. 나머지 둘의 합이 (${0 - v[i]})이면 됨 (정렬된 Two Sum).`
          : `nums[${i}] = ${v[i]} 고정. 뒤에 남은 수가 둘보다 적어서 while을 돌지 않음.`,
    });

    while (left < right) {
      const sum = v[i] + v[left] + v[right];
      const eq = `${v[i]} + ${v[left]} + ${v[right]} = ${sum}`;
      if (sum === 0) {
        results.push([v[i], v[left], v[right]]);
        t.record({ phase: 2, line: L.push, vars: { i, left, right, sum }, pointers: ptr(), roles: marks('result'), aux: [resRow(true)], text: `${eq}. results에 추가함.` });
        left++;
        right--;
        const l0 = left;
        const r0 = right;
        while (left < right && v[left] === v[left - 1]) left++;
        while (left < right && v[right] === v[right + 1]) right--;
        const skipped = left - l0 + (r0 - right);
        t.record({
          phase: 2,
          line: L.dedupe,
          vars: { i, left, right },
          pointers: ptr(),
          roles: marks(),
          aux: [resRow()],
          text: `left와 right를 한 칸씩 옮기고, 방금 쓴 값과 같은 칸 ${skipped}개를 더 건너뜀.${left < right ? '' : ' 두 포인터가 만나 끝남.'}`,
        });
      } else {
        const less = sum < 0;
        const roles = marks();
        const pointers = ptr();
        t.record({
          phase: 2,
          line: less ? L.less : L.more,
          vars: { i, left, right, sum },
          pointers,
          roles,
          aux: [resRow()],
          text: less ? `${eq} < 0. 합을 키워야 하므로 left++.` : `${eq} > 0. 합을 줄여야 하므로 right--.`,
        });
        if (less) left++;
        else right--;
      }
    }
  }

  t.record({
    phase: 3,
    line: L.ret,
    aux: [{ label: 'results', cells: results.map((r) => ({ text: r.join(', '), role: 'result' })) }],
    answer: results,
    text: results.length ? `return ${results.length}개: ${results.map((r) => `[${r.join(', ')}]`).join(', ')}.` : 'return []. 합이 0인 세 수가 없음.',
  });
  return t.steps;
}
