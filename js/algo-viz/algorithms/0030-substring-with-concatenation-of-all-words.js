// LeetCode 30. Substring with Concatenation of All Words — 단어 길이만큼 끊어 읽는 sliding window
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Concatenation of All Words · 단어 단위 sliding window';

export const code = [
  "class Solution {",
  "public:",
  "    vector<int> findSubstring(string s, vector<string>& words) {",
  "        if (s.empty() || words.empty()) return {};",
  "",
  "        // 단어 길이와 총 길이 계산",
  "        int wordLen = words[0].size();",
  "        int wordCount = words.size();",
  "        int totalLen = wordLen * wordCount;",
  "",
  "        // 단어 빈도 저장",
  "        unordered_map<string, int> wordFreq;",
  "        for (const auto& word : words) {",
  "            wordFreq[word]++;",
  "        }",
  "",
  "        vector<int> result;",
  "",
  "        // 슬라이딩 윈도우 탐색",
  "        for (int i = 0; i < wordLen; ++i) {",
  "            int left = i, count = 0;",
  "            unordered_map<string, int> windowFreq;",
  "",
  "            for (int right = i; right + wordLen <= s.size(); right += wordLen) {",
  "                string word = s.substr(right, wordLen);",
  "",
  "                if (wordFreq.find(word) != wordFreq.end()) {",
  "                    windowFreq[word]++;",
  "                    count++;",
  "",
  "                    // 단어 빈도가 초과되면 왼쪽 포인터 이동",
  "                    while (windowFreq[word] > wordFreq[word]) {",
  "                        string leftWord = s.substr(left, wordLen);",
  "                        windowFreq[leftWord]--;",
  "                        count--;",
  "                        left += wordLen;",
  "                    }",
  "",
  "                    // 모든 단어가 포함되면 시작 인덱스 저장",
  "                    if (count == wordCount) {",
  "                        result.push_back(left);",
  "                    }",
  "                } else {",
  "                    // 유효하지 않은 단어 발견 시 초기화",
  "                    windowFreq.clear();",
  "                    count = 0;",
  "                    left = right + wordLen;",
  "                }",
  "            }",
  "        }",
  "        return result;",
  "    }",
  "};",
];

const L = { freq: 14, offset: 21, add: 29, shrink: 36, push: 41, reset: 47, ret: 51 };

export const phases = ['단어 빈도', '시작 offset', '단어 읽기', '초과 · 초기화', '결과'];

export const roles = {
  compare: { label: '윈도 안의 단어' },
  pivot: { label: '방금 읽은 단어' },
  done: { label: 'words에 없는 단어' },
  result: { label: '모든 단어를 쓴 구간' },
};

export const compact = true;

// "barfoothefoobarman; foo, bar"
export function parseInput(text) {
  const parts = String(text).split(';');
  if (parts.length !== 2) return { ok: false, error: '"s; 단어, 단어, …" 형식이어야 함' };
  const s = parts[0].trim();
  if (!/^[a-z]{1,24}$/.test(s)) return { ok: false, error: 's는 영어 소문자 1~24글자여야 함' };
  const words = parts[1].split(',').map((w) => w.trim());
  if (words.length > 5 || words.some((w) => !/^[a-z]{1,5}$/.test(w))) return { ok: false, error: '단어는 1~5개, 각각 영어 소문자 1~5글자여야 함' };
  if (words.some((w) => w.length !== words[0].length)) return { ok: false, error: '모든 단어의 길이가 같아야 함' };
  return { ok: true, value: { s, words } };
}
export const formatInput = ({ s, words }) => `${s}; ${words.join(', ')}`;
export const inputLabel = 's; words';
export const inputPlaceholder = '예: barfoothefoobarman; foo, bar';

export const defaultInput = { s: 'barfoothefoobarman', words: ['foo', 'bar'] };

export const presets = [
  { label: '예시 1', value: { s: 'barfoothefoobarman', words: ['foo', 'bar'] } },
  { label: '예시 2 (없음)', value: { s: 'wordgoodgoodgoodbestword', words: ['word', 'good', 'best', 'word'] } },
  { label: '예시 3', value: { s: 'barfoofoobarthefoobarman', words: ['bar', 'foo', 'the'] } },
  { label: 'offset 1에서 발견', value: { s: 'xabcdab', words: ['ab', 'cd'] } },
];

