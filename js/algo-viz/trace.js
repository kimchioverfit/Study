// Execution State: 배열 알고리즘이 실행되는 동안 상태를 기록함. DOM에 의존하지 않음.
//
// 각 원소에 처음 위치를 id로 붙여 두고 swap/reverse 때 값과 함께 옮김.
// 렌더러는 id로 같은 블록을 찾아 이동 애니메이션을 만들 수 있음 (중복 값이 있어도 구분됨).

export class ArrayTrace {
  constructor(values) {
    this.values = values.slice();
    this.ids = values.map((_, k) => k);
    this.steps = [];
  }

  swap(a, b) {
    const v = this.values;
    const id = this.ids;
    [v[a], v[b]] = [v[b], v[a]];
    [id[a], id[b]] = [id[b], id[a]];
  }

  // nums[k] = value 처럼 값을 덮어씀. 원소 id는 그대로라 블록은 움직이지 않고 값만 바뀜
  set(k, value) {
    this.values[k] = value;
  }

  // [from, to] 양 끝 포함 구간을 뒤집음. from > to 이면 아무 일도 없음.
  reverse(from, to) {
    for (let l = from, r = to; l < r; l++, r--) this.swap(l, r);
  }

  // std::sort 자리. 원소 id를 함께 옮겨서 블록이 정렬된 자리로 이동하는 애니메이션이 나옴
  sort() {
    const v = this.values;
    for (let a = 1; a < v.length; a++) for (let b = a; b > 0 && v[b - 1] > v[b]; b--) this.swap(b - 1, b);
  }

  // step: { phase, line, text, roles, pointers, range, vars, aux }
  //   roles    { index: roleName }        블록 강조 (compare / pivot / target / done / result)
  //   pointers { name: index }            블록 위에 붙는 포인터 이름 (i, j …)
  //   range    { from, to, label }        인덱스 아래 괄호로 표시할 구간
  //   vars     { name: value }            변수 값
  //   aux      [{ label, cells }]         배열 밖 보조 상태 (aux-view.js 참고)
  record(step) {
    this.steps.push({
      roles: {},
      pointers: {},
      range: null,
      vars: {},
      aux: [],
      ...step,
      array: this.values.slice(),
      ids: this.ids.slice(),
    });
  }
}

// "1, 3, 5" / "[1 3 5]" 같은 입력을 정수 배열로 바꿈.
export function parseIntArray(text, { minLength = 1, maxLength = 12, min = -999, max = 999 } = {}) {
  const body = String(text).trim().replace(/^\[|\]$/g, '').trim();
  const tokens = body === '' ? [] : body.split(/[\s,]+/).filter(Boolean);

  if (tokens.length < minLength || tokens.length > maxLength) {
    return { ok: false, error: `원소는 ${minLength}~${maxLength}개여야 함 (현재 ${tokens.length}개)` };
  }
  const value = [];
  for (const tok of tokens) {
    if (!/^-?\d+$/.test(tok)) return { ok: false, error: `정수가 아닌 값이 있음: "${tok}"` };
    const x = Number(tok);
    if (x < min || x > max) return { ok: false, error: `값은 ${min}~${max} 범위여야 함: ${x}` };
    value.push(x);
  }
  return { ok: true, value };
}

// 입력 읽기/쓰기. 알고리즘이 따로 정하지 않으면 정수 배열 하나로 봄
export function inputApi(algo) {
  return {
    parse: algo.parseInput || ((text) => parseIntArray(text, algo.inputLimits)),
    format: algo.formatInput || ((value) => value.join(', ')),
  };
}

// "2, 7, 11, 15; 9" 처럼 ; 로 구분한 여러 입력을 읽음.
// fields: [{ name, label, type: 'ints' | 'int' | 'str', ...제한 }]
//   ints: parseIntArray 제한(minLength, maxLength, min, max) · int: min, max · str: minLength, maxLength, pattern, patternError
export function parseFields(text, fields) {
  const parts = String(text).split(';');
  if (parts.length !== fields.length) {
    return { ok: false, error: `"${fields.map((f) => f.label).join('; ')}" 형식으로 ; 로 나눠 입력해야 함` };
  }
  const value = {};
  for (let k = 0; k < fields.length; k++) {
    const f = fields[k];
    const raw = parts[k].trim();
    if (f.type === 'ints') {
      const r = parseIntArray(raw, f);
      if (!r.ok) return { ok: false, error: `${f.label}: ${r.error}` };
      value[f.name] = r.value;
    } else if (f.type === 'int') {
      const { min = -999, max = 999 } = f;
      if (!/^-?\d+$/.test(raw)) return { ok: false, error: `${f.label}: 정수가 아님 ("${raw}")` };
      const x = Number(raw);
      if (x < min || x > max) return { ok: false, error: `${f.label}: ${min}~${max} 범위여야 함` };
      value[f.name] = x;
    } else {
      const s = raw.replace(/^"(.*)"$/, '$1');
      const { minLength = 0, maxLength = 20 } = f;
      if (s.length < minLength || s.length > maxLength) {
        return { ok: false, error: `${f.label}: 길이는 ${minLength}~${maxLength}여야 함 (현재 ${s.length})` };
      }
      if (f.pattern && !f.pattern.test(s)) return { ok: false, error: `${f.label}: ${f.patternError || '허용하지 않는 문자가 있음'}` };
      value[f.name] = s;
    }
  }
  return { ok: true, value };
}

export function formatFields(value, fields) {
  return fields.map((f) => (f.type === 'ints' ? value[f.name].join(', ') : String(value[f.name]))).join('; ');
}
