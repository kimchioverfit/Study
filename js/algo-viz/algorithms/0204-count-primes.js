// LeetCode 204. Count Primes — 에라토스테네스의 체
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Count Primes · 에라토스테네스의 체';

export const code = [
  "class Solution {",
  "public:",
  "    int countPrimes(int n) {",
  "        if (n <= 2) return 0;",
  "",
  "        std::vector<bool> isPrime(n, true);",
  "        isPrime[0] = isPrime[1] = false;",
  "",
  "        for (int i = 2; i * i < n; ++i) {",
  "            if (isPrime[i]) {",
  "                for (int j = i * i; j < n; j += i) {",
  "                    isPrime[j] = false;",
  "                }",
  "            }",
  "        }",
  "",
  "        return std::count(isPrime.begin(), isPrime.end(), true);",
  "    }",
  "};",
];

const L = { small: 4, init: 6, zeroOne: 7, loop: 9, check: 10, inner: 11, cross: 12, ret: 17 };

export const phases = ['초기 상태', '소수 i 선택', 'i의 배수 지우기', '건너뛰기', '결과'];

export const roles = {
  pivot: { label: '소수 i', tag: 'i' },
  compare: { label: '방금 지운 j', tag: 'j' },
  done: { label: '소수 아님 (false)' },
  result: { label: '소수로 확정' },
};

export const compact = true;
const MAX_N = 26;

export function parseInput(text) {
  const s = String(text).trim();
  if (!/^\d+$/.test(s)) return { ok: false, error: '0 이상의 정수 하나를 입력해야 함' };
  const n = Number(s);
  if (n > MAX_N) return { ok: false, error: `칸이 너무 많아져서 n은 ${MAX_N} 이하로 입력해야 함` };
  return { ok: true, value: n };
}
export const formatInput = (n) => String(n);
export const inputLabel = 'n';
export const inputPlaceholder = '예: 20';

export const defaultInput = 20;

export const presets = [
  { label: 'n = 20', value: 20 },
  { label: 'n = 10 (예시 1)', value: 10 },
  { label: 'n = 26 (5까지 체질)', value: 26 },
  { label: 'n = 2', value: 2 },
  { label: 'n = 0', value: 0 },
];

export function run(n) {
  if (n <= 2) {
    const t = new ArrayTrace([...Array(n).keys()]);
    t.record({
      phase: 4,
      line: L.small,
      roles: Object.fromEntries([...Array(n).keys()].map((k) => [k, 'done'])),
      answer: 0,
      text: `n = ${n} <= 2. 2보다 작은 수 중에는 소수가 없으므로 return 0.`,
    });
    return t.steps;
  }

  const t = new ArrayTrace([...Array(n).keys()]);
  const isPrime = new Array(n).fill(true);
  isPrime[0] = isPrime[1] = false;
  const view = (confirmedBelow, extra = {}) => {
    const r = {};
    for (let k = 0; k < n; k++) {
      if (!isPrime[k]) r[k] = 'done';
      else if (k < confirmedBelow) r[k] = 'result';
    }
    return { ...r, ...extra };
  };

  t.record({
    phase: 0,
    line: L.zeroOne,
    vars: { n },
    roles: view(0),
    text: `0 ~ ${n - 1}을 모두 소수 후보(true)로 두고, 0과 1만 false로 지움.`,
  });

  let i = 2;
  for (; i * i < n; ++i) {
    if (!isPrime[i]) {
      t.record({
        phase: 3,
        line: L.check,
        vars: { i, 'i*i': i * i },
        pointers: { i },
        roles: view(i),
        text: `isPrime[${i}] == false. ${i}은 이미 더 작은 소수의 배수로 지워졌고, ${i}의 배수도 그 소수의 배수라 이미 지워졌음. 건너뜀.`,
      });
      continue;
    }
    t.record({
      phase: 1,
      line: L.check,
      vars: { i, 'i*i': i * i },
      pointers: { i },
      roles: view(i, { [i]: 'pivot' }),
      text: `isPrime[${i}] == true라서 ${i}은 소수임. ${i}의 배수를 ${i}*${i} = ${i * i}부터 지움. ${i}*2 ~ ${i}*${i - 1}은 더 작은 소수가 이미 지웠음.`,
    });
    for (let j = i * i; j < n; j += i) {
      const was = isPrime[j];
      isPrime[j] = false;
      t.record({
        phase: 2,
        line: L.cross,
        vars: { i, j },
        pointers: { i, j },
        roles: view(i, { [i]: 'pivot', [j]: 'compare' }),
        text: was ? `isPrime[${j}] = false. ${j} = ${i} × ${j / i}.` : `isPrime[${j}] = false. ${j}은 이미 지워져 있었음 (다른 소수의 배수이기도 함).`,
      });
    }
  }

  const count = isPrime.filter(Boolean).length;
  const primes = isPrime.map((p, k) => (p ? k : -1)).filter((k) => k >= 0);
  t.record({
    phase: 4,
    line: L.ret,
    vars: { i, 'i*i': i * i, 개수: count },
    roles: view(n),
    answer: count,
    text: `${i}*${i} = ${i * i} >= ${n}이라 체질 끝. 남은 true는 모두 소수: ${primes.join(', ')}. return ${count}.`,
  });
  return t.steps;
}
