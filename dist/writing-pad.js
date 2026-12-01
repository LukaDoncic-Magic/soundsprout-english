'use strict';

(() => {
  const panel = document.querySelector('#writing-panel');
  const main = document.querySelector('#main');
  const title = panel.querySelector('#writing-title');
  const close = panel.querySelector('.writing-close');
  const hint = panel.querySelector('.writing-hint');
  const examples = panel.querySelector('.writing-examples');
  const guide = panel.querySelector('.writing-guide');
  const undo = panel.querySelector('.writing-undo');
  const clear = panel.querySelector('.writing-clear');
  const status = panel.querySelector('.writing-status');
  const board = panel.querySelector('.writing-board');
  const ink = board.getContext('2d');

  const storageKey = 'soundsprout.zh.writing.v1';
  const pageLimit = 20;
  const strokeLimit = 100;
  const pointLimit = 160;
  const coordinateScale = 1000;
  const baselines = [0.28, 0.57, 0.86];

  const pages = new Map();
  let storageAvailable = true;
  let exercise = null;
  let activePage = '';
  let strokes = [];
  let clearedStrokes = [];
  let pointerId = null;
  let stroke = null;
  let exampleIndex = 0;
  let guideVisible = false;
  let panelOpen = false;
  let frame = 0;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) {
      for (const entry of saved.slice(-pageLimit)) {
        if (!Array.isArray(entry) || typeof entry[0] !== 'string' || !Array.isArray(entry[1])) continue;
        const valid = entry[1].slice(0, strokeLimit).filter(points =>
          Array.isArray(points) && points.length >= 2 && points.length <= pointLimit * 2 &&
          points.length % 2 === 0 && points.every(n => Number.isInteger(n) && n >= 0 && n <= coordinateScale)
        );
        if (valid.length) pages.set(entry[0], valid);
      }
    }
  } catch {
    storageAvailable = false;
  }

  function showStatus(message) {
    status.textContent = message || (storageAvailable
      ? '最近 20 页手写保存在此浏览器。'
      : '此浏览器无法保存手写，当前页面仍可练习。');
  }

  function savePage() {
    pages.delete(activePage);
    if (strokes.length) pages.set(activePage, strokes);
    if (pages.size > pageLimit) pages.delete(pages.keys().next().value);

    try {
      localStorage.setItem(storageKey, JSON.stringify([...pages]));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
    }
    showStatus();
    updateTools();
  }

  function currentExample() {
    return exercise?.examples[exampleIndex];
  }

  function updateTools() {
    const example = currentExample();
    guide.hidden = !example;
    guide.setAttribute('aria-pressed', String(Boolean(example && guideVisible)));
    guide.textContent = guideVisible ? '隐藏范字' : '显示范字';
    const label = '三行手写区，可用鼠标、手指或触控笔书写';
    board.setAttribute('aria-label', example && guideVisible ? label + '。范字为 ' + example.text : label);
    undo.disabled = !strokes.length && !clearedStrokes.length;
    clear.disabled = !strokes.length;
  }

  function updateVisibility() {
    panel.hidden = !panelOpen;
    main.classList.toggle('writing-open', panelOpen);
    document.querySelector('[data-writing-toggle]')?.setAttribute('aria-expanded', String(panelOpen));
    if (panelOpen) scheduleDraw();
  }

  function loadPage() {
    const key = exercise.examples.length > 1
      ? exercise.id + '/' + currentExample().key
      : exercise.id;
    if (key === activePage) return;
    activePage = key;
    strokes = [...(pages.get(activePage) || [])];
    clearedStrokes = [];
    showStatus();
  }

  function finishStroke() {
    if (!stroke) return;
    strokes.push(stroke);
    const captured = pointerId;
    stroke = null;
    pointerId = null;
    if (board.hasPointerCapture(captured)) board.releasePointerCapture(captured);
    savePage();
    scheduleDraw();
  }

  function setContext(next) {
    const sameExercise = exercise?.id === next?.id;
    const sameOptions = sameExercise && exercise?.examples.length === next?.examples.length;
    if (!sameOptions) finishStroke();
    exercise = next;

    if (!next) {
      panelOpen = false;
      updateVisibility();
      return;
    }

    if (!sameOptions) {
      exampleIndex = 0;
      guideVisible = !sameExercise && next.showGuide;
      loadPage();
      renderExamples();
    }
    hint.textContent = next.hint;
    updateTools();
    updateVisibility();
  }

  function renderExamples() {
    examples.hidden = exercise.examples.length < 2;
    examples.replaceChildren(...exercise.examples.map((example, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pill';
      button.setAttribute('aria-pressed', String(index === exampleIndex));
      button.textContent = example.label;
      button.addEventListener('click', () => {
        if (exampleIndex === index) return;
        finishStroke();
        exampleIndex = index;
        loadPage();
        for (const [i, option] of [...examples.children].entries()) {
          option.setAttribute('aria-pressed', String(i === index));
        }
        updateTools();
        scheduleDraw();
      });
      return button;
    }));
  }

  function setOpen(nextOpen) {
    if (!nextOpen) finishStroke();
    panelOpen = nextOpen;
    updateVisibility();
    if (panelOpen) {
      title.focus({preventScroll:true});
      panel.scrollIntoView({block:'nearest', inline:'nearest'});
    } else {
      document.querySelector('[data-writing-toggle]')?.focus();
    }
  }

  function scheduleDraw() {
    if (panelOpen && !frame) frame = requestAnimationFrame(draw);
  }

  function draw() {
    frame = 0;
    const {width, height} = board.getBoundingClientRect();
    if (!ink || !width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const pixelsWide = Math.round(width * ratio);
    const pixelsHigh = Math.round(height * ratio);
    if (board.width !== pixelsWide) board.width = pixelsWide;
    if (board.height !== pixelsHigh) board.height = pixelsHigh;

    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
    ink.clearRect(0, 0, width, height);
    drawLines(width, height);
    if (guideVisible && currentExample()) drawExample(currentExample().text, width, height);

    ink.strokeStyle = '#234d38';
    ink.fillStyle = '#234d38';
    ink.lineWidth = 2.5;
    ink.lineCap = 'round';
    ink.lineJoin = 'round';

    const dx = width / coordinateScale;
    const dy = height / coordinateScale;
    for (const points of stroke ? [...strokes, stroke] : strokes) {
      ink.beginPath();
      if (points.length === 2) {
        ink.arc(points[0] * dx, points[1] * dy, ink.lineWidth / 2, 0, Math.PI * 2);
        ink.fill();
        continue;
      }
      ink.moveTo(points[0] * dx, points[1] * dy);
      for (let i = 2; i < points.length; i += 2) ink.lineTo(points[i] * dx, points[i + 1] * dy);
      ink.stroke();
    }
  }

  function drawLines(width, height) {
    ink.lineWidth = 1;
    for (const baseline of baselines) {
      for (const [offset, color, dash] of [
        [-0.18, '#e4e5d2', []], [-0.10, '#cbd3bb', [4, 4]],
        [0, '#9aaa8a', []], [0.05, '#e4e5d2', []]
      ]) {
        const y = (baseline + offset) * height;
        ink.strokeStyle = color;
        ink.setLineDash(dash);
        ink.beginPath();
        ink.moveTo(12, y);
        ink.lineTo(width - 12, y);
        ink.stroke();
      }
    }
    ink.setLineDash([]);
  }

  function drawExample(text, width, height) {
    const margin = 19;
    const availableWidth = width - margin * 2;
    const fontSize = Math.min(51, height * 0.24);
    ink.font = fontSize + 'px Arial, sans-serif';
    ink.textBaseline = 'alphabetic';
    ink.fillStyle = '#335c4180';

    const lines = [''];
    for (const word of text.split(/\s+/)) {
      const last = lines.length - 1;
      const candidate = lines[last] ? lines[last] + ' ' + word : word;
      if (lines[last] && lines.length < baselines.length && ink.measureText(candidate).width > availableWidth) {
        lines.push(word);
      } else {
        lines[last] = candidate;
      }
    }
    lines.forEach((line, i) => ink.fillText(line, margin, baselines[i] * height, availableWidth));
  }

  function addPoint(event, rect) {
    const coordinate = value => Math.round(Math.min(1, Math.max(0, value)) * coordinateScale);
    const x = coordinate((event.clientX - rect.left) / rect.width);
    const y = coordinate((event.clientY - rect.top) / rect.height);
    const length = stroke.length;
    if (x === stroke[length - 2] && y === stroke[length - 1]) return;
    if (length >= pointLimit * 2) {
      // Keep space for the rest of a long stroke without dropping its beginning.
      stroke = stroke.filter((_, index) => index % 4 < 2);
    }
    stroke.push(x, y);
  }

  board.addEventListener('pointerdown', event => {
    if (!ink || pointerId !== null || event.button !== 0) return;
    if (strokes.length >= strokeLimit) {
      showStatus('这一页写满了，可以清空后继续。');
      return;
    }
    event.preventDefault();
    pointerId = event.pointerId;
    stroke = [];
    board.setPointerCapture(pointerId);
    addPoint(event, board.getBoundingClientRect());
    scheduleDraw();
  });

  board.addEventListener('pointermove', event => {
    if (pointerId !== event.pointerId) return;
    const rect = board.getBoundingClientRect();
    const points = event.getCoalescedEvents?.();
    for (const point of points?.length ? points : [event]) addPoint(point, rect);
    scheduleDraw();
  });

  board.addEventListener('pointerup', event => {
    if (pointerId !== event.pointerId) return;
    addPoint(event, board.getBoundingClientRect());
    finishStroke();
  });
  for (const name of ['pointercancel', 'lostpointercapture']) {
    board.addEventListener(name, event => {
      if (pointerId === event.pointerId) finishStroke();
    });
  }

  guide.addEventListener('click', () => {
    guideVisible = !guideVisible;
    updateTools();
    scheduleDraw();
  });

  undo.addEventListener('click', () => {
    if (strokes.length) {
      strokes.pop();
      savePage();
      showStatus('已撤销最后一笔。');
    } else {
      strokes = clearedStrokes;
      clearedStrokes = [];
      savePage();
      showStatus('已恢复清空前的手写。');
    }
    scheduleDraw();
  });

  clear.addEventListener('click', () => {
    clearedStrokes = strokes;
    strokes = [];
    savePage();
    showStatus('已清空。点击「撤销」可以恢复。');
    scheduleDraw();
  });

  close.addEventListener('click', () => setOpen(false));
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') setOpen(false);
  });
  main.addEventListener('click', event => {
    if (exercise && event.target.closest('[data-writing-toggle]')) setOpen(!panelOpen);
  });

  new ResizeObserver(scheduleDraw).observe(board);

  window.writingPad = {setContext};
})();
