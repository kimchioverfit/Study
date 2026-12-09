// LeetCode 3618(실제 번호 3333). Find the Original Typed String II — 전체 조합 수 - 길이 < k인 조합 수 (DP)
// code는 글의 Solution(DP) 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Original Typed String II · 전체 - 짧은 것 (DP)';

export const code = [
  "class Solution {",
  "public:",
  "    int possibleStringCount(string word, int k) {",
  "        constexpr int MOD = 1e9 + 7;",
  "",
  "        // 1. Run-length encoding (연속 문자 길이 벡터)",
  "        vector<int> runs;",
  "        int n = word.size();",
  "        for (int i = 0; i < n;) {",
  "            int j = i;",
  "            while (j < n && word[j] == word[i]) ++j;",
  "            runs.push_back(j - i);",
  "            i = j;",
  "        }",
  "",
  "        // 2. 전체 조합 수 계산: 곱(l1 * l2 * ...)",
  "        long long total = 1;",
  "        for (int len : runs) {",
  "            total = (total * len) % MOD;",
  "        }",
  "",
  "        // 3. 길이 < k 인 조합 수 계산 (DP)",
  "        vector<long long> dp(k, 0);",
  "        dp[0] = 1; // 길이 0",
  "",
  "        for (int len : runs) {",
  "            vector<long long> new_dp(k, 0);",
  "            long long window_sum = 0;",
  "",
  "            for (int i = 0; i < k; ++i) {",
  "                if (i - 1 >= 0)",
  "                    window_sum = (window_sum + dp[i - 1]) % MOD;",
  "                if (i - len - 1 >= 0)",
  "                    window_sum = (window_sum - dp[i - len - 1] + MOD) % MOD;",
  "                new_dp[i] = window_sum;",
  "            }",
  "",
  "            dp = move(new_dp);",
  "        }",
  "",
  "        // 4. 길이 < k 인 조합 수 합산",
  "        long long short_sum = 0;",
  "        for (int i = 0; i < k; ++i) {",
  "            short_sum = (short_sum + dp[i]) % MOD;",
  "        }",
  "",
  "        // 5. 길이 ≥ k 인 조합 수 = 전체 - 길이<k",
  "        long long result = (total - short_sum + MOD) % MOD;",
  "        return (int)result;",
  "    }",
  "};",
];

const L = { push: 12, total: 19, dp0: 24, runLoop: 26, window: 35, move: 38, short: 44, result: 48, ret: 49 };

export const phases = ['run-length', '전체 조합 수', '길이 < k DP', '결과'];

export const roles = {
  compare: { label: '지금 run' },
  done: { label: '처리한 run' },
};

const MOD = 1e9 + 7;
const FIELDS = [
  { name: 'word', label: 'word', type: 'str', minLength: 1, maxLength: 12, pattern: /^[a-z]+$/, patternError: '영어 소문자만 쓸 수 있음' },
  { name: 'k', label: 'k', type: 'int', min: 1, max: 12 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'word; k';
export const inputPlaceholder = '예: aabbccdd; 7';

export const defaultInput = { word: 'aabbccdd', k: 7 };

export const presets = [
  { label: '예시 1', value: { word: 'aabbccdd', k: 7 } },
  { label: '예시 2', value: { word: 'aabbccdd', k: 8 } },
  { label: '예시 3', value: { word: 'aaabbb', k: 3 } },
  { label: 'k가 작음', value: { word: 'aaab', k: 1 } },
];

export function run({ word, k }) {
  const w = word.split('');
  const t = new ArrayTrace(w);
  const n = w.length;
  const runs = [];
  const starts = [];
  const runRow = (hot) => ({ label: 'runs', cells: runs.map((v, i) => ({ text: String(v), role: i === hot ? 'compare' : undefined })) });
  const span = (r, role) => {
    const o = {};
    for (let p = starts[r]; p < starts[r] + runs[r]; p++) o[p] = role;
    return o;
  };

  for (let i = 0; i < n; ) {
    let j = i;
    while (j < n && w[j] === w[i]) ++j;
    runs.push(j - i);
    starts.push(i);
    t.record({
      phase: 0,
      line: L.push,
      vars: { i, j, len: j - i },
      roles: span(runs.length - 1, 'compare'),
      range: { from: i, to: j - 1, label: `'${w[i]}'×${j - i}` },
      aux: [runRow(runs.length - 1)],
      text: `'${w[i]}'가 ${j - i}번 연속 → runs에 ${j - i}. 원래는 이 글자를 1~${j - i}번 쳤을 수 있음.`,
    });
    i = j;
  }

  let total = 1;
  for (const len of runs) total = (total * len) % MOD;
  t.record({
    phase: 1,
    line: L.total,
    vars: { total },
    aux: [runRow()],
    text: `run마다 독립적으로 1~len개를 고르므로 전체 = ${runs.join(' × ')} = ${total}. 여기서 길이가 k = ${k} 미만인 것을 뺌.`,
  });

  let dp = new Array(k).fill(0);
  dp[0] = 1;
  const dpRow = (label, arr) => ({ label, cells: arr.map((v, i) => ({ text: String(v), mark: String(i) })) });
  t.record({ phase: 2, line: L.dp0, vars: { k }, aux: [runRow(), dpRow('dp', dp)], text: 'dp[i] = 지금까지의 run으로 만든 길이 i인 경우의 수 (i < k만). 처음엔 길이 0이 1가지.' });

  runs.forEach((len, r) => {
    const nd = new Array(k).fill(0);
    let windowSum = 0;
    for (let i = 0; i < k; ++i) {
      if (i - 1 >= 0) windowSum = (windowSum + dp[i - 1]) % MOD;
      if (i - len - 1 >= 0) windowSum = (windowSum - dp[i - len - 1] + MOD) % MOD;
      nd[i] = windowSum;
    }
    const prev = dp;
    dp = nd;
    const done = {};
    for (let q = 0; q < r; q++) Object.assign(done, span(q, 'done'));
    t.record({
      phase: 2,
      line: L.move,
      vars: { run: r, len },
      roles: { ...done, ...span(r, 'compare') },
      aux: [runRow(r), dpRow('이전 dp', prev), dpRow('dp', dp)],
      text: `run ${r}(길이 ${len})에서 1~${len}개를 고름: new_dp[i] = dp[i-1] + … + dp[i-${len}]. 창 합(window_sum)으로 칸마다 O(1).`,
    });
  });

  let shortSum = 0;
  for (let i = 0; i < k; ++i) shortSum = (shortSum + dp[i]) % MOD;
  t.record({ phase: 3, line: L.short, vars: { total, short_sum: shortSum }, aux: [runRow(), dpRow('dp', dp)], text: `길이 < ${k}인 경우의 수 = dp 합 = ${shortSum}.` });
  const result = (total - shortSum + MOD) % MOD;
  t.record({ phase: 3, line: L.ret, vars: { total, short_sum: shortSum, result }, aux: [runRow()], answer: result, text: `return ${total} - ${shortSum} = ${result}.` });
  return t.steps;
}
