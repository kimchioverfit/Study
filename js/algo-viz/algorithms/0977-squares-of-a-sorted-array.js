// LeetCode 977. Squares of a Sorted Array — 절댓값이 큰 쪽부터 뒤에서 채움
// code는 글의 Solution 2 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Squares of a Sorted Array · 양 끝에서 뒤로 채우기';

export const code = [
  "class Solution {",
  "public:",
  "    vector<int> sortedSquares(vector<int>& nums) {",
  "    int n = nums.size();",
  "    ",
  "    // 결과를 저장할 벡터",
  "    vector<int> result(n);",
  "    ",
  "    // 두 포인터 초기화",
  "    int left = 0, right = n - 1;",
  "    int index = n - 1; // result 배열의 마지막 인덱스부터 채움",
  "",
  "    // 양 끝에서 큰 값을 찾는 방식",
  "    while (left <= right) {",
  "        if (abs(nums[left]) > abs(nums[right])) {",
  "            result[index] = nums[left] * nums[left];",
  "            left++; // 왼쪽 포인터 이동",
  "        } else {",
  "            result[index] = nums[right] * nums[right];",
  "            right--; // 오른쪽 포인터 이동",
  "        }",
  "        index--; // 결과 배열을 역순으로 채움",
  "    }",
  "",
  "    return result;",
  "}",
  "};",
];

const L = { init: 11, left: 16, right: 19, ret: 25 };

export const phases = ['초기 상태', '큰 쪽 제곱해서 채우기', '결과'];

export const roles = {
  compare: { label: '비교 중인 left, right' },
  pivot: { label: '이번에 고른 값' },
  done: { label: '이미 쓴 칸' },
  result: { label: '완성된 result' },
};

export const inputLimits = { minLength: 1, maxLength: 12, min: -31, max: 31 };
export function parseInput(text) {
  const { minLength, maxLength, min, max } = inputLimits;
  const tokens = String(text).trim().replace(/^\[|\]$/g, '').split(/[\s,]+/).filter(Boolean);
  if (tokens.length < minLength || tokens.length > maxLength) return { ok: false, error: `원소는 ${minLength}~${maxLength}개여야 함 (현재 ${tokens.length}개)` };
  if (tokens.some((x) => !/^-?\d+$/.test(x) || +x < min || +x > max)) return { ok: false, error: `값은 ${min}~${max} 범위의 정수여야 함` };
  const value = tokens.map(Number);
  if (value.some((x, k) => k > 0 && value[k - 1] > x)) return { ok: false, error: '오름차순(같은 값 허용)이어야 함' };
  return { ok: true, value };
}
export const inputLabel = 'nums (오름차순)';

export const defaultInput = [-4, -1, 0, 3, 10];

export const presets = [
  { label: '예시 1', value: [-4, -1, 0, 3, 10] },
  { label: '예시 2', value: [-7, -3, 2, 3, 11] },
  { label: '모두 음수', value: [-5, -4, -2, -1] },
  { label: '모두 양수', value: [1, 2, 3, 4] },
  { label: '절댓값 같음', value: [-3, -3, 0, 3, 3] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  const result = new Array(n).fill(null);
  let left = 0;
  let right = n - 1;
  let index = n - 1;
  const row = (hot) => ({
    label: 'result',
    cells: result.map((x, k) => ({ text: x === null ? '·' : String(x), role: hot === 'all' ? 'result' : k === hot ? 'pivot' : undefined, mark: k === hot ? 'index' : undefined })),
  });
  const used = () => Object.fromEntries(nums.map((_, p) => [p, 'done']).filter(([p]) => p < left || p > right));

  t.record({
    phase: 0,
    line: L.init,
    vars: { left, right, index },
    pointers: { left, right },
    roles: { [left]: 'compare', [right]: 'compare' },
    aux: [row()],
    text: `제곱이 가장 큰 값은 반드시 양 끝 중 하나임. result를 맨 뒤 index = ${index}부터 채움.`,
  });

  while (left <= right) {
    const a = Math.abs(nums[left]);
    const b = Math.abs(nums[right]);
    const goLeft = a > b;
    const pick = goLeft ? left : right;
    result[index] = nums[pick] * nums[pick];
    t.record({
      phase: 1,
      line: goLeft ? L.left : L.right,
      vars: { left, right, index, 'result[index]': result[index] },
      pointers: { left, right },
      roles: { ...used(), [left]: 'compare', [right]: 'compare', [pick]: 'pivot' },
      aux: [row(index)],
      text:
        left === right
          ? `마지막 하나 남음. result[${index}] = (${nums[pick]})² = ${result[index]}.`
          : `|${nums[left]}| ${goLeft ? '>' : '<='} |${nums[right]}|. ${goLeft ? '왼쪽' : '오른쪽'}을 골라 result[${index}] = (${nums[pick]})² = ${result[index]}, ${goLeft ? 'left++' : 'right--'}.`,
    });
    if (goLeft) left++;
    else right--;
    index--;
  }

  t.record({
    phase: 2,
    line: L.ret,
    roles: Object.fromEntries(nums.map((_, p) => [p, 'done'])),
    aux: [row('all')],
    answer: [...result],
    text: `left > right라서 끝남. return [${result.join(', ')}].`,
  });
  return t.steps;
}
