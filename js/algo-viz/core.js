// 알고리즘 시각화 위젯 진입점.
//
// 페이지의 <div class="algo-viz" data-algo="이름" data-input="1,3,5">를 찾아
// algorithms/이름.js 모듈을 불러와 위젯을 붙임. 한 페이지에 여러 개를 둘 수 있음.
//
// 알고리즘 모듈이 내보내야 하는 것:
//   title, code(줄 배열), phases(단계 이름), roles({ name: { label, tag? } }),
//   defaultInput, presets([{ label, value }]), run(input) -> steps
// 입력이 정수 배열 하나면 inputLimits만 주면 됨. 그 밖의 입력(배열 + target, 문자열 등)은
//   parseInput(text) -> { ok, value } | { ok: false, error }, formatInput(value) -> text,
//   inputLabel(입력칸 이름), inputPlaceholder 를 함께 내보냄.
// 값이 긴 문자열이면 cellWidth(칸 최대 너비 px)를 내보내면 칸이 넓어짐.
// 칸이 20개를 넘으면 compact = true로 칸을 좁힘.
// step 형식은 trace.js의 ArrayTrace.record 참고. 배열 밖 상태는 step.aux (aux-view.js).
//
// 새 알고리즘 추가 순서:
//   1. algorithms/<이름>.js 작성. ArrayTrace로 실제 알고리즘을 실행하며 step을 record
//      (0031-next-permutation.js가 예시. 역할 이름은 algo-viz.css에 색이 있는 compare/pivot/target/done/result 중에서 고름)
//      code는 글의 C++ 코드와 글자 하나까지 같아야 함 (tests/algo-viz/articles.test.mjs가 확인)
//   2. tests/algo-viz/<이름>.test.mjs 작성. Brute Force 결과와 비교
//   3. 글에서 {{< algo-viz algo="<이름>" input="..." >}} 사용. CSS/JS는 baseof.html이 이 shortcode가 있는 페이지에만 붙임
// 배열 + 보조 상태로 표현되지 않는 것(트리, 그래프, 격자)이 필요해지면 그때 새 view를 추가함.

import { ArrayView } from './array-view.js';
import { AuxView } from './aux-view.js';
import { CodeView } from './code-view.js';
import { Player } from './player.js';
import { inputApi } from './trace.js';

const SPEEDS = [0.5, 1, 1.5, 2];

function h(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  node.append(...children);
  return node;
}

// 설명 문장의 `코드` 부분만 <code>로 감쌈. 나머지는 textContent로 넣어 HTML 해석을 막음
function inline(text) {
  return text.split('`').map((part, k) => (k % 2 ? h('code', { text: part }) : document.createTextNode(part)));
}

