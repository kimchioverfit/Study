// Array Visualizer + Animation: step 하나를 블록 배열로 그리고, 원소 이동은 FLIP으로 애니메이션함.
//
// 그리드 행: 1 포인터(i, j) / 2 블록 / 3 index / 4 역할 태그 / 5 구간 괄호
// 블록은 원소 id로 재사용함. 위치가 바뀐 블록만 이전 위치에서 새 위치로 미끄러지듯 움직임.

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export class ArrayView {
  // roles: { name: { label, tag? } }
  constructor(container, roles) {
    this.roles = roles;
    this.grid = el('div', 'av-grid');
    this.grid.setAttribute('role', 'img');
    container.append(this.grid);
    this.cells = new Map(); // id -> element
    this.dynamic = []; // 포인터 · 태그 · 구간처럼 매 단계 다시 그리는 요소
    this.key = '';
  }

  build(step) {
    const n = step.array.length;
    this.grid.replaceChildren();
    this.grid.style.setProperty('--av-n', Math.max(n, 1));
    this.cells.clear();
    this.dynamic = [];
    if (n === 0) {
      const empty = el('div', 'av-empty', '빈 배열');
      empty.style.gridRow = 2;
      this.grid.append(empty);
    }
    step.ids.forEach((id, pos) => {
      const cell = el('div', 'av-cell', step.array[pos]);
      cell.style.gridRow = 2;
      this.cells.set(id, cell);
      this.grid.append(cell);
    });
    for (let pos = 0; pos < n; pos++) {
      const idx = el('div', 'av-index', pos);
      idx.style.gridRow = 3;
      idx.style.gridColumn = pos + 1;
      this.grid.append(idx);
    }
  }

  render(step, { animate = false, duration = 450 } = {}) {
    // 입력 배열이 바뀌었을 때만 블록을 새로 만듦
    const key = step.ids.slice().sort((x, y) => x - y).join(',');
    if (key !== this.key) {
      this.key = key;
      this.build(step);
      animate = false;
    }
    animate = animate && !reducedMotion();

    const first = new Map();
    if (animate) for (const [id, cell] of this.cells) first.set(id, cell.getBoundingClientRect().left);

    // 블록: 위치 · 값 · 역할
    step.ids.forEach((id, pos) => {
      const cell = this.cells.get(id);
      const role = step.roles[pos] || '';
      cell.style.gridColumn = pos + 1;
      // nums[k] = v 처럼 값만 바뀐 칸은 잠깐 커졌다 돌아와서 바뀐 것을 알려 줌
      const changed = cell.textContent !== String(step.array[pos]);
      cell.textContent = step.array[pos];
      if (changed && animate) {
        cell.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration, easing: 'ease-out' });
      }
      cell.dataset.role = role;
      const label = role && this.roles[role] ? `, ${this.roles[role].label}` : '';
      cell.setAttribute('aria-label', `index ${pos}: ${step.array[pos]}${label}`);
    });

    // 포인터 · 태그 · 구간은 매 단계 새로 그림
    for (const node of this.dynamic) node.remove();
    this.dynamic = [];
    const add = (node, row, colStart, colEnd = colStart + 1) => {
      node.style.gridRow = row;
      node.style.gridColumn = `${colStart} / ${colEnd}`;
      this.grid.append(node);
      this.dynamic.push(node);
    };

    const byPos = new Map();
    for (const [name, pos] of Object.entries(step.pointers)) {
      if (pos < 0 || pos >= step.array.length) continue;
      byPos.set(pos, [...(byPos.get(pos) || []), name]);
    }
    // 한 칸에 여러 포인터가 모이면 옆으로 넘치지 않게 이름을 세로로 쌓음
    for (const [pos, names] of byPos) add(el('div', names.length > 1 ? 'av-pointer is-multi' : 'av-pointer', names.join('\n')), 1, pos + 1);

    step.array.forEach((_, pos) => {
      const role = step.roles[pos];
      const tag = role && this.roles[role] && this.roles[role].tag;
      if (!tag) return;
      const node = el('div', 'av-tag', tag);
      node.dataset.role = role;
      add(node, 4, pos + 1);
    });

    if (step.range && step.range.from <= step.range.to) {
      const node = el('div', 'av-range');
      node.append(el('span', 'av-range-label', step.range.label));
      add(node, 5, step.range.from + 1, step.range.to + 2);
    }

    this.grid.setAttribute('aria-label', `배열 [${step.array.join(', ')}]`);

    if (!animate) return;
    for (const [id, cell] of this.cells) {
      const dx = first.get(id) - cell.getBoundingClientRect().left;
      if (Math.abs(dx) < 1) continue;
      // 오른쪽으로 가는 블록은 위로, 왼쪽으로 가는 블록은 아래로 돌아 지나가게 해서 서로 겹치지 않게 함
      const lift = dx < 0 ? -18 : 18;
      cell.animate(
        [
          { transform: `translate(${dx}px, 0)` },
          { transform: `translate(${dx / 2}px, ${lift}px)`, offset: 0.5 },
          { transform: 'translate(0, 0)' },
        ],
        { duration, easing: 'ease-in-out' },
      );
    }
  }
}
