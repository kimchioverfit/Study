// LeetCode 3355. Zero Array Transformation I — 칸마다 "줄일 수 있는 최대 횟수"를 difference array로 구함
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Zero Array Transformation I · difference array';

export const code = [
  "class Solution {",
  "public:",
  "    bool isZeroArray(vector<int>& nums, vector<vector<int>>& queries) {",
  "        int n = nums.size();",
  "        vector<int> diff(n + 1, 0);  // difference array",
  "",
  "        // 1. 각 쿼리에서 감소 가능 횟수를 diff 배열에 기록",
  "        for (const auto& q : queries) {",
  "            int l = q[0];",
  "            int r = q[1];",
  "            diff[l] += 1;",
  "            if (r + 1 < n) diff[r + 1] -= 1;",
  "        }",
  "",
  "        // 2. prefix sum을 이용해 실제 감소 가능 횟수 계산",
  "        vector<int> dec(n, 0);",
  "        dec[0] = diff[0];",
  "        for (int i = 1; i < n; ++i) {",
  "            dec[i] = dec[i - 1] + diff[i];",
  "        }",
  "",
  "        // 3. 각 위치에서 감소 가능 횟수가 nums[i]보다 작으면 실패",
  "        for (int i = 0; i < n; ++i) {",
  "            if (nums[i] > dec[i]) return false;",
  "        }",
  "",
  "        return true;",
  "    }",
  "};",
];

const L = { diff: 5, loop: 8, plus: 11, minus: 12, dec0: 17, prefix: 19, check: 24, fail: 24, ok: 27 };

export const phases = ['초기 상태', '쿼리를 diff에 기록', 'prefix sum으로 dec', '칸마다 확인', '결과'];

export const roles = {
  compare: { label: '지금 칸 · 쿼리 구간' },
  result: { label: 'nums[i] <= dec[i] (0으로 만들 수 있음)' },
  done: { label: 'nums[i] > dec[i] (실패)' },
};

// "4, 3, 2, 1; 1-3, 0-2"
export function parseInput(text) {
  const parts = String(text).split(';');
  if (parts.length !== 2) return { ok: false, error: '"nums; l-r, l-r, …" 형식이어야 함' };
  const toks = parts[0].replace(/^\s*\[|\]\s*$/g, '').split(/[\s,]+/).filter(Boolean);
  if (toks.length < 1 || toks.length > 8) return { ok: false, error: 'nums는 1~8개여야 함' };
  const nums = [];
  for (const tok of toks) {
    if (!/^\d+$/.test(tok) || Number(tok) > 5) return { ok: false, error: `nums는 0~5 정수여야 함: "${tok}"` };
    nums.push(Number(tok));
  }
  const qs = parts[1].split(',').map((s) => s.trim()).filter(Boolean);
  if (qs.length < 1 || qs.length > 6) return { ok: false, error: '쿼리는 1~6개여야 함' };
  const queries = [];
  for (const q of qs) {
    const m = q.match(/^(\d+)\s*-\s*(\d+)$/);
    if (!m) return { ok: false, error: `쿼리는 l-r 형식이어야 함: "${q}"` };
    const l = Number(m[1]);
    const r = Number(m[2]);
    if (l > r || r >= nums.length) return { ok: false, error: `0 <= l <= r < ${nums.length}이어야 함: "${q}"` };
    queries.push([l, r]);
  }
  return { ok: true, value: { nums, queries } };
}
export const formatInput = ({ nums, queries }) => `${nums.join(', ')}; ${queries.map(([l, r]) => `${l}-${r}`).join(', ')}`;
export const inputLabel = 'nums; queries';
export const inputPlaceholder = '예: 4, 3, 2, 1; 1-3, 0-2';

export const defaultInput = { nums: [4, 3, 2, 1], queries: [[1, 3], [0, 2]] };

export const presets = [
  { label: '예시 2 (false)', value: { nums: [4, 3, 2, 1], queries: [[1, 3], [0, 2]] } },
  { label: '예시 1 (true)', value: { nums: [1, 0, 1], queries: [[0, 2]] } },
  { label: '겹치는 쿼리', value: { nums: [1, 2, 2, 1], queries: [[0, 2], [1, 3], [1, 2]] } },
  { label: '끝 칸이 모자람', value: { nums: [1, 1, 1, 2], queries: [[0, 3], [0, 1]] } },
];

