// Aux View: 배열 밖의 보조 상태(hash map, stack, dp 배열, 결과 등)를 이름표 붙은 작은 칸 줄로 그림.
//
// step.aux = [{ label, cells: [{ text, role?, mark? }], empty? }]
//   text  칸 안 글자 (예: "7→1" 같은 key→value도 문자열로 넘김)
//   role  ArrayView와 같은 역할 이름 → 같은 색
//   mark  칸 아래 작은 표시 (index, 포인터 이름 등)
//   empty 칸이 없을 때 보여 줄 말 (기본 "비어 있음")

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export class AuxView {
  constructor(container) {
    this.box = el('div', 'av-aux');
    container.append(this.box);
  }

  render(rows = []) {
    this.box.hidden = rows.length === 0;
    this.box.replaceChildren(
      ...rows.map((row) => {
        const line = el('div', 'av-aux-row');
        line.append(el('span', 'av-aux-label', row.label));
        const cells = el('div', 'av-aux-cells');
        if (!row.cells.length) cells.append(el('span', 'av-aux-empty', row.empty || '비어 있음'));
        for (const c of row.cells) {
          const item = el('span', 'av-aux-item');
          const cell = el('span', 'av-aux-cell', c.text);
          if (c.role) cell.dataset.role = c.role;
          item.append(cell);
          if (c.mark !== undefined) item.append(el('span', 'av-aux-mark', c.mark));
          cells.append(item);
        }
        line.append(cells);
        return line;
      }),
    );
  }
}
