// LeetCode 122. Best Time to Buy and Sell Stock II — 오르는 날의 상승분을 모두 더함
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Best Time to Buy and Sell Stock II · 상승분 합';

export const code = [
  "class Solution {",
  "public:",
  "    int maxProfit(vector<int>& prices) {",
  "        int maxProfit = 0;",
  "        for (int i = 1; i < prices.size(); i++) {",
  "            if (prices[i] > prices[i - 1]) {",
  "                maxProfit += (prices[i] - prices[i - 1]);",
  "            }",
  "        }",
  "        return maxProfit;",
  "    }",
  "};",
];

const L = { init: 4, loop: 5, up: 6, add: 7, ret: 10 };

export const phases = ['초기 상태', '상승: 더함', '하락·보합: 건너뜀', '결과'];

export const roles = {
  target: { label: '어제 i-1', tag: 'i-1' },
  compare: { label: '오늘 i', tag: 'i' },
  result: { label: '이익을 낸 구간' },
  done: { label: '지나간 날' },
};

export const inputLimits = { minLength: 1, maxLength: 12, min: 0, max: 999 };
export const inputLabel = 'prices';

export const defaultInput = [7, 1, 5, 3, 6, 4];

export const presets = [
  { label: '기본 예시', value: [7, 1, 5, 3, 6, 4] },
  { label: '계속 상승', value: [1, 2, 3, 4, 5] },
  { label: '계속 하락', value: [7, 6, 4, 3, 1] },
  { label: '보합 포함', value: [2, 2, 5, 5, 1, 3] },
  { label: '하루뿐', value: [5] },
];

export function run(prices) {
  const t = new ArrayTrace(prices);
  let maxProfit = 0;
  const gains = [];
  const gainRow = (mark) => ({
    label: '더한 상승분',
    empty: '아직 없음',
    cells: gains.map((g, k) => ({ text: `+${g}`, role: k === mark ? 'compare' : 'result' })),
  });
  const earned = new Set(); // 상승한 날의 index (i-1, i 모두)
  const marks = (i, extra = {}) => {
    const r = {};
    for (let p = 0; p < i - 1; p++) r[p] = earned.has(p) ? 'result' : 'done';
    return { ...r, ...extra };
  };

  t.record({
    phase: 0,
    line: L.init,
    vars: { maxProfit },
    aux: [gainRow()],
    text: '하루씩 바로 앞날과 비교해서, 오른 날의 상승분만 모두 더함. 하루 안에 팔고 다시 사도 되므로 가능한 방법임.',
  });

  for (let i = 1; i < prices.length; i++) {
    const d = prices[i] - prices[i - 1];
    if (d > 0) {
      maxProfit += d;
      gains.push(d);
      earned.add(i - 1);
      earned.add(i);
      t.record({
        phase: 1,
        line: L.add,
        vars: { i, 'prices[i-1]': prices[i - 1], 'prices[i]': prices[i], maxProfit },
        pointers: { 'i-1': i - 1, i },
        roles: marks(i, { [i - 1]: 'target', [i]: 'compare' }),
        aux: [gainRow(gains.length - 1)],
        text: `${prices[i]} > ${prices[i - 1]}. 어제 사서 오늘 팔면 +${d} → maxProfit = ${maxProfit}.`,
      });
    } else {
      t.record({
        phase: 2,
        line: L.up,
        vars: { i, 'prices[i-1]': prices[i - 1], 'prices[i]': prices[i], maxProfit },
        pointers: { 'i-1': i - 1, i },
        roles: marks(i, { [i - 1]: 'target', [i]: 'compare' }),
        aux: [gainRow()],
        text:
          d === 0
            ? `${prices[i]} == ${prices[i - 1]}. 이익이 0이라 거래할 이유가 없음.`
            : `${prices[i]} < ${prices[i - 1]}. 이 하루를 들고 있으면 손해이므로 거래하지 않음.`,
      });
    }
  }

  const final = {};
  for (const p of earned) final[p] = 'result';
  t.record({
    phase: 3,
    line: L.ret,
    vars: { maxProfit },
    roles: final,
    aux: [gainRow()],
    answer: maxProfit,
    text:
      gains.length > 0
        ? `return ${maxProfit} = ${gains.map((g) => `${g}`).join(' + ')}. 이어진 상승일은 한 번에 사고판 것과 같은 이익임.`
        : 'return 0. 오른 날이 하루도 없음.',
  });
  return t.steps;
}
