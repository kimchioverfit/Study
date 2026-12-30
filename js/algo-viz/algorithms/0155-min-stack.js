// LeetCode 155. Min Stack — 최솟값 전용 stack을 하나 더 둠
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Min Stack · 최솟값 stack 함께 쓰기';

export const code = [
  "class MinStack {",
  "private:",
  "    vector<int> stack;   ",
  "    vector<int> minStack;  ",
  "",
  "public:",
  "    MinStack() {}",
  "    void push(int val) {",
  "        stack.push_back(val);",
  "        if (minStack.empty() || val <= minStack.back()) {",
  "            minStack.push_back(val);",
  "        }",
  "    }",
  "",
  "    void pop() {",
  "        if (stack.empty()) return;",
  "        if (stack.back() == minStack.back()) {",
  "            minStack.pop_back(); ",
  "        }",
  "        stack.pop_back();",
  "    }",
  "    int top() {",
  "        return stack.back();",
  "    }",
  "    int getMin() {",
  "        return minStack.back();",
  "    }",
  "};",
];

const L = { init: 7, cmp: 10, minPush: 11, minPop: 18, pop: 20, top: 23, getMin: 26 };

export const phases = ['초기 상태', 'push', 'pop', 'top · getMin', '끝'];

export const roles = {
  pivot: { label: '방금 넣은 값' },
  compare: { label: '현재 top' },
  target: { label: '현재 최솟값' },
  done: { label: '빈 자리' },
};

// "push -2, push 0, getMin, pop, top"
export function parseInput(text) {
  const ops = String(text).trim().split(',').map((x) => x.trim().replace(/\s+/g, ' ')).filter(Boolean);
  if (ops.length < 1 || ops.length > 14) return { ok: false, error: `명령은 1~14개여야 함 (현재 ${ops.length}개)` };
  let size = 0;
  for (const op of ops) {
    const m = /^push (-?\d+)$/.exec(op);
    if (m) {
      if (Math.abs(+m[1]) > 999) return { ok: false, error: `값은 -999~999 범위여야 함: ${m[1]}` };
      size++;
    } else if (op === 'pop' || op === 'top' || op === 'getMin') {
      if (size === 0) return { ok: false, error: `빈 stack에서 ${op}을 부를 수 없음` };
      if (op === 'pop') size--;
    } else return { ok: false, error: `push 값, pop, top, getMin만 쓸 수 있음: "${op}"` };
    if (size > 8) return { ok: false, error: 'stack에는 한 번에 8개까지만 넣을 수 있음' };
  }
  return { ok: true, value: ops };
}
export const formatInput = (ops) => ops.join(', ');
export const inputLabel = '명령';
export const inputPlaceholder = '예: push -2, push 0, getMin, pop, top';

export const defaultInput = ['push -2', 'push 0', 'push -3', 'getMin', 'pop', 'top', 'getMin'];

export const presets = [
  { label: '기본 예시', value: ['push -2', 'push 0', 'push -3', 'getMin', 'pop', 'top', 'getMin'] },
  { label: '같은 최솟값 둘', value: ['push 2', 'push 1', 'push 1', 'pop', 'getMin', 'pop', 'getMin'] },
  { label: '점점 커짐', value: ['push 1', 'push 2', 'push 3', 'getMin', 'pop', 'pop', 'getMin'] },
  { label: '점점 작아짐', value: ['push 3', 'push 2', 'push 1', 'getMin', 'pop', 'getMin', 'pop', 'getMin'] },
];

export function run(ops) {
  // 큰 배열은 stack. 필요한 최대 높이만큼 빈 자리를 미리 그려 둠
  let depth = 0;
  let cap = 0;
  for (const op of ops) {
    if (op.startsWith('push')) cap = Math.max(cap, ++depth);
    else if (op === 'pop') depth--;
  }
  const t = new ArrayTrace(new Array(cap).fill('·'));
  const stack = [];
  const min = [];
  const out = [];
  const marks = (extra = {}) => {
    const r = {};
    for (let p = stack.length; p < cap; p++) r[p] = 'done';
    return { ...r, ...extra };
  };
  const rows = (at, minRole, outNew) => [
    { label: 'minStack', cells: min.map((v, k) => ({ text: String(v), role: k === min.length - 1 ? minRole : undefined, mark: k === min.length - 1 ? 'min' : undefined })) },
    { label: '명령', cells: ops.map((op, k) => ({ text: op, role: k === at ? 'pivot' : k < at ? 'done' : undefined })) },
    { label: '반환값', cells: out.map((v, k) => ({ text: String(v), role: outNew && k === out.length - 1 ? 'target' : undefined })) },
  ];
  const ptr = () => (stack.length ? { top: stack.length - 1 } : {});

  t.record({ phase: 0, line: L.init, roles: marks(), aux: rows(-1), text: '큰 배열이 stack(오른쪽이 top)이고 빈 자리는 점선임. minStack의 맨 뒤가 항상 현재 최솟값임.' });

  ops.forEach((op, k) => {
    if (op.startsWith('push')) {
      const val = Number(op.slice(5));
      const prev = min.at(-1);
      const add = min.length === 0 || val <= prev;
      t.set(stack.length, val);
      stack.push(val);
      if (add) min.push(val);
      t.record({
        phase: 1,
        line: add ? L.minPush : L.cmp,
        vars: { val },
        pointers: ptr(),
        roles: marks({ [stack.length - 1]: 'pivot' }),
        aux: rows(k, add ? 'pivot' : undefined),
        text:
          prev === undefined
            ? `push(${val}). minStack이 비어 있으므로 양쪽에 모두 넣음.`
            : add
              ? `push(${val}). ${val} <= 현재 최솟값(${prev})이므로 minStack에도 넣음.`
              : `push(${val}). ${val} > 현재 최솟값 ${prev}. 최솟값은 그대로라 stack에만 넣음.`,
      });
    } else if (op === 'pop') {
      const v = stack.pop();
      const both = v === min.at(-1);
      if (both) min.pop();
      t.set(stack.length, '·');
      t.record({
        phase: 2,
        line: both ? L.minPop : L.pop,
        pointers: ptr(),
        roles: marks(),
        aux: rows(k, 'target'),
        text: both
          ? `pop(). 꺼낸 값(${v})이 현재 최솟값이라 minStack에서도 뺌. ${min.length ? `최솟값은 다시 ${min.at(-1)}.` : '둘 다 비었음.'}`
          : `pop(). 꺼낸 값(${v})은 최솟값이 아니므로 minStack은 그대로 둠.`,
      });
    } else {
      const isTop = op === 'top';
      const v = isTop ? stack.at(-1) : min.at(-1);
      out.push(v);
      t.record({
        phase: 3,
        line: isTop ? L.top : L.getMin,
        pointers: ptr(),
        roles: marks(isTop ? { [stack.length - 1]: 'compare' } : {}),
        aux: rows(k, isTop ? undefined : 'target', true),
        text: isTop ? `top() → ${v}. stack의 맨 뒤를 읽음.` : `getMin() → ${v}. stack을 훑지 않고 minStack의 맨 뒤만 읽음.`,
      });
    }
  });

  t.record({ phase: 4, line: L.getMin, pointers: ptr(), roles: marks(), aux: rows(ops.length), answer: out, text: `명령이 끝남. 반환값은 [${out.join(', ')}].` });
  return t.steps;
}
