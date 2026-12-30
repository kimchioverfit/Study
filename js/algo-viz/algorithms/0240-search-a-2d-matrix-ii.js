// LeetCode 240. Search a 2D Matrix II — 오른쪽 위에서 출발해 열이나 행을 하나씩 지움
// code는 글의 Solution 코드 블록과 글자 하나까지 같아야 함.
// 위 배열은 지금 보고 있는 행 matrix[row], 아래 줄들은 행렬 전체 (지운 칸은 점선).

import { ArrayTrace } from '../trace.js';

export const title = 'Search a 2D Matrix II · 오른쪽 위에서 계단 탐색';

export const code = [
  "class Solution {",
  "public:",
  "    bool searchMatrix(vector<vector<int>>& matrix, int target) {",
  "        int m = matrix.size();      // 행 개수",
  "        int n = matrix[0].size();   // 열 개수",
  "        ",
  "        int row = 0;                // 첫 번째 행부터 시작",
  "        int col = n - 1;            // 마지막 열부터 시작",
  "        ",
  "        while (row < m && col >= 0) {",
  "            if (matrix[row][col] == target) {   // target을 찾은 경우",
  "                return true;",
  "            } else if (matrix[row][col] > target) { // target보다 큰 경우",
  "                col--;      // 열을 왼쪽으로 이동",
  "            } else { // target보다 작은 경우",
  "                row++;      // 행을 아래로 이동",
  "            }",
  "        }",
  "        return false;   // target이 없으면 false 반환",
  "    }",
  "};",
];

const L = { m: 4, n: 5, row: 7, col: 8, loop: 10, eq: 11, found: 12, gt: 13, left: 14, down: 16, notFound: 19 };

export const phases = ['초기 상태', '비교', '열 지우기', '행 지우기', '결과'];

export const roles = {
  compare: { label: '지금 칸 matrix[row][col]', tag: 'col' },
  done: { label: '지운 칸 (target일 수 없음)' },
  result: { label: 'target 발견' },
};

// "1, 4, 7 / 2, 5, 8; 5" — 행은 / 로, target은 ; 뒤에
export function parseInput(text) {
  const parts = String(text).split(';');
  if (parts.length !== 2) return { ok: false, error: '"행 / 행 / …; target" 형식이어야 함' };
  const rows = parts[0].split('/').map((r) => r.trim());
  if (rows.length < 1 || rows.length > 5) return { ok: false, error: '행은 1~5개여야 함' };
  const matrix = [];
  for (const r of rows) {
    const toks = r.replace(/^\[|\]$/g, '').split(/[\s,]+/).filter(Boolean);
    if (toks.length < 1 || toks.length > 6) return { ok: false, error: '한 행의 원소는 1~6개여야 함' };
    const row = [];
    for (const tok of toks) {
      if (!/^-?\d+$/.test(tok)) return { ok: false, error: `정수가 아닌 값이 있음: "${tok}"` };
      const x = Number(tok);
      if (x < -99 || x > 99) return { ok: false, error: `값은 -99~99 범위여야 함: ${x}` };
      row.push(x);
    }
    matrix.push(row);
  }
  const n = matrix[0].length;
  if (matrix.some((r) => r.length !== n)) return { ok: false, error: '모든 행의 길이가 같아야 함' };
  for (let i = 0; i < matrix.length; i++) {
    for (let j = 0; j < n; j++) {
      if (j > 0 && matrix[i][j - 1] > matrix[i][j]) return { ok: false, error: `${i}행이 왼쪽→오른쪽으로 오름차순이 아님` };
      if (i > 0 && matrix[i - 1][j] > matrix[i][j]) return { ok: false, error: `${j}열이 위→아래로 오름차순이 아님` };
    }
  }
  const t = parts[1].trim();
  if (!/^-?\d+$/.test(t)) return { ok: false, error: `target이 정수가 아님: "${t}"` };
  const target = Number(t);
  if (target < -99 || target > 99) return { ok: false, error: 'target은 -99~99 범위여야 함' };
  return { ok: true, value: { matrix, target } };
}
export const formatInput = ({ matrix, target }) => `${matrix.map((r) => r.join(', ')).join(' / ')}; ${target}`;
export const inputLabel = 'matrix; target';
export const inputPlaceholder = '예: 1, 4, 7 / 2, 5, 8 / 3, 6, 9; 5';

