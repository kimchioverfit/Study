// LeetCode 2529. Maximum Count of Positive Integer and Negative Integer — 한 번 훑으며 세기
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Maximum Count · 음수와 양수 세기';

export const code = [
  "class Solution {",
  "public:",
  "int neg_cnt = 0;",
  "int pos_cnt = 0;",
  "    int maximumCount(vector<int>& nums) {",
  "        for(int i=0; i<nums.size(); i++){",
  "            if(nums[i]<0){",
  "                neg_cnt ++;",
  "            }",
  "            else if(nums[i]>0){",
  "                pos_cnt ++;",
  "            }",
  "        }",
  "        return (pos_cnt > neg_cnt) ? pos_cnt : neg_cnt;",
  "    }",
  "};",
];

const L = { init: 4, neg: 8, zero: 6, pos: 11, ret: 14 };

export const phases = ['초기 상태', '하나씩 세기', '결과'];

export const roles = {
  pivot: { label: '지금 보는 칸' },
  compare: { label: '센 음수' },
  target: { label: '센 양수' },
  done: { label: '0 (세지 않음)' },
  result: { label: '더 많은 쪽' },
};

export function parseInput(text) {
  const tokens = String(text).trim().replace(/^\[|\]$/g, '').split(/[\s,]+/).filter(Boolean);
  if (tokens.length < 1 || tokens.length > 12) return { ok: false, error: `원소는 1~12개여야 함 (현재 ${tokens.length}개)` };
  if (tokens.some((x) => !/^-?\d+$/.test(x) || Math.abs(+x) > 2000)) return { ok: false, error: '값은 -2000~2000 범위의 정수여야 함' };
  const value = tokens.map(Number);
  if (value.some((x, k) => k > 0 && value[k - 1] > x)) return { ok: false, error: '오름차순(같은 값 허용)이어야 함' };
  return { ok: true, value };
}
export const inputLabel = 'nums (오름차순)';

export const defaultInput = [-3, -2, -1, 0, 0, 1, 2];

export const presets = [
  { label: '예시 1', value: [-2, -1, -1, 1, 2, 3] },
  { label: '예시 2 (0 포함)', value: [-3, -2, -1, 0, 0, 1, 2] },
  { label: '예시 3', value: [5, 20, 66, 1314] },
  { label: '모두 0', value: [0, 0, 0] },
];

export function run(nums) {
  const t = new ArrayTrace(nums);
  let neg = 0;
  let pos = 0;
  const kind = (x) => (x < 0 ? 'compare' : x > 0 ? 'target' : 'done');
  t.record({ phase: 0, line: L.init, vars: { neg_cnt: neg, pos_cnt: pos }, text: 'neg_cnt = 0, pos_cnt = 0.' });
  nums.forEach((x, i) => {
    if (x < 0) neg++;
    else if (x > 0) pos++;
    t.record({
      phase: 1,
      line: x < 0 ? L.neg : x > 0 ? L.pos : L.zero,
      vars: { i, neg_cnt: neg, pos_cnt: pos },
      pointers: { i },
      roles: { ...Object.fromEntries(nums.slice(0, i).map((y, p) => [p, kind(y)])), [i]: 'pivot' },
      text: x < 0 ? `${x} < 0. neg_cnt = ${neg}.` : x > 0 ? `${x} > 0. pos_cnt = ${pos}.` : '0은 음수도 양수도 아니므로 세지 않음.',
    });
  });
  const posWins = pos > neg;
  const answer = posWins ? pos : neg;
  t.record({
    phase: 2,
    line: L.ret,
    vars: { neg_cnt: neg, pos_cnt: pos },
    roles: Object.fromEntries(nums.map((x, p) => [p, (posWins ? x > 0 : x < 0) ? 'result' : 'done'])),
    answer,
    text: `양수 ${pos}개, 음수 ${neg}개. return ${answer}.`,
  });
  return t.steps;
}
