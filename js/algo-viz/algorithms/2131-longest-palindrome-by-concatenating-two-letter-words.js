// LeetCode 2131. Longest Palindrome by Concatenating Two Letter Words — 단어 개수를 세고 짝을 맞춤
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.
// unordered_map 순회 순서는 구현마다 달라서 위젯은 단어 사전순으로 순회함 (결과는 같음).

import { ArrayTrace } from '../trace.js';

export const title = 'Longest Palindrome · 두 글자 단어 짝 맞추기';

export const code = [
  "class Solution {",
  "public:",
  "    int longestPalindrome(vector<string>& words) {",
  "        unordered_map<string, int> count;",
  "        int length = 0;",
  "        bool hasCentral = false;",
  "",
  "        // 각 단어의 개수를 센다",
  "        for (const string& word : words) {",
  "            count[word]++;",
  "        }",
  "",
  "        for (auto& [word, freq] : count) {",
  "            string rev = word;",
  "            reverse(rev.begin(), rev.end());",
  "",
  "            if (word == rev) {",
  "                // 대칭인 단어 (예: \"cc\")",
  "                length += (freq / 2) * 4;",
  "                if (freq % 2 == 1) hasCentral = true;",
  "            } else if (word < rev && count.find(rev) != count.end()) {",
  "                // 비대칭 짝 (예: \"ab\"와 \"ba\")는 중복 없이 처리",
  "                int pairCount = min(freq, count[rev]);",
  "                length += pairCount * 4;",
  "            }",
  "        }",
  "",
  "        // 중앙에 하나 대칭 단어 추가 가능",
  "        if (hasCentral) length += 2;",
  "",
  "        return length;",
  "    }",
  "};",
];

const L = { count: 10, loop: 13, rev: 15, sym: 19, central: 20, skip: 21, pair: 24, mid: 29, ret: 31 };

export const phases = ['개수 세기', '대칭 단어', '뒤집은 짝', '건너뜀', '결과'];

export const roles = {
  compare: { label: '지금 보는 단어' },
  result: { label: '팰린드롬에 쓴 단어' },
  pivot: { label: '가운데 후보 (짝 없는 대칭 단어)' },
  target: { label: '가운데에 놓은 단어' },
  done: { label: '쓰지 못한 단어' },
};

export const cellWidth = 52;

export function parseInput(text) {
  const parts = String(text).split(',').map((s) => s.trim().replace(/^"(.*)"$/, '$1'));
  if (parts.length < 1 || parts.length > 10) return { ok: false, error: '단어는 1~10개여야 함' };
  for (const s of parts) if (!/^[a-z]{2}$/.test(s)) return { ok: false, error: `영어 소문자 두 글자여야 함: "${s}"` };
  return { ok: true, value: parts };
}
export const formatInput = (value) => value.join(', ');
export const inputLabel = 'words';
export const inputPlaceholder = '예: lc, cl, gg';

export const defaultInput = ['ab', 'ty', 'yt', 'lc', 'cl', 'ab'];

export const presets = [
  { label: '예시 2', value: ['ab', 'ty', 'yt', 'lc', 'cl', 'ab'] },
  { label: '예시 1', value: ['lc', 'cl', 'gg'] },
  { label: '대칭만', value: ['cc', 'll', 'xx'] },
  { label: '대칭 여러 개', value: ['gg', 'gg', 'gg', 'aa', 'ab', 'ba', 'ba'] },
];

export function run(words) {
  const t = new ArrayTrace(words);
  const count = new Map();
  for (const w of words) count.set(w, (count.get(w) || 0) + 1);
  const keys = [...count.keys()].sort();
  let length = 0;
  let hasCentral = false;
  const state = {}; // index → role (지금까지 정해진 것)

  // word 단어 중 아직 정해지지 않은 칸을 앞에서부터 n개 고름
  const pick = (word, n) => {
    const out = [];
    words.forEach((w, i) => {
      if (w === word && !(i in state) && out.length < n) out.push(i);
    });
    return out;
  };
  const countRow = (hot, other) => ({
    label: 'count',
    cells: keys.map((w) => ({ text: `${w}→${count.get(w)}`, role: w === hot ? 'compare' : w === other ? 'compare' : undefined })),
  });
  const now = (word) => {
    const r = { ...state };
    words.forEach((w, i) => {
      if (w === word && !(i in state)) r[i] = 'compare';
    });
    return r;
  };

  t.record({
    phase: 0,
    line: L.count,
    vars: { length, hasCentral: String(hasCentral) },
    aux: [countRow()],
    text: `count = {${keys.map((w) => `${w}: ${count.get(w)}`).join(', ')}}. 같은 단어는 개수로 한 번에 처리함.`,
  });

  for (const word of keys) {
    const freq = count.get(word);
    const rev = word.split('').reverse().join('');
    if (word === rev) {
      const used = Math.floor(freq / 2) * 2;
      const before = { ...now(word) };
      pick(word, used).forEach((i) => (state[i] = 'result'));
      length += (freq / 2 | 0) * 4;
      if (freq % 2 === 1) {
        hasCentral = true;
        pick(word, 1).forEach((i) => (state[i] = 'pivot'));
      }
      t.record({
        phase: 1,
        line: freq % 2 === 1 ? L.central : L.sym,
        vars: { word, freq, length, hasCentral: String(hasCentral) },
        roles: { ...before, ...state },
        aux: [countRow(word)],
        text:
          `"${word}"는 뒤집어도 같음. ${freq}개 중 ${used}개를 양쪽에 하나씩 놓아 length += ${(freq / 2 | 0) * 4} → ${length}.` +
          (freq % 2 === 1 ? ' 하나가 남아서 가운데 후보 (hasCentral = true).' : ''),
      });
    } else if (word < rev && count.has(rev)) {
      const pairCount = Math.min(freq, count.get(rev));
      pick(word, pairCount).forEach((i) => (state[i] = 'result'));
      pick(rev, pairCount).forEach((i) => (state[i] = 'result'));
      length += pairCount * 4;
      t.record({
        phase: 2,
        line: L.pair,
        vars: { word, rev, pairCount, length },
        roles: { ...now(word), ...now(rev), ...state },
        aux: [countRow(word, rev)],
        text: `"${word}"와 "${rev}"를 양 끝에 하나씩 놓음. min(${freq}, ${count.get(rev)}) = ${pairCount}쌍 → length += ${pairCount * 4} → ${length}.`,
      });
    } else {
      t.record({
        phase: 3,
        line: L.skip,
        vars: { word, rev, length },
        roles: now(word),
        aux: [countRow(word)],
        text: count.has(rev) ? `"${word}" > "${rev}". 이 짝은 "${rev}" 차례에 이미 처리함 (중복 방지).` : `"${rev}"가 없어서 "${word}"는 짝을 만들 수 없음.`,
      });
    }
  }

  if (hasCentral) {
    length += 2;
    const at = Object.keys(state).find((i) => state[i] === 'pivot');
    state[at] = 'target';
  }
  const fin = {};
  words.forEach((_, i) => (fin[i] = state[i] === 'result' || state[i] === 'target' ? state[i] : 'done'));
  t.record({
    phase: 4,
    line: L.ret,
    vars: { length, hasCentral: String(hasCentral) },
    roles: fin,
    aux: [countRow()],
    answer: length,
    text: hasCentral ? `짝 없는 대칭 단어 하나를 가운데에 놓아 length += 2. return ${length}.` : `return ${length}.`,
  });
  return t.steps;
}
