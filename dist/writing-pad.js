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
  const modeButtons = panel.querySelectorAll('[data-writing-mode]');
  const keyboard = panel.querySelector('.writing-keyboard');
  const textInput = panel.querySelector('#writing-text');
  const textModel = panel.querySelector('.writing-model');
  const modelValue = textModel.querySelector('strong');
  const ipaPicker = panel.querySelector('.writing-ipa');
  const symbolButtons = panel.querySelector('.writing-symbols');
  const board = panel.querySelector('.writing-board');
  const ink = board.getContext('2d');

  const pageLimit = 20;
  const strokeLimit = 100;
  const pointLimit = 160;
  const coordinateScale = 1000;
  const baselines = [0.28, 0.57, 0.86];

  let mode = 'keyboard';
  let exercise = null;
  let activePage = '';
  let strokes = [];
  let clearedStrokes = [];
  let clearedText = '';
  let pointerId = null;
  let stroke = null;
  let exampleIndex = 0;
  let guideVisible = false;
  let panelOpen = false;
  let frame = 0;

  function draftStore(storageKey, normalize) {
    const pages = new Map();
    let available = true;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) {
        for (const entry of saved.slice(-pageLimit)) {
          if (!Array.isArray(entry) || typeof entry[0] !== 'string') continue;
          const draft = normalize(entry[1]);
          if (draft.length) pages.set(entry[0], draft);
        }
      }
    } catch {
      available = false;
    }

    return {
      get available() { return available; },
      read: page => pages.get(page),
      save(page, draft) {
        pages.delete(page);
        if (draft.length) pages.set(page, draft);
        if (pages.size > pageLimit) pages.delete(pages.keys().next().value);
        try {
          localStorage.setItem(storageKey, JSON.stringify([...pages]));
          available = true;
        } catch {
          available = false;
        }
      }
    };
  }

  const handwritten = draftStore('soundsprout.zh.writing.v1', draft =>
    Array.isArray(draft) ? draft.slice(0, strokeLimit).filter(points =>
      Array.isArray(points) && points.length >= 2 && points.length <= pointLimit * 2 &&
      points.length % 2 === 0 && points.every(n => Number.isInteger(n) && n >= 0 && n <= coordinateScale)
    ) : []
  );
  const typed = draftStore('soundsprout.zh.typing.v1', draft =>
    typeof draft === 'string' ? draft.slice(0, textInput.maxLength) : ''
  );

  function showStatus(message) {
    const store = mode === 'keyboard' ? typed : handwritten;
    const content = message || (store.available
      ? '最近 ' + pageLimit + ' 页' + (mode === 'keyboard' ? '键盘练习' : '手写') + '保存在此浏览器。'
      : '此浏览器无法保存练习，当前页面仍可继续写。');
    if (status.textContent !== content) status.textContent = content;
  }

  function savePage() {
    handwritten.save(activePage, strokes);
    showStatus();
    updateTools();
  }

  function saveText() {
    typed.save(activePage, textInput.value);
    showStatus();
    updateTools();
  }

  function currentExample() {
    return exercise?.examples[exampleIndex];
  }

  function updateTools() {
    const example = currentExample();
    const usingKeyboard = mode === 'keyboard';
    const model = example && guideVisible ? example.text : '';
    guide.hidden = !example;
    guide.setAttribute('aria-pressed', String(Boolean(model)));
    guide.textContent = guideVisible ? '隐藏范字' : '显示范字';
    const label = '三行手写区，可用鼠标、手指或触控笔书写';
    board.setAttribute('aria-label', model ? label + '。范字为 ' + model : label);
    textModel.hidden = !model;
    modelValue.textContent = model;
    undo.textContent = usingKeyboard ? '恢复清空' : '撤销';
    undo.hidden = usingKeyboard && !clearedText;
    undo.disabled = usingKeyboard ? !clearedText : !strokes.length && !clearedStrokes.length;
    clear.disabled = usingKeyboard ? !textInput.value : !strokes.length;
    ipaPicker.hidden = !exercise?.ipa || example?.key === 'word';
    if (ipaPicker.hidden) ipaPicker.open = false;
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
    strokes = [...(handwritten.read(activePage) || [])];
    clearedStrokes = [];
    textInput.value = typed.read(activePage) || '';
    clearedText = '';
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
      if (!sameExercise) ipaPicker.open = false;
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
        if (mode === 'keyboard') textInput.focus({preventScroll:true});
      });
      return button;
    }));
  }

  function setOpen(nextOpen) {
    if (!nextOpen) finishStroke();
    panelOpen = nextOpen;
    updateVisibility();
    if (panelOpen) {
      panel.scrollIntoView({block:'nearest', inline:'nearest'});
      (mode === 'keyboard' ? textInput : title).focus({preventScroll:true});
    } else {
      document.querySelector('[data-writing-toggle]')?.focus();
    }
  }

  function scheduleDraw() {
    if (panelOpen && mode === 'handwriting' && !frame) frame = requestAnimationFrame(draw);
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
    if (mode === 'keyboard') {
      textInput.value = clearedText;
      clearedText = '';
      saveText();
      showStatus('已恢复清空前的输入。');
      textInput.focus({preventScroll:true});
    } else if (strokes.length) {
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
    if (mode === 'keyboard') {
      clearedText = textInput.value;
      textInput.value = '';
      saveText();
      showStatus('已清空。点击「恢复清空」可以找回。');
      textInput.focus({preventScroll:true});
      return;
    }
    clearedStrokes = strokes;
    strokes = [];
    savePage();
    showStatus('已清空。点击「撤销」可以恢复。');
    scheduleDraw();
  });

  textInput.addEventListener('input', () => {
    clearedText = '';
    saveText();
  });

  const ipaSymbols = new Set(window.PHONICS.flatMap(lesson =>
    lesson.sounds.map(card => card.symbol).filter(symbol => /[^a-z]/i.test(symbol))
  ));
  for (const symbol of [...ipaSymbols, '/', 'ˈ', 'ˌ']) {
    const button = document.createElement('button');
    button.className = 'secondary writing-symbol';
    button.type = 'button';
    button.textContent = symbol;
    button.addEventListener('click', () => {
      const {selectionStart, selectionEnd, value, maxLength} = textInput;
      if (value.length - (selectionEnd - selectionStart) + symbol.length > maxLength) return;
      textInput.setRangeText(symbol, selectionStart, selectionEnd, 'end');
      clearedText = '';
      saveText();
      textInput.focus({preventScroll:true});
    });
    symbolButtons.append(button);
  }

  for (const button of modeButtons) {
    button.addEventListener('click', () => {
      finishStroke();
      mode = button.dataset.writingMode;
      const usingKeyboard = mode === 'keyboard';
      keyboard.hidden = !usingKeyboard;
      board.hidden = usingKeyboard;
      for (const option of modeButtons) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      showStatus();
      updateTools();
      scheduleDraw();
      if (usingKeyboard) textInput.focus({preventScroll:true});
    });
  }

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
