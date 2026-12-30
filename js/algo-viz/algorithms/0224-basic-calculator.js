// LeetCode 224. Basic Calculator — 괄호를 만날 때만 지금까지의 결과와 부호를 쌓음
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.

import { ArrayTrace } from '../trace.js';

export const title = 'Basic Calculator · 괄호에서만 stack';

export const code = [
  "class Solution {",
  "public:",
  "    int calculate(string s) {",
  "        stack<int> nums, ops;",
  "        int num = 0, res = 0, sign = 1;",
  "        //+, - 밖에 없으므로 sign 을 +, -로 이용한다.",
  "        ",
  "        for (char c : s) {",
  "            if (isdigit(c)) {",
  "                num = num * 10 + (c - '0');",
  "            } else {",
  "                res += sign * num;",
  "                num = 0;",
  "                ",
  "                if (c == '+') {",
  "                    sign = 1;",
  "                } else if (c == '-') {",
  "                    sign = -1;",
  "                } else if (c == '(') {",
  "                    //괄호를 만날때만 stack",
  "                    nums.push(res);",
  "                    ops.push(sign);",
  "                    res = 0;",
  "                    sign = 1;",
  "                } else if (c == ')') {",
  "                    res = nums.top() + ops.top() * res;",
  "                    nums.pop();",
  "                    ops.pop();",
  "                }",
  "            }",
  "        }",
  "        ",
  "        return res + sign * num;",
  "    }",
  "};",
];

const L = { init: 5, digit: 10, flush: 13, plus: 16, minus: 18, open: 24, close: 28, ret: 33 };

export const phases = ['초기 상태', '숫자 · 부호', '괄호', '결과'];

export const roles = {
  pivot: { label: '지금 보는 글자' },
  done: { label: '처리한 글자' },
  target: { label: '방금 쌓은 값' },
  result: { label: '계산 끝' },
};

export const compact = true;

// 올바른 식인지 확인하면서 값을 구함 (문법: 식 = [-]항 {(+|-)항}, 항 = 숫자 | (식))
export function evaluate(s) {
  let p = 0;
  const skip = () => {
    while (s[p] === ' ') p++;
  };
  const term = () => {
    skip();
    if (s[p] === '(') {
      p++;
      const v = expr();
      skip();
      if (s[p++] !== ')') return NaN;
      return v;
    }
    const m = /^\d+/.exec(s.slice(p));
    if (!m) return NaN;
    p += m[0].length;
    return Number(m[0]);
  };
  const expr = () => {
    skip();
    let v;
    if (s[p] === '-') {
      p++;
      v = -term();
    } else v = term();
    for (skip(); s[p] === '+' || s[p] === '-'; skip()) v = s[p++] === '+' ? v + term() : v - term();
    return v;
  };
  const v = expr();
  skip();
  return p === s.length ? v + 0 : NaN;
}

export function parseInput(text) {
  const raw = String(text);
  const q = /^\s*"(.*)"\s*$/.exec(raw);
  const s = q ? q[1] : raw.trim();
  if (s.length < 1 || s.length > 24) return { ok: false, error: `1~24글자여야 함 (현재 ${s.length})` };
  if (!/^[\d+\-() ]+$/.test(s)) return { ok: false, error: '숫자, +, -, 괄호, 공백만 쓸 수 있음' };
  if (/\d{4,}/.test(s)) return { ok: false, error: '숫자는 세 자리까지 쓸 수 있음' };
  if (Number.isNaN(evaluate(s))) return { ok: false, error: '올바른 식이 아님 (괄호 짝과 연산자를 확인)' };
  return { ok: true, value: s };
}
export const formatInput = (s) => (/^\s|\s$/.test(s) ? `"${s}"` : s);
export const inputLabel = 's';
export const inputPlaceholder = '예: (1+(4+5+2)-3)+(6+8)';

export const defaultInput = '(1+(4+5+2)-3)+(6+8)';

