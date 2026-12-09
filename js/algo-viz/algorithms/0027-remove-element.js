// LeetCode 27. Remove Element — Solution(Swap): val을 만나면 맨 뒤 원소와 바꾸고 n을 줄임
// code는 글의 Solution(Swap) 코드 블록과 글자 하나까지 같아야 함 (줄 끝 공백 포함).

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Remove Element · swap';

export const code = [
  "class Solution {",
  "public:",
  "    int removeElement(vector<int>& nums, int val) {",
  "        int n = nums.size();",
  "        int index = 0;",
  "        ",
  "        while (index < n) {",
  "            if (nums[index] == val) {",
  "                swap(nums[index], nums[n - 1]); ",
  "                n--;",
  "            } else {",
  "                index++;",
  "            }",
  "        }",
  "        return n;",
  "    }",
  "};",
];

const L = { initN: 4, initIndex: 5, loop: 7, compare: 8, swap: 9, shrink: 10, inc: 12, ret: 15 };

export const phases = ['초기 상태', 'nums[index] 비교', 'Swap', 'n 줄이기', 'index 증가', '결과'];

export const roles = {
  compare: { label: 'index가 보는 값', tag: 'index' },
  target: { label: '맨 뒤 원소 n-1', tag: 'n-1' },
  result: { label: '남길 값 (≠ val)' },
  done: { label: '버린 구간 [n, 끝)' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 0, maxLength: 12, min: 0, max: 50 },
  { name: 'val', label: 'val', type: 'int', min: 0, max: 100 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; val';

export const defaultInput = { nums: [0, 1, 2, 2, 3, 0, 4, 2], val: 2 };

export const presets = [
  { label: '기본 예시', value: { nums: [0, 1, 2, 2, 3, 0, 4, 2], val: 2 } },
  { label: '짧은 예시', value: { nums: [3, 2, 2, 3], val: 3 } },
  { label: '모두 val', value: { nums: [4, 4, 4], val: 4 } },
  { label: 'val 없음', value: { nums: [1, 2, 3], val: 9 } },
  { label: '빈 배열', value: { nums: [], val: 1 } },
];

export function run({ nums, val }) {
  const t = new ArrayTrace(nums);
  const a = t.values;
  let n = a.length;
  let index = 0;

  // [0, index): 확정된 남길 값 · [n, 끝): 버린 값
  const state = (extra = {}) => {
    const r = {};
    for (let k = 0; k < index; k++) r[k] = 'result';
    for (let k = n; k < a.length; k++) r[k] = 'done';
    return { ...r, ...extra };
  };
  const range = () => (index > 0 ? { from: 0, to: index - 1, label: '≠ val 확정' } : null);
  const ptrs = (extra = {}) => {
    const p = {};
    if (index < a.length) p.index = index;
    if (n - 1 >= 0 && n - 1 !== index) p['n-1'] = n - 1;
    return { ...p, ...extra };
  };

  t.record({
    phase: 0,
    line: L.initIndex,
    vars: { val, n, index },
    pointers: ptrs(),
    roles: state(),
    text:
      a.length === 0
        ? `nums가 비어 있음. n = 0이라 while을 한 번도 돌지 않음.`
        : `val = ${val}을 지움. n = ${n}은 "아직 살아 있는 구간"의 길이, index = 0은 지금 검사할 자리임.`,
  });

  while (index < n) {
    const hit = a[index] === val;
    t.record({
      phase: 1,
      line: L.compare,
      vars: { val, n, index, 'nums[index]': a[index] },
      pointers: ptrs(),
      roles: state({ [index]: 'compare', ...(hit && n - 1 !== index ? { [n - 1]: 'target' } : {}) }),
      range: range(),
      text: hit
        ? `nums[${index}] = ${a[index]} == val. 이 값은 버려야 함.`
        : `nums[${index}] = ${a[index]} ≠ val. 남길 값이므로 그대로 둠.`,
    });

    if (hit) {
      const last = n - 1;
      const before = a[last];
      t.swap(index, last);
      t.record({
        phase: 2,
        line: L.swap,
        vars: { val, n, index },
        pointers: ptrs(),
        roles: state({ [index]: 'compare', ...(last !== index ? { [last]: 'target' } : {}) }),
        range: range(),
        text:
          last === index
            ? `swap(nums[${index}], nums[${last}])은 자기 자신과의 swap이라 아무것도 안 바뀜.`
            : `swap(nums[${index}], nums[${last}]). 버릴 ${val}을 맨 뒤로 보내고, 뒤에 있던 ${before}을 index ${index}로 가져옴. ${before}은 아직 검사 전임.`,
      });
      n--;
      t.record({
        phase: 3,
        line: L.shrink,
        vars: { val, n, index },
        pointers: ptrs(),
        roles: state({ ...(index < n ? { [index]: 'compare' } : {}) }),
        range: range(),
        text: `n-- → n = ${n}. 맨 뒤 칸은 버린 구간이 됨. index는 그대로 두고 새로 온 값을 다시 검사함.`,
      });
    } else {
      index++;
      t.record({
        phase: 4,
        line: L.inc,
        vars: { val, n, index },
        pointers: ptrs(),
        roles: state(),
        range: range(),
        text: `index++ → ${index}. 앞 ${index}칸은 val이 아닌 값으로 확정됨.`,
      });
    }
  }

  t.record({
    phase: 5,
    line: L.ret,
    vars: { k: n },
    roles: state(),
    range: n > 0 ? { from: 0, to: n - 1, label: `k = ${n}` } : null,
    answer: { k: n, prefix: a.slice(0, n) },
    text:
      n === 0
        ? 'index == n == 0이 되어 종료. return 0. 남길 값이 하나도 없음.'
        : `index == n이 되어 종료. return n = ${n}. 앞 ${n}칸 [${a.slice(0, n).join(', ')}]에 val이 없음. 순서는 원래와 다를 수 있음.`,
  });
  return t.steps;
}
