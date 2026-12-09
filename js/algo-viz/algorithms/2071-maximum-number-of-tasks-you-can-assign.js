// LeetCode 2071. Maximum Number of Tasks You Can Assign — 답 k를 이진 탐색, canAssign은 multiset 그리디
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.
// 위 배열은 정렬한 tasks, 아래 workers 줄은 정렬한 workers (점선 = 이번 k에서 안 쓰는 약한 worker).

import { ArrayTrace, parseFields, formatFields } from '../trace.js';

export const title = 'Max Tasks You Can Assign · 이진 탐색 + 그리디';

export const code = [
  "class Solution {",
  "public:",
  "    bool canAssign(int k, vector<int>& tasks, vector<int>& workers, int pills, int strength) {",
  "        multiset<int> workerSet(workers.end() - k, workers.end());  // 강한 worker만 고려",
  "        int pillsLeft = pills;",
  "",
  "        for (int i = k - 1; i >= 0; --i) {",
  "            int task = tasks[i];",
  "            auto it = workerSet.lower_bound(task);",
  "            if (it != workerSet.end()) {",
  "                // 약 안 먹이고 가능",
  "                workerSet.erase(it);",
  "            } else {",
  "                // 약을 먹이고라도 가능한 worker를 찾아야 함",
  "                if (pillsLeft == 0) return false;",
  "                auto it2 = workerSet.lower_bound(task - strength);",
  "                if (it2 == workerSet.end()) return false;",
  "                workerSet.erase(it2);",
  "                pillsLeft--;",
  "            }",
  "        }",
  "        return true;",
  "    }",
  "",
  "    int maxTaskAssign(vector<int>& tasks, vector<int>& workers, int pills, int strength) {",
  "        sort(tasks.begin(), tasks.end());",
  "        sort(workers.begin(), workers.end());",
  "",
  "        int left = 0, right = min((int)tasks.size(), (int)workers.size());",
  "        int answer = 0;",
  "        while (left <= right) {",
  "            int mid = (left + right) / 2;",
  "            if (canAssign(mid, tasks, workers, pills, strength)) {",
  "                answer = mid;",
  "                left = mid + 1;",
  "            } else {",
  "                right = mid - 1;",
  "            }",
  "        }",
  "        return answer;",
  "    }",
  "};",
];

const L = {
  multiset: 4, pills: 5, loop: 7, task: 8, lb: 9, noPill: 12, noPills: 15, lb2: 16, fail: 17, pill: 18, ok: 22,
  sortT: 26, sortW: 27, range: 29, answer: 30, mid: 32, call: 33, yes: 34, up: 35, down: 37, ret: 40,
};

export const phases = ['정렬', 'mid 정하기', 'canAssign', '판정', '결과'];

export const roles = {
  compare: { label: '지금 task', tag: 'i' },
  target: { label: '약 없이 배정' },
  pivot: { label: '약 먹고 배정' },
  done: { label: '이번 k에서 안 쓰는 칸' },
  result: { label: '완료할 수 있는 task' },
};

const FIELDS = [
  { name: 'tasks', label: 'tasks', type: 'ints', minLength: 1, maxLength: 6, min: 0, max: 30 },
  { name: 'workers', label: 'workers', type: 'ints', minLength: 1, maxLength: 6, min: 0, max: 30 },
  { name: 'pills', label: 'pills', type: 'int', min: 0, max: 6 },
  { name: 'strength', label: 'strength', type: 'int', min: 0, max: 30 },
];
export const parseInput = (text) => parseFields(text, FIELDS);
export const formatInput = (value) => formatFields(value, FIELDS);
export const inputLabel = 'tasks; workers; pills; strength';
export const inputPlaceholder = '예: 3, 2, 1; 0, 3, 3; 1; 1';

export const defaultInput = { tasks: [10, 15, 30], workers: [0, 10, 10, 10, 10], pills: 3, strength: 10 };

export const presets = [
  { label: '예시 3', value: { tasks: [10, 15, 30], workers: [0, 10, 10, 10, 10], pills: 3, strength: 10 } },
  { label: '예시 1', value: { tasks: [3, 2, 1], workers: [0, 3, 3], pills: 1, strength: 1 } },
  { label: '예시 2', value: { tasks: [5, 4], workers: [0, 0, 0], pills: 1, strength: 5 } },
  { label: '약 없음', value: { tasks: [2, 4, 6, 8], workers: [3, 5, 7], pills: 0, strength: 5 } },
  { label: '약이 모자람', value: { tasks: [5, 5, 5, 5], workers: [1, 2, 3, 6, 7], pills: 1, strength: 3 } },
];

