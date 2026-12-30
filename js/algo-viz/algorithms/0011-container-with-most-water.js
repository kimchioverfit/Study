// LeetCode 11. Container With Most Water — 양 끝에서 낮은 쪽 벽을 버리며 좁힘
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Container With Most Water · 낮은 벽 버리기';

export const code = [
  "class Solution {",
  "public:",
  "    int maxArea(vector<int>& height) {",
  "        int left = 0;",
  "        int right = height.size()-1;",
  "        int water = 0;",
  "        while(left<right){",
  "            int minval = min(height[left],height[right]);",
  "            int temp = minval * (right-left);",
  "            water = max(temp,water);",
  "            if (height[left] < height[right]) {",
  "                left++; ",
  "            } else {",
  "                right--; ",
  "            }",
  "        }",
  "        return water;",
  "    }",
  "};",
];

const L = { water: 6, max: 10, left: 12, right: 14, ret: 17 };

export const phases = ['초기 상태', '넓이 계산', '낮은 벽 버리기', '결과'];

export const roles = {
  compare: { label: '지금 두 벽 left, right' },
  done: { label: '버린 벽' },
  result: { label: '물이 가장 많은 두 벽' },
};

export const inputLimits = { minLength: 2, maxLength: 12, min: 0, max: 99 };
export const inputLabel = 'height';

export const defaultInput = [1, 8, 6, 2, 5, 4, 8, 3, 7];

export const presets = [
  { label: '기본 예시', value: [1, 8, 6, 2, 5, 4, 8, 3, 7] },
  { label: '벽 두 개', value: [1, 1] },
  { label: '안쪽이 높음', value: [1, 2, 20, 20, 2, 1] },
  { label: '오르막', value: [1, 2, 3, 4, 5, 6] },
  { label: '같은 높이', value: [5, 5, 5, 5] },
];

export function run(height) {
  const t = new ArrayTrace(height);
  let left = 0;
  let right = height.length - 1;
  let water = 0;
  let best = null;
  const marks = () => {
    const r = {};
    height.forEach((_, p) => (p < left || p > right) && (r[p] = 'done'));
    r[left] = 'compare';
    r[right] = 'compare';
    return r;
  };

  t.record({
    phase: 0,
    line: L.water,
    vars: { left, right, water },
    pointers: { left, right },
    roles: marks(),
    text: `left = 0, right = ${right}. 폭이 가장 넓은 양 끝에서 시작함.`,
  });

  while (left < right) {
    const minval = Math.min(height[left], height[right]);
    const temp = minval * (right - left);
    const better = temp > water;
    if (better) {
      water = temp;
      best = [left, right];
    }
    t.record({
      phase: 1,
      line: L.max,
      vars: { left, right, minval, temp, water },
      pointers: { left, right },
      roles: marks(),
      range: { from: left, to: right, label: `${minval} × ${right - left} = ${temp}` },
      text: `min(${height[left]}, ${height[right]}) × (${right} - ${left}) = ${temp}. ${better ? `water = ${water} 갱신.` : `water = ${water} 유지.`}`,
    });
    const goLeft = height[left] < height[right];
    const a = height[left];
    const b = height[right];
    if (goLeft) left++;
    else right--;
    t.record({
      phase: 2,
      line: goLeft ? L.left : L.right,
      vars: { left, right, water },
      pointers: { left, right },
      roles: marks(),
      text: goLeft
        ? `왼쪽 벽 ${a} < 오른쪽 벽 ${b}. 왼쪽 벽을 그대로 쓰면 폭만 줄어 더 커질 수 없으므로 left++.`
        : `오른쪽 벽 ${b} <= 왼쪽 벽 ${a}. 오른쪽 벽을 그대로 쓰면 폭만 줄어 더 커질 수 없으므로 right--.`,
    });
  }

  t.record({
    phase: 3,
    line: L.ret,
    vars: { water },
    roles: best ? { [best[0]]: 'result', [best[1]]: 'result' } : {},
    range: best ? { from: best[0], to: best[1], label: `${water}` } : null,
    answer: water,
    text: best ? `return ${water}. ${best[0]}번 벽(${height[best[0]]})과 ${best[1]}번 벽(${height[best[1]]}).` : 'return 0. 물을 담을 수 있는 두 벽이 없음.',
  });
  return t.steps;
}
