// LeetCode 169. Majority Element — Solution 2 (Boyer-Moore Majority Vote)
// code는 글의 Solution 2 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Majority Element · Boyer-Moore vote';

export const code = [
  "class Solution {",
  "public:",
  "    int majorityElement(vector<int>& arr) {",
  "    int count = 0;",
  "    int major = 0;",
  "    for (int num : arr) {",
  "        if (count == 0) major = num;",
  "        if (major == num) count++;",
  "        else count--;",
  "    }",
  "    return major;",
  "}",
  "};",
];

const L = { initCount: 4, initMajor: 5, loop: 6, pick: 7, inc: 8, dec: 9, ret: 11 };

export const phases = ['초기 상태', '새 후보', '찬성 +1', '반대 -1', '결과'];

export const roles = {
  compare: { label: '지금 보는 num', tag: 'num' },
  pivot: { label: '후보와 같은 값' },
  done: { label: '이미 본 값' },
  result: { label: '정답 값' },
};

export const inputLimits = { minLength: 1, maxLength: 12, min: -99, max: 99 };
export const inputLabel = 'nums';

export const defaultInput = [2, 2, 1, 1, 1, 2, 2];

export const presets = [
  { label: '기본 예시', value: [2, 2, 1, 1, 1, 2, 2] },
  { label: '짧은 예시', value: [3, 2, 3] },
  { label: '후보가 바뀜', value: [1, 3, 3, 1, 1, 2, 1] },
  { label: '단일 원소', value: [5] },
  { label: '과반 없음', value: [1, 2, 3, 1, 2] },
];

const majorityOf = (nums) => {
  const cnt = new Map();
  for (const x of nums) cnt.set(x, (cnt.get(x) || 0) + 1);
  for (const [x, c] of cnt) if (c > Math.floor(nums.length / 2)) return x;
  return undefined;
};

export function run(arr) {
  const t = new ArrayTrace(arr);
  let count = 0;
  let major = 0;
  const pile = () => ({
    label: `표 더미 (major = ${major})`,
    empty: '비어 있음 (count = 0)',
    cells: Array.from({ length: count }, () => ({ text: String(major), role: 'pivot' })),
  });
  const seen = (k, extra = {}) => {
    const r = {};
    for (let p = 0; p < k; p++) r[p] = 'done';
    return { ...r, ...extra };
  };

  t.record({
    phase: 0,
    line: L.initMajor,
    vars: { count, major },
    aux: [pile()],
    text: '후보 major와 그 후보의 "남은 표" count를 0으로 시작함. 다른 값끼리 하나씩 짝지어 지우는 투표라고 보면 됨.',
  });

  for (let k = 0; k < arr.length; k++) {
    const num = arr[k];
    if (count === 0) {
      major = num;
      t.record({
        phase: 1,
        line: L.pick,
        vars: { num, count, major },
        pointers: { num: k },
        roles: seen(k, { [k]: 'compare' }),
        aux: [pile()],
        text:
          k === 0
            ? `count == 0이라 첫 값 ${num}을 후보로 세움.`
            : `count == 0. 앞쪽 ${k}개는 서로 다른 값끼리 모두 짝지어 사라졌음. ${num}을 새 후보로 세움.`,
      });
    }
    const agree = major === num;
    count += agree ? 1 : -1;
    t.record({
      phase: agree ? 2 : 3,
      line: agree ? L.inc : L.dec,
      vars: { num, count, major },
      pointers: { num: k },
      roles: seen(k, { [k]: 'compare' }),
      aux: [pile()],
      text: agree
        ? `${num} == major라 찬성표 → count = ${count}.`
        : `${num} ≠ major = ${major}. ${num} 하나와 후보 표 하나가 서로 상쇄됨 → count = ${count}.`,
    });
  }

  const real = majorityOf(arr);
  const marks = {};
  arr.forEach((x, k) => {
    if (x === major) marks[k] = real === major ? 'result' : 'pivot';
  });
  t.record({
    phase: 4,
    line: L.ret,
    vars: { major, count },
    roles: marks,
    aux: [pile()],
    answer: major,
    text:
      real === major
        ? `return ${major}. ${major}은 ${arr.filter((x) => x === major).length}번 나와 ⌊${arr.length}/2⌋ = ${Math.floor(arr.length / 2)}보다 많음. 상쇄되고도 끝까지 남은 값임.`
        : `return ${major}. 하지만 이 입력에는 과반 원소가 없어서 ${major}은 "마지막에 남은 후보"일 뿐임. 문제는 과반이 있다고 보장하므로 검증 단계를 생략함.`,
  });
  return t.steps;
}
