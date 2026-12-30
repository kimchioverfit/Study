// LeetCode 31. Next Permutation
// 실제 알고리즘을 실행하면서 단계(step)를 기록함. 렌더링은 core.js가 담당함.
// 아래 code는 글(0031-next-permutation.md) 8절의 C++ 풀이와 글자 하나까지 같아야 함 (테스트가 확인함).

import { ArrayTrace } from '../trace.js';

export const title = 'Next Permutation';

export const code = [
  'class Solution {',
  'public:',
  '    void nextPermutation(vector<int>& nums) {',
  '        int pivot = -1;',
  '        int idx = nums.size()-1;',
  '        while(idx>0){',
  '            if(nums[idx]>nums[idx-1]){',
  '                pivot = idx-1;',
  '                break;',
  '            }',
  '            idx --;',
  '        }',
  '        idx = nums.size()-1;',
  '        if(pivot!=-1){',
  '            while(idx > 0){',
  '                if(nums[idx]>nums[pivot]){',
  '                    swap(nums[pivot], nums[idx]);',
  '                    break;',
  '                }',
  '                idx--;',
  '            }',
  '        }',
  '        reverse(nums.begin()+pivot+1, nums.end());',
  '    }',
  '};',
];

// code 배열의 줄 번호 (1부터)
const L = {
  initPivot: 4,
  initIdx: 5,
  whilePivot: 6,
  ifPivot: 7,
  setPivot: 8,
  resetIdx: 13,
  ifFound: 14,
  ifTarget: 16,
  swap: 17,
  reverse: 23,
  end: 24,
};

export const phases = ['초기 배열', 'Pivot 탐색', 'Swap 대상 탐색', 'Swap', 'Reverse', '최종 결과'];

// label은 범례, tag는 블록 아래 짧은 표시 (tag가 없으면 색과 구간 괄호로만 구분함)
export const roles = {
  compare: { label: '비교 중', tag: '비교' },
  pivot: { label: 'Pivot', tag: 'pivot' },
  target: { label: 'Swap 대상', tag: 'swap' },
  done: { label: '탐색 완료' },
  result: { label: '정렬 완료' },
};

export const defaultInput = [1, 3, 5, 4, 2];

export const presets = [
  { label: '기본 예시', value: [1, 3, 5, 4, 2] },
  { label: '중복 원소', value: [2, 3, 2, 1] },
  { label: '전체 내림차순', value: [3, 2, 1] },
  { label: '단일 원소', value: [7] },
  { label: '오름차순', value: [1, 2, 3] },
];

export const inputLimits = { minLength: 1, maxLength: 12, min: -99, max: 999 };

const fmt = (arr) => `[${arr.join(', ')}]`;
const range = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, k) => from + k);

function rolesFor(indices, role, base = {}) {
  const out = { ...base };
  for (const k of indices) out[k] = role;
  return out;
}

