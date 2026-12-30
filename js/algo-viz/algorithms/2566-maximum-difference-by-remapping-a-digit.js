// LeetCode 2566. Maximum Difference by Remapping a Digit — 최대는 처음 나오는 9 아닌 숫자를 9로, 최소는 첫 숫자를 0으로
// 원래 글의 Solution 칸이 비어 있어서 글에 새로 쓴 코드를 실행함. code는 그 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Remapping a Digit · 9로 올리고 0으로 내리기';

export const code = [
  'class Solution {',
  'public:',
  '    int minMaxDifference(int num) {',
  '        string s = to_string(num);',
  '        string hi = s, lo = s;',
  '',
  "        size_t p = s.find_first_not_of('9');",
  '        if (p != string::npos) {',
  '            char d = s[p];',
  "            for (char& c : hi) if (c == d) c = '9';",
  '        }',
  '',
  '        char d = s[0];',
  "        for (char& c : lo) if (c == d) c = '0';",
  '',
  '        return stoi(hi) - stoi(lo);',
  '    }',
  '};',
];

const L = { s: 4, copy: 5, find: 7, hi: 10, lo: 14, ret: 16 };

export const phases = ['초기 상태', '최댓값 만들기', '최솟값 만들기', '결과'];

export const roles = {
  pivot: { label: '바꿀 숫자 d' },
  target: { label: '9로 바뀐 자리' },
  done: { label: '0으로 바뀐 자리' },
};

export function parseInput(text) {
  const s = String(text).trim();
  if (!/^[1-9]\d{0,7}$/.test(s) && s !== '100000000') return { ok: false, error: '1 ~ 100000000 사이 정수여야 함' };
  return { ok: true, value: Number(s) };
}
export const formatInput = (value) => String(value);
export const inputLabel = 'num';
export const inputPlaceholder = '예: 11891';

export const defaultInput = 11891;

export const presets = [
  { label: '예시 1', value: 11891 },
  { label: '예시 2', value: 90 },
  { label: '앞이 9', value: 9929 },
  { label: '모두 9', value: 999 },
  { label: '한 자리', value: 5 },
];

export function run(num) {
  const s = String(num).split('');
  const t = new ArrayTrace(s);
  const n = s.length;
  const row = (label, arr, role, d) => ({ label, cells: arr.map((c, i) => ({ text: c, role: s[i] === d ? role : undefined })) });

  t.record({ phase: 0, line: L.copy, vars: { num }, text: `s = "${s.join('')}". 한 숫자를 고르면 그 숫자가 나오는 모든 자리가 함께 바뀜.` });

  const p = s.findIndex((c) => c !== '9');
  let hi = s.slice();
  if (p === -1) {
    t.record({
      phase: 1,
      line: L.find,
      vars: { p: 'npos' },
      aux: [{ label: 'hi', cells: hi.map((c) => ({ text: c })) }],
      text: '모든 자리가 이미 9라 hi = s. 더 키울 수 없음.',
    });
  } else {
    const d = s[p];
    const marks = {};
    s.forEach((c, i) => c === d && (marks[i] = 'pivot'));
    t.record({
      phase: 1,
      line: L.find,
      vars: { p, d },
      pointers: { p },
      roles: marks,
      aux: [{ label: 'hi', cells: hi.map((c) => ({ text: c })) }],
      text: `앞에서부터 처음 나오는 9가 아닌 숫자는 s[${p}] = ${d}. 가장 높은 자리를 키워야 수가 가장 커짐.`,
    });
    hi = hi.map((c) => (c === d ? '9' : c));
    t.record({
      phase: 1,
      line: L.hi,
      vars: { d, hi: hi.join('') },
      roles: marks,
      aux: [row('hi', hi, 'target', d)],
      text: `${d}를 모두 9로 → hi = ${hi.join('')}.`,
    });
  }

  const d0 = s[0];
  const lo = s.map((c) => (c === d0 ? '0' : c));
  const m0 = {};
  s.forEach((c, i) => c === d0 && (m0[i] = 'pivot'));
  t.record({
    phase: 2,
    line: L.lo,
    vars: { d: d0, lo: lo.join('') },
    roles: m0,
    aux: [{ label: 'hi', cells: hi.map((c) => ({ text: c })) }, row('lo', lo, 'done', d0)],
    text: `첫 숫자 ${d0}를 모두 0으로 → lo = ${lo.join('')} (= ${Number(lo.join(''))}). 앞자리 0이 허용되므로 첫 자리를 0으로 만드는 것이 가장 작음.`,
  });

  const ans = Number(hi.join('')) - Number(lo.join(''));
  t.record({
    phase: 3,
    line: L.ret,
    vars: { hi: Number(hi.join('')), lo: Number(lo.join('')) },
    aux: [{ label: 'hi', cells: hi.map((c) => ({ text: c })) }, { label: 'lo', cells: lo.map((c) => ({ text: c })) }],
    answer: ans,
    text: `return ${Number(hi.join(''))} - ${Number(lo.join(''))} = ${ans}.`,
  });
  return t.steps;
}
