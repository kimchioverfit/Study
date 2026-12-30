// LeetCode 560. Subarray Sum Equals K — prefix sum + "prefixsum - k가 과거에 몇 번 나왔나"
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Subarray Sum Equals K · prefix sum + hash map';

export const code = [
  "class Solution {",
  "public:",
  "    int subarraySum(vector<int>& nums, int k) {",
  "        unordered_map<int,int> um;",
  "        int prefixsum = 0;",
  "        int cnt = 0;",
  "        for(int i=0; i<nums.size(); i++){",
  "            prefixsum += nums[i];",
  "            if(prefixsum == k) cnt++;",
  "            if(um.find(prefixsum-k)!=um.end()){",
  "                cnt += um[prefixsum-k];",
  "            }",
  "            um[prefixsum] ++;",
  "        }",
  "        return cnt;",
  "    }",
  "};",
];

const L = { um: 4, prefix: 5, cnt: 6, loop: 7, add: 8, whole: 9, find: 10, plus: 11, record: 13, ret: 15 };

export const phases = ['초기 상태', 'prefix sum 더하기', '과거 찾기', 'um 기록', '결과'];

export const roles = {
  compare: { label: '지금 index i', tag: 'i' },
  target: { label: '찾은 key (prefixsum - k)' },
  pivot: { label: '방금 기록한 key' },
  result: { label: '합이 k인 구간 (가장 짧은 것)' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 1, maxLength: 10, min: -9, max: 9 },
  { name: 'k', label: 'k', type: 'int', min: -30, max: 30 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; k';
export const inputPlaceholder = '예: 1, 1, 1; 2';

export const defaultInput = { nums: [1, 2, 3], k: 3 };

export const presets = [
  { label: '예시 2', value: { nums: [1, 2, 3], k: 3 } },
  { label: '예시 1', value: { nums: [1, 1, 1], k: 2 } },
  { label: '음수 포함', value: { nums: [3, 4, -7, 1, 3, 3, 1, -4], k: 7 } },
  { label: '0이 섞임', value: { nums: [0, 0, 1, 0], k: 1 } },
  { label: '없음', value: { nums: [1, 2], k: 9 } },
];

export function run({ nums, k }) {
  const t = new ArrayTrace(nums);
  const um = new Map();
  const pre = []; // pre[j] = nums[0..j]의 합
  let prefixsum = 0;
  let cnt = 0;

  const umRow = (hit, put) => ({
    label: 'um',
    empty: '비어 있음',
    cells: [...um].map(([key, c]) => ({
      text: `${key}→${c}`,
      role: key === hit ? 'target' : key === put ? 'pivot' : undefined,
    })),
  });
  const preRow = (i) => ({
    label: 'prefixsum',
    cells: pre.slice(0, i + 1).map((p, j) => ({ text: String(p), mark: String(j), role: j === i ? 'compare' : undefined })),
  });

  t.record({
    phase: 0,
    line: L.cnt,
    vars: { k, prefixsum, cnt },
    aux: [umRow()],
    text: `um = {}, prefixsum = 0, cnt = 0. 구간 합 nums[l..i] = prefix[i] - prefix[l-1]이므로, prefix[l-1] = prefixsum - k인 과거를 세면 됨.`,
  });

  for (let i = 0; i < nums.length; i++) {
    prefixsum += nums[i];
    pre.push(prefixsum);
    t.record({
      phase: 1,
      line: L.add,
      vars: { i, 'nums[i]': nums[i], prefixsum, cnt },
      pointers: { i },
      roles: { [i]: 'compare' },
      aux: [preRow(i), umRow()],
      text: `prefixsum += ${nums[i]} → ${prefixsum}. nums[0..${i}]의 합임.`,
    });

    const want = prefixsum - k;
    const starts = [];
    if (prefixsum === k) starts.push(0);
    for (let j = 0; j < i; j++) if (pre[j] === want) starts.push(j + 1);
    const fromStart = prefixsum === k ? 1 : 0;
    const fromMap = um.get(want) || 0;
    cnt += fromStart + fromMap;
    const shortest = starts.length ? Math.max(...starts) : -1;
    const roles = { [i]: 'compare' };
    if (shortest >= 0) for (let p = shortest; p <= i; p++) roles[p] = 'result';
    const parts = [];
    if (fromStart) parts.push(`prefixsum == k라서 [0..${i}] 하나 (cnt++)`);
    if (fromMap) parts.push(`um[${want}] = ${fromMap}이라 ${fromMap}개 (cnt += ${fromMap})`);
    t.record({
      phase: 2,
      line: fromMap ? L.plus : fromStart ? L.whole : L.find,
      vars: { i, prefixsum, 'prefixsum-k': want, cnt },
      pointers: { i },
      roles,
      range: shortest >= 0 ? { from: shortest, to: i, label: `합 ${k}` } : null,
      aux: [preRow(i), umRow(fromMap ? want : undefined)],
      text: parts.length
        ? `${parts.join(', ')}. i에서 끝나는 구간: ${starts.map((s) => `[${s}..${i}]`).join(', ')}. cnt = ${cnt}.`
        : `prefixsum - k = ${want}가 um에 없고 prefixsum ≠ k. i에서 끝나는 합 ${k} 구간은 없음.`,
    });

    um.set(prefixsum, (um.get(prefixsum) || 0) + 1);
    t.record({
      phase: 3,
      line: L.record,
      vars: { i, prefixsum, cnt },
      pointers: { i },
      roles: { [i]: 'compare' },
      aux: [preRow(i), umRow(undefined, prefixsum)],
      text: `um[${prefixsum}]++ → ${um.get(prefixsum)}. 뒤에서 이 prefix를 "과거"로 쓸 수 있게 기록함.`,
    });
  }

  t.record({
    phase: 4,
    line: L.ret,
    vars: { k, cnt },
    aux: [preRow(nums.length - 1), umRow()],
    answer: cnt,
    text: `return ${cnt}. 한 번 훑으면서 각 i에서 끝나는 구간 수를 hash map으로 O(1)에 셌음.`,
  });
  return t.steps;
}