const BIG = [
  [1, 4, 7, 11, 15],
  [2, 5, 8, 12, 19],
  [3, 6, 9, 16, 22],
  [10, 13, 14, 17, 24],
  [18, 21, 23, 26, 30],
];

export const defaultInput = { matrix: BIG, target: 5 };

export const presets = [
  { label: '기본 예시 (5)', value: { matrix: BIG, target: 5 } },
  { label: '없는 값 (20)', value: { matrix: BIG, target: 20 } },
  { label: '왼쪽 아래 끝 (18)', value: { matrix: BIG, target: 18 } },
  { label: '오른쪽 위 바로 (15)', value: { matrix: BIG, target: 15 } },
  { label: '한 행', value: { matrix: [[-5, -1, 3, 8]], target: 3 } },
];

export function run({ matrix, target }) {
  const m = matrix.length;
  const n = matrix[0].length;
  const t = new ArrayTrace(matrix[0]);
  let row = 0;
  let col = n - 1;

  const gone = (i, j) => i < row || j > col;
  const grid = (hit) =>
    matrix.map((r, i) => ({
      label: `${i}행`,
      cells: r.map((v, j) => {
        const cell = { text: String(v) };
        if (hit && i === row && j === col) cell.role = 'result';
        else if (i === row && j === col && row < m && col >= 0) cell.role = 'compare';
        else if (gone(i, j)) cell.role = 'done';
        return cell;
      }),
    }));
  const rowRoles = (extra) => {
    const r = {};
    for (let j = 0; j < n; j++) if (j > col || row >= m) r[j] = 'done';
    return { ...r, ...extra };
  };
  const showRow = (i) => {
    for (let j = 0; j < n; j++) t.set(j, matrix[i][j]);
  };

  t.record({
    phase: 0,
    line: L.col,
    vars: { m, n, row, col, target },
    pointers: { col },
    roles: rowRoles({ [col]: 'compare' }),
    aux: grid(false),
    text: `row = 0, col = ${n - 1}. 오른쪽 위 칸 ${matrix[0][n - 1]}에서 출발함. 왼쪽은 작아지고 아래는 커지는 유일한 모서리임.`,
  });

  while (row < m && col >= 0) {
    const v = matrix[row][col];
    if (v === target) {
      t.record({
        phase: 4,
        line: L.found,
        vars: { row, col, 'matrix[row][col]': v, target },
        pointers: { col },
        roles: rowRoles({ [col]: 'result' }),
        aux: grid(true),
        answer: true,
        text: `matrix[${row}][${col}] = ${v} == target. return true.`,
      });
      return t.steps;
    }
    if (v > target) {
      const oldCol = col;
      col--;
      t.record({
        phase: 2,
        line: L.left,
        vars: { row, col, 'matrix[row][col]': v, target },
        pointers: col >= 0 ? { col } : {},
        roles: rowRoles(col >= 0 ? { [col]: 'compare' } : {}),
        aux: grid(false),
        text: `${v} > ${target}. ${oldCol}열의 아래쪽은 ${v}보다 더 크므로 ${oldCol}열 전체를 지움. col--.`,
      });
    } else {
      const oldRow = row;
      row++;
      if (row < m) showRow(row);
      t.record({
        phase: 3,
        line: L.down,
        vars: { row, col, 'matrix[row][col]': v, target },
        pointers: row < m ? { col } : {},
        roles: rowRoles(row < m ? { [col]: 'compare' } : {}),
        aux: grid(false),
        text: `${v} < ${target}. ${oldRow}행의 왼쪽은 ${v}보다 더 작으므로 ${oldRow}행 전체를 지움. row++.`,
      });
    }
  }

  t.record({
    phase: 4,
    line: L.notFound,
    vars: { row, col, target },
    roles: rowRoles({}),
    aux: grid(false),
    answer: false,
    text: `${row >= m ? 'row가 아래로' : 'col이 왼쪽으로'} 벗어남. 모든 칸이 지워졌으므로 return false. 움직인 횟수는 많아야 m + n번임.`,
  });
  return t.steps;
}
