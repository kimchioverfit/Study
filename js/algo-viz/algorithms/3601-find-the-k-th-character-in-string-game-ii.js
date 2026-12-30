// LeetCode 3601(실제 번호 3307). Find the K-th Character in String Game II — k를 앞 절반으로 접어 가며 type 1 연산 수를 셈
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.
// 위 배열은 operations, 아래 word 줄은 모든 연산 뒤의 word (길이 16 이하일 때만).

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'K-th Character Game II · 절반으로 접기';

export const code = [
  "    class Solution {",
  "    public:",
  "        // 안전한 log2 계산기",
  "        int safe_log2(unsigned long long k) {",
  "            int t = 0;",
  "            while ((1ULL << (t + 1)) <= k) t++;",
  "            return t;",
  "        }",
  "",
  "        // operations 기반 트리 경로 shift 계산",
  "        char kthCharacter(unsigned long long k, const vector<int>& operations) {",
  "            vector<int> path_indices;",
  "",
  "            // 트리 경로 추적",
  "            while (k != 1) {",
  "                int t = safe_log2(k);",
  "                if ((1ULL << t) == k) t--;",
  "                k -= (1ULL << t);",
  "                path_indices.push_back(t);",
  "            }",
  "",
  "            // 해당 경로에서 type 1만 카운트",
  "            int shift = 0;",
  "            for (int idx : path_indices) {",
  "                if (idx < operations.size() && operations[idx] == 1) {",
  "                    shift++;",
  "                }",
  "            }",
  "",
  "            return (char)('a' + (shift % 26));",
  "        }",
  "",
  "        // 순수 트리 기반 빠른 버전",
  "        char kthCharacter(int k) {",
  "            int shift = 0;",
  "            while (k != 1) {",
  "                int t = __lg(k);",
  "                if ((1 << t) == k) t--;",
  "                k -= (1 << t);",
  "                shift++;",
  "            }",
  "            return 'a' + shift;",
  "        }",
  "    };",
];

const L = { loop: 15, log: 16, pow: 17, sub: 18, push: 19, shift0: 23, scan: 24, inc: 26, ret: 30 };

export const phases = ['초기 상태', 'k 접기', 'type 1 세기', '결과'];

export const roles = {
  compare: { label: 'k를 만든 연산 t' },
  pivot: { label: 'type 1 (글자 +1)' },
  done: { label: 'type 0 (그대로 복사)' },
  target: { label: '지금 k 위치' },
  result: { label: '정답 글자' },
};

const FIELDS = [
  { name: 'k', label: 'k', type: 'int', min: 1, max: 64 },
  { name: 'operations', label: 'operations', type: 'ints', minLength: 1, maxLength: 6, min: 0, max: 1 },
];
export function parseInput(text) {
  const r = parseFields(text, FIELDS);
  if (!r.ok) return r;
  const len = 2 ** r.value.operations.length;
  if (r.value.k > len) return { ok: false, error: `연산 뒤 word 길이는 ${len}이므로 k는 1~${len}이어야 함` };
  return r;
}
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'k; operations';
export const inputPlaceholder = '예: 10; 0, 1, 0, 1';

export const defaultInput = { k: 10, operations: [0, 1, 0, 1] };

export const presets = [
  { label: '예시 2', value: { k: 10, operations: [0, 1, 0, 1] } },
  { label: '예시 1', value: { k: 5, operations: [0, 0, 0] } },
  { label: '모두 type 1', value: { k: 16, operations: [1, 1, 1, 1] } },
  { label: 'k = 1', value: { k: 1, operations: [1, 0] } },
  { label: '긴 word', value: { k: 45, operations: [1, 0, 1, 1, 0, 1] } },
];

function buildWord(ops) {
  let w = [0];
  for (const op of ops) w = w.concat(w.map((c) => (c + op) % 26));
  return w.map((c) => String.fromCharCode(97 + c));
}

export function run({ k, operations }) {
  const t = new ArrayTrace(operations);
  const word = operations.length <= 4 ? buildWord(operations) : null;
  const typeRoles = () => Object.fromEntries(operations.map((op, i) => [i, op ? 'pivot' : 'done']));
  const wordRow = (pos, role = 'target') =>
    word ? [{ label: 'word', cells: word.map((c, i) => ({ text: c, role: i === pos - 1 ? role : undefined })) }] : [];
  const path = [];
  const pathRow = (hot) => ({ label: 'path', cells: path.map((v, i) => ({ text: String(v), role: i === hot ? 'compare' : undefined })), empty: '비어 있음' });

  t.record({
    phase: 0,
    line: L.loop,
    vars: { k },
    roles: typeRoles(),
    aux: [...wordRow(k), pathRow()],
    text: `연산 t는 길이 2^t인 word 뒤에 (복사본 또는 +1 한 복사본)을 붙여 길이를 2^(t+1)로 만듦. k가 뒤쪽 절반에 있으면 앞쪽의 k - 2^t번째 글자에서 온 것임.`,
  });

  while (k !== 1) {
    let tt = 0;
    while (2 ** (tt + 1) <= k) tt++;
    const exact = 2 ** tt === k;
    if (exact) tt--;
    const before = k;
    k -= 2 ** tt;
    path.push(tt);
    t.record({
      phase: 1,
      line: L.push,
      vars: { k: before, t: tt, '2^t': 2 ** tt, 'new k': k },
      pointers: { t: tt },
      roles: { ...typeRoles(), [tt]: 'compare' },
      aux: [...wordRow(k), pathRow(path.length - 1)],
      text:
        `${before}는 (2^${tt}, 2^${tt + 1}] = (${2 ** tt}, ${2 ** (tt + 1)}] 범위라 연산 ${tt}가 붙인 뒤쪽 절반에 있음` +
        (exact ? ` (${before}가 정확히 2^${tt + 1}이라 t를 하나 줄임)` : '') +
        `. k = ${before} - ${2 ** tt} = ${k}.`,
    });
  }

  let shift = 0;
  path.forEach((idx, p) => {
    const one = operations[idx] === 1;
    if (one) shift++;
    t.record({
      phase: 2,
      line: one ? L.inc : L.scan,
      vars: { idx, [`operations[${idx}]`]: operations[idx], shift },
      pointers: { t: idx },
      roles: { ...typeRoles(), [idx]: 'compare' },
      aux: [...wordRow(1), pathRow(p)],
      text: one ? `연산 ${idx}는 type 1이라 그 절반을 지날 때 글자가 1 커짐. shift = ${shift}.` : `연산 ${idx}는 type 0이라 글자가 그대로임.`,
    });
  });

  const ch = String.fromCharCode(97 + (shift % 26));
  t.record({
    phase: 3,
    line: L.ret,
    vars: { shift },
    roles: typeRoles(),
    aux: [...wordRow(defaultK(path), 'result'), pathRow()],
    answer: ch,
    text: `처음 글자 'a'에서 ${shift}번 커졌으므로 'a' + ${shift} % 26 = '${ch}'.`,
  });
  return t.steps;
}

// 마지막 장면에서 원래 k 위치를 다시 표시하기 위해 path로 k를 되살림
function defaultK(path) {
  return path.reduce((k, tt) => k + 2 ** tt, 1);
}