export function run({ tasks, workers, pills, strength }) {
  const t = new ArrayTrace(tasks);
  const W = workers.slice().sort((a, b) => a - b);
  const T = () => t.values;

  // use[j]: 'target'(약 없이) / 'pivot'(약) / undefined, inSet(j): 이번 k의 강한 worker인지
  const workersRow = (k, use = {}) => ({
    label: 'workers',
    cells: W.map((w, j) => {
      const inSet = k !== null && j >= W.length - k;
      return {
        text: use[j] === 'pivot' ? `${w}+${strength}` : String(w),
        role: k === null ? undefined : !inSet ? 'done' : use[j],
        mark: inSet ? 'set' : undefined,
      };
    }),
  });

  t.sort();
  t.record({
    phase: 0,
    line: L.sortW,
    vars: { pills, strength },
    aux: [workersRow(null)],
    text: `tasks와 workers를 정렬함: tasks [${T().join(', ')}], workers [${W.join(', ')}].`,
  });

  let left = 0;
  let right = Math.min(tasks.length, workers.length);
  let answer = 0;
  t.record({
    phase: 1,
    line: L.answer,
    vars: { left, right, answer },
    aux: [workersRow(null)],
    text: `답 k는 0~${right}. k개를 할 수 있으면 k-1개도 할 수 있으므로(단조성) k를 이진 탐색함.`,
  });

  const canAssign = (k) => {
    const use = {};
    const taken = new Set();
    let pillsLeft = pills;
    const lowerBound = (x) => {
      for (let j = W.length - k; j < W.length; j++) if (!taken.has(j) && W[j] >= x) return j;
      return -1;
    };
    const taskRoles = {};
    for (let p = k; p < T().length; p++) taskRoles[p] = 'done';

    t.record({
      phase: 2,
      line: L.multiset,
      vars: { k, pillsLeft },
      roles: { ...taskRoles },
      range: k > 0 ? { from: 0, to: k - 1, label: `쉬운 ${k}개` } : null,
      aux: [workersRow(k, use)],
      text: k === 0 ? 'k = 0은 항상 가능함.' : `쉬운 task ${k}개와 강한 worker ${k}명만 맞춰 봄. 어려운 task부터 처리함.`,
    });

    for (let i = k - 1; i >= 0; i--) {
      const task = T()[i];
      const it = lowerBound(task);
      if (it !== -1) {
        taken.add(it);
        use[it] = 'target';
        taskRoles[i] = 'target';
        t.record({
          phase: 2,
          line: L.noPill,
          vars: { k, i, task, pillsLeft },
          pointers: { i },
          roles: { ...taskRoles, [i]: 'target' },
          aux: [workersRow(k, use)],
          text: `task ${task}: 약 없이 할 수 있는 가장 약한 worker ${W[it]}에게 배정 (lower_bound(${task})).`,
        });
        continue;
      }
      if (pillsLeft === 0) {
        t.record({
          phase: 3,
          line: L.noPills,
          vars: { k, i, task, pillsLeft },
          pointers: { i },
          roles: { ...taskRoles, [i]: 'compare' },
          aux: [workersRow(k, use)],
          text: `task ${task}: 약 없이 할 worker가 없고 약도 다 씀. canAssign(${k}) = false.`,
        });
        return false;
      }
      const it2 = lowerBound(task - strength);
      if (it2 === -1) {
        t.record({
          phase: 3,
          line: L.fail,
          vars: { k, i, task, pillsLeft },
          pointers: { i },
          roles: { ...taskRoles, [i]: 'compare' },
          aux: [workersRow(k, use)],
          text: `task ${task}: 약을 먹어도 ${task} - ${strength} = ${task - strength} 이상인 worker가 없음. canAssign(${k}) = false.`,
        });
        return false;
      }
      taken.add(it2);
      use[it2] = 'pivot';
      pillsLeft--;
      taskRoles[i] = 'pivot';
      t.record({
        phase: 2,
        line: L.pill,
        vars: { k, i, task, pillsLeft },
        pointers: { i },
        roles: { ...taskRoles, [i]: 'pivot' },
        aux: [workersRow(k, use)],
        text: `task ${task}: 약 없이는 안 됨. 약을 먹으면 되는 가장 약한 worker ${W[it2]}(+${strength})에게 배정, pillsLeft = ${pillsLeft}. 강한 worker는 아껴 둠.`,
      });
    }
    t.record({
      phase: 3,
      line: L.ok,
      vars: { k, pillsLeft },
      roles: { ...taskRoles },
      aux: [workersRow(k, use)],
      text: `${k}개 모두 배정됨. canAssign(${k}) = true.`,
    });
    return true;
  };

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    t.record({
      phase: 1,
      line: L.mid,
      vars: { left, right, mid, answer },
      aux: [workersRow(null)],
      text: `mid = (${left} + ${right}) / 2 = ${mid}. task ${mid}개를 할 수 있는지 확인함.`,
    });
    if (canAssign(mid)) {
      answer = mid;
      left = mid + 1;
      t.record({
        phase: 3,
        line: L.up,
        vars: { left, right, mid, answer },
        aux: [workersRow(null)],
        text: `가능 → answer = ${mid}, 더 많이 되는지 left = ${left}.`,
      });
    } else {
      right = mid - 1;
      t.record({
        phase: 3,
        line: L.down,
        vars: { left, right, mid, answer },
        aux: [workersRow(null)],
        text: `불가능 → 더 적게, right = ${right}.`,
      });
    }
  }

  t.record({
    phase: 4,
    line: L.ret,
    vars: { answer },
    roles: Object.fromEntries([...Array(answer).keys()].map((k) => [k, 'result'])),
    range: answer > 0 ? { from: 0, to: answer - 1, label: `${answer}개` } : null,
    aux: [workersRow(null)],
    answer,
    text: `return ${answer}. 가장 쉬운 task ${answer}개를 가장 강한 worker ${answer}명에게 맡길 수 있음.`,
  });
  return t.steps;
}
