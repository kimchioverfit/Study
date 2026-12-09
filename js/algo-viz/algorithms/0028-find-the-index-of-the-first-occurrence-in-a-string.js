// LeetCode 28. Find the Index of the First Occurrence in a String — 시작 위치마다 한 글자씩 맞춰 봄
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함 (줄 끝 공백 포함).

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'strStr · 직접 맞춰 보기';

export const code = [
  "class Solution {",
  "public:",
  "    int strStr(string haystack, string needle) {",
  "        int hs = haystack.size();",
  "        int ns = needle.size();",
  "        for(int i =0; i<hs-ns+1; i++){",
  "            if(haystack[i]==needle[0]){",
  "                if (ns == 1) return i;",
  "                for(int j=1; j<ns; j++){",
  "                    if(haystack[i+j] == needle[j]) {",
  "                        if(j==ns-1) return i;",
  "                        continue;",
  "                    }",
  "                    else break; ",
  "                }",
  "            }",
  "        }",
  "        return -1;",
  "    }",
  "};",
];

const L = { hs: 4, ns: 5, loop: 6, first: 7, one: 8, inner: 9, cmp: 10, full: 11, brk: 14, none: 18 };

export const phases = ['초기 상태', '첫 글자 비교', '이어서 비교', '불일치', '결과'];

export const roles = {
  pivot: { label: '시작 위치 i', tag: 'i' },
  compare: { label: '비교 중 i+j', tag: 'i+j' },
  result: { label: '맞은 글자' },
  target: { label: '다른 글자' },
  done: { label: '실패한 시작 위치' },
};

const FIELDS = [
  { name: 'haystack', label: 'haystack', type: 'str', minLength: 1, maxLength: 14, pattern: /^[a-z]+$/, patternError: '영어 소문자만 쓸 수 있음' },
  { name: 'needle', label: 'needle', type: 'str', minLength: 1, maxLength: 8, pattern: /^[a-z]+$/, patternError: '영어 소문자만 쓸 수 있음' },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'haystack; needle';

export const defaultInput = { haystack: 'sadbutsad', needle: 'sad' };

export const presets = [
  { label: '기본 예시', value: { haystack: 'sadbutsad', needle: 'sad' } },
  { label: '없음', value: { haystack: 'leetcode', needle: 'leeto' } },
  { label: '중간에 실패', value: { haystack: 'aaabaab', needle: 'aab' } },
  { label: 'needle 한 글자', value: { haystack: 'hello', needle: 'l' } },
  { label: '길이가 같음', value: { haystack: 'abc', needle: 'abd' } },
];

export function run({ haystack, needle }) {
  const t = new ArrayTrace([...haystack]);
  const hs = haystack.length;
  const ns = needle.length;
  const failed = new Set();
  const needleRow = (j, state) => ({
    label: 'needle',
    cells: [...needle].map((c, k) => ({
      text: c,
      role: k < j ? 'result' : k === j ? (state === 'miss' ? 'target' : state === 'hit' ? 'result' : 'compare') : undefined,
    })),
  });
  const base = (i, j, state) => {
    const r = {};
    for (const p of failed) r[p] = 'done';
    for (let k = 0; k < j; k++) r[i + k] = 'result';
    r[i + j] = state === 'miss' ? 'target' : state === 'hit' ? 'result' : 'compare';
    return r;
  };
  const win = (i) => ({ from: i, to: i + ns - 1, label: `needle을 i = ${i}에 맞춤` });

  t.record({
    phase: 0,
    line: L.ns,
    vars: { hs, ns, '마지막 시작 위치': hs - ns },
    aux: [needleRow(-1)],
    text:
      hs < ns
        ? `hs = ${hs} < ns = ${ns}. needle이 더 길어서 for 조건 i < hs - ns + 1 = ${hs - ns + 1}을 한 번도 만족하지 않음.`
        : `hs = ${hs}, ns = ${ns}. 시작 위치 i는 0부터 hs - ns = ${hs - ns}까지만 보면 됨. 그 뒤에서 시작하면 needle이 넘침.`,
  });

  for (let i = 0; i < hs - ns + 1; i++) {
    const firstHit = haystack[i] === needle[0];
    t.record({
      phase: 1,
      line: L.first,
      vars: { i, 'haystack[i]': haystack[i], 'needle[0]': needle[0] },
      pointers: { i },
      roles: { ...base(i, 0, firstHit ? 'hit' : 'miss'), [i]: firstHit ? 'result' : 'target' },
      range: win(i),
      aux: [needleRow(0, firstHit ? 'hit' : 'miss')],
      text: firstHit
        ? `haystack[${i}] = '${haystack[i]}' == needle[0]. 첫 글자가 맞으므로 나머지를 확인함.`
        : `haystack[${i}] = '${haystack[i]}' ≠ needle[0] = '${needle[0]}'. 이 시작 위치는 바로 탈락.`,
    });
    if (!firstHit) {
      failed.add(i);
      continue;
    }
    if (ns === 1) {
      t.record({
        phase: 4,
        line: L.one,
        vars: { i },
        pointers: { i },
        roles: { [i]: 'result' },
        range: win(i),
        aux: [needleRow(1)],
        answer: i,
        text: `ns == 1이라 첫 글자만 맞으면 끝. return ${i}. (이 줄이 없으면 안쪽 for가 돌지 않아 지나쳐 버림)`,
      });
      return t.steps;
    }
    for (let j = 1; j < ns; j++) {
      const hit = haystack[i + j] === needle[j];
      t.record({
        phase: hit ? 2 : 3,
        line: hit ? (j === ns - 1 ? L.full : L.cmp) : L.brk,
        vars: { i, j, 'haystack[i+j]': haystack[i + j], 'needle[j]': needle[j] },
        pointers: { i, 'i+j': i + j },
        roles: base(i, j, hit ? 'hit' : 'miss'),
        range: win(i),
        aux: [needleRow(j, hit ? 'hit' : 'miss')],
        text: hit
          ? j === ns - 1
            ? `haystack[${i + j}] = '${haystack[i + j]}' == needle[${j}]. 마지막 글자까지 맞음!`
            : `haystack[${i + j}] = '${haystack[i + j]}' == needle[${j}]. 계속 비교함.`
          : `haystack[${i + j}] = '${haystack[i + j]}' ≠ needle[${j}] = '${needle[j]}'. break 후 다음 시작 위치로.`,
      });
      if (!hit) break;
      if (j === ns - 1) {
        const r = {};
        for (let k = 0; k < ns; k++) r[i + k] = 'result';
        t.record({
          phase: 4,
          line: L.full,
          vars: { i },
          pointers: { i },
          roles: r,
          range: win(i),
          aux: [needleRow(ns)],
          answer: i,
          text: `return ${i}. needle "${needle}"이 haystack의 index ${i}에서 처음 나타남.`,
        });
        return t.steps;
      }
    }
    failed.add(i);
  }

  const r = {};
  for (const p of failed) r[p] = 'done';
  t.record({
    phase: 4,
    line: L.none,
    roles: r,
    aux: [needleRow(-1)],
    answer: -1,
    text: `모든 시작 위치에서 실패해서 return -1. "${needle}"은 "${haystack}"에 없음.`,
  });
  return t.steps;
}
