// LeetCode 1. Two Sum — 풀이 1 (hash map)
// code는 글 옆 `1. Two Sum.cc`의 Solution 1과 글자 하나까지 같아야 함.

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Two Sum · hash map';

export const code = [
  "class Solution {",
  "public:",
  "    // Solution 1",
  "    vector<int> twoSum(vector<int>& nums, int target) {",
  "        unordered_map<int, int> num_map;",
  "        for (int i = 0; i < nums.size(); ++i) {",
  "            int complement = target - nums[i];",
  "            if (num_map.find(complement) != num_map.end()) {",
  "                return {num_map[complement], i};",
  "            }",
  "            num_map[nums[i]] = i;",
  "        }",
  "        return {};",
  "    }",
  "};",
];

// code 배열의 줄 번호 (1부터)
const L = { map: 5, loop: 6, complement: 7, find: 8, found: 9, store: 11, none: 13 };

export const phases = ['초기 상태', 'complement 계산', 'hash map 조회', 'hash map 저장', '결과'];

export const roles = {
  compare: { label: '현재 원소 i', tag: 'i' },
  target: { label: '찾은 짝', tag: '짝' },
  done: { label: 'map에 저장됨' },
  result: { label: '정답 index', tag: '정답' },
};

const FIELDS = [
  { name: 'nums', label: 'nums', type: 'ints', minLength: 2, maxLength: 10, min: -99, max: 99 },
  { name: 'target', label: 'target', type: 'int', min: -198, max: 198 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'nums; target';

export const defaultInput = { nums: [2, 7, 11, 15], target: 9 };

export const presets = [
  { label: '기본 예시', value: { nums: [2, 7, 11, 15], target: 9 } },
  { label: '뒤쪽에서 찾음', value: { nums: [3, 2, 4], target: 6 } },
  { label: '같은 값 두 개', value: { nums: [3, 3], target: 6 } },
  { label: '음수 포함', value: { nums: [-3, 4, 3, 90], target: 0 } },
  { label: '답 없음', value: { nums: [1, 2, 3], target: 100 } },
];

export function run({ nums, target }) {
  const t = new ArrayTrace(nums);
  const map = new Map(); // 값 → index. 삽입 순서를 그대로 보여 줌
  const mapRow = (marks = {}) => ({
    label: 'num_map',
    empty: '비어 있음',
    cells: [...map].map(([k, v]) => ({ text: `${k}→${v}`, role: marks[k] })),
  });
  const stored = (upto) => Object.fromEntries([...Array(upto).keys()].map((k) => [k, 'done']));

  t.record({
    phase: 0,
    line: L.map,
    vars: { target },
    aux: [mapRow()],
    text: `nums = [${nums.join(', ')}], target = ${target}. 지나온 값을 "값 → index"로 기억해 둘 빈 hash map을 만듦.`,
  });

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    t.record({
      phase: 1,
      line: L.complement,
      vars: { i, 'nums[i]': nums[i], complement },
      pointers: { i },
      roles: { ...stored(i), [i]: 'compare' },
      aux: [mapRow()],
      text: `nums[${i}] = ${nums[i]}의 짝이 되려면 ${target} - ${nums[i]} = ${complement}이 필요함.`,
    });

    if (map.has(complement)) {
      const j = map.get(complement);
      t.record({
        phase: 2,
        line: L.find,
        vars: { i, complement },
        pointers: { i },
        roles: { ...stored(i), [j]: 'target', [i]: 'compare' },
        aux: [mapRow({ [complement]: 'target' })],
        text: `map에 ${complement}이 있음 → index ${j}. 이미 지나온 원소 중에 짝이 있다는 뜻임.`,
      });
      t.record({
        phase: 4,
        line: L.found,
        vars: { i, j },
        pointers: { i },
        roles: { [j]: 'result', [i]: 'result' },
        aux: [mapRow({ [complement]: 'result' })],
        answer: [j, i],
        text: `return {${j}, ${i}}. nums[${j}] + nums[${i}] = ${nums[j]} + ${nums[i]} = ${target}. 배열을 한 번만 훑고 끝남.`,
      });
      return t.steps;
    }

    t.record({
      phase: 2,
      line: L.find,
      vars: { i, complement },
      pointers: { i },
      roles: { ...stored(i), [i]: 'compare' },
      aux: [mapRow()],
      text: `map에 ${complement}이 없음. 지금까지 지나온 값 중에는 짝이 없음.`,
    });

    const overwrite = map.has(nums[i]);
    map.delete(nums[i]); // 덮어쓰면 보이는 순서도 맨 뒤로 옮겨서 바뀐 칸을 찾기 쉽게 함
    map.set(nums[i], i);
    t.record({
      phase: 3,
      line: L.store,
      vars: { i },
      pointers: { i },
      roles: { ...stored(i + 1) },
      aux: [mapRow({ [nums[i]]: 'compare' })],
      text: overwrite
        ? `num_map[${nums[i]}] = ${i}. 같은 값이 이미 있어서 index를 ${i}로 덮어씀.`
        : `num_map[${nums[i]}] = ${i}. 뒤에 올 원소가 ${nums[i]}을 짝으로 찾을 수 있게 저장함.`,
    });
  }

  t.record({
    phase: 4,
    line: L.none,
    roles: stored(nums.length),
    aux: [mapRow()],
    answer: [],
    text: '끝까지 짝을 찾지 못해 return {}. (문제는 답이 꼭 하나 있다고 보장하지만, 직접 넣은 입력에는 없을 수 있음)',
  });
  return t.steps;
}
