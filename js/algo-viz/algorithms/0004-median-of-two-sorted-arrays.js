// LeetCode 4. Median of Two Sorted Arrays — 짧은 배열에서 나누는 위치를 이진 탐색
// code는 글의 Binary search 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Median of Two Sorted Arrays · partition 이진 탐색';

export const code = [
  "double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {",
  "    if (nums1.size() > nums2.size()) {",
  "        return findMedianSortedArrays(nums2, nums1);",
  "    }",
  "    ",
  "    int x = nums1.size();",
  "    int y = nums2.size();",
  "    ",
  "    int low = 0, high = x;",
  "    ",
  "    while (low <= high) {",
  "        int partitionX = (low + high) / 2;",
  "        int partitionY = (x + y + 1) / 2 - partitionX;",
  "        ",
  "        int maxX = (partitionX == 0) ? INT_MIN : nums1[partitionX - 1];",
  "        int minX = (partitionX == x) ? INT_MAX : nums1[partitionX];",
  "        ",
  "        int maxY = (partitionY == 0) ? INT_MIN : nums2[partitionY - 1];",
  "        int minY = (partitionY == y) ? INT_MAX : nums2[partitionY];",
  "        ",
  "        if (maxX <= minY && maxY <= minX) {",
  "            if ((x + y) % 2 == 0) {",
  "                return (double)(max(maxX, maxY) + min(minX, minY)) / 2;",
  "            } else {",
  "                return (double)max(maxX, maxY);",
  "            }",
  "        } else if (maxX > minY) {",
  "            high = partitionX - 1;",
  "        } else {",
  "            low = partitionX + 1;",
  "        }",
  "    }",
  "}",
];

const L = { swap: 3, init: 9, partY: 13, minY: 19, even: 23, odd: 25, high: 28, low: 30 };

export const phases = ['짧은 배열 고르기', '나누기', '경계 비교', '결과'];

export const roles = {
  compare: { label: '왼쪽 절반' },
  done: { label: '오른쪽 절반' },
  target: { label: '순서가 어긋난 두 값' },
  result: { label: '중앙값을 만드는 값' },
};

const LIMIT = { type: 'ints', minLength: 0, maxLength: 8, min: -99, max: 99 };
const FIELDS = [
  { name: 'a', label: 'nums1', ...LIMIT },
  { name: 'b', label: 'nums2', ...LIMIT },
];
export function parseInput(text) {
  const r = parseFields(text, FIELDS);
  if (!r.ok) return r;
  const { a, b } = r.value;
  const sorted = (xs) => xs.every((x, k) => k === 0 || xs[k - 1] <= x);
  if (a.length + b.length < 1) return { ok: false, error: '두 배열 중 하나는 비어 있지 않아야 함' };
  if (!sorted(a) || !sorted(b)) return { ok: false, error: '두 배열 모두 오름차순(같은 값 허용)이어야 함' };
  return r;
}
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums1; nums2';
export const inputPlaceholder = '예: 1, 3; 2';

export const defaultInput = { a: [1, 3, 8, 9, 15], b: [7, 11, 18, 19, 21, 25] };

export const presets = [
  { label: '홀수 길이', value: { a: [1, 3, 8, 9, 15], b: [7, 11, 18, 19, 21, 25] } },
  { label: '예시 1', value: { a: [1, 3], b: [2] } },
  { label: '예시 2', value: { a: [1, 2], b: [3, 4] } },
  { label: '한쪽이 빔', value: { a: [], b: [2, 3] } },
  { label: '겹치지 않음', value: { a: [10, 11, 12], b: [1, 2, 3, 4, 5] } },
];

const show = (v) => (v === -Infinity ? 'INT_MIN' : v === Infinity ? 'INT_MAX' : v);

