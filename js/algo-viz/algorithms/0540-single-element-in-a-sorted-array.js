// LeetCode 540. Single Element in a Sorted Array — 짝수 index에서 짝이 맞는지로 절반을 버림
// code는 글의 Solution(Binary search) 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Single Element · 짝수 index 이진 탐색';

export const code = [
  "int singleNonDuplicate(vector<int>& nums) {",
  "    int low = 0;                     // 탐색의 시작 인덱스",
  "    int high = nums.size() - 1;      // 탐색의 끝 인덱스",
  "    int mid = 0;                     // 중간값을 저장할 변수",
  "",
  "    while (low < high) {             // 고유 원소가 발견되면 탈출",
  "        mid = (low + high) / 2;      // 중간 인덱스 계산",
  "        if (mid % 2 == 1) {          // mid가 홀수일 경우 짝수로 조정.",
  "            mid--;                   // 이진 탐색에서 패턴 검사에 짝수 필요!",
  "        }",
  "",
  "        if (nums[mid] == nums[mid + 1]) { // 원소가 다음 원소와 같다면,",
  "            low = mid + 2;                // 고유 원소는 오른쪽에 있음",
  "        } else {                          // 다음 원소와 다르다면,",
  "            high = mid;                   // 고유 원소는 왼쪽에 있음",
  "        }",
  "    }",
  "    return nums[low];                     // low = high가 될 때 단일 원소 반환",
  "}",
];

const L = { low: 2, high: 3, loop: 6, mid: 7, odd: 8, dec: 9, eq: 12, right: 13, left: 15, ret: 18 };

export const phases = ['초기 상태', 'mid 계산', '짝 확인', '결과'];

export const roles = {
  pivot: { label: 'mid (짝수로 맞춤)', tag: 'mid' },
  compare: { label: 'mid + 1 (짝 후보)' },
  done: { label: '버린 구간' },
  result: { label: '혼자인 원소' },
};

export const inputLabel = 'nums';
export const inputPlaceholder = '예: 1, 1, 2, 3, 3';

export function parseInput(text) {
  const body = String(text).trim().replace(/^\[|\]$/g, '').trim();
  const toks = body === '' ? [] : body.split(/[\s,]+/).filter(Boolean);
  if (toks.length < 1 || toks.length > 15 || toks.length % 2 === 0) return { ok: false, error: `원소는 1~15개의 홀수 개여야 함 (현재 ${toks.length}개)` };
  const nums = [];
  for (const tok of toks) {
    if (!/^-?\d+$/.test(tok)) return { ok: false, error: `정수가 아닌 값이 있음: "${tok}"` };
    const x = Number(tok);
    if (x < -99 || x > 99) return { ok: false, error: `값은 -99~99 범위여야 함: ${x}` };
    nums.push(x);
  }
  for (let i = 1; i < nums.length; i++) if (nums[i - 1] > nums[i]) return { ok: false, error: '오름차순으로 정렬되어 있어야 함' };
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) || 0) + 1);
  const singles = [...count].filter(([, c]) => c === 1);
  if (singles.length !== 1 || [...count].some(([, c]) => c > 2)) return { ok: false, error: '하나만 1번, 나머지는 정확히 2번씩 나와야 함' };
  return { ok: true, value: nums };
}

export const defaultInput = [1, 1, 2, 3, 3, 4, 4, 8, 8];

export const presets = [
  { label: '기본 예시', value: [1, 1, 2, 3, 3, 4, 4, 8, 8] },
  { label: '예시 2', value: [3, 3, 7, 7, 10, 11, 11] },
  { label: '맨 앞', value: [0, 2, 2, 5, 5, 9, 9] },
  { label: '맨 뒤', value: [1, 1, 4, 4, 6, 6, 8] },
  { label: '원소 하나', value: [7] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  let low = 0;
  let high = n - 1;
  let mid = 0;
  const outside = () => {
    const r = {};
    for (let k = 0; k < n; k++) if (k < low || k > high) r[k] = 'done';
    return r;
  };
  const span = () => ({ from: low, to: high, label: `[${low}, ${high}]` });

  t.record({
    phase: 0,
    line: L.high,
    vars: { low, high },
    pointers: { low, high },
    range: span(),
    text: `low = 0, high = ${high}. 혼자인 원소가 나오기 전까지는 짝이 (짝수, 홀수) index에 놓임.`,
  });

  while (low < high) {
    mid = Math.floor((low + high) / 2);
    const raw = mid;
    if (mid % 2 === 1) mid--;
    t.record({
      phase: 1,
      line: raw === mid ? L.mid : L.dec,
      vars: { low, high, mid },
      pointers: { low, high, mid },
      roles: { ...outside(), [mid]: 'pivot', [mid + 1]: 'compare' },
      range: span(),
      text:
        raw === mid
          ? `mid = (${low} + ${high}) / 2 = ${mid}. 이미 짝수임.`
          : `mid = (${low} + ${high}) / 2 = ${raw}은 홀수라 mid-- → ${mid}. 짝의 첫 칸(짝수 index)에서 확인해야 함.`,
    });

    if (nums[mid] === nums[mid + 1]) {
      low = mid + 2;
      t.record({
        phase: 2,
        line: L.right,
        vars: { low, high, mid, 'nums[mid]': nums[mid], 'nums[mid+1]': nums[mid + 1] },
        pointers: { low: Math.min(low, n - 1), high },
        roles: outside(),
        range: low <= high ? span() : null,
        text: `nums[${mid}] = nums[${mid + 1}] = ${nums[mid]}. 여기까지 짝이 정상이라 혼자인 원소는 오른쪽에 있음. low = ${low}.`,
      });
    } else {
      high = mid;
      t.record({
        phase: 2,
        line: L.left,
        vars: { low, high, mid, 'nums[mid]': nums[mid], 'nums[mid+1]': nums[mid + 1] },
        pointers: { low, high },
        roles: outside(),
        range: span(),
        text: `nums[${mid}] = ${nums[mid]} ≠ nums[${mid + 1}] = ${nums[mid + 1]}. 짝이 어긋났으므로 혼자인 원소는 mid 이하에 있음. high = ${mid}.`,
      });
    }
  }

  t.record({
    phase: 3,
    line: L.ret,
    vars: { low, high },
    pointers: { low },
    roles: { ...outside(), [low]: 'result' },
    answer: nums[low],
    text: `low == high = ${low}. return nums[${low}] = ${nums[low]}.`,
  });
  return t.steps;
}