export function mount(root, algo, input) {
  let steps = [];
  const io = inputApi(algo);

  // 문자열처럼 긴 값은 algo.cellWidth(px)로 칸을 넓힘 (정사각형 대신 고정 높이)
  if (algo.cellWidth) {
    root.classList.add('is-wide');
    root.style.setProperty('--av-cell-w', `${algo.cellWidth}px`);
  }
  // 칸이 많으면(체 같은 문제) algo.compact로 칸을 좁힘
  if (algo.compact) root.classList.add('is-compact');

  // ── 뼈대 ─────────────────────────────────────────────
  const phaseButtons = algo.phases.map((name, k) =>
    h('button', { type: 'button', class: 'av-phase', 'data-phase': k }, [
      h('span', { class: 'av-phase-no', text: k + 1 }),
      h('span', { class: 'av-phase-name', text: name }),
    ]),
  );
  const stage = h('div', { class: 'av-stage' });
  const legend = h(
    'ul',
    { class: 'av-legend', 'aria-label': '색상 범례' },
    Object.entries(algo.roles).map(([role, r]) =>
      h('li', { 'data-role': role }, [h('span', { class: 'av-swatch' }), document.createTextNode(r.label)]),
    ),
  );
  const stepLabel = h('span', { class: 'av-step-label' });
  const vars = h('span', { class: 'av-vars' });
  const text = h('p', { class: 'av-text' });
  const explain = h('div', { class: 'av-explain', 'aria-live': 'polite' }, [
    h('div', { class: 'av-explain-head' }, [stepLabel, vars]),
    text,
  ]);
  const codePanel = h('div', { class: 'av-code-panel' }, [h('div', { class: 'av-panel-title', text: 'C++' })]);

  const btn = (label, title) => h('button', { type: 'button', class: 'av-btn', title, 'aria-label': title, text: label });
  const resetBtn = btn('⟲', '처음으로');
  const prevBtn = btn('◀', '이전 단계');
  const playBtn = btn('▶ 재생', '자동 재생');
  playBtn.classList.add('av-btn-primary');
  const nextBtn = btn('▶', '다음 단계');
  const speed = h(
    'select',
    { class: 'av-select', 'aria-label': '재생 속도' },
    SPEEDS.map((s) => h('option', { value: s, text: `${s}×` })),
  );
  speed.value = '1';
  const bar = h('span', { class: 'av-progress-fill' });
  const progress = h('div', { class: 'av-progress', role: 'progressbar', 'aria-label': '진행률', 'aria-valuemin': 1 }, [bar]);
  const progressText = h('span', { class: 'av-progress-text' });

  const field = h('input', {
    class: 'av-field',
    type: 'text',
    autocomplete: 'off',
    spellcheck: 'false',
    placeholder: algo.inputPlaceholder || `예: ${io.format(algo.defaultInput)}`,
  });
  const error = h('p', { class: 'av-error', role: 'alert' });
  const presetButtons = algo.presets.map((p) =>
    h('button', { type: 'button', class: 'av-chip', title: io.format(p.value), text: p.label }),
  );
  const form = h('form', { class: 'av-input' }, [
    h('div', { class: 'av-input-row' }, [
      h('label', { class: 'av-input-label' }, [h('span', { text: algo.inputLabel || '배열 입력' }), field]),
      h('button', { type: 'submit', class: 'av-btn av-btn-primary', text: '실행' }),
    ]),
    h('div', { class: 'av-presets' }, presetButtons),
    error,
  ]);

  root.replaceChildren(
    h('div', { class: 'av-head' }, [
      h('div', { class: 'av-title' }, [h('span', { class: 'av-badge', text: 'Interactive' }), h('strong', { text: algo.title })]),
      h('div', { class: 'av-phases' }, phaseButtons),
    ]),
    h('div', { class: 'av-body' }, [h('div', { class: 'av-visual' }, [stage, legend, explain]), codePanel]),
    h('div', { class: 'av-controls' }, [
      h('div', { class: 'av-buttons' }, [resetBtn, prevBtn, playBtn, nextBtn]),
      h('label', { class: 'av-speed' }, [document.createTextNode('속도'), speed]),
      h('div', { class: 'av-progress-wrap' }, [progress, progressText]),
    ]),
    form,
  );
  root.dataset.mounted = 'true';

  const arrayView = new ArrayView(stage, algo.roles);
  const auxView = new AuxView(stage);
  const codeView = new CodeView(codePanel, algo.code);

  // ── 상태 → 화면 ───────────────────────────────────────
  function show(index, prev) {
    const step = steps[index];
    const animate = prev !== null && Math.abs(index - prev) === 1;
    arrayView.render(step, { animate, duration: Math.min(550, player.delay * 0.6) });
    auxView.render(step.aux);
    codeView.highlight(step.line);

    stepLabel.textContent = `Step ${step.phase + 1} · ${algo.phases[step.phase]}`;
    vars.textContent = Object.entries(step.vars).map(([k, v]) => `${k} = ${v}`).join('  ·  ');
    text.replaceChildren(...inline(step.text));

    const seen = new Set(steps.map((s) => s.phase));
    phaseButtons.forEach((b, k) => {
      b.classList.toggle('is-current', k === step.phase);
      b.classList.toggle('is-past', k < step.phase);
      b.classList.toggle('is-skipped', !seen.has(k));
      b.disabled = !seen.has(k);
      b.title = seen.has(k) ? `${algo.phases[k]} 단계로 이동` : '이 입력에서는 실행되지 않는 단계';
    });

    bar.style.width = `${((index + 1) / steps.length) * 100}%`;
    progress.setAttribute('aria-valuemax', steps.length);
    progress.setAttribute('aria-valuenow', index + 1);
    progressText.textContent = `${index + 1} / ${steps.length}`;
    prevBtn.disabled = index === 0;
    resetBtn.disabled = index === 0;
    nextBtn.disabled = index === steps.length - 1;
  }

  const player = new Player({
    onChange: show,
    onPlayState(playing) {
      playBtn.textContent = playing ? '❚❚ 일시 정지' : '▶ 재생';
      playBtn.setAttribute('aria-label', playing ? '일시 정지' : '자동 재생');
      root.classList.toggle('is-playing', playing);
    },
  });

  function load(value) {
    steps = algo.run(value);
    field.value = io.format(value);
    error.textContent = '';
    player.load(steps.length);
  }

  // ── 조작 ─────────────────────────────────────────────
  const manual = (fn) => () => {
    player.pause();
    fn();
  };
  resetBtn.addEventListener('click', manual(() => player.reset()));
  prevBtn.addEventListener('click', manual(() => player.prev()));
  nextBtn.addEventListener('click', manual(() => player.next()));
  playBtn.addEventListener('click', () => player.toggle());
  speed.addEventListener('change', () => player.setSpeed(Number(speed.value)));
  phaseButtons.forEach((b, k) =>
    b.addEventListener('click', manual(() => player.goTo(steps.findIndex((s) => s.phase === k)))),
  );
  root.addEventListener('keydown', (e) => {
    if (e.target.closest('input, select, textarea')) return;
    if (e.key === 'ArrowLeft') manual(() => player.prev())();
    else if (e.key === 'ArrowRight') manual(() => player.next())();
    else return;
    e.preventDefault();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const parsed = io.parse(field.value);
    if (!parsed.ok) {
      error.textContent = parsed.error;
      return;
    }
    load(parsed.value);
  });
  presetButtons.forEach((b, k) => b.addEventListener('click', () => load(algo.presets[k].value)));

  load(input);
  return { player, load };
}

async function mountOne(root) {
  root.dataset.mounted = 'loading';
  const name = root.dataset.algo || '';
  try {
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`잘못된 알고리즘 이름: ${name}`);
    const algo = await import(new URL(`./algorithms/${name}.js`, import.meta.url));
    let input = algo.defaultInput;
    if (root.dataset.input) {
      const parsed = inputApi(algo).parse(root.dataset.input);
      if (parsed.ok) input = parsed.value;
    }
    mount(root, algo, input);
  } catch (err) {
    root.dataset.mounted = 'error';
    root.replaceChildren(h('p', { class: 'av-error', text: `시각화를 불러오지 못함 (${err.message})` }));
    console.error('[algo-viz]', err);
  }
}

document.querySelectorAll('.algo-viz[data-algo]:not([data-mounted])').forEach(mountOne);
