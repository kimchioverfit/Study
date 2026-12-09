// LeetCode 14. Longest Common Prefix — sort 후 처음과 마지막 문자열만 비교
// code는 글 옆 `14. Longest Common Prefix.cc`의 풀이와 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Longest Common Prefix · sort + 양 끝 비교';

export const code = [
  "class Solution {",
  "public:",
  "    string longestCommonPrefix(vector<string>& strs) {",
  "        if (strs.empty()) return \"\";",
  "        sort(strs.begin(), strs.end());",
  "        string first = strs[0];",
  "        string last = strs[strs.size() - 1];",
  "        int i = 0;",
  "        while (i < first.size() && first[i] == last[i]) {",
  "            i++;",
  "        }",
  "        return first.substr(0, i);",
  "    }",
  "};",
];

const L = { empty: 4, sort: 5, first: 6, last: 7, initI: 8, loop: 9, inc: 10, ret: 12 };

export const phases = ['초기 상태', 'sort', '처음 · 마지막 고르기', '글자 비교', '결과'];

export const roles = {
  pivot: { label: 'first (사전순 처음)', tag: 'first' },
  target: { label: 'last (사전순 마지막)', tag: 'last' },
  done: { label: '중간 문자열 (비교 안 함)' },
  compare: { label: '비교 중인 글자 i' },
  result: { label: '공통 prefix' },
};

export const cellWidth = 96;

const show = (s) => (s === '' ? '""' : s);

export function parseInput(text) {
  const parts = String(text).split(',').map((s) => s.trim().replace(/^"(.*)"$/, '$1'));
  if (parts.length < 1 || parts.length > 6) return { ok: false, error: '문자열은 1~6개여야 함' };
  for (const s of parts) {
    if (s.length > 8) return { ok: false, error: `문자열은 8글자 이하여야 함: "${s}"` };
    if (!/^[a-z]*$/.test(s)) return { ok: false, error: `영어 소문자만 쓸 수 있음: "${s}" (빈 문자열은 "")` };
  }
  return { ok: true, value: parts };
}
export const formatInput = (value) => value.map(show).join(', ');
export const inputLabel = 'strs';
export const inputPlaceholder = '예: flower, flow, flight';

export const defaultInput = ['flower', 'flow', 'flight'];

export const presets = [
  { label: '기본 예시', value: ['flower', 'flow', 'flight'] },
  { label: '공통 없음', value: ['dog', 'racecar', 'car'] },
  { label: '하나가 prefix', value: ['intern', 'inter', 'internet', 'interval'] },
  { label: '빈 문자열', value: ['abc', '', 'ab'] },
  { label: '하나뿐', value: ['alone'] },
];

export function run(strs) {
  const real = strs.slice();
  const t = new ArrayTrace(strs.map(show));
  const n = real.length;

  t.record({
    phase: 0,
    line: L.empty,
    vars: { 'strs.size()': n },
    text: `문자열 ${n}개. 비어 있지 않으므로 계속 진행함.`,
  });

  // std::sort와 같은 사전순 정렬. 인접 swap으로 해서 칸이 실제로 움직이게 함
  for (let k = 1; k < n; k++) {
    for (let p = k; p > 0 && real[p - 1] > real[p]; p--) {
      [real[p - 1], real[p]] = [real[p], real[p - 1]];
      t.swap(p - 1, p);
    }
  }
  t.record({
    phase: 1,
    line: L.sort,
    text: `사전순으로 정렬함 → [${real.map(show).join(', ')}]. 공통 prefix가 긴 문자열끼리 가까이 모임.`,
  });

  const first = real[0];
  const last = real[n - 1];
  const mid = {};
  for (let p = 1; p < n - 1; p++) mid[p] = 'done';
  const ends = { ...mid, 0: 'pivot', [n - 1]: n === 1 ? 'pivot' : 'target' };
  const rows = (i, stop) => {
    const row = (label, s) => ({
      label,
      empty: '빈 문자열',
      cells: [...s].map((c, k) => ({ text: c, role: k < i ? 'result' : k === i && stop !== 'none' ? 'compare' : undefined })),
    });
    return [row('first', first), row('last', last)];
  };

  t.record({
    phase: 2,
    line: L.last,
    vars: { first: show(first), last: show(last) },
    pointers: n === 1 ? { 'first=last': 0 } : { first: 0, last: n - 1 },
    roles: ends,
    aux: rows(0, 'none'),
    text:
      n === 1
        ? '문자열이 하나뿐이라 first와 last가 같음. 그 문자열 전체가 답이 됨.'
        : `처음 "${first}"과 마지막 "${last}"만 비교함. 사전순으로 가장 멀리 떨어진 두 문자열의 공통 prefix는 중간 문자열에도 모두 들어 있음.`,
  });

  let i = 0;
  while (true) {
    const inRange = i < first.length;
    const same = inRange && first[i] === last[i];
    t.record({
      phase: 3,
      line: L.loop,
      vars: { i, 'first[i]': inRange ? first[i] : '(끝)', 'last[i]': i < last.length ? last[i] : '(끝)' },
      pointers: n === 1 ? { 'first=last': 0 } : { first: 0, last: n - 1 },
      roles: ends,
      aux: rows(i, inRange ? 'cmp' : 'none'),
      text: !inRange
        ? `i = ${i} == first.size(). first를 끝까지 다 맞췄으므로 멈춤.`
        : same
          ? `first[${i}] = '${first[i]}' == last[${i}] = '${last[i]}'. 같은 글자라 i++.`
          : `first[${i}] = '${first[i]}' ≠ last[${i}] = '${i < last.length ? last[i] : '(끝)'}'. 여기서 멈춤.`,
    });
    if (!same) break;
    i++;
  }

  const ans = first.substr(0, i);
  t.record({
    phase: 4,
    line: L.ret,
    vars: { i, 답: show(ans) },
    roles: ends,
    aux: rows(i, 'none'),
    answer: ans,
    text: ans ? `return first.substr(0, ${i}) = "${ans}".` : 'return "". 첫 글자부터 달라서 공통 prefix가 없음.',
  });
  return t.steps;
}
