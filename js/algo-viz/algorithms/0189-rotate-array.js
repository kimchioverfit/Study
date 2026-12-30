// LeetCode 189. Rotate Array — reverse 세 번 (공간 O(1) 풀이)
// code는 글의 두 번째 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Rotate Array · reverse 세 번';

export const code = [
  "void rotate(std::vector<int>& nums, int k) {",
  "    int n = nums.size();",
  "    k = k % n; // k가 배열 크기보다 클 수 있으므로 나머지 연산",
  "    if (k == 0) return;",
  "    // Step 1: Reverse the entire array",
  "    std::reverse(nums.begin(), nums.end());",
  "    // Step 2: Reverse the first k elements",
  "    std::reverse(nums.begin(), nums.begin() + k);",
  "    // Step 3: Reverse the rest of the array",
  "    std::reverse(nums.begin() + k, nums.end());",
  "}",
];

const L = { n: 2, mod: 3, zero: 4, rev1: 6, rev2: 8, rev3: 10, end: 11 };

export const phases = ['초기 상태', 'k % n', '전체 Reverse', '앞 k개 Reverse', '나머지 Reverse', '결과'];

export const roles = {
  target: { label: '뒤 k개 (앞으로 갈 값)' },
  pivot: { label: '앞 n-k개 (뒤로 갈 값)' },
  compare: { label: '지금 뒤집는 구간' },
  result: { label: '회전 완료' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 1, maxLength: 12, min: -999, max: 999 },
  { name: 'k', label: 'k', type: 'int', min: 0, max: 99 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; k';

export const defaultInput = { nums: [1, 2, 3, 4, 5, 6, 7], k: 3 };

export const presets = [
  { label: '기본 예시', value: { nums: [1, 2, 3, 4, 5, 6, 7], k: 3 } },
  { label: '음수', value: { nums: [-1, -100, 3, 99], k: 2 } },
  { label: 'k > n', value: { nums: [1, 2, 3], k: 4 } },
  { label: 'k = n', value: { nums: [1, 2, 3, 4], k: 4 } },
  { label: '단일 원소', value: { nums: [9], k: 5 } },
];

export function run({ nums, k: k0 }) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  let k = k0;
  const kk = k0 % n;
  // 원래 뒤 kk개(id >= n - kk)는 분홍, 나머지는 주황으로 끝까지 따라감
  const groups = (extra = {}) => {
    const r = {};
    t.ids.forEach((id, p) => {
      r[p] = id >= n - kk ? 'target' : 'pivot';
    });
    return { ...r, ...extra };
  };
  const mark = (from, to) => {
    const r = {};
    for (let p = from; p <= to; p++) r[p] = 'compare';
    return r;
  };

  t.record({
    phase: 0,
    line: L.n,
    vars: { n, k },
    roles: kk ? groups() : {},
    text: `n = ${n}, k = ${k}. 오른쪽으로 ${k}칸 돌리면 뒤 ${kk}개가 맨 앞으로, 나머지 ${n - kk}개가 그 뒤로 가야 함.`,
  });

  k = kk;
  t.record({
    phase: 1,
    line: L.mod,
    vars: { n, k },
    roles: kk ? groups() : {},
    text:
      k0 >= n
        ? `k = ${k0} % ${n} = ${k}. n칸 돌리면 제자리이므로 n의 배수만큼은 버림.`
        : `k = ${k0} % ${n} = ${k}. k < n이라 그대로임.`,
  });

  if (k === 0) {
    t.record({
      phase: 5,
      line: L.zero,
      vars: { n, k },
      roles: Object.fromEntries(nums.map((_, p) => [p, 'result'])),
      answer: [...t.values],
      text: 'k == 0이라 돌릴 필요가 없음. 바로 return.',
    });
    return t.steps;
  }

  const stages = [
    { phase: 2, line: L.rev1, from: 0, to: n - 1, name: '전체', why: '뒤 k개가 앞쪽으로 오고 앞 n-k개가 뒤쪽으로 감. 다만 두 묶음 모두 안쪽 순서가 거꾸로 됨.' },
    { phase: 3, line: L.rev2, from: 0, to: k - 1, name: `앞 ${k}개`, why: '앞 묶음의 순서를 원래대로 되돌림.' },
    { phase: 4, line: L.rev3, from: k, to: n - 1, name: `나머지 ${n - k}개`, why: '뒤 묶음의 순서도 원래대로 되돌림.' },
  ];
  for (const s of stages) {
    t.record({
      phase: s.phase,
      line: s.line,
      vars: { n, k },
      roles: groups(mark(s.from, s.to)),
      range: { from: s.from, to: s.to, label: `${s.name} 뒤집기` },
      text: `[${s.from}, ${s.to}] 구간 [${t.values.slice(s.from, s.to + 1).join(', ')}]을 뒤집을 차례임.`,
    });
    t.reverse(s.from, s.to);
    t.record({
      phase: s.phase,
      line: s.line,
      vars: { n, k },
      roles: groups(),
      range: { from: s.from, to: s.to, label: `${s.name} 뒤집음` },
      text: `→ [${t.values.join(', ')}]. ${s.why}`,
    });
  }

  t.record({
    phase: 5,
    line: L.end,
    vars: { n, k },
    roles: Object.fromEntries(nums.map((_, p) => [p, 'result'])),
    answer: [...t.values],
    text: `완료: [${t.values.join(', ')}]. reverse 세 번 모두 제자리에서 바꾸므로 추가 메모리는 O(1)임.`,
  });
  return t.steps;
}
