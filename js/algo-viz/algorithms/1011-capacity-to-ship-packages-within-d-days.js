// LeetCode 1011. Capacity To Ship Packages Within D Days — 답(용량)을 이진 탐색
// code는 글의 "답을 이진 탐색" 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Capacity To Ship Packages · 답을 이진 탐색';

export const code = [
  "class Solution {",
  "public:",
  "    int shipWithinDays(vector<int>& weights, int days) {",
  "        int left = *max_element(weights.begin(), weights.end());",
  "        int right = accumulate(weights.begin(), weights.end(), 0);",
  "        while (left < right) {",
  "            int mid = left + (right - left) / 2;",
  "            if (needDays(weights, mid) <= days) right = mid;",
  "            else left = mid + 1;",
  "        }",
  "        return left;",
  "    }",
  "",
  "private:",
  "    int needDays(vector<int>& weights, int capacity) {",
  "        int used = 1, load = 0;",
  "        for (int w : weights) {",
  "            if (load + w > capacity) {",
  "                used++;",
  "                load = 0;",
  "            }",
  "            load += w;",
  "        }",
  "        return used;",
  "    }",
  "};",
];

const L = { right: 5, fit: 8, fail: 9, ret: 11, load: 22 };

export const phases = ['용량 범위', '며칠 걸리나', '절반 버리기', '결과'];

// 날짜가 바뀔 때마다 색을 번갈아 써서 하루치 묶음을 구분함
export const roles = {
  compare: { label: '홀수 날에 싣는 짐' },
  pivot: { label: '짝수 날에 싣는 짐' },
  target: { label: '기한을 넘긴 짐' },
  result: { label: '최소 용량으로 나눈 묶음' },
};

const FIELDS = [
  { name: 'weights', label: 'weights', type: 'ints', minLength: 1, maxLength: 12, min: 1, max: 99 },
  { name: 'days', label: 'days', type: 'int', min: 1, max: 12 },
];
export function parseInput(text) {
  const r = parseFields(text, FIELDS);
  if (r.ok && r.value.days > r.value.weights.length) return { ok: false, error: 'days는 짐 개수 이하여야 함' };
  return r;
}
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'weights; days';
export const inputPlaceholder = '예: 3, 2, 2, 4, 1, 4; 3';

export const defaultInput = { weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days: 5 };

export const presets = [
  { label: '예시 1', value: { weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days: 5 } },
  { label: '예시 2', value: { weights: [3, 2, 2, 4, 1, 4], days: 3 } },
  { label: '예시 3', value: { weights: [1, 2, 3, 1, 1], days: 4 } },
  { label: '하루에 전부', value: { weights: [5, 3, 8], days: 1 } },
  { label: '하루 하나씩', value: { weights: [5, 3, 8], days: 3 } },
];

// needDays와 같은 규칙으로 짐을 날짜별로 나눔
function split(weights, capacity) {
  const groups = [];
  const dayOf = [];
  let load = 0;
  let used = 1;
  for (const w of weights) {
    if (load + w > capacity) {
      groups.push(load);
      used++;
      load = 0;
    }
    load += w;
    dayOf.push(used);
  }
  groups.push(load);
  return { used, dayOf, groups };
}

export function run({ weights, days }) {
  const t = new ArrayTrace(weights);
  let left = Math.max(...weights);
  let right = weights.reduce((x, y) => x + y, 0);
  const rows = (s, role) => [
    {
      label: '하루 적재량',
      empty: '아직 없음',
      cells: s ? s.groups.map((g, k) => ({ text: String(g), mark: `${k + 1}일`, role: role || (k + 1 > days ? 'target' : k % 2 ? 'pivot' : 'compare') })) : [],
    },
  ];
  const paint = (s) => Object.fromEntries(s.dayOf.map((d, p) => [p, d > days ? 'target' : d % 2 ? 'compare' : 'pivot']));

  t.record({
    phase: 0,
    line: L.right,
    vars: { left, right, days },
    aux: rows(),
    text: `가장 무거운 짐은 실려야 하므로 용량은 ${left} 이상, 하루에 다 실으면 되므로 ${right} 이하임. 답은 이 사이에 있음.`,
  });

  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    const s = split(weights, mid);
    const ok = s.used <= days;
    t.record({
      phase: 1,
      line: L.load,
      vars: { left, mid, right, used: s.used, days },
      roles: paint(s),
      aux: rows(s),
      text: `용량 ${mid}로 앞에서부터 실을 수 있는 만큼 실으면 ${s.used}일 걸림.`,
    });
    const before = [left, right];
    if (ok) right = mid;
    else left = mid + 1;
    t.record({
      phase: 2,
      line: ok ? L.fit : L.fail,
      vars: { left, right, days },
      roles: paint(s),
      aux: rows(s),
      text: ok
        ? `${s.used} <= ${days}일. ${mid}보다 큰 용량은 볼 필요 없음: [${before.join(', ')}] → [${left}, ${right}].`
        : `${s.used} > ${days}일. ${mid} 이하는 모두 부족함: [${before.join(', ')}] → [${left}, ${right}].`,
    });
  }

  const s = split(weights, left);
  t.record({
    phase: 3,
    line: L.ret,
    vars: { left, right, days },
    roles: Object.fromEntries(weights.map((_, p) => [p, 'result'])),
    aux: rows(s, 'result'),
    answer: left,
    text: `left == right. return ${left}. 이 용량이면 ${s.used}일에 끝남.`,
  });
  return t.steps;
}
