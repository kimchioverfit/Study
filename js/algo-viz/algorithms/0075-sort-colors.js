// LeetCode 75. Sort Colors — Solution: quick sort (Lomuto partition)
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함 (줄 끝 공백 포함).

import { ArrayTrace } from '../trace.js';

export const title = 'Sort Colors · quick sort';

export const code = [
  "class Solution {",
  "public:",
  "    void sortColors(vector<int>& nums) {",
  "        int left = 0;",
  "        int right = nums.size()-1;",
  "        quickSort(nums,left,right);",
  "    }",
  "    int partition(vector<int>& arr, int low, int high) {",
  "        int pivot = arr[high];  ",
  "        int i = low - 1;       ",
  "",
  "        for (int j = low; j < high; j++) {",
  "            if (arr[j] < pivot) { ",
  "                i++;",
  "                swap(arr[i], arr[j]);",
  "            }",
  "        }",
  "        swap(arr[i + 1], arr[high]); ",
  "        return i + 1; ",
  "    }",
  "    void quickSort(vector<int>& arr, int low, int high) {",
  "    if (low < high) { ",
  "        int pi = partition(arr, low, high); ",
  "        quickSort(arr, low, pi - 1); ",
  "        quickSort(arr, pi + 1, high); ",
  "    }",
  "    ",
  "}",
  "};",
];

const L = { start: 6, pivot: 9, initI: 10, loop: 12, cmp: 13, swap: 15, place: 18, ret: 19, qs: 22, part: 23, recL: 24, recR: 25 };

export const phases = ['quickSort 호출', 'pivot 선택', 'arr[j] 비교', 'Swap', 'pivot 자리 확정', '결과'];

export const roles = {
  target: { label: 'pivot = arr[high]', tag: 'pivot' },
  compare: { label: 'j가 보는 값', tag: 'j' },
  pivot: { label: 'pivot보다 작은 구간 [low, i]' },
  result: { label: '제자리 확정' },
  done: { label: '이번 구간 밖' },
};

export const inputLimits = { minLength: 1, maxLength: 9, min: 0, max: 2 };
export const inputLabel = 'nums (0, 1, 2)';

export const defaultInput = [2, 0, 2, 1, 1, 0];

export const presets = [
  { label: '기본 예시', value: [2, 0, 2, 1, 1, 0] },
  { label: '짧은 예시', value: [2, 0, 1] },
  { label: '이미 정렬됨', value: [0, 0, 1, 1, 2, 2] },
  { label: '모두 같음', value: [1, 1, 1, 1] },
  { label: '원소 하나', value: [0] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  const a = t.values;
  const n = a.length;
  const fixed = new Set();
  const calls = [];

  const stackRow = () => ({
    label: 'quickSort 스택',
    empty: '비어 있음',
    cells: calls.map(([lo, hi], k) => ({ text: `[${lo},${hi}]`, role: k === calls.length - 1 ? 'compare' : 'pivot' })),
  });
  const base = (low, high, extra = {}) => {
    const r = {};
    for (let p = 0; p < n; p++) {
      if (fixed.has(p)) r[p] = 'result';
      else if (p < low || p > high) r[p] = 'done';
    }
    return { ...r, ...extra };
  };
  const smallZone = (low, i) => {
    const r = {};
    for (let p = low; p <= i; p++) r[p] = 'pivot';
    return r;
  };

  t.record({
    phase: 0,
    line: L.start,
    vars: { left: 0, right: n - 1 },
    aux: [stackRow()],
    text: `전체 [0, ${n - 1}]에 quick sort를 부름. 값이 0·1·2뿐이지만 일반 정렬로 해결하는 풀이임.`,
  });

  function partition(low, high) {
    const pivot = a[high];
    let i = low - 1;
    t.record({
      phase: 1,
      line: L.initI,
      vars: { low, high, pivot, i },
      pointers: { high },
      roles: base(low, high, { [high]: 'target' }),
      range: { from: low, to: high, label: 'partition 구간' },
      aux: [stackRow()],
      text: `pivot = arr[${high}] = ${pivot}. i = low - 1 = ${i}. [low, i]에 pivot보다 작은 값을 모음 (아직 비어 있음).`,
    });
    for (let j = low; j < high; j++) {
      const less = a[j] < pivot;
      t.record({
        phase: 2,
        line: L.cmp,
        vars: { j, 'arr[j]': a[j], pivot, i },
        pointers: { j, high },
        roles: base(low, high, { ...smallZone(low, i), [j]: 'compare', [high]: 'target' }),
        range: { from: low, to: high, label: 'partition 구간' },
        aux: [stackRow()],
        text: less
          ? `arr[${j}] = ${a[j]} < pivot ${pivot}. 작은 값 구간으로 보냄.`
          : `arr[${j}] = ${a[j]} >= pivot ${pivot}. 그대로 둠 (pivot 이상 구간).`,
      });
      if (less) {
        i++;
        t.swap(i, j);
        t.record({
          phase: 3,
          line: L.swap,
          vars: { j, i },
          pointers: { j, high },
          roles: base(low, high, { ...smallZone(low, i), [high]: 'target' }),
          range: { from: low, to: high, label: 'partition 구간' },
          aux: [stackRow()],
          text:
            i === j
              ? `i++ → ${i}. swap(arr[${i}], arr[${j}])는 자기 자신과의 swap이라 그대로임.`
              : `i++ → ${i}. swap(arr[${i}], arr[${j}]). 작은 값 ${a[i]}이 작은 값 구간 끝으로 옴.`,
        });
      }
    }
    t.swap(i + 1, high);
    fixed.add(i + 1);
    t.record({
      phase: 4,
      line: L.place,
      vars: { low, high, 'i + 1': i + 1 },
      pointers: { pi: i + 1 },
      roles: base(low, high, smallZone(low, i)),
      range: { from: low, to: high, label: 'partition 구간' },
      aux: [stackRow()],
      text: `swap(arr[${i + 1}], arr[${high}]). pivot ${pivot}이 index ${i + 1}에 들어가 제자리가 확정됨. 왼쪽은 모두 pivot보다 작고, 오른쪽은 모두 pivot 이상임.`,
    });
    return i + 1;
  }

  function quickSort(low, high) {
    calls.push([low, high]);
    if (low < high) {
      t.record({
        phase: 0,
        line: L.qs,
        vars: { low, high },
        roles: base(low, high),
        range: { from: low, to: high, label: `quickSort(${low}, ${high})` },
        aux: [stackRow()],
        text: `quickSort(${low}, ${high}). 원소가 2개 이상이라 partition으로 나눔.`,
      });
      const pi = partition(low, high);
      quickSort(low, pi - 1);
      quickSort(pi + 1, high);
    } else if (low === high) {
      fixed.add(low);
      t.record({
        phase: 0,
        line: L.qs,
        vars: { low, high },
        roles: base(low, high),
        aux: [stackRow()],
        text: `quickSort(${low}, ${high}). 원소 하나뿐이라 이미 제자리임.`,
      });
    }
    calls.pop();
  }

  quickSort(0, n - 1);
  t.record({
    phase: 5,
    line: L.start,
    roles: Object.fromEntries(a.map((_, p) => [p, 'result'])),
    aux: [stackRow()],
    answer: [...a],
    text: `정렬 완료: [${a.join(', ')}]. 0(빨강), 1(흰색), 2(파랑) 순서가 됨.`,
  });
  return t.steps;
}
