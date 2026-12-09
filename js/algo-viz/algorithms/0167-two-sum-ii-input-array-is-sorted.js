// LeetCode 167. Two Sum II — 정렬된 배열에서 양 끝을 좁힘
// code는 글의 Two pointer 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Two Sum II · 정렬된 배열의 two pointer';

export const code = [
  "class Solution {",
  "public:",
  "    vector<int> twoSum(vector<int>& numbers, int target) {",
  "        int left = 0;",
  "        int right = numbers.size() - 1;",
  "        ",
  "        while (left < right) {",
  "            int sum = numbers[left] + numbers[right];",
  "            ",
  "            if (sum == target) {",
  "                return {left + 1, right + 1};",
  "            } else if (sum < target) {",
  "                left++;",
  "            } else {",
  "                right--;",
  "            }",
  "        }",
  "        ",
  "        return {};  ",
  "        // 문제에서 항상 정답이 있다고 가정했으므로 이 부분은 실행되지 않음.",
  "    }",
  "};",
];

const L = { init: 5, hit: 11, less: 13, more: 15, none: 19 };

export const phases = ['초기 상태', '합 비교', '결과'];

export const roles = {
  compare: { label: 'left, right' },
  done: { label: '답이 될 수 없는 칸' },
  result: { label: '합이 target인 두 수' },
};

const FIELDS = [
  { name: 'numbers', label: 'numbers', type: 'ints', minLength: 2, maxLength: 12, min: -99, max: 99 },
  { name: 'target', label: 'target', type: 'int', min: -198, max: 198 },
];
export function parseInput(text) {
  const r = parseFields(text, FIELDS);
  if (r.ok && r.value.numbers.some((x, k, a) => k > 0 && a[k - 1] > x)) return { ok: false, error: 'numbers는 오름차순(같은 값 허용)이어야 함' };
  return r;
}
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'numbers; target';
export const inputPlaceholder = '예: 2, 7, 11, 15; 9';

export const defaultInput = { numbers: [1, 3, 4, 6, 8, 11, 15], target: 14 };

export const presets = [
  { label: '여러 번 이동', value: { numbers: [1, 3, 4, 6, 8, 11, 15], target: 14 } },
  { label: '예시 1', value: { numbers: [2, 7, 11, 15], target: 9 } },
  { label: '예시 2', value: { numbers: [2, 3, 4], target: 6 } },
  { label: '예시 3 (음수)', value: { numbers: [-1, 0], target: -1 } },
  { label: '같은 값 둘', value: { numbers: [0, 0, 3, 4], target: 0 } },
];

export function run({ numbers, target }) {
  const t = new ArrayTrace(numbers);
  let left = 0;
  let right = numbers.length - 1;
  const marks = (role) => {
    const r = {};
    numbers.forEach((_, p) => (p < left || p > right) && (r[p] = 'done'));
    r[left] = role;
    r[right] = role;
    return r;
  };

  t.record({
    phase: 0,
    line: L.init,
    vars: { left, right, target },
    pointers: { left, right },
    roles: marks('compare'),
    text: `left = 0(가장 작은 값), right = ${right}(가장 큰 값)에서 시작함.`,
  });

  while (left < right) {
    const sum = numbers[left] + numbers[right];
    const eq = `${numbers[left]} + ${numbers[right]} = ${sum}`;
    if (sum === target) {
      t.record({
        phase: 2,
        line: L.hit,
        vars: { left, right, sum, target },
        pointers: { left, right },
        roles: marks('result'),
        answer: [left + 1, right + 1],
        text: `${eq} == target. 1부터 세는 index라서 return [${left + 1}, ${right + 1}].`,
      });
      return t.steps;
    }
    const less = sum < target;
    t.record({
      phase: 1,
      line: less ? L.less : L.more,
      vars: { left, right, sum, target },
      pointers: { left, right },
      roles: marks('compare'),
      text: less
        ? `${eq} < ${target}. 왼쪽 값(${numbers[left]})은 남은 수 중 가장 큰 값(${numbers[right]})과 더해도 모자라므로 버림. left++.`
        : `${eq} > ${target}. 오른쪽 값(${numbers[right]})은 남은 수 중 가장 작은 값(${numbers[left]})과 더해도 넘치므로 버림. right--.`,
    });
    if (less) left++;
    else right--;
  }

  t.record({
    phase: 2,
    line: L.none,
    vars: { left, right, target },
    roles: Object.fromEntries(numbers.map((_, p) => [p, 'done'])),
    answer: [],
    text: 'return {}. 합이 target인 두 수가 없음 (실제 문제에서는 항상 답이 있어서 오지 않는 줄임).',
  });
  return t.steps;
}
