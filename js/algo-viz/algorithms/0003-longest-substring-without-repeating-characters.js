// LeetCode 3. Longest Substring Without Repeating Characters — 문자별 마지막 위치로 left를 한 번에 옮김
// code는 글의 샘플 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Longest Substring · sliding window + 마지막 위치';

export const code = [
  "class Solution {",
  "public:",
  "    int lengthOfLongestSubstring(string s) {",
  "        unordered_map<int,int> um;",
  "        int left = 0;",
  "        int results = 0;",
  "        for(int i=left; i<s.size(); i++){",
  "            if(um.find(s[i])!=um.end() && um[s[i]] >= left){",
  "                left = um[s[i]] + 1;",
  "            }",
  "            results = max(results, i-left+1);",
  "            um[s[i]] = i;",
  "        }",
  "        return results;",
  "    }",
  "};",
];

const L = { results: 6, check: 8, move: 9, max: 11, save: 12, ret: 14 };

export const phases = ['초기 상태', '이전 위치 확인', '길이 갱신 · 위치 저장', '결과'];

export const roles = {
  compare: { label: '윈도 [left, i]' },
  pivot: { label: '새 문자 s[i]' },
  target: { label: '같은 문자의 이전 위치' },
  done: { label: '윈도 밖으로 나간 문자' },
  result: { label: '지금까지 가장 긴 구간' },
};

export function parseInput(text) {
  const s = String(text).trim().replace(/^"(.*)"$/, '$1');
  if (s.length > 12) return { ok: false, error: `문자열은 12글자 이하여야 함 (현재 ${s.length})` };
  if (!/^[\x20-\x7e]*$/.test(s)) return { ok: false, error: '영문자, 숫자, 기호, 공백만 쓸 수 있음' };
  return { ok: true, value: s };
}
export const formatInput = (s) => (/^[^\s"](.*[^\s"])?$/.test(s) ? s : `"${s}"`);
export const inputLabel = 's';
export const inputPlaceholder = '예: abcabcbb';

export const defaultInput = 'abcabcbb';

export const presets = [
  { label: '기본 예시', value: 'abcabcbb' },
  { label: 'abba (left 유지)', value: 'abba' },
  { label: 'dvdf', value: 'dvdf' },
  { label: 'pwwkew', value: 'pwwkew' },
  { label: 'tmmzuxt', value: 'tmmzuxt' },
  { label: '빈 문자열', value: '' },
];

export function run(s) {
  const chars = s.split('');
  const t = new ArrayTrace(chars.map((c) => (c === ' ' ? '␣' : c)));
  const um = new Map();
  let left = 0;
  let results = 0;
  let best = null;
  const umRow = (hot) => ({
    label: 'um',
    cells: [...um].map(([c, at]) => ({ text: `${c === ' ' ? '␣' : c}→${at}`, role: c === hot ? 'target' : at < left ? 'done' : undefined })),
  });
  const win = (i) => {
    const r = {};
    for (let p = 0; p < i; p++) r[p] = p < left ? 'done' : 'compare';
    r[i] = 'pivot';
    return r;
  };

  t.record({ phase: 0, line: L.results, vars: { left, results }, aux: [umRow()], text: 'left = 0, results = 0. um에는 문자별 마지막 등장 위치를 저장함.' });

  chars.forEach((c, i) => {
    const prev = um.get(c);
    const inside = prev !== undefined && prev >= left;
    const roles = win(i);
    if (prev !== undefined) roles[prev] = 'target';
    t.record({
      phase: 1,
      line: L.check,
      vars: { i, left, results },
      pointers: { left, i },
      roles,
      aux: [umRow(c)],
      text:
        prev === undefined
          ? `'${c}'는 처음 등장함. left = ${left} 그대로.`
          : inside
            ? `'${c}'의 이전 위치 ${prev} >= left ${left}. 윈도 안의 중복임.`
            : `'${c}'의 이전 위치 ${prev} < left ${left}. 이미 윈도 밖이라 left를 옮기지 않음.`,
    });
    if (inside) {
      left = prev + 1;
      t.record({
        phase: 1,
        line: L.move,
        vars: { i, left, results },
        pointers: { left, i },
        roles: win(i),
        range: { from: left, to: i, label: `길이 ${i - left + 1}` },
        aux: [umRow()],
        text: `left = ${prev} + 1 = ${left}. ${prev} 이하에서 시작하는 구간은 모두 '${c}'가 두 번 들어가므로 한 번에 건너뜀.`,
      });
    }
    const len = i - left + 1;
    const better = len > results;
    if (better) {
      results = len;
      best = [left, i];
    }
    um.set(c, i);
    t.record({
      phase: 2,
      line: L.save,
      vars: { i, left, results },
      pointers: { left, i },
      roles: win(i),
      range: { from: left, to: i, label: `길이 ${len}` },
      aux: [umRow()],
      text: `길이 ${i} - ${left} + 1 = ${len}${better ? `, results = ${results} 갱신` : `, results = ${results} 유지`}. um['${c}'] = ${i} 저장.`,
    });
  });

  const fin = {};
  if (best) for (let p = best[0]; p <= best[1]; p++) fin[p] = 'result';
  t.record({
    phase: 3,
    line: L.ret,
    vars: { results },
    roles: fin,
    range: best ? { from: best[0], to: best[1], label: `길이 ${results}` } : null,
    answer: results,
    text: best ? `return ${results}. 처음 찾은 최장 구간은 "${s.slice(best[0], best[1] + 1)}".` : 'return 0. 빈 문자열이라 반복문을 돌지 않음.',
  });
  return t.steps;
}
