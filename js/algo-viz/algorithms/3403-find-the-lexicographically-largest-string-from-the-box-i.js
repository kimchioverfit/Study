// LeetCode 3403. Find the Lexicographically Largest String From the Box I — 사전순 최대 suffix를 two pointer로 찾고 길이를 자름
// code는 글의 Solution (Two pointer) 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Largest String From the Box · 최대 suffix two pointer';

export const code = [
  "class Solution {",
  "public:",
  "    string answerString(string& word, int numFriends) {",
  "        if (numFriends==1) return word;",
  "        const int n=word.size();",
  "        int i=0;",
  "        for(int j=1; j<n; ){",
  "            int k=0;",
  "            for( ; j+k<n && word[i+k]==word[j+k]; k++);",
  "            if ( j+k<n && word[i+k]<word[j+k]) {",
  "                int tmp=i;",
  "                i=j;",
  "                j=max(j+1, tmp+k+1);",
  "            }",
  "            else// if (j+k<n){// word[i+k]>word[j+k]",
  "                j+=k+1;",
  "          //  }",
  "        }",
  "        int m=word.substr(i, n-i).size();",
  "        return word.substr(i, n-i).substr(0, min(m, n-numFriends+1));",
  "    }",
  "};",
];

const L = { one: 4, n: 5, i: 6, loop: 7, k: 8, match: 9, less: 10, swap: 12, jump: 13, skip: 16, m: 19, ret: 20 };

export const phases = ['초기 상태', '공통 길이 k 재기', '후보 교체 · j 건너뛰기', '결과'];

export const roles = {
  pivot: { label: '후보 suffix 시작 i', tag: 'i' },
  compare: { label: '도전자 j', tag: 'j' },
  target: { label: '같은 글자 (k개)' },
  done: { label: '최대 suffix의 시작일 수 없는 칸' },
  result: { label: '정답 문자열' },
};

export function parseInput(text) {
  const parts = String(text).split(';');
  if (parts.length !== 2) return { ok: false, error: '"word; numFriends" 형식이어야 함' };
  const word = parts[0].trim().replace(/^"(.*)"$/, '$1');
  if (!/^[a-z]{1,12}$/.test(word)) return { ok: false, error: 'word는 영어 소문자 1~12글자여야 함' };
  const f = parts[1].trim();
  if (!/^\d+$/.test(f) || Number(f) < 1 || Number(f) > word.length) return { ok: false, error: `numFriends는 1~${word.length}여야 함` };
  return { ok: true, value: { word, numFriends: Number(f) } };
}
export const formatInput = ({ word, numFriends }) => `${word}; ${numFriends}`;
export const inputLabel = 'word; numFriends';
export const inputPlaceholder = '예: dbca; 2';

export const defaultInput = { word: 'dbca', numFriends: 2 };

export const presets = [
  { label: '예시 1', value: { word: 'dbca', numFriends: 2 } },
  { label: '예시 2', value: { word: 'gggg', numFriends: 4 } },
  { label: '반복 패턴', value: { word: 'abcabd', numFriends: 2 } },
  { label: '뒤에 큰 글자', value: { word: 'bzbzc', numFriends: 3 } },
  { label: '친구 1명', value: { word: 'hello', numFriends: 1 } },
];

export function run({ word, numFriends }) {
  const w = word.split('');
  const t = new ArrayTrace(w);
  const n = w.length;
  const dead = new Set();

  if (numFriends === 1) {
    t.record({
      phase: 3,
      line: L.one,
      roles: Object.fromEntries(w.map((_, p) => [p, 'result'])),
      answer: word,
      text: `친구가 1명이면 나누지 않으므로 word 전체 "${word}"가 답.`,
    });
    return t.steps;
  }

  const limit = n - numFriends + 1;
  let i = 0;
  const base = () => Object.fromEntries([...dead].map((p) => [p, 'done']));
  t.record({
    phase: 0,
    line: L.i,
    vars: { n, numFriends, '최대 길이': limit },
    text: `조각 하나의 길이는 많아야 n - numFriends + 1 = ${limit}. 답은 "사전순으로 가장 큰 suffix"의 앞 ${limit}글자임.`,
  });

  for (let j = 1; j < n; ) {
    let k = 0;
    for (; j + k < n && w[i + k] === w[j + k]; k++);
    const roles = base();
    for (let p = 0; p < k; p++) {
      roles[i + p] = 'target';
      roles[j + p] = 'target';
    }
    roles[i] = roles[i] === 'target' && k > 0 ? 'target' : 'pivot';
    if (j + k < n) {
      roles[i + k] = 'pivot';
      roles[j + k] = 'compare';
    }
    const cmp = j + k < n ? `word[${i + k}] = '${w[i + k]}' vs word[${j + k}] = '${w[j + k]}'` : `j 쪽이 끝까지 같음`;
    t.record({
      phase: 1,
      line: L.match,
      vars: { i, j, k },
      pointers: { i, j },
      roles,
      text: `suffix ${i}와 suffix ${j}는 앞 ${k}글자가 같음. ${cmp}.`,
    });

    if (j + k < n && w[i + k] < w[j + k]) {
      const tmp = i;
      for (let p = tmp; p <= tmp + k; p++) dead.add(p);
      i = j;
      dead.delete(i);
      j = Math.max(j + 1, tmp + k + 1);
      t.record({
        phase: 2,
        line: L.jump,
        vars: { i, j, k },
        pointers: j < n ? { i, j } : { i },
        roles: { ...base(), [i]: 'pivot', ...(j < n ? { [j]: 'compare' } : {}) },
        text: `'${w[i + k]}'가 더 커서 suffix ${i}가 새 후보. 옛 후보 ${tmp}~${tmp + k}에서 시작하는 suffix는 모두 지므로 j = max(${i + 1}, ${tmp + k + 1}) = ${j}.`,
      });
    } else {
      const oldJ = j;
      for (let p = j; p <= Math.min(j + k, n - 1); p++) dead.add(p);
      j += k + 1;
      t.record({
        phase: 2,
        line: L.skip,
        vars: { i, j, k },
        pointers: j < n ? { i, j } : { i },
        roles: { ...base(), [i]: 'pivot', ...(j < n ? { [j]: 'compare' } : {}) },
        text: `후보 ${i}가 지지 않음. ${oldJ}~${oldJ + k}에서 시작하는 suffix도 후보보다 크지 않으므로 j = ${j}로 건너뜀.`,
      });
    }
  }

  const m = n - i;
  const len = Math.min(m, limit);
  const ans = word.substr(i, len);
  const roles = base();
  for (let p = i; p < i + len; p++) roles[p] = 'result';
  t.record({
    phase: 3,
    line: L.ret,
    vars: { i, m, len },
    pointers: { i },
    roles,
    range: { from: i, to: i + len - 1, label: `${len}글자` },
    answer: ans,
    text: `최대 suffix는 word[${i}..] = "${word.slice(i)}". 앞 min(${m}, ${limit}) = ${len}글자 → "${ans}".`,
  });
  return t.steps;
}
