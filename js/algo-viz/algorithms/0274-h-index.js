// LeetCode 274. H-Index — 내림차순으로 놓고 citations[i] >= i + 1인 칸을 셈
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'H-Index · 정렬 후 세기';

export const code = [
  "class Solution {",
  "public:",
  "    int hIndex(vector<int>& citations) {",
  "        int cnt = 0;",
  "        sort(citations.begin(),citations.end());",
  "        reverse(citations.begin(),citations.end());",
  "        for(int i=0; i<citations.size(); i++){",
  "            if(citations[i]-i-1>=0) cnt ++;",
  "        }",
  "        return cnt;",
  "    }",
  "};",
];

const L = { cnt: 4, sort: 5, rev: 6, loop: 7, check: 8, ret: 10 };

export const phases = ['초기 상태', 'sort', 'reverse', '세기', '결과'];

export const roles = {
  compare: { label: '지금 논문 i', tag: 'i' },
  result: { label: 'citations[i] >= i + 1 (h에 셈)' },
  done: { label: '조건 실패' },
};

export const inputLimits = { minLength: 1, maxLength: 10, min: 0, max: 99 };
export const inputLabel = 'citations';

export const defaultInput = [3, 0, 6, 1, 5];

export const presets = [
  { label: '기본 예시', value: [3, 0, 6, 1, 5] },
  { label: '예시 2', value: [1, 3, 1] },
  { label: '모두 0', value: [0, 0, 0] },
  { label: '모두 큼', value: [10, 8, 9, 7] },
  { label: '논문 하나', value: [9] },
];

export function run(citations) {
  const t = new ArrayTrace(citations);
  const n = citations.length;
  let cnt = 0;
  const rank = (i) => ({ text: String(i + 1), mark: `i+1` });

  t.record({
    phase: 0,
    line: L.cnt,
    vars: { cnt },
    text: `논문 ${n}편의 인용 수. h편 이상이 각각 h번 이상 인용된 최대 h를 구함.`,
  });

  t.sort();
  t.record({
    phase: 1,
    line: L.sort,
    vars: { cnt },
    text: `sort → [${t.values.join(', ')}] (오름차순).`,
  });

  t.reverse(0, n - 1);
  t.record({
    phase: 2,
    line: L.rev,
    vars: { cnt },
    aux: [{ label: 'i + 1', cells: t.values.map((_, i) => rank(i)) }],
    text: `reverse → [${t.values.join(', ')}]. 이제 i번째 논문까지 i + 1편이 "이 값 이상"으로 인용됨.`,
  });

  const roles = {};
  for (let i = 0; i < n; i++) {
    const c = t.values[i];
    const ok = c - i - 1 >= 0;
    if (ok) cnt++;
    roles[i] = ok ? 'result' : 'done';
    t.record({
      phase: 3,
      line: L.check,
      vars: { i, 'citations[i]': c, 'i + 1': i + 1, cnt },
      pointers: { i },
      roles: { ...roles, [i]: ok ? 'result' : 'compare' },
      aux: [{ label: 'i + 1', cells: t.values.map((_, k) => ({ ...rank(k), role: k === i ? (ok ? 'result' : 'compare') : undefined })) }],
      range: cnt > 0 ? { from: 0, to: cnt - 1, label: `h ≥ ${cnt}` } : null,
      text: ok
        ? `citations[${i}] = ${c} >= ${i + 1}. 앞의 ${i + 1}편이 모두 ${i + 1}번 이상 인용됨 → cnt = ${cnt}.`
        : `citations[${i}] = ${c} < ${i + 1}. 내림차순이라 이후 칸도 조건을 못 맞춤 (cnt는 그대로 ${cnt}).`,
    });
  }

  t.record({
    phase: 4,
    line: L.ret,
    vars: { cnt },
    roles: Object.fromEntries([...Array(cnt).keys()].map((k) => [k, 'result'])),
    range: cnt > 0 ? { from: 0, to: cnt - 1, label: `h = ${cnt}` } : null,
    answer: cnt,
    text: cnt > 0 ? `return ${cnt}. 위 ${cnt}편이 모두 ${cnt}번 이상 인용됨.` : 'return 0. 1번 이상 인용된 논문이 없음.',
  });
  return t.steps;
}