export function run(input) {
  const t = new ArrayTrace(input);
  const a = t.values; // trace가 swap/reverse로 바꾸는 실제 배열
  const n = a.length;
  const suffix = (from, label = '비증가 suffix') => ({ from, to: n - 1, label });

  let pivot = -1;
  t.record({
    phase: 0,
    line: L.initPivot,
    vars: { pivot },
    text:
      `nums = ${fmt(a)}. pivot = -1은 "pivot을 아직 못 찾음"이라는 표시임. ` +
      '오른쪽 끝에서부터 훑으며 "값을 키울 수 있는 가장 오른쪽 자리(pivot)"를 찾을 것임.',
  });

  // ── Phase 1: Pivot 탐색 ───────────────────────────────
  let idx = n - 1;
  t.record({
    phase: 1,
    line: L.initIdx,
    vars: { pivot, idx },
    pointers: { idx },
    range: suffix(n - 1),
    text:
      n >= 2
        ? `idx = nums.size()-1 = ${idx}에서 시작함. 마지막 원소 하나 \`${fmt([a[n - 1]])}\`는 그 자체로 비증가 구간임. ` +
          '이제 nums[idx-1]과 nums[idx]를 비교하며 왼쪽으로 감.'
        : `원소가 하나라 idx = 0에서 시작함. 왼쪽 이웃이 없으므로 while(idx>0)에 들어가지 않음.`,
  });

  while (idx > 0) {
    const found = a[idx] > a[idx - 1];
    const base = rolesFor(range(idx + 1, n - 1), 'done');
    t.record({
      phase: 1,
      line: L.ifPivot,
      vars: { pivot, idx },
      pointers: { idx },
      range: suffix(idx),
      roles: found ? { ...base, [idx - 1]: 'pivot', [idx]: 'compare' } : rolesFor([idx - 1, idx], 'compare', base),
      text: found
        ? `nums[${idx}] = ${a[idx]} > nums[${idx - 1}] = ${a[idx - 1]}. 오른쪽에서 처음으로 "왼쪽 이웃보다 큰" 값을 만남. ` +
          `→ 그 왼쪽 자리 idx-1 = ${idx - 1}이 pivot.`
        : `nums[${idx}] = ${a[idx]} > nums[${idx - 1}] = ${a[idx - 1]}? 아님. 왼쪽으로 갈수록 커지거나 같은 흐름이라 ` +
          `꼬리가 ${fmt(a.slice(idx - 1))}로 늘어남. 이 자리를 키울 재료가 오른쪽에 없으므로 idx--.`,
    });
    if (found) {
      pivot = idx - 1;
      t.record({
        phase: 1,
        line: L.setPivot,
        vars: { pivot, idx },
        pointers: { pivot },
        range: suffix(pivot + 1),
        roles: { ...rolesFor(range(pivot + 1, n - 1), 'done'), [pivot]: 'pivot' },
        text:
          `pivot = ${pivot} (값 ${a[pivot]}) 확정 후 break. 오른쪽 구간 ${fmt(a.slice(pivot + 1))}은 비증가라 ` +
          '그 구간 안에서 어떻게 섞어도 더 커질 수 없음. 그래서 pivot 자리를 키워야 함.',
      });
      break;
    }
    idx--;
  }

  if (pivot === -1) {
    if (n >= 2) {
      t.record({
        phase: 1,
        line: L.whilePivot,
        vars: { pivot, idx },
        pointers: { idx },
        range: suffix(0),
        roles: rolesFor(range(0, n - 1), 'done'),
        text:
          `idx = 0이 되어 while(idx>0)이 끝남. 한 번도 nums[idx] > nums[idx-1]이 아니었으므로 pivot = -1 그대로임. ` +
          '배열 전체가 비증가 = 이미 가장 큰 순열임.',
      });
    }
    t.record({
      phase: 1,
      line: L.ifFound,
      vars: { pivot, idx },
      range: n > 0 ? suffix(0) : null,
      roles: rolesFor(range(0, n - 1), 'done'),
      text:
        n <= 1
          ? `if(pivot!=-1)이 거짓 → swap 단계를 건너뜀. 원소가 하나라 만들 수 있는 순열도 하나뿐임.`
          : `if(pivot!=-1)이 거짓 → swap 단계를 건너뜀. 전체를 뒤집어 가장 작은 순열로 돌아갈 것임.`,
    });
  } else {
    // ── Phase 2: Swap 대상 탐색 ────────────────────────
    idx = n - 1;
    t.record({
      phase: 2,
      line: L.resetIdx,
      vars: { pivot, idx },
      pointers: { pivot, idx },
      range: suffix(pivot + 1),
      roles: { [pivot]: 'pivot' },
      text: `idx를 다시 끝(${idx})으로 되돌림. 꼬리는 비증가이므로 오른쪽 끝부터 보면 작은 값부터 만나게 됨.`,
    });

    while (idx > 0) {
      const hit = a[idx] > a[pivot];
      const base = rolesFor(range(idx + 1, n - 1), 'done');
      t.record({
        phase: 2,
        line: L.ifTarget,
        vars: { pivot, idx },
        pointers: { pivot, idx },
        range: suffix(pivot + 1),
        roles: { ...base, [pivot]: 'pivot', [idx]: hit ? 'target' : 'compare' },
        text: hit
          ? `nums[${idx}] = ${a[idx]} > pivot ${a[pivot]}. 오른쪽에서 처음 만난 "pivot보다 큰 값" = 꼬리에서 pivot보다 큰 값 중 가장 작은 값. → swap 대상.`
          : `nums[${idx}] = ${a[idx]} > pivot ${a[pivot]}? 아님. pivot보다 크지 않으면 바꿔도 커지지 않으므로 후보가 아님 → idx--.`,
      });
      if (hit) break;
      idx--;
    }

    // ── Phase 3: Swap ──────────────────────────────────
    const before = { pivot: a[pivot], target: a[idx] };
    t.swap(pivot, idx);
    const tail = a.slice(pivot + 1);
    t.record({
      phase: 3,
      line: L.swap,
      vars: { pivot, idx },
      pointers: { pivot, idx },
      range: suffix(pivot + 1, '여전히 비증가'),
      roles: { [pivot]: 'pivot', [idx]: 'target' },
      text:
        `swap(nums[${pivot}], nums[${idx}]) → ${fmt(a)}. pivot 자리가 ${before.pivot} → ${before.target}로 "최소한만" 커짐. ` +
        `오른쪽 ${fmt(tail)}은 여전히 비증가임 (${tail.join(' ≥ ')}). 그리고 break.`,
    });
  }

  // ── Phase 4: Reverse ─────────────────────────────────
  const from = pivot + 1;
  const to = n - 1;
  const len = to - from + 1;
  const keep = pivot >= 0 ? { [pivot]: 'pivot' } : {};
  const before = a.slice(from);
  t.record({
    phase: 4,
    line: L.reverse,
    vars: { pivot },
    range: len > 0 ? { from, to, label: 'reverse 구간' } : null,
    roles: { ...keep, ...rolesFor(range(from, to), 'compare') },
    text:
      (pivot === -1 ? 'pivot = -1이라 nums.begin()+pivot+1 = nums.begin(), 즉 배열 전체가 reverse 구간임. ' : '') +
      (len >= 2
        ? `reverse 구간 nums[${from}..${to}] = ${fmt(before)}. 비증가 구간을 뒤집으면 그대로 오름차순이 되므로 sort가 필요 없음.`
        : len === 1
          ? `reverse 구간 nums[${from}..${to}]은 원소 하나라 뒤집어도 그대로임.`
          : 'reverse 구간이 비어 있음.'),
  });

  t.reverse(from, to);
  t.record({
    phase: 4,
    line: L.reverse,
    vars: { pivot },
    range: len > 0 ? { from, to, label: '오름차순' } : null,
    roles: { ...keep, ...rolesFor(range(from, to), 'result') },
    text:
      len >= 2
        ? `${fmt(before)} → ${fmt(a.slice(from))}. 양 끝을 맞바꾸는 swap ${Math.floor(len / 2)}번, O(n)으로 오른쪽 구간이 가장 작은 배치가 됨.`
        : '뒤집을 것이 없음.',
  });

  // ── Phase 5: 최종 결과 ────────────────────────────────
  t.record({
    phase: 5,
    line: L.end,
    roles: rolesFor(range(0, n - 1), 'result'),
    text:
      n <= 1
        ? `결과 ${fmt(a)}. 원소가 하나뿐이라 다음 순열도 자기 자신임.`
        : pivot === -1
          ? `결과 ${fmt(a)}. 가장 큰 순열 다음은 없으므로 문제 정의대로 가장 작은 순열(오름차순)로 돌아감.`
          : `결과 ${fmt(a)}. ${fmt(input)}보다 큰 순열 중 가장 작은 순열임.`,
  });

  return t.steps;
}