export const presets = [
  { label: '예시 3', value: '(1+(4+5+2)-3)+(6+8)' },
  { label: '예시 1', value: '1 + 1' },
  { label: '예시 2', value: ' 2-1 + 2 ' },
  { label: '괄호 앞 빼기', value: '10-(2+3)' },
  { label: '맨 앞 음수', value: '-(3-12)' },
];

const mul = (a, b) => a * b + 0; // -0을 0으로

export function run(s) {
  const t = new ArrayTrace(s.split('').map((c) => (c === ' ' ? '␣' : c)));
  const nums = [];
  const ops = [];
  let num = 0;
  let res = 0;
  let sign = 1;
  const rows = (hot) => [
    { label: 'nums', cells: nums.map((v, k) => ({ text: String(v), role: hot && k === nums.length - 1 ? 'target' : undefined })) },
    { label: 'ops', cells: ops.map((v, k) => ({ text: v > 0 ? '+1' : '-1', role: hot && k === ops.length - 1 ? 'target' : undefined })) },
  ];
  const vars = () => ({ res, sign, num });
  const marks = (i) => ({ ...Object.fromEntries([...Array(i).keys()].map((p) => [p, 'done'])), ...(i < s.length ? { [i]: 'pivot' } : {}) });

  t.record({ phase: 0, line: L.init, vars: vars(), aux: rows(), text: 'res는 지금 괄호 안의 합, sign은 다음 숫자에 붙을 부호, num은 읽고 있는 숫자임.' });

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (/\d/.test(c)) {
      const old = num;
      num = num * 10 + Number(c);
      t.record({ phase: 1, line: L.digit, vars: vars(), pointers: { c: i }, roles: marks(i), aux: rows(), text: `숫자 '${c}'. num = ${old} × 10 + ${c} = ${num}.` });
      continue;
    }
    const before = res;
    const added = mul(sign, num);
    res += added;
    num = 0;
    const flush = added ? `먼저 res = ${before} ${added < 0 ? '-' : '+'} ${Math.abs(added)} = ${res}. ` : '';
    if (c === '+' || c === '-') {
      sign = c === '+' ? 1 : -1;
      t.record({ phase: 1, line: c === '+' ? L.plus : L.minus, vars: vars(), pointers: { c: i }, roles: marks(i), aux: rows(), text: `${flush}'${c}'이므로 sign = ${sign}.` });
    } else if (c === '(') {
      nums.push(res);
      ops.push(sign);
      const saved = [res, sign];
      res = 0;
      sign = 1;
      t.record({ phase: 2, line: L.open, vars: vars(), pointers: { c: i }, roles: marks(i), aux: rows(true), text: `'('. 바깥의 res(${saved[0]})와 괄호 앞 부호(${saved[1]})를 쌓고, 괄호 안은 res = 0, sign = 1에서 새로 시작함.` });
    } else if (c === ')') {
      const inner = res;
      const outer = nums.pop();
      const sg = ops.pop();
      res = outer + mul(sg, inner);
      t.record({ phase: 2, line: L.close, vars: vars(), pointers: { c: i }, roles: marks(i), aux: rows(), text: `${flush}')'. 괄호 안의 값은 ${inner}. 쌓아 둔 값과 합쳐 res = ${outer} + (${sg}) × (${inner}) = ${res}.` });
    } else {
      t.record({ phase: 1, line: L.flush, vars: vars(), pointers: { c: i }, roles: marks(i), aux: rows(), text: `${flush}공백은 부호나 괄호가 아니라 더 할 일이 없음.` });
    }
  }

  const answer = res + mul(sign, num);
  t.record({
    phase: 3,
    line: L.ret,
    vars: vars(),
    roles: Object.fromEntries(s.split('').map((_, p) => [p, 'result'])),
    aux: rows(),
    answer,
    text: num ? `마지막 숫자가 아직 남아 있음. return ${res} + (${sign}) × ${num} = ${answer}.` : `남은 숫자가 없음(num = 0). return ${answer}.`,
  });
  return t.steps;
}
