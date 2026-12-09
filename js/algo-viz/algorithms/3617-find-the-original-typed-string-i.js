// LeetCode 3617(실제 번호 3330). Find the Original Typed String I — 이웃한 같은 글자 쌍마다 "여기서 길게 눌렀다"는 경우가 하나씩
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Original Typed String I · 이웃 같은 글자 세기';

export const code = [
  "class Solution {",
  "public:",
  "    int possibleStringCount(string word) {",
  "        int result = 0;",
  "        for(int i=0; i<word.size()-1; i++){",
  "            if(word[i]==word[i+1]) result++;",
  "        }",
  "        return result+1;",
  "    }",
  "};",
];

const L = { result: 4, loop: 5, same: 6, ret: 8 };

export const phases = ['초기 상태', '이웃 비교', '결과'];

export const roles = {
  compare: { label: '비교 중인 두 글자' },
  target: { label: '같은 글자 (경우 +1)' },
};

export function parseInput(text) {
  const s = String(text).trim().replace(/^"(.*)"$/, '$1');
  if (!/^[a-z]{1,12}$/.test(s)) return { ok: false, error: '영어 소문자 1~12글자여야 함' };
  return { ok: true, value: s };
}
export const formatInput = (s) => s;
export const inputLabel = 'word';
export const inputPlaceholder = '예: abbcccc';

export const defaultInput = 'abbcccc';

export const presets = [
  { label: '예시 1', value: 'abbcccc' },
  { label: '반복 없음', value: 'abcd' },
  { label: '모두 같음', value: 'aaaa' },
  { label: '여러 덩어리', value: 'aabbbc' },
];

export function run(word) {
  const w = word.split('');
  const t = new ArrayTrace(w);
  let result = 0;
  const hits = {};

  t.record({
    phase: 0,
    line: L.result,
    vars: { result },
    text: '길게 누른 실수는 많아야 한 번. "실수 없음" 1가지 + "어느 이웃 쌍에서 한 글자가 더 찍혔나"마다 1가지씩임.',
  });

  for (let i = 0; i + 1 < w.length; i++) {
    const same = w[i] === w[i + 1];
    if (same) {
      result++;
      hits[i + 1] = 'target';
    }
    t.record({
      phase: 1,
      line: same ? L.same : L.loop,
      vars: { i, result },
      pointers: { i },
      roles: { ...hits, [i]: 'compare', [i + 1]: same ? 'target' : 'compare' },
      text: same ? `word[${i}] == word[${i + 1}] = '${w[i]}'. 이 글자가 한 번 더 찍혔을 수 있음 → result = ${result}.` : `'${w[i]}' ≠ '${w[i + 1]}'.`,
    });
  }

  t.record({
    phase: 2,
    line: L.ret,
    vars: { result },
    roles: hits,
    answer: result + 1,
    text: `return result + 1 = ${result + 1}. +1은 실수 없이 화면 그대로가 원래 문자열인 경우.`,
  });
  return t.steps;
}
