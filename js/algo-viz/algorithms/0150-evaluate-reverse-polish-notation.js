// LeetCode 150. Evaluate Reverse Polish Notation — 숫자는 쌓고 연산자는 두 개를 꺼내 계산
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Evaluate Reverse Polish Notation · stack';

export const code = [
  "class Solution {",
  "public:",
  "    int evalRPN(vector<string>& tokens) {",
  "        stack<int> st;",
  "",
  "        for (const string& token : tokens) {",
  "            if (isOperator(token)) {",
  "                int b = st.top(); st.pop();",
  "                int a = st.top(); st.pop();",
  "                st.push(applyOperation(a, b, token));",
  "            } else {",
  "                st.push(stoi(token));",
  "            }",
  "        }",
  "        return st.top();",
  "    }",
  "",
  "private:",
  "    bool isOperator(const string& token) {",
  "        return token == \"+\" || token == \"-\" || token == \"*\" || token == \"/\";",
  "    }",
  "    int applyOperation(int a, int b, const string& op) {",
  "        if (op == \"+\") return a + b;",
  "        else if (op == \"-\") return a - b;",
  "        else if (op == \"*\") return a * b;",
  "        else if (op == \"/\") return a / b;",
  "        throw invalid_argument(\"Invalid operator\");",
  "    }",
  "};",
];

const L = { init: 4, b: 8, a: 9, apply: 10, push: 12, ret: 15 };

export const phases = ['초기 상태', '숫자 쌓기', '연산', '결과'];

export const roles = {
  pivot: { label: '지금 보는 token' },
  compare: { label: '꺼낸 두 값 a, b' },
  target: { label: '방금 넣은 계산 결과' },
  done: { label: '처리한 token' },
  result: { label: '최종 값' },
};

const OPS = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b + 0, '/': (a, b) => Math.trunc(a / b) + 0 };

// 올바른 식인지 미리 계산해 보고, 아니면 이유를 돌려줌
function check(tokens) {
  const st = [];
  for (const tok of tokens) {
    if (!OPS[tok]) {
      st.push(Number(tok));
      continue;
    }
    if (st.length < 2) return `"${tok}" 앞에 숫자가 두 개 있어야 함`;
    const b = st.pop();
    const a = st.pop();
    if (tok === '/' && b === 0) return '0으로 나눌 수 없음';
    const v = OPS[tok](a, b);
    if (Math.abs(v) > 2147483647) return '계산 결과가 32비트 정수를 넘음';
    st.push(v);
  }
  return st.length === 1 ? null : '마지막에 숫자가 하나만 남아야 함';
}

export function parseInput(text) {
  const tokens = String(text).trim().split(/[\s,]+/).map((x) => x.replace(/^"(.*)"$/, '$1')).filter(Boolean);
  if (tokens.length < 1 || tokens.length > 13) return { ok: false, error: `token은 1~13개여야 함 (현재 ${tokens.length}개)` };
  const bad = tokens.find((x) => !Object.hasOwn(OPS, x) && !(/^-?\d+$/.test(x) && Math.abs(+x) <= 200));
  if (bad) return { ok: false, error: `-200~200 정수나 + - * / 만 쓸 수 있음: "${bad}"` };
  const error = check(tokens);
  return error ? { ok: false, error } : { ok: true, value: tokens };
}
export const formatInput = (tokens) => tokens.join(' ');
export const inputLabel = 'tokens';
export const inputPlaceholder = '예: 2 1 + 3 *';

export const defaultInput = ['2', '1', '+', '3', '*'];

export const presets = [
  { label: '예시 1', value: ['2', '1', '+', '3', '*'] },
  { label: '예시 2', value: ['4', '13', '5', '/', '+'] },
  { label: '예시 3', value: ['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+'] },
  { label: '순서가 중요', value: ['8', '3', '-', '2', '/'] },
  { label: '음수 나눗셈', value: ['-7', '2', '/'] },
];

export function run(tokens) {
  const t = new ArrayTrace(tokens);
  const st = [];
  const row = (topRole, label = 'st') => ({ label, cells: st.map((v, k) => ({ text: String(v), role: k === st.length - 1 ? topRole : undefined, mark: k === st.length - 1 ? 'top' : undefined })) });
  const marks = (i) => ({ ...Object.fromEntries(tokens.slice(0, i).map((_, p) => [p, 'done'])), ...(i < tokens.length ? { [i]: 'pivot' } : {}) });

  t.record({ phase: 0, line: L.init, aux: [row()], text: '빈 stack에서 시작함. 숫자는 쌓고, 연산자를 만나면 맨 위 두 개를 꺼내 계산함.' });

  tokens.forEach((token, i) => {
    const op = Object.hasOwn(OPS, token) ? OPS[token] : null;
    if (!op) {
      st.push(Number(token));
      t.record({ phase: 1, line: L.push, vars: { token }, pointers: { token: i }, roles: marks(i), aux: [row('pivot')], text: `숫자 "${token}". stoi로 바꿔 쌓음.` });
      return;
    }
    const b = st.pop();
    const a = st.pop();
    t.record({
      phase: 2,
      line: L.a,
      vars: { token, a, b },
      pointers: { token: i },
      roles: marks(i),
      aux: [row(), { label: '꺼낸 값', cells: [{ text: String(a), role: 'compare', mark: 'a' }, { text: String(b), role: 'compare', mark: 'b' }] }],
      text: `연산자 "${token}". 먼저 나온 것이 오른쪽 값 b = ${b}, 그다음이 왼쪽 값 a = ${a}.`,
    });
    const v = op(a, b);
    st.push(v);
    t.record({
      phase: 2,
      line: L.apply,
      vars: { token, a, b },
      pointers: { token: i },
      roles: marks(i),
      aux: [row('target')],
      text: `${a} ${token} ${b < 0 ? `(${b})` : b} = ${v}. 결과를 다시 쌓음.${token === '/' && a % b !== 0 ? ' 정수 나눗셈은 0 쪽으로 버림.' : ''}`,
    });
  });

  t.record({ phase: 3, line: L.ret, roles: marks(tokens.length), aux: [row('result')], answer: st.at(-1), text: `남은 값 하나가 답임. return ${st.at(-1)}.` });
  return t.steps;
}