export function run({ nums, queries }) {
  const t = new ArrayTrace(nums);
  const n = nums.length;
  const diff = new Array(n + 1).fill(0);
  const dec = new Array(n).fill(0);
  let decFilled = 0;
  const qRow = (hot) => ({ label: 'queries', cells: queries.map(([l, r], k) => ({ text: `[${l},${r}]`, role: k === hot ? 'compare' : k < hot ? 'result' : undefined })) });
  const diffRow = (hot = []) => ({ label: 'diff', cells: diff.slice(0, n).map((v, i) => ({ text: String(v), mark: String(i), role: hot.includes(i) ? 'compare' : undefined })) });
  const decRow = (hot, roleOf) => ({
    label: 'dec',
    cells: dec.slice(0, decFilled).map((v, i) => ({ text: String(v), role: i === hot ? 'compare' : roleOf ? roleOf(i) : undefined })),
    empty: '아직 계산 전',
  });

  t.record({ phase: 0, line: L.diff, vars: { n }, aux: [qRow(-1), diffRow(), decRow()], text: '쿼리 [l, r]마다 구간 안의 칸을 1씩 줄일 수 있음(골라서). 그래서 칸 i는 i를 덮는 쿼리 개수만큼까지 줄일 수 있음.' });

  queries.forEach(([l, r], k) => {
    diff[l] += 1;
    if (r + 1 < n) diff[r + 1] -= 1;
    const span = {};
    for (let p = l; p <= r; p++) span[p] = 'compare';
    t.record({
      phase: 1,
      line: r + 1 < n ? L.minus : L.plus,
      vars: { l, r },
      roles: span,
      range: { from: l, to: r, label: `쿼리 ${k}` },
      aux: [qRow(k), diffRow(r + 1 < n ? [l, r + 1] : [l]), decRow()],
      text: r + 1 < n ? `diff[${l}] += 1, diff[${r + 1}] -= 1. 구간 전체에 +1 하는 대신 양 끝만 표시함.` : `diff[${l}] += 1. r + 1 = ${n}은 배열 밖이라 빼지 않음.`,
    });
  });

  for (let i = 0; i < n; i++) {
    dec[i] = i === 0 ? diff[0] : dec[i - 1] + diff[i];
    decFilled = i + 1;
    t.record({
      phase: 2,
      line: i === 0 ? L.dec0 : L.prefix,
      vars: { i, [`dec[${i}]`]: dec[i] },
      pointers: { i },
      roles: { [i]: 'compare' },
      aux: [qRow(queries.length), diffRow([i]), decRow(i)],
      text: i === 0 ? `dec[0] = diff[0] = ${dec[0]}.` : `dec[${i}] = dec[${i - 1}] + diff[${i}] = ${dec[i - 1]} + ${diff[i]} = ${dec[i]}. 칸 ${i}를 덮는 쿼리가 ${dec[i]}개.`,
    });
  }

  const roles = {};
  const roleOf = (i) => roles[i];
  for (let i = 0; i < n; i++) {
    const ok = nums[i] <= dec[i];
    roles[i] = ok ? 'result' : 'done';
    t.record({
      phase: 3,
      line: L.check,
      vars: { i, [`nums[${i}]`]: nums[i], [`dec[${i}]`]: dec[i] },
      pointers: { i },
      roles: { ...roles },
      aux: [qRow(queries.length), diffRow(), decRow(i, roleOf)],
      text: ok ? `nums[${i}] = ${nums[i]} <= dec[${i}] = ${dec[i]}. 이 칸은 0으로 만들 수 있음.` : `nums[${i}] = ${nums[i]} > dec[${i}] = ${dec[i]}. 줄일 수 있는 횟수가 모자람 → return false.`,
      answer: ok ? undefined : false,
    });
    if (!ok) return t.steps;
  }

  t.record({ phase: 4, line: L.ok, roles, aux: [qRow(queries.length), diffRow(), decRow(-1, roleOf)], answer: true, text: '모든 칸에서 nums[i] <= dec[i]. return true.' });
  return t.steps;
}
