// LeetCode 392. Is Subsequence — t를 훑으며 s의 글자를 순서대로 맞춤
// code는 글의 Two pointer 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Is Subsequence · two pointer';

export const code = [
  "class Solution {",
  "public:",
  "    bool isSubsequence(string s, string t) {",
  "        int ss = s.size();",
  "        int ts = t.size();",
  "        if(ss==ts && s!=t) return false;  ",
  "        if(ss==0) return true;",
  "        if(t.size()==0) return false;",
  "        int idx1 = 0;",
  "        int idx2 = 0;",
  "        while(idx1<ss){",
  "            if(idx2 == t.size()) return false;",
  "            if(s[idx1]==t[idx2]){",
  "                if(idx1 == ss-1) return true;",
  "                idx1++;",
  "                idx2++;",
  "                if(idx2<idx1) idx2 = idx1;",
  "            }",
  "            else idx2++;",
  "        }",
  "        return false;",
  "    }",
  "};",
];

const L = { same: 6, emptyS: 7, emptyT: 8, init: 10, end: 12, last: 14, both: 16, skip: 19 };

export const phases = ['길이 확인', '글자 맞추기', '결과'];

export const roles = {
  compare: { label: '비교 중인 글자' },
  result: { label: '맞춘 글자' },
  done: { label: '건너뛴 글자' },
  target: { label: '맞추지 못한 글자' },
};

const LOWER = { pattern: /^[a-z]*$/, patternError: '영어 소문자만 쓸 수 있음' };
const FIELDS = [
  { name: 's', label: 's', type: 'str', maxLength: 10, ...LOWER },
  { name: 't', label: 't', type: 'str', maxLength: 12, ...LOWER },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 's; t';
export const inputPlaceholder = '예: abc; ahbgdc';

export const defaultInput = { s: 'abc', t: 'ahbgdc' };

export const presets = [
  { label: '예시 1', value: { s: 'abc', t: 'ahbgdc' } },
  { label: '예시 2 (false)', value: { s: 'axc', t: 'ahbgdc' } },
  { label: '중복 글자', value: { s: 'aab', t: 'acaxb' } },
  { label: '순서가 다름', value: { s: 'aec', t: 'abcde' } },
  { label: '빈 s', value: { s: '', t: 'abc' } },
  { label: '길이 같고 다름', value: { s: 'ab', t: 'ba' } },
];

export function run({ s, t: text }) {
  const t = new ArrayTrace(text.split(''));
  const ss = s.length;
  const ts = text.length;
  const seen = {}; // t에서 이미 지나간 칸의 역할
  const sRow = (idx1, role) => ({
    label: 's',
    empty: '빈 문자열',
    cells: s.split('').map((c, k) => ({ text: c, role: k < idx1 ? 'result' : k === idx1 ? role : undefined, mark: k === idx1 ? 'idx1' : undefined })),
  });
  const early = (line, answer, why) => {
    t.record({ phase: 2, line, vars: { ss, ts }, aux: [sRow(answer ? ss : -1)], answer, text: why });
    return t.steps;
  };

  if (ss === ts && s !== text) return early(L.same, false, '길이가 같은데 내용이 다름. 같은 길이의 부분 수열은 자기 자신뿐이므로 return false.');
  if (ss === 0) return early(L.emptyS, true, 's가 빈 문자열임. 글자를 모두 지우면 되므로 return true.');
  if (ts === 0) return early(L.emptyT, false, 't가 비어 있어서 s의 글자를 맞출 수 없음. return false.');

  let idx1 = 0;
  let idx2 = 0;
  t.record({ phase: 0, line: L.init, vars: { ss, ts, idx1, idx2 }, pointers: { idx2 }, aux: [sRow(0)], text: '예외가 없으므로 두 포인터를 0에서 시작함. idx1은 s, idx2는 t를 가리킴.' });

  while (idx1 < ss) {
    if (idx2 === ts) {
      t.record({
        phase: 2,
        line: L.end,
        vars: { idx1, idx2 },
        roles: { ...seen },
        aux: [sRow(idx1, 'target')],
        answer: false,
        text: `t를 끝까지 봤는데 s[${idx1}] = '${s[idx1]}'를 못 찾음. return false.`,
      });
      return t.steps;
    }
    const same = s[idx1] === text[idx2];
    if (same && idx1 === ss - 1) {
      seen[idx2] = 'result';
      t.record({
        phase: 2,
        line: L.last,
        vars: { idx1, idx2 },
        pointers: { idx2 },
        roles: { ...seen },
        aux: [sRow(ss)],
        answer: true,
        text: `t[${idx2}] = '${text[idx2]}'로 s의 마지막 글자까지 맞춤. return true.`,
      });
      return t.steps;
    }
    t.record({
      phase: 1,
      line: same ? L.both : L.skip,
      vars: { idx1, idx2 },
      pointers: { idx2 },
      roles: { ...seen, [idx2]: same ? 'result' : 'compare' },
      aux: [sRow(idx1, same ? 'result' : 'compare')],
      text: same
        ? `t[${idx2}] == s[${idx1}] == '${s[idx1]}'. 두 포인터를 모두 한 칸 옮김.`
        : `t[${idx2}] = '${text[idx2]}', s[${idx1}] = '${s[idx1]}'. 다르므로 t의 글자만 건너뜀 (idx2++).`,
    });
    seen[idx2] = same ? 'result' : 'done';
    if (same) idx1++;
    idx2++;
  }
  return t.steps;
}
