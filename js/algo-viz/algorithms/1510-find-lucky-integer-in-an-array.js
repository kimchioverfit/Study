// LeetCode 1394(블로그 번호 1510). Find Lucky Integer in an Array — 개수를 센 뒤 값 == 개수인 최댓값
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Find Lucky Integer · 개수 세기';

export const code = [
  "class Solution {",
  "public:",
  "    int findLucky(vector<int>& arr) {",
  "        int temp = -1;",
  "        unordered_map<int,int> um;",
  "        for(auto element:arr){",
  "            um[element]++;",
  "        }",
  "        for(auto element:arr){",
  "            if(um[element]==element){",
  "                if(temp < element) temp = element;",
  "            }",
  "        }",
  "        //cout << temp << endl;",
  "        return temp;",
  "    }",
  "};",
];

const L = { temp: 4, um: 5, count: 7, scan: 9, lucky: 10, upd: 11, ret: 15 };

export const phases = ['초기 상태', '개수 세기', 'lucky 확인', '결과'];

export const roles = {
  compare: { label: '지금 원소', tag: 'i' },
  target: { label: 'lucky (값 == 개수)' },
  done: { label: 'lucky 아님' },
  result: { label: '정답 (가장 큰 lucky)' },
};

export const inputLimits = { minLength: 1, maxLength: 12, min: 1, max: 9 };
export const inputLabel = 'arr';

export const defaultInput = [2, 2, 3, 4];

export const presets = [
  { label: '기본 예시', value: [2, 2, 3, 4] },
  { label: '여러 lucky', value: [1, 2, 2, 3, 3, 3] },
  { label: '없음 (-1)', value: [2, 2, 2, 3, 3] },
  { label: '순서 섞임', value: [3, 1, 3, 2, 3, 2, 4] },
];

export function run(arr) {
  const t = new ArrayTrace(arr);
  const um = new Map();
  let temp = -1;
  const umRow = (hot, roleOf = () => undefined) => ({
    label: 'um',
    cells: [...um].map(([v, c]) => ({ text: `${v}→${c}`, role: v === hot ? 'compare' : roleOf(v, c) })),
  });

  t.record({
    phase: 0,
    line: L.um,
    vars: { temp },
    aux: [umRow()],
    text: 'temp = -1 (lucky가 없을 때의 답). 먼저 값마다 몇 번 나오는지 셈.',
  });

  arr.forEach((x, i) => {
    um.set(x, (um.get(x) || 0) + 1);
    t.record({
      phase: 1,
      line: L.count,
      vars: { element: x, [`um[${x}]`]: um.get(x) },
      pointers: { i },
      roles: { [i]: 'compare' },
      aux: [umRow(x)],
      text: `um[${x}]++ → ${um.get(x)}.`,
    });
  });

  const lucky = (v, c) => (v === c ? 'target' : 'done');
  const roles = {};
  arr.forEach((x, i) => {
    const c = um.get(x);
    const ok = c === x;
    const better = ok && temp < x;
    if (better) temp = x;
    roles[i] = ok ? 'target' : 'done';
    t.record({
      phase: 2,
      line: better ? L.upd : L.lucky,
      vars: { element: x, [`um[${x}]`]: c, temp },
      pointers: { i },
      roles: { ...roles, [i]: 'compare' },
      aux: [umRow(x, lucky)],
      text: ok
        ? better
          ? `um[${x}] = ${c} == ${x}. lucky이고 temp보다 커서 temp = ${x}.`
          : `um[${x}] = ${c} == ${x}. lucky지만 temp = ${temp}보다 크지 않음.`
        : `um[${x}] = ${c} ≠ ${x}. lucky 아님.`,
    });
  });

  const fin = {};
  arr.forEach((x, i) => {
    if (x === temp) fin[i] = 'result';
    else fin[i] = um.get(x) === x ? 'target' : 'done';
  });
  t.record({
    phase: 3,
    line: L.ret,
    vars: { temp },
    roles: fin,
    aux: [umRow(undefined, (v, c) => (v === temp ? 'result' : lucky(v, c)))],
    answer: temp,
    text: temp === -1 ? 'return -1. 값과 개수가 같은 수가 없음.' : `return ${temp}. 값 == 개수인 수 중 가장 큼.`,
  });
  return t.steps;
}
