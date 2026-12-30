// LeetCode 135. Candy — Solution: 오르막(up) · 내리막(down) · 꼭대기(peak) 길이로 한 번에 셈
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함 (줄 끝 공백 포함).

import { ArrayTrace } from '../trace.js';

export const title = 'Candy · up / down / peak 한 번 훑기';

export const code = [
  "class Solution {",
  "public:",
  "    int candy(std::vector<int>& ratings) {",
  "        int n = ratings.size();",
  "        if (n == 1) return 1;",
  "",
  "        int totalCandy = 1; // 첫 번째 학생 기본 사탕 1개",
  "        int up = 0, down = 0, peak = 0; // 증가, 감소, 최대값 유지",
  "",
  "        for (int i = 1; i < n; i++) {",
  "            if (ratings[i] > ratings[i - 1]) { // 증가하는 a경우",
  "                up++;",
  "                peak = up;",
  "                down = 0;",
  "                totalCandy += up + 1; // 이전 값보다 1 더해줌",
  "            } ",
  "            else if (ratings[i] < ratings[i - 1]) { // 감소하는 경우",
  "                down++;",
  "                up = 0;",
  "                totalCandy += down;",
  "                if (down > peak) totalCandy += 1; // peak보다 크면 보정",
  "            } ",
  "            else { // 같은 값이면 초기화",
  "                up = 0;",
  "                down = 0;",
  "                peak = 0;",
  "                totalCandy += 1;",
  "            }",
  "        }",
  "",
  "        return totalCandy;",
  "    }",
  "};",
];

const L = { one: 5, init: 7, vars: 8, inc: 15, dec: 20, fix: 21, same: 27, ret: 31 };

export const phases = ['초기 상태', '오르막', '내리막', '같음', '결과'];

export const roles = {
  compare: { label: '지금 아이 i', tag: 'i' },
  target: { label: '앞 아이 i-1' },
  pivot: { label: '오르막의 꼭대기 (peak)' },
  done: { label: '지나간 아이' },
  result: { label: '실제 배분' },
};

export const inputLimits = { minLength: 1, maxLength: 10, min: 0, max: 9 };
export const inputLabel = 'ratings';

export const defaultInput = [1, 3, 4, 5, 2, 1];

export const presets = [
  { label: '산 모양', value: [1, 3, 4, 5, 2, 1] },
  { label: '예시 1', value: [1, 0, 2] },
  { label: '예시 2 (같음)', value: [1, 2, 2] },
  { label: '내리막이 더 김', value: [1, 2, 5, 4, 3, 2, 1] },
  { label: '아이 한 명', value: [4] },
];

// 실제로 아이마다 몇 개씩 받는지: 왼쪽 → 오른쪽, 오른쪽 → 왼쪽 두 번 훑기
export function distribute(r) {
  const c = r.map(() => 1);
  for (let i = 1; i < r.length; i++) if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
  for (let i = r.length - 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
  return c;
}

export function run(ratings) {
  const t = new ArrayTrace(ratings);
  const n = ratings.length;
  const added = [];
  const addRow = (mark) => ({
    label: '이번에 더한 사탕',
    cells: added.map((x, k) => ({ text: `+${x}`, role: k === mark ? 'compare' : undefined })),
  });

  if (n === 1) {
    t.record({
      phase: 4,
      line: L.one,
      roles: { 0: 'result' },
      aux: [{ label: '실제 배분', cells: [{ text: '1', role: 'result' }] }],
      answer: 1,
      text: '아이가 한 명이면 사탕 1개면 됨. return 1.',
    });
    return t.steps;
  }

  let total = 1;
  let up = 0;
  let down = 0;
  let peak = 0;
  let peakAt = 0;
  added.push(1);
  t.record({
    phase: 0,
    line: L.vars,
    vars: { totalCandy: total, up, down, peak },
    pointers: { i: 0 },
    roles: { 0: 'compare' },
    aux: [addRow(0)],
    text: '첫 아이는 일단 1개. up = 오르막 길이, down = 내리막 길이, peak = 직전 오르막의 꼭대기 높이(꼭대기 아이가 1개보다 더 받은 수).',
  });

  for (let i = 1; i < n; i++) {
    const seen = {};
    for (let p = 0; p < i - 1; p++) seen[p] = 'done';
    if (peak > 0 && peakAt < i - 1) seen[peakAt] = 'pivot';
    let phase;
    let line;
    let text;
    let add;
    if (ratings[i] > ratings[i - 1]) {
      up++;
      peak = up;
      peakAt = i;
      down = 0;
      add = up + 1;
      total += add;
      phase = 1;
      line = L.inc;
      text = `${ratings[i]} > ${ratings[i - 1]}. 오르막 ${up}칸째라 앞 아이보다 1개 많은 ${up + 1}개를 줌. peak = ${peak}.`;
    } else if (ratings[i] < ratings[i - 1]) {
      down++;
      up = 0;
      add = down;
      total += down;
      phase = 2;
      line = L.dec;
      text = `${ratings[i]} < ${ratings[i - 1]}. 내리막 ${down}칸째. 지금 아이를 1개로 두고, 내리막의 앞 아이들을 1개씩 올려 주는 셈이라 +${down}.`;
      if (down > peak) {
        total += 1;
        add += 1;
        line = L.fix;
        text += ` down = ${down} > peak = ${peak}라서 꼭대기 아이도 내리막보다 많아지도록 +1 보정.`;
      }
    } else {
      up = 0;
      down = 0;
      peak = 0;
      add = 1;
      total += 1;
      phase = 3;
      line = L.same;
      text = `${ratings[i]} == ${ratings[i - 1]}. 같은 점수끼리는 제한이 없으므로 1개부터 새로 시작. up = down = peak = 0.`;
    }
    added.push(add);
    t.record({
      phase,
      line,
      vars: { i, totalCandy: total, up, down, peak },
      pointers: { i },
      roles: { ...seen, [i - 1]: 'target', [i]: 'compare' },
      aux: [addRow(i)],
      text,
    });
  }

  const real = distribute(ratings);
  t.record({
    phase: 4,
    line: L.ret,
    vars: { totalCandy: total },
    roles: Object.fromEntries(ratings.map((_, k) => [k, 'result'])),
    aux: [addRow(), { label: '실제 배분', cells: real.map((c) => ({ text: String(c), role: 'result' })) }],
    answer: total,
    text: `return ${total}. 실제로 아이마다 [${real.join(', ')}]개씩 받고 합은 ${real.reduce((x, y) => x + y, 0)}임. 더한 순서만 다를 뿐 합이 같음.`,
  });
  return t.steps;
}
