// LeetCode 121. Best Time to Buy and Sell Stock — Solution3 (지금까지의 최저가 buy만 기억)
// code는 글의 Solution3 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Best Time to Buy and Sell Stock · 최저가 기억';

export const code = [
  "class Solution {",
  "public:",
  "    int maxProfit(std::vector<int>& prices) {",
  "        int buy = prices[0];",
  "        int profit = 0;",
  "        for (int i = 1; i < prices.size(); i++) {",
  "            if (prices[i] < buy) {",
  "                buy = prices[i];",
  "            } else if (prices[i] - buy > profit) {",
  "                profit = prices[i] - buy;",
  "            }",
  "        }",
  "        return profit;",
  "    }",
  "};",
];

const L = { buy: 4, profit: 5, loop: 6, lower: 7, setBuy: 8, check: 9, setProfit: 10, ret: 13 };

export const phases = ['초기 상태', '더 싼 날', '이익 갱신', '변화 없음', '결과'];

export const roles = {
  pivot: { label: 'buy: 지금까지 최저가', tag: 'buy' },
  compare: { label: '오늘 i (팔아 볼 날)', tag: 'i' },
  target: { label: '최고 이익의 매수·매도일' },
  done: { label: '지나간 날' },
  result: { label: '정답 매수·매도일' },
};

export const inputLimits = { minLength: 1, maxLength: 12, min: 0, max: 999 };
export const inputLabel = 'prices';

export const defaultInput = [7, 1, 5, 3, 6, 4];

export const presets = [
  { label: '기본 예시', value: [7, 1, 5, 3, 6, 4] },
  { label: '계속 하락', value: [7, 6, 4, 3, 1] },
  { label: '최저가가 늦게 옴', value: [3, 8, 2, 5, 1, 4] },
  { label: '계속 상승', value: [1, 2, 3, 4, 5] },
  { label: '하루뿐', value: [5] },
];

export function run(prices) {
  const t = new ArrayTrace(prices);
  let buy = prices[0];
  let buyAt = 0;
  let profit = 0;
  let best = null; // [매수일, 매도일]
  const marks = (i, extra = {}) => {
    const r = {};
    for (let p = 0; p < i; p++) r[p] = 'done';
    if (best) {
      r[best[0]] = 'target';
      r[best[1]] = 'target';
    }
    r[buyAt] = 'pivot';
    return { ...r, ...extra };
  };

  t.record({
    phase: 0,
    line: L.profit,
    vars: { buy, profit },
    pointers: { buy: 0 },
    roles: { 0: 'pivot' },
    text: `첫날 가격 ${buy}을 일단 매수가로 둠. 아직 팔 날이 없으므로 profit = 0.`,
  });

  for (let i = 1; i < prices.length; i++) {
    const p = prices[i];
    if (p < buy) {
      const old = buy;
      buy = p;
      buyAt = i;
      t.record({
        phase: 1,
        line: L.setBuy,
        vars: { i, 'prices[i]': p, buy, profit },
        pointers: { buy: buyAt },
        roles: marks(i),
        text: `${p} < ${old}. 더 싼 날을 찾았으므로 buy = ${p}. 앞으로의 매도는 이날 사는 것이 항상 유리함.`,
      });
    } else if (p - buy > profit) {
      profit = p - buy;
      best = [buyAt, i];
      t.record({
        phase: 2,
        line: L.setProfit,
        vars: { i, 'prices[i]': p, buy, profit },
        pointers: { buy: buyAt, i },
        roles: marks(i, { [i]: 'compare' }),
        range: { from: buyAt, to: i, label: `+${profit}` },
        text: `오늘 팔면 ${p} - ${buy} = ${profit}. 지금까지 최고 이익이라 profit = ${profit}.`,
      });
    } else {
      t.record({
        phase: 3,
        line: L.check,
        vars: { i, 'prices[i]': p, buy, profit },
        pointers: { buy: buyAt, i },
        roles: marks(i, { [i]: 'compare' }),
        text: `오늘 팔면 ${p} - ${buy} = ${p - buy}. profit = ${profit}보다 크지 않아 그대로 둠.`,
      });
    }
  }

  t.record({
    phase: 4,
    line: L.ret,
    vars: { profit },
    roles: best ? { [best[0]]: 'result', [best[1]]: 'result' } : {},
    range: best ? { from: best[0], to: best[1], label: `+${profit}` } : null,
    answer: profit,
    text: best
      ? `return ${profit}. day ${best[0]}에 ${prices[best[0]]}로 사서 day ${best[1]}에 ${prices[best[1]]}로 파는 것이 최선임.`
      : 'return 0. 어느 날 사도 그 뒤에 더 비싸게 팔 수 없으므로 거래하지 않음.',
  });
  return t.steps;
}