export function run({ a, b }) {
  const swapped = a.length > b.length;
  const X = swapped ? b : a;
  const Y = swapped ? a : b;
  const x = X.length;
  const y = Y.length;
  const t = new ArrayTrace(X);
  const half = Math.floor((x + y + 1) / 2);
  let low = 0;
  let high = x;

  // hot: { x: {index: role}, y: {index: role} }
  const rolesX = (px, hot = {}) => ({ ...Object.fromEntries(X.map((_, k) => [k, k < px ? 'compare' : 'done'])), ...hot });
  const rowY = (py, hot = {}) => ({
    label: 'nums2',
    cells: Y.map((v, k) => ({ text: String(v), role: hot[k] || (py === undefined ? undefined : k < py ? 'compare' : 'done') })),
  });
  const leftRange = (px) => (px > 0 ? { from: 0, to: px - 1, label: `왼쪽 ${px}개` } : null);

  t.record({
    phase: 0,
    line: swapped ? L.swap : L.init,
    vars: { x, y, low, high },
    aux: [rowY()],
    text: `${swapped ? 'nums1이 더 길어서 두 배열을 바꿔 다시 부름. ' : ''}큰 배열이 짧은 쪽(${x}개), 아래 줄이 긴 쪽(${y}개)임. 왼쪽 절반에는 모두 (${x} + ${y} + 1) / 2 = ${half}개가 들어가야 함.`,
  });

  while (low <= high) {
    const px = Math.floor((low + high) / 2);
    const py = half - px;
    const maxX = px === 0 ? -Infinity : X[px - 1];
    const minX = px === x ? Infinity : X[px];
    const maxY = py === 0 ? -Infinity : Y[py - 1];
    const minY = py === y ? Infinity : Y[py];
    const pointers = { partitionX: px };
    t.record({
      phase: 1,
      line: L.partY,
      vars: { low, high, partitionX: px, partitionY: py },
      pointers,
      roles: rolesX(px),
      range: leftRange(px),
      aux: [rowY(py)],
      text: `partitionX = (${low} + ${high}) / 2 = ${px}, partitionY = ${half} - ${px} = ${py}. 위에서 ${px}개, 아래에서 ${py}개를 왼쪽 절반으로 봄.`,
    });
    const vars = { maxX: show(maxX), minX: show(minX), maxY: show(maxY), minY: show(minY) };

    if (maxX <= minY && maxY <= minX) {
      const even = (x + y) % 2 === 0;
      const lo = Math.max(maxX, maxY);
      const hi = Math.min(minX, minY);
      const answer = even ? (lo + hi) / 2 : lo;
      const hx = {};
      const hy = {};
      if (maxX >= maxY) hx[px - 1] = 'result';
      else hy[py - 1] = 'result';
      if (even) {
        if (minX <= minY) hx[px] = 'result';
        else hy[py] = 'result';
      }
      t.record({
        phase: 3,
        line: even ? L.even : L.odd,
        vars,
        pointers,
        roles: rolesX(px, hx),
        range: leftRange(px),
        aux: [rowY(py, hy)],
        answer,
        text:
          `maxX ${show(maxX)} <= minY ${show(minY)}, maxY ${show(maxY)} <= minX ${show(minX)}. 바르게 나뉨. ` +
          (even ? `전체가 짝수 개라 (${lo} + ${hi}) / 2 = ${answer}.` : `전체가 홀수 개라 왼쪽 절반의 최댓값 ${answer}.`),
      });
      return t.steps;
    }

    const tooRight = maxX > minY;
    t.record({
      phase: 2,
      line: tooRight ? L.high : L.low,
      vars,
      pointers,
      roles: rolesX(px, tooRight ? { [px - 1]: 'target' } : { [px]: 'target' }),
      range: leftRange(px),
      aux: [rowY(py, tooRight ? { [py]: 'target' } : { [py - 1]: 'target' })],
      text: tooRight
        ? `maxX ${maxX} > minY ${minY}. 짧은 배열에서 너무 많이 가져왔으므로 high = ${px} - 1 = ${px - 1}.`
        : `maxY ${maxY} > minX ${minX}. 짧은 배열에서 너무 적게 가져왔으므로 low = ${px} + 1 = ${px + 1}.`,
    });
    if (tooRight) high = px - 1;
    else low = px + 1;
  }
  return t.steps;
}
