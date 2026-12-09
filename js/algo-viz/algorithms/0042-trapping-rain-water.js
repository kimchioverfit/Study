// LeetCode 42. Trapping Rain Water — Two pointer: 낮은 쪽 벽부터 처리
// code는 글의 Solution (Two pointer) 코드 블록과 글자 하나까지 같아야 함 (줄 끝 공백 포함).

import { ArrayTrace } from '../trace.js';

export const title = 'Trapping Rain Water · two pointers';

export const code = [
  "class Solution {",
  "public:",
  "    int trap(vector<int>& height) {",
  "        int n = height.size();",
  "        int left = 0, right = n - 1;",
  "        int leftMax = 0, rightMax = 0;",
  "        int left_trappedWater = 0;",
  "        int right_trappedWater = 0;",
  "",
  "        while (left < right) {",
  "            if (height[left] < height[right]) {",
  "                leftMax = max(leftMax, height[left]);",
  "                left_trappedWater += (leftMax - height[left]);",
  "                left++;",
  "                } ",
  "            else {",
  "                rightMax = max(rightMax, height[right]);",
  "                right_trappedWater += (rightMax - height[right]);",
  "                right--;",
  "            }",
  "        }",
  "        return left_trappedWater + right_trappedWater;",
  "    }",
  "};",
];

const L = { vars: 8, loop: 10, cmp: 11, lmax: 12, ladd: 13, linc: 14, rmax: 17, radd: 18, rdec: 19, ret: 22 };

export const phases = ['초기 상태', '양쪽 비교', '왼쪽 처리', '오른쪽 처리', '결과'];

export const roles = {
  compare: { label: '이번에 물을 계산하는 칸' },
  target: { label: '반대쪽 더 높은 벽 (보증)' },
  done: { label: '계산이 끝난 칸' },
  result: { label: '고인 물' },
};

export const inputLimits = { minLength: 1, maxLength: 12, min: 0, max: 9 };
export const inputLabel = 'height';

export const defaultInput = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1];

export const presets = [
  { label: '기본 예시', value: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] },
  { label: '예시 2', value: [4, 2, 0, 3, 2, 5] },
  { label: '봉우리 두 개', value: [3, 0, 2, 0, 4, 0, 1, 0, 3] },
  { label: '계속 상승', value: [1, 2, 3, 4] },
  { label: '막대 하나', value: [5] },
];

export function run(height) {
  const t = new ArrayTrace(height);
  const n = height.length;
  let left = 0;
  let right = n - 1;
  let leftMax = 0;
  let rightMax = 0;
  let lw = 0;
  let rw = 0;
  const water = new Array(n).fill(null);
  const waterRow = (mark) => ({
    label: '고인 물',
    cells: water.map((w, k) => ({ text: w === null ? '·' : String(w), role: k === mark ? 'compare' : w ? 'result' : undefined })),
  });
  const doneRoles = () => {
    const r = {};
    water.forEach((w, k) => {
      if (w !== null) r[k] = 'done';
    });
    return r;
  };
  const ptr = () => (left === right ? { 'left=right': left } : { left, right });

  t.record({
    phase: 0,
    line: L.vars,
    vars: { left, right, leftMax, rightMax },
    pointers: n > 1 ? ptr() : { 'left=right': 0 },
    aux: [waterRow()],
    text: '각 칸에 고이는 물 = min(왼쪽 최고 벽, 오른쪽 최고 벽) - 칸 높이. 양 끝에서 좁혀 오며 낮은 쪽부터 확정함.',
  });

  while (left < right) {
    const goLeft = height[left] < height[right];
    t.record({
      phase: 1,
      line: L.cmp,
      vars: { left, right, 'height[left]': height[left], 'height[right]': height[right] },
      pointers: ptr(),
      roles: { ...doneRoles(), [left]: goLeft ? 'compare' : 'target', [right]: goLeft ? 'target' : 'compare' },
      aux: [waterRow()],
      text: goLeft
        ? `height[left] = ${height[left]} < height[right] = ${height[right]}. 오른쪽에 더 높은 벽이 있으니, 왼쪽 칸의 물은 leftMax만으로 정해짐.`
        : `height[left] = ${height[left]} >= height[right] = ${height[right]}. 왼쪽에 같거나 높은 벽이 있으니, 오른쪽 칸의 물은 rightMax만으로 정해짐.`,
    });
    if (goLeft) {
      leftMax = Math.max(leftMax, height[left]);
      const w = leftMax - height[left];
      lw += w;
      water[left] = w;
      const at = left;
      left++;
      t.record({
        phase: 2,
        line: L.ladd,
        vars: { leftMax, '이번 물': w, left_trappedWater: lw, right_trappedWater: rw },
        pointers: ptr(),
        roles: { ...doneRoles(), [at]: 'compare', [right]: 'target' },
        aux: [waterRow(at)],
        text:
          w > 0
            ? `leftMax = ${leftMax}. index ${at}에 ${leftMax} - ${height[at]} = ${w}만큼 물이 고임. left++ → ${left}.`
            : `leftMax = ${leftMax}. index ${at}은 지금까지 가장 높은 왼쪽 벽이라 물이 안 고임. left++ → ${left}.`,
      });
    } else {
      rightMax = Math.max(rightMax, height[right]);
      const w = rightMax - height[right];
      rw += w;
      water[right] = w;
      const at = right;
      right--;
      t.record({
        phase: 3,
        line: L.radd,
        vars: { rightMax, '이번 물': w, left_trappedWater: lw, right_trappedWater: rw },
        pointers: ptr(),
        roles: { ...doneRoles(), [at]: 'compare', [left]: 'target' },
        aux: [waterRow(at)],
        text:
          w > 0
            ? `rightMax = ${rightMax}. index ${at}에 ${rightMax} - ${height[at]} = ${w}만큼 물이 고임. right-- → ${right}.`
            : `rightMax = ${rightMax}. index ${at}은 지금까지 가장 높은 오른쪽 벽이라 물이 안 고임. right-- → ${right}.`,
      });
    }
  }

  if (n > 0 && water[left] === null) water[left] = 0; // 두 포인터가 만난 칸: 가장 높은 벽이라 물이 없음
  t.record({
    phase: 4,
    line: L.ret,
    vars: { left_trappedWater: lw, right_trappedWater: rw, 합: lw + rw },
    roles: Object.fromEntries(height.map((_, k) => [k, 'done'])),
    aux: [waterRow()],
    answer: lw + rw,
    text: `left == right에서 멈춤. 만난 칸은 가장 높은 벽이라 물이 없음. return ${lw} + ${rw} = ${lw + rw}.`,
  });
  return t.steps;
}