export function run({ s, words }) {
  const t = new ArrayTrace(s.split(''));
  const wordLen = words[0].length;
  const wordCount = words.length;
  const wordFreq = new Map();
  for (const w of words) wordFreq.set(w, (wordFreq.get(w) || 0) + 1);
  const result = [];
  let windowFreq = new Map();

  const rows = (hot, found) => [
    { label: 'wordFreq', cells: [...wordFreq].map(([w, c]) => ({ text: `${w}→${c}` })) },
    { label: 'windowFreq', cells: [...wordFreq.keys()].map((w) => ({ text: `${w}→${windowFreq.get(w) || 0}`, role: w === hot ? 'pivot' : undefined })) },
    { label: 'result', cells: result.map((x, k) => ({ text: String(x), role: found && k === result.length - 1 ? 'result' : undefined })) },
  ];
  const paint = (from, to, role, r = {}) => {
    for (let p = from; p < to; p++) r[p] = role;
    return r;
  };
  const span = (left, end, count) => (end > left ? { from: left, to: end - 1, label: `단어 ${count}개` } : null);

  t.record({
    phase: 0,
    line: L.freq,
    vars: { wordLen, wordCount },
    aux: rows(),
    text: `단어 길이는 모두 ${wordLen}, 개수는 ${wordCount}. 순열을 만들지 않고 "단어별 개수가 같은가"만 확인함.`,
  });

  for (let i = 0; i < wordLen; ++i) {
    let left = i;
    let count = 0;
    windowFreq = new Map();
    const any = i + wordLen <= s.length;
    t.record({
      phase: 1,
      line: L.offset,
      vars: { i, left, count },
      pointers: i < s.length ? { left } : {},
      aux: rows(),
      text: any ? `offset ${i}: ${i}번 글자부터 ${wordLen}글자씩 끊어 읽음.` : `offset ${i}: 남은 글자가 단어 하나보다 짧아 읽을 단어가 없음.`,
    });

    for (let right = i; right + wordLen <= s.length; right += wordLen) {
      const word = s.substr(right, wordLen);
      const end = right + wordLen;
      if (wordFreq.has(word)) {
        windowFreq.set(word, (windowFreq.get(word) || 0) + 1);
        count++;
        const over = windowFreq.get(word) > wordFreq.get(word);
        t.record({
          phase: 2,
          line: L.add,
          vars: { i, left, right, word, count },
          pointers: { left, right },
          roles: paint(right, end, 'pivot', paint(left, right, 'compare')),
          range: span(left, end, count),
          aux: rows(word),
          text: `"${word}"는 words에 있음. 윈도에 ${windowFreq.get(word)}개, 필요한 개수 ${wordFreq.get(word)}개${over ? ' → 초과함' : ''}. count = ${count}.`,
        });
        while (windowFreq.get(word) > wordFreq.get(word)) {
          const leftWord = s.substr(left, wordLen);
          windowFreq.set(leftWord, windowFreq.get(leftWord) - 1);
          count--;
          left += wordLen;
          t.record({
            phase: 3,
            line: L.shrink,
            vars: { i, left, right, leftWord, count },
            pointers: { left, right },
            roles: paint(left, end, 'compare'),
            range: span(left, end, count),
            aux: rows(leftWord),
            text: `"${word}"가 너무 많아서 맨 왼쪽 "${leftWord}"를 뺌. left = ${left}, count = ${count}.`,
          });
        }
        if (count === wordCount) {
          result.push(left);
          t.record({
            phase: 2,
            line: L.push,
            vars: { i, left, right, count },
            pointers: { left, right },
            roles: paint(left, end, 'result'),
            range: span(left, end, count),
            aux: rows(undefined, true),
            text: `count == ${wordCount}. 모든 단어를 정확히 썼으므로 시작 위치(${left})를 저장함.`,
          });
        }
      } else {
        windowFreq.clear();
        count = 0;
        left = end;
        t.record({
          phase: 3,
          line: L.reset,
          vars: { i, left, right, word, count },
          pointers: left < s.length ? { left, right } : { right },
          roles: paint(right, end, 'done'),
          aux: rows(),
          text: `"${word}"는 words에 없음. 이 단어를 포함하는 구간은 모두 불가능하므로 비우고 left = ${left}부터 다시 시작함.`,
        });
      }
    }
  }

  windowFreq = new Map();
  const fin = {};
  for (const at of result) paint(at, at + wordLen * wordCount, 'result', fin);
  t.record({
    phase: 4,
    line: L.ret,
    roles: fin,
    aux: [{ label: 'result', cells: result.map((x) => ({ text: String(x), role: 'result' })) }],
    answer: result,
    text: result.length ? `return [${result.join(', ')}].` : 'return []. 조건을 만족하는 구간이 없음.',
  });
  return t.steps;
}
