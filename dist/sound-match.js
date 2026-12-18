'use strict';

window.createSoundMatch = function createSoundMatch({escape, icon, object, audioButton, play, render, stopAudio, notify}) {
  const boardRules = window.SoundMatchBoard;
  const puzzleRules = window.SoundMatchPuzzles;
  const wordPairs = Object.fromEntries(window.PRACTICE_GAMES.rooms.map(room => [room.id, room]));
  const levels = [
    { id: 'harbor', name: '渡船的广播', room: wordPairs.harbor, extras: ['fish', 'key', 'cat'], moves: 10, quota: 3 },
    { id: 'kitchen', name: '厨房里的纸条', room: wordPairs.kitchen, extras: ['bed', 'key', 'cat'], moves: 13, quota: 6 },
    { id: 'farm', name: '农场的口令', room: wordPairs.farm, extras: ['sheep', 'fish', 'cat'], moves: 13, quota: 6 }
  ];
  const vocabulary = Object.fromEntries(window.PHONICS.flatMap(lesson =>
    lesson.sounds.map(word => [word.word, { en: word.word, zh: word.zh, emoji: word.emoji }])));
  for (const level of levels) {
    level.words = Object.fromEntries([
      ...level.room.words.map(word => [word.en, word]),
      ...level.extras.map(id => [id, vocabulary[id]])
    ]);
    level.palette = Object.keys(level.words);
  }
  const puzzles = puzzleRules.levels.map(puzzle => ({
    ...levels[0], ...puzzle, puzzle, palette:puzzleRules.palette
  }));
  const allLevels = [...levels, ...puzzles];

  const storageKey = 'soundsprout.zh.sound-match.v1';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const arrows = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  let completed = load();
  let run = null;
  let timer = 0;
  let pointer = null;
  let swiped = false;

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) return saved.filter(id => allLevels.some(level => level.id === id));
    } catch {}
    return [];
  }

  function save(level) {
    completed = [...new Set([...load(), ...completed, level.id])];
    try {
      localStorage.setItem(storageKey, JSON.stringify(completed));
    } catch {
      notify('暂时无法保存本机的三消进度。');
    }
  }

  function isUnlocked(index) {
    return index === 0 || levels.slice(0, index).every(level => completed.includes(level.id));
  }

  function entry(rescue = false) {
    return `<a class="picture-entry game-entry" href="#sound-match${rescue ? '/puzzles' : ''}">
      <span class="game-entry-icon">${icon(rescue ? 'route' : 'layers-3')}</span>
      <span><strong>${rescue ? '两步救小羊' : '听音三消'}</strong><small>${rescue ? '听懂英文目标，只用两步解开残局' : '听英文认物，交换棋子凑成三个'}</small></span>
      <span class="picture-entry-action">去闯关</span>
    </a>`;
  }

  function hub(rescue = false) {
    const deck = rescue ? puzzles : levels;
    return `<section class="sound-match-page">
      <div class="match-heading">
        <h1>${rescue ? '两步救小羊' : '听音三消'}</h1>
        <p>${rescue ? '听广播认出目标物品，用两步收集六个。把同一张残局发给朋友，一起找走法。'
          : '先听英文认出物品。再交换相邻棋子，收集三个连成一线的目标物品。'}</p>
      </div>
      <nav class="match-switch" aria-label="三消玩法">
        <a class="pill${rescue ? '' : ' on'}" href="#sound-match" ${rescue ? '' : 'aria-current="page"'}>听音三消</a>
        <a class="pill${rescue ? ' on' : ''}" href="#sound-match/puzzles" ${rescue ? 'aria-current="page"' : ''}>两步救小羊</a>
      </nav>
      <div class="match-levels">${deck.map((level, index) => `<article class="panel match-level">
        <div class="match-level-art">${object({emoji:level.room.art})}</div>
        <h2>${level.name}</h2>
        <p>${level.room.words.map(word => escape(word.en)).join(' / ')} · ${rescue ? '限两步' : level.room.contrast}</p>
        ${(rescue || isUnlocked(index)) ? `<a class="primary" href="#sound-match/${level.id}">${completed.includes(level.id) ? '再玩一次' : '开始闯关'}<span class="game-sr"> · ${level.name}</span></a>`
          : '<span class="match-locked">通关上一关后解锁</span>'}
      </article>`).join('')}</div>
    </section>`;
  }

  function start(level) {
    const targets = level.puzzle ? level.room.words.filter(word => word.en === level.puzzle.goal) : level.room.words.slice();
    if (!level.puzzle && Math.random() < .5) targets.reverse();
    run = {
      level, targets, moves: level.moves, mission: 0, phase: 'listen', heard: false, collected: 0,
      board: [], selected: -1, cursor: 0, hinted: [], clearing: [], falling: [], chain: 0,
      busy: false, wrong: '', message: '', sharing: false, shareMessage: '', showShareLink: false
    };
  }

  const target = game => game.targets[game.mission];

  function button(label, action, kind='secondary', attrs='') {
    return `<button class="${kind}" type="button" data-match-action="${action}" ${attrs}>${label}</button>`;
  }

  function listen(game) {
    return `<div class="panel match-quiz">
      <p class="match-overline">${game.level.puzzle ? '两步救小羊' : `听音任务 ${game.mission + 1} / ${game.targets.length}`}</p>
      <h2>广播说的是哪一样？</h2>
      <p>${game.level.puzzle ? '选出听到的词，然后用两步收集六个对应棋子。' : '确认听到的物品，就能开始收集。'}</p>
      ${button(icon('volume-2') + (game.heard ? '再听一遍' : '播放英文'), 'listen', 'primary')}
      <div class="match-options" role="group" aria-label="选择听到的物品">
        ${game.level.room.words.map(word => button(object(word) + '<strong>' + escape(word.zh) + '</strong>', 'answer',
          'match-option' + (game.wrong === word.en ? ' is-wrong' : ''),
          `data-word="${escape(word.en)}" ${game.heard ? '' : 'disabled'}`)).join('')}
      </div>
      <p class="match-status" role="status">${escape(game.message)}</p>
    </div>`;
  }

  function board(game) {
    const word = target(game);
    return `<div class="match-workspace">
      <div class="panel match-board-wrap">
        <div class="match-board" role="group" aria-label="三消棋盘" aria-describedby="match-instructions" aria-busy="${game.busy}">
          ${game.board.map((id, index) => {
            const tile = game.level.words[id];
            const row = Math.floor(index / boardRules.size) + 1;
            const col = index % boardRules.size + 1;
            const classes = [
              'match-tile', 'tile-color-' + game.level.palette.indexOf(id),
              game.hinted.includes(index) && 'is-hinted',
              game.clearing.includes(index) && 'is-clearing',
              game.falling.includes(index) && 'is-falling'
            ].filter(Boolean).join(' ');
            return button(object(tile), 'tile', classes,
              `data-index="${index}" data-word="${escape(id)}" aria-label="第 ${row} 行第 ${col} 列，${escape(tile.zh)}" aria-pressed="${game.selected === index}" tabindex="${game.cursor === index ? 0 : -1}"`);
          }).join('')}
        </div>
        <p class="match-status" role="status">${escape(game.message)}</p>
      </div>
      <div class="panel match-goal">
        <p class="match-overline">${game.level.puzzle ? '残局目标' : `收集任务 ${game.mission + 1} / ${game.targets.length}`}</p>
        <div class="match-goal-header">${object(word)}<div><h2 lang="en">${word.en}</h2><p>${word.zh}</p></div></div>
        <div class="match-collection">
          <span>已收集</span><strong>${Math.min(game.collected, game.level.quota)} / ${game.level.quota}</strong>
          <progress max="${game.level.quota}" value="${Math.min(game.collected, game.level.quota)}" aria-label="已收集目标物品"></progress>
        </div>
        <p>${escape(word.tip)}</p>
        <div class="match-actions">
          ${audioButton(word.audio, '再听发音', 'secondary', word.en)}
          ${button('提示一步', 'hint', 'soft', game.busy ? 'disabled' : '')}
          ${game.level.puzzle ? button('重来', 'retry', 'secondary', game.busy ? 'disabled' : '') : ''}
        </div>
        <p id="match-instructions" class="match-instructions">滑动或点选相邻的棋子，横竖凑成三个就能消除。<span class="match-keyboard-tip">键盘可按方向键移动，按回车选中。</span></p>
      </div>
    </div>`;
  }

  function result(game) {
    const won = game.phase === 'won';
    const rescue = Boolean(game.level.puzzle);
    const deck = rescue ? puzzles : levels;
    const next = deck[deck.indexOf(game.level) + 1];
    const heading = won ? (rescue ? '残局解开了！' : '通关成功') : (game.moves ? '棋盘上没有可交换的组合' : '步数用完了');
    const message = won
      ? (rescue ? '成功收集六个目标棋子。发给朋友的是同一张残局。' : '两次听音收集都完成了。再听一次，记住它们的区别。')
      : (rescue ? '再试一次。也可以发给朋友，一起找走法。' : '再试一局。可以用提示找出棋盘上的有效交换。');
    return `<div class="panel match-result">
      <h2>${heading}</h2>
      <p>${message}</p>
      ${won ? `<div class="match-review">${game.level.room.words.map(word => `<div>${object(word)}<div>
        <strong lang="en">${word.en}</strong><p>${word.zh}</p>${audioButton(word.audio, '听 ' + word.en, 'secondary', word.en)}
      </div></div>`).join('')}</div>` : ''}
      <div class="match-actions">
        ${won && next ? `<a class="primary" href="#sound-match/${next.id}">下一关</a>` : ''}
        ${button('再玩一次', 'retry', won && next ? 'secondary' : 'primary')}
        ${rescue ? button('发给朋友挑战', 'share', 'soft') : ''}
        <a class="link" href="#sound-match${rescue ? '/puzzles' : ''}">返回关卡</a>
      </div>
      ${rescue ? `<p class="match-share-status" role="status">${escape(game.shareMessage)}</p>` : ''}
      ${game.showShareLink ? `<div class="match-share-link">
        <label for="match-share-url">长按或选中复制残局链接</label>
        <input class="field" id="match-share-url" type="url" value="${escape(shareUrl(game))}" readonly>
      </div>` : ''}
    </div>`;
  }

  function view(id) {
    if (id === 'puzzles') return hub(true);
    const level = allLevels.find(item => item.id === id);
    if (!level || (!level.puzzle && !isUnlocked(levels.indexOf(level)))) return hub();
    if (run?.level.id !== id) start(level);
    const game = run;
    return `<section class="sound-match-page">
      <a class="back" href="#sound-match${level.puzzle ? '/puzzles' : ''}">${icon('chevron-left')} ${level.puzzle ? '两步救小羊' : '听音三消'}</a>
      <div class="match-heading match-run-heading">
        <h1>${game.level.name}</h1>
        <span class="match-moves">剩余步数 <strong>${game.moves}</strong></span>
      </div>
      ${game.phase === 'listen' ? listen(game) : game.phase === 'board' ? board(game) : result(game)}
    </section>`;
  }

  function refresh(selector) {
    render();
    if (selector) document.querySelector(selector)?.focus({preventScroll:true});
  }

  function pickAnswer(word) {
    const game = run;
    if (game.phase !== 'listen' || !game.heard) return;
    if (word !== target(game).en) {
      game.wrong = word;
      game.message = '再听一次。' + target(game).tip;
      refresh('[data-match-action="listen"]');
      return;
    }
    game.board = game.level.puzzle ? game.level.puzzle.board.slice() : boardRules.create(game.level.palette, word);
    game.phase = 'board';
    game.message = '听对了，交换棋子开始收集！';
    refresh('[data-match-action="tile"][tabindex="0"]');
  }

  function afterFrame(game, next) {
    timer = setTimeout(() => {
      if (run === game) next();
    }, reducedMotion.matches ? 0 : 145);
  }

  function resolve(game) {
    const cleared = boardRules.matches(game.board);
    const puzzle = game.level.puzzle;
    if (cleared.length && game.chain < boardRules.maxCascades) {
      game.chain++;
      game.clearing = cleared;
      game.falling = [];
      game.collected += cleared.filter(index => game.board[index] === target(game).en).length;
      render();
      afterFrame(game, () => {
        const next = puzzle ? puzzleRules.refill(puzzle, game.board, cleared, game.moves, game.chain)
          : boardRules.refill(game.board, cleared, game.level.palette);
        game.board = next.board;
        game.falling = next.falling;
        game.clearing = [];
        render();
        afterFrame(game, () => resolve(game));
      });
      return;
    }

    game.busy = false;
    game.falling = [];
    game.message = game.chain > 1 ? `触发了 ${game.chain} 次连消！` : '消除成功。';
    if (game.collected >= game.level.quota) {
      if (game.mission + 1 === game.targets.length) {
        game.phase = 'won';
        save(game.level);
      } else if (game.moves > 0) {
        game.mission++;
        game.phase = 'listen';
        game.heard = false;
        game.wrong = '';
        game.collected = 0;
        game.cursor = 0;
        game.message = '第一项收集完成，来听下一个词。';
      } else {
        game.phase = 'lost';
      }
    } else if (game.moves === 0) {
      game.phase = 'lost';
    } else if (cleared.length || !boardRules.findMove(game.board)) {
      if (puzzle) game.phase = 'lost';
      else {
        game.board = boardRules.create(game.level.palette, target(game).en);
        game.message = '棋盘已重新排列，可以继续收集。';
      }
    }
    refresh(game.phase === 'listen' ? '[data-match-action="listen"]'
      : game.phase === 'board' ? '[data-match-action="tile"][tabindex="0"]' : '.match-result .primary');
  }

  function swapTiles(from, to) {
    const game = run;
    if (game.phase !== 'board' || game.busy || to < 0) return;
    game.selected = -1;
    game.cursor = to;
    game.hinted = [];
    const next = boardRules.swap(game.board, from, to);
    if (!boardRules.matches(next).length) {
      game.message = '这次交换没有连成三个，换一对试试。';
      refresh('[data-match-action="tile"][tabindex="0"]');
      return;
    }
    game.board = next;
    game.moves--;
    game.busy = true;
    game.chain = 0;
    game.message = '';
    resolve(game);
  }

  function chooseTile(index) {
    if (run.phase !== 'board' || run.busy) return;
    const previous = run.selected;
    if (previous !== -1 && Object.values(arrows).some(([x, y]) => boardRules.neighbor(previous, x, y) === index)) {
      swapTiles(previous, index);
      return;
    }
    run.selected = previous === index ? -1 : index;
    run.cursor = index;
    refresh('[data-match-action="tile"][tabindex="0"]');
  }

  function showHint() {
    if (run.phase !== 'board' || run.busy) return;
    run.selected = -1;
    const word = target(run);
    const puzzle = run.level.puzzle;
    if (puzzle) {
      run.hinted = puzzleRules.winningMove(puzzle, run.board, run.collected, run.moves) || [];
      run.message = run.hinted.length ? '交换虚线框标出的两格，就能走向解法。'
        : '当前棋盘已经来不及收齐，可以点重来换个走法。';
    } else {
      const direct = boardRules.findMove(run.board, word.en);
      run.hinted = direct || boardRules.findMove(run.board) || [];
      run.message = direct ? '交换虚线框的两格，就能收集' + word.zh + '。'
        : '先交换虚线框的两格，让棋子落下后再找目标。';
    }
    refresh('[data-match-action="hint"]');
  }

  function shareUrl(game) {
    const route = new URL('https://lukadoncic-magic.github.io/soundsprout-english/index.html');
    route.hash = 'sound-match/' + game.level.id;
    return route.href;
  }

  async function share(game) {
    if (!game.level.puzzle || game.sharing) return;
    game.sharing = true;
    const url = shareUrl(game);
    try {
      if (navigator.share) {
        try {
          await navigator.share({title:'两步救小羊 · 声芽英语', text:'你能在两步内解开这张残局吗？', url});
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        if (run !== game) return;
        game.shareMessage = '残局链接已复制。';
        refresh('[data-match-action="share"]');
      } catch {
        if (run !== game) return;
        game.showShareLink = true;
        refresh('#match-share-url');
        document.querySelector('#match-share-url')?.select();
      }
    } finally {
      game.sharing = false;
    }
  }

  function action(control, event) {
    if (!run) return;
    const game = run;
    switch (control.dataset.matchAction) {
      case 'listen': {
        const mission = game.mission;
        play(target(game).audio, control, '', 1, 1, played => {
          if (!played || run !== game || game.phase !== 'listen' || mission !== game.mission || game.heard) return;
          game.heard = true;
          refresh('[data-match-action="listen"]');
        });
        break;
      }
      case 'answer': pickAnswer(control.dataset.word); break;
      case 'tile':
        if (!swiped || !event.detail) chooseTile(Number(control.dataset.index));
        swiped = false;
        break;
      case 'hint': showHint(); break;
      case 'share': share(game); break;
      case 'retry':
        stopAudio();
        start(game.level);
        refresh('[data-match-action="listen"]');
        break;
    }
  }

  function pointerDown(event) {
    const tile = event.target.closest('[data-match-action="tile"]');
    if (!tile || run?.phase !== 'board' || run.busy || !event.isPrimary || event.button !== 0) return;
    swiped = false;
    pointer = { id:event.pointerId, x:event.clientX, y:event.clientY, index:Number(tile.dataset.index) };
  }

  function pointerEnd(event) {
    if (pointer?.id !== event.pointerId) return;
    const start = pointer;
    pointer = null;
    if (event.type === 'pointercancel' || run?.phase !== 'board' || run.busy) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.max(Math.abs(x), Math.abs(y)) < 18) return;
    const next = Math.abs(x) > Math.abs(y) ? boardRules.neighbor(start.index, Math.sign(x), 0)
      : boardRules.neighbor(start.index, 0, Math.sign(y));
    swiped = true;
    swapTiles(start.index, next);
  }

  function key(event) {
    const current = event.target?.closest?.('[data-match-action="tile"]');
    if (!current || !arrows[event.key] || run?.phase !== 'board' || run.busy) return;
    event.preventDefault();
    const index = boardRules.neighbor(Number(current.dataset.index), ...arrows[event.key]);
    if (index < 0) return;
    run.cursor = index;
    current.tabIndex = -1;
    const next = document.querySelector(`[data-match-action="tile"][data-index="${index}"]`);
    next.tabIndex = 0;
    next.focus();
  }

  function leave() {
    clearTimeout(timer);
    run = pointer = null;
    swiped = false;
  }

  return { entry, view, action, pointerDown, pointerEnd, key, leave };
};
