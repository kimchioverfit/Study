// LeetCode 2094. Finding 3-Digit Even Numbers — 개수 map으로 서로 다른 숫자만 골라 세 자리를 만듦
// code는 글의 개선된 풀이(countMap) 코드 블록과 글자 하나까지 같아야 함.
// unordered_map의 순회 순서는 구현마다 달라서, 위젯은 숫자 오름차순으로 순회함 (결과는 정렬하므로 같음).

import { ArrayTrace } from '../trace.js';

export const title = 'Finding 3-Digit Even Numbers · countMap 백트래킹';

export const code = [
  "class Solution {",
  "public:",
  "    unordered_set<int> temporal_set;",
  "    vector<int> current;",
  "    ",
  "    vector<int> findEvenNumbers(vector<int>& digits) {",
  "        unordered_map<int, int> countMap;",
  "        for (int digit : digits) {",
  "            countMap[digit]++; //숫자에 대응하는 value값을 미리 증가시켜놓기 ",
  "        }",
  "        permutation(countMap, 0);",
  "        vector<int> results(temporal_set.begin(), temporal_set.end());",
  "        sort(results.begin(), results.end());",
  "        return results;",
  "    }",
  "    ",
  "    void permutation(unordered_map<int, int>& countMap, int index) {",
  "        if (current.size() == 3) {",
  "            if (current[0] == 0) return;",
  "            if (current[2] % 2 == 1) return;",
  "            ",
  "            int number = current[0] * 100 + current[1] * 10 + current[2];",
  "            temporal_set.insert(number);",
  "            return;",
  "        }",
  "        ",
  "        for (auto& [digit, count] : countMap) {",
  "            if (count == 0) continue; //만약 count를 다 쓰면 숫자 없는거",
  "            ",
  "            count--; //visited = true 대신 count",
  "            current.push_back(digit);",
  "            permutation(countMap, index + 1);",
  "            current.pop_back();",
  "            count++;",
  "        }",
  "    }",
  "};",
];

const L = { count: 9, call: 11, sort: 13, ret: 14, full: 18, lead: 19, odd: 20, num: 22, insert: 23, loop: 27, dec: 30, push: 31, pop: 33 };

export const phases = ['개수 세기', '숫자 고르기', '세 자리 확인', '결과'];

export const roles = {
  pivot: { label: 'current에 쓴 숫자' },
  compare: { label: '방금 고른 숫자' },
  target: { label: 'temporal_set에 넣은 수' },
  done: { label: '버린 수 (앞자리 0 · 홀수)' },
  result: { label: '정답' },
};

export const inputLabel = 'digits';
export const inputPlaceholder = '예: 2, 1, 3, 0';

export function parseInput(text) {
  const body = String(text).trim().replace(/^\[|\]$/g, '').trim();
  const toks = body === '' ? [] : body.split(/[\s,]+/).filter(Boolean);
  if (toks.length < 3 || toks.length > 8) return { ok: false, error: `숫자는 3~8개여야 함 (현재 ${toks.length}개)` };
  const value = [];
  for (const tok of toks) {
    if (!/^\d$/.test(tok)) return { ok: false, error: `0~9 한 자리 숫자만 쓸 수 있음: "${tok}"` };
    value.push(Number(tok));
  }
  if (new Set(value).size > 4) return { ok: false, error: '단계가 너무 많아지지 않게 서로 다른 숫자는 4종류까지만 받음' };
  return { ok: true, value };
}

export const defaultInput = [2, 2, 8, 8, 2];

export const presets = [
  { label: '중복 많음', value: [2, 2, 8, 8, 2] },
  { label: '예시 1', value: [2, 1, 3, 0] },
  { label: '짝수 없음', value: [3, 7, 5] },
  { label: '0이 둘', value: [0, 0, 4] },
];

