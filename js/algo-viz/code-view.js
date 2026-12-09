// Code Highlighter: 코드 줄을 그리고 현재 실행 중인 줄을 강조함.

export class CodeView {
  constructor(container, lines, language = 'C++') {
    // <pre>를 쓰면 본문의 .post-body pre 스타일(어두운 배경)이 덮어쓰므로 div로 그림
    const box = document.createElement('div');
    box.className = 'av-code';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', `${language} 코드`);
    this.lines = lines.map((text, k) => {
      const row = document.createElement('span');
      row.className = 'av-code-line';
      const no = document.createElement('span');
      no.className = 'av-code-no';
      no.textContent = k + 1;
      no.setAttribute('aria-hidden', 'true');
      const src = document.createElement('code');
      src.textContent = text;
      row.append(no, src);
      box.append(row);
      return row;
    });
    container.append(box);
    this.active = null;
  }

  // line: 1부터 시작하는 줄 번호
  highlight(line) {
    if (this.active) {
      this.active.classList.remove('is-active');
      this.active.removeAttribute('aria-current');
    }
    this.active = this.lines[line - 1] || null;
    if (this.active) {
      this.active.classList.add('is-active');
      this.active.setAttribute('aria-current', 'step');
    }
  }
}
