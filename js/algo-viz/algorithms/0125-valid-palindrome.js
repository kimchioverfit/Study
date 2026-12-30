// LeetCode 125. Valid Palindrome — 글자·숫자만 남긴 뒤 양 끝에서 비교
// code는 글의 Two pointer 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Valid Palindrome · 거르기 + two pointer';

export const code = [
  "class Solution {",
  "public:",
  "    bool isPalindrome(string s) {",
  "        string filtered = \"\";",
  "",
  "        // Step 1: Filter out non-alphanumeric characters and convert to lowercase",
  "        for (char c : s) {",
  "            if (isalnum(c)) {",
  "                filtered += tolower(c);",
  "            }",
  "        }",
  "",
  "        // Step 2: Use two-pointer approach to check for palindrome",
  "        int left = 0, right = filtered.size() - 1;",
  "        while (left < right) {",
  "            if (filtered[left] != filtered[right]) {",
  "                return false;",
  "            }",
  "            left++;",
  "            right--;",
  "        }",
  "",
  "        return true;",
  "    }",
  "};",
];

const L = { init: 4, add: 9, setup: 14, neq: 16, retFalse: 17, right: 20, retTrue: 23 };

export const phases = ['초기 상태', '거르기 · 소문자', '양 끝 비교', '결과'];

export const roles = {
  compare: { label: '비교 중인 left, right' },
  pivot: { label: '방금 추가한 글자' },
  target: { label: '서로 다른 글자' },
  done: { label: '버린 문자 · 아직 빈 칸' },
  result: { label: '같다고 확인한 글자' },
};

export const compact = true;

const isalnum = (c) => /[A-Za-z0-9]/.test(c);

export function parseInput(text) {
  const raw = String(text).trim();
  const s = raw.length >= 2 && raw.startsWith('"') && raw.endsWith('"') ? raw.slice(1, -1) : raw;
  if (s.length < 1 || s.length > 30) return { ok: false, error: `문자열은 1~30글자여야 함 (현재 ${s.length}). 공백만 넣으려면 " " 처럼 따옴표로 감쌈` };
  if (!/^[\x20-\x7e]*$/.test(s)) return { ok: false, error: '영문자, 숫자, 기호, 공백만 쓸 수 있음' };
  if (s.split('').filter(isalnum).length > 24) return { ok: false, error: '영문자와 숫자는 합쳐서 24개 이하여야 함' };
  return { ok: true, value: s };
}
export const formatInput = (s) => `"${s}"`;
export const inputLabel = 's';
export const inputPlaceholder = '예: "race a car"';

export const defaultInput = 'A man, a plan, a canal: Panama';

export const presets = [
  { label: '예시 1', value: 'A man, a plan, a canal: Panama' },
  { label: '예시 2 (false)', value: 'race a car' },
  { label: '공백만', value: ' ' },
  { label: '숫자 · 글자', value: '0P' },
  { label: '짝수 길이', value: 'No on' },
];

export function run(s) {
  const clean = s.split('').filter(isalnum).join('').toLowerCase();
  const t = new ArrayTrace(clean.split('').map(() => '·'));
  let len = 0; // 지금까지 만든 filtered의 길이
  const sRow = (from = 0, to = 0) => ({
    label: 's',
    cells: s.split('').map((c, k) => ({
      text: c === ' ' ? '␣' : c,
      role: k >= from && k < to ? (isalnum(c) ? 'pivot' : 'done') : k < from && !isalnum(c) ? 'done' : undefined,
    })),
  });
  const blanks = () => Object.fromEntries(t.values.map((_, k) => [k, 'done']).filter(([k]) => k >= len));

  t.record({ phase: 0, line: L.init, roles: blanks(), aux: [sRow()], text: 'filtered = "". s에서 영문자와 숫자만 소문자로 바꿔 차례로 붙임.' });

  // 같은 종류(글자·숫자 / 그 밖)가 이어지는 덩어리를 한 단계로 묶어서 보여 줌
  for (let from = 0; from < s.length; ) {
    const ok = isalnum(s[from]);
    let to = from;
    while (to < s.length && isalnum(s[to]) === ok) to++;
    const part = s.slice(from, to);
    const start = len;
    if (ok) for (const c of part) t.set(len++, c.toLowerCase());
    const roles = blanks();
    for (let k = start; k < len; k++) roles[k] = 'pivot';
    t.record({
      phase: 1,
      line: ok ? L.add : L.add - 1,
      vars: { 'filtered.size()': len },
      roles,
      aux: [sRow(from, to)],
      text: ok ? `"${part}" → "${part.toLowerCase()}"를 filtered 뒤에 붙임.` : `"${part}"는 isalnum이 거짓이라 버림.`,
    });
    from = to;
  }

  let left = 0;
  let right = len - 1;
  const matched = () => Object.fromEntries(t.values.map((_, k) => [k, 'result']).filter(([k]) => k < left || k > right));
  t.record({
    phase: 2,
    line: L.setup,
    vars: { left, right },
    pointers: len ? { left, right } : {},
    aux: [sRow(s.length)],
    text: len ? `filtered = "${clean}". left = 0, right = ${right}에서 시작함.` : 'filtered가 비어 있음. right = -1이라 while을 돌지 않음.',
  });

  while (left < right) {
    const a = clean[left];
    const b = clean[right];
    if (a !== b) {
      t.record({
        phase: 3,
        line: L.retFalse,
        vars: { left, right },
        pointers: { left, right },
        roles: { ...matched(), [left]: 'target', [right]: 'target' },
        aux: [sRow(s.length)],
        answer: false,
        text: `'${a}' != '${b}'. 한 쌍이라도 다르면 팰린드롬이 아니므로 바로 return false.`,
      });
      return t.steps;
    }
    t.record({
      phase: 2,
      line: L.right,
      vars: { left, right },
      pointers: { left, right },
      roles: { ...matched(), [left]: 'compare', [right]: 'compare' },
      aux: [sRow(s.length)],
      text: `'${a}' == '${b}'. 양쪽을 안으로 한 칸씩 옮김.`,
    });
    left++;
    right--;
  }

  t.record({
    phase: 3,
    line: L.retTrue,
    vars: { left, right },
    roles: Object.fromEntries(t.values.map((_, k) => [k, 'result'])),
    aux: [sRow(s.length)],
    answer: true,
    text: len ? `left ${left} >= right ${right}. 다른 쌍이 없었으므로 return true.` : '빈 문자열은 앞뒤가 같다고 보므로 return true.',
  });
  return t.steps;
}