export function run(digits) {
  const t = new ArrayTrace(digits);
  const countMap = new Map();
  for (const d of digits) countMap.set(d, (countMap.get(d) || 0) + 1);
  const keys = [...countMap.keys()].sort((a, b) => a - b);
  const total = new Map(countMap);
  const set = [];
  const current = [];

  const mapRow = (hot) => ({
    label: 'countMap',
    cells: keys.map((d) => ({ text: `${d}→${countMap.get(d)}`, role: d === hot ? 'compare' : countMap.get(d) < total.get(d) ? 'pivot' : undefined })),
  });
  const curRow = (role) => ({ label: 'current', cells: current.map((d, k) => ({ text: String(d), role: k === current.length - 1 ? role : 'pivot' })) });
  const setRow = (hot, final = false) => ({
    label: 'temporal_set',
    cells: [...set].sort((a, b) => a - b).map((x) => ({ text: String(x), role: final ? 'result' : x === hot ? 'target' : undefined })),
  });
  // current에 쓴 숫자를 digits에서 앞에서부터 같은 개수만큼 표시
  const used = (lastRole) => {
    const need = new Map();
    current.forEach((d) => need.set(d, (need.get(d) || 0) + 1));
    const r = {};
    digits.forEach((d, i) => {
      if (need.get(d) > 0) {
        r[i] = 'pivot';
        need.set(d, need.get(d) - 1);
      }
    });
    if (lastRole && current.length) {
      const last = current[current.length - 1];
      const at = Object.keys(r).filter((i) => digits[i] === last).at(-1);
      r[at] = lastRole;
    }
    return r;
  };

  t.record({
    phase: 0,
    line: L.count,
    aux: [mapRow(), curRow(), setRow()],
    text: `countMap = {${keys.map((d) => `${d}: ${countMap.get(d)}`).join(', ')}}. 같은 숫자는 한 번만 고르고 개수로 몇 번 쓸 수 있는지 관리함.`,
  });

  const dfs = () => {
    if (current.length === 3) return;
    for (const d of keys) {
      if (countMap.get(d) === 0) continue;
      countMap.set(d, countMap.get(d) - 1);
      current.push(d);
      if (current.length < 3) {
        t.record({
          phase: 1,
          line: L.push,
          vars: { digit: d, count: countMap.get(d), current: current.join('') },
          roles: used('compare'),
          aux: [mapRow(d), curRow('compare'), setRow()],
          text: `${current.length}번째 자리에 ${d}를 고름. count-- → ${countMap.get(d)}.`,
        });
        dfs();
      } else {
        const [a, , c] = current;
        const number = current[0] * 100 + current[1] * 10 + current[2];
        let line;
        let msg;
        let role;
        if (a === 0) {
          line = L.lead;
          role = 'done';
          msg = `${current.join('')}: 앞자리가 0이라 세 자리 수가 아님. return.`;
        } else if (c % 2 === 1) {
          line = L.odd;
          role = 'done';
          msg = `${number}: 끝자리 ${c}가 홀수. return.`;
        } else {
          line = L.insert;
          role = 'target';
          set.push(number);
          msg = `${number}: 짝수 세 자리 수라 temporal_set에 넣음.`;
        }
        t.record({
          phase: 2,
          line,
          vars: { current: current.join(''), size: set.length },
          roles: used(role),
          aux: [mapRow(d), curRow(role), setRow(role === 'target' ? number : undefined)],
          text: msg,
        });
      }
      current.pop();
      countMap.set(d, countMap.get(d) + 1);
    }
  };
  dfs();

  const results = [...set].sort((a, b) => a - b);
  t.record({
    phase: 3,
    line: L.ret,
    vars: { size: results.length },
    aux: [mapRow(), setRow(undefined, true)],
    answer: results,
    text: results.length ? `정렬해서 return [${results.join(', ')}] (${results.length}개).` : 'return []. 만들 수 있는 짝수 세 자리 수가 없음.',
  });
  return t.steps;
}
