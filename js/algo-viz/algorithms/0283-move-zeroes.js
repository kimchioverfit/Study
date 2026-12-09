// LeetCode 283. Move Zeroes — Solution 2 (첫 0을 찾고, 0이 아닌 값을 그 자리와 swap)
// code는 글의 Solution 2 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Move Zeroes · swap';

export const code = [
  "class Solution {",
  "public:",
  "    void moveZeroes(vector<int>& nums) {",
  "        int j = -1;",
  "        int n = nums.size();",
  "        for(int i=0;i<n;i++){",
  "            if(nums[i]==0){",
  "                j = i;",
  "                break;",
  "            }",
  "        }",
  "",
  "        if(j==-1) return;",
  "",
  "        for(int i=j+1;i<n;i++){",
  "            if(nums[i]!=0){",
  "                swap(nums[i],nums[j]);",
  "                j++;",
  "            }",
  "        }",
  "    }",
  "};",
];

const L = { initJ: 4, find: 6, isZero: 7, setJ: 8, none: 13, loop: 15, nonZero: 16, swap: 17, inc: 18, end: 21 };

export const phases = ['초기 상태', '첫 0 찾기', '비교', 'Swap', '결과'];

export const roles = {
  pivot: { label: 'j: 0 구간의 시작', tag: 'j' },
  compare: { label: 'i가 보는 값', tag: 'i' },
  done: { label: '0 구간 [j, i)' },
  result: { label: '0이 아닌 값 (순서 유지)' },
};

export const inputLimits = { minLength: 1, maxLength: 12, min: -99, max: 99 };
export const inputLabel = 'nums';

export const defaultInput = [0, 1, 0, 3, 12];

export const presets = [
  { label: '기본 예시', value: [0, 1, 0, 3, 12] },
  { label: '0 하나', value: [0] },
  { label: '0 없음', value: [1, 2, 3] },
  { label: '0이 앞에 몰림', value: [0, 0, 0, 4, 5] },
  { label: '0이 뒤에만', value: [4, 5, 0, 0] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  const a = t.values;
  const n = a.length;
  let j = -1;

  t.record({
    phase: 0,
    line: L.initJ,
    vars: { j, n },
    text: 'j = -1은 "아직 0을 못 찾음"이라는 뜻임. 먼저 첫 번째 0의 위치를 찾음.',
  });

  for (let i = 0; i < n; i++) {
    const zero = a[i] === 0;
    const before = Object.fromEntries([...Array(i).keys()].map((p) => [p, 'result']));
    if (zero) {
      j = i;
      t.record({
        phase: 1,
        line: L.setJ,
        vars: { i, j },
        pointers: { j },
        roles: { ...before, [j]: 'pivot' },
        text:
          i === 0
            ? 'nums[0] == 0. 첫 0은 index 0. 여기부터 0 구간이 시작됨.'
            : `nums[${i}] == 0. 앞의 ${i}개는 0이 아니라 이미 제자리임. 첫 0은 index ${i}.`,
      });
      break;
    }
    t.record({
      phase: 1,
      line: L.isZero,
      vars: { i, j },
      pointers: { i },
      roles: { ...before, [i]: 'compare' },
      text: `nums[${i}] = ${a[i]}은 0이 아님. 계속 찾음.`,
    });
  }

  if (j === -1) {
    t.record({
      phase: 4,
      line: L.none,
      vars: { j },
      roles: Object.fromEntries(a.map((_, p) => [p, 'result'])),
      answer: [...a],
      text: '0이 하나도 없어서 j == -1. 옮길 것이 없으므로 바로 return.',
    });
    return t.steps;
  }

  // [0, j): 0이 아닌 값 확정 · [j, i): 모두 0
  const state = (i, extra = {}) => {
    const r = {};
    for (let p = 0; p < j; p++) r[p] = 'result';
    for (let p = j; p < i && p < n; p++) r[p] = 'done';
    if (j < n) r[j] = 'pivot';
    return { ...r, ...extra };
  };
  const zeroRange = (i) => (j <= i - 1 ? { from: j, to: i - 1, label: '0 구간' } : null);

  for (let i = j + 1; i < n; i++) {
    const nz = a[i] !== 0;
    t.record({
      phase: 2,
      line: L.nonZero,
      vars: { i, j, 'nums[i]': a[i] },
      pointers: { j, i },
      roles: state(i, { [i]: 'compare' }),
      range: zeroRange(i),
      text: nz
        ? `nums[${i}] = ${a[i]} ≠ 0. 0 구간의 맨 앞 j = ${j}과 바꿔서 앞으로 보냄.`
        : `nums[${i}] == 0. 0 구간이 한 칸 길어질 뿐이라 아무것도 안 함.`,
    });
    if (nz) {
      t.swap(i, j);
      j++;
      t.record({
        phase: 3,
        line: L.inc,
        vars: { i, j },
        pointers: { j: Math.min(j, n - 1), i },
        roles: state(i + 1),
        range: zeroRange(i + 1),
        text: `swap 후 j++ → ${j}. ${a[j - 1]}은 0이 아닌 값들 바로 뒤에 붙고, 0 구간은 한 칸 오른쪽으로 밀림.`,
      });
    }
  }

  t.record({
    phase: 4,
    line: L.end,
    roles: Object.fromEntries(a.map((v, p) => [p, v === 0 ? 'done' : 'result'])),
    answer: [...a],
    text: `완료: [${a.join(', ')}]. 0이 아닌 값은 원래 순서대로 앞에, 0은 모두 뒤에 있음.`,
  });
  return t.steps;
}
