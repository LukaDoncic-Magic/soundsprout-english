'use strict';

window.createMiniGames = function createMiniGames({escape, icon, object, audioButton, play, recorder, render, stopAudio}) {
  const {words, ...modes} = window.MINI_GAMES;
  const website = 'https://lukadoncic-magic.github.io/soundsprout-english/index.html';
  const repository = 'https://github.com/LukaDoncic-Magic/soundsprout-english';
  const tapTolerance = .29;
  let run = null;
  let frame = 0;

  function button(label, action, style = 'secondary', attrs = '') {
    return `<button type="button" class="${style}" data-mini-action="${action}" ${attrs}>${label}</button>`;
  }

  function entry() {
    return `<a class="picture-entry game-entry" href="#arcade">
      <span class="game-entry-icon">${icon('audio-lines')}</span>
      <span><strong>一分钟英语游戏</strong><small>敲重音、解误会、听音拍卖</small></span>
      <span class="picture-entry-action">马上玩</span>
    </a>`;
  }

  function hub() {
    return `<section class="mini-page">
      <h1>一分钟英语游戏</h1>
      <p class="intro">选一局开始。听见的单词和说过的句子，都能用回生活里。</p>
      <div class="mini-cards">${Object.entries(modes).map(([id, mode]) => `<article class="panel mini-card">
        <div class="mini-card-icon">${icon(mode.icon)}</div>
        <h2>${mode.title}</h2><p>${mode.desc}</p>
        <a class="primary" href="#arcade/${id}/${mode.levels[0].id}">开始玩<span class="game-sr"> · ${mode.title}</span></a>
      </article>`).join('')}</div>
      <p><a class="link" href="daily/index.html">玩今天的三道听力挑战 ${icon('chevron-right')}</a></p>
    </section>`;
  }

  function start(mode, level) {
    leave();
    run = {mode, level, step:0, phase:'ready', feedback:'', heard:false, selected:'', bid:0, purse:10, bought:[],
      hit:new Set(), extra:0, player:null, clear:false, sharing:false, shareMessage:'', showUrl:false};
  }

  function refresh(selector) {
    render();
    if (selector) document.querySelector(selector)?.focus({preventScroll:true});
  }

  function speakLine(line, label = '听示范') {
    return audioButton(line.audio, label, 'secondary', line.en);
  }

  function rhythm(game) {
    const moving = game.phase === 'playing';
    return `<div class="panel mini-stage mini-rhythm">
      <p class="mini-note">${moving ? '听见重音或看到词组亮起时，点一下或按空格。' : '先听示范，再跟着两个重音敲拍。'}</p>
      <div class="mini-beats" aria-label="节奏词组">${game.level.parts.map((part, index) =>
        `<span lang="en" data-mini-beat="${index-1}" class="${index ? 'has-beat' : ''}">${escape(part)}</span>`).join('')}</div>
      <p>${escape(game.level.line.zh)}</p>
      ${moving ? `<progress id="mini-beat-progress" max="1" value="0" aria-label="播放进度"></progress>
        ${button('敲一下 <span id="mini-beat-count">0 / ' + game.level.beats.length + '</span>', 'tap', 'primary mini-tap')}`
        : `<div class="mini-actions">${speakLine(game.level.line, '听节奏示范')}${button('开始敲拍', 'rhythm-start', 'primary')}</div>`}
      <p class="mini-feedback" role="status">${escape(game.feedback)}</p>
    </div>`;
  }

  function rhythmFrame(game) {
    if (run !== game || game.phase !== 'playing') return;
    const seconds = game.player.currentTime;
    game.level.beats.forEach((at, i) => {
      const token = document.querySelector('[data-mini-beat="' + i + '"]');
      token?.classList.toggle('is-beat', Math.abs(seconds - at) <= .16);
      token?.classList.toggle('is-hit', game.hit.has(i));
    });
    const progress = document.querySelector('#mini-beat-progress');
    if (progress && Number.isFinite(game.player.duration)) progress.value = seconds / game.player.duration;
    frame = requestAnimationFrame(() => rhythmFrame(game));
  }

  function rhythmStart(game) {
    if (game.phase !== 'ready') return;
    game.phase = 'playing';
    game.feedback = '';
    game.player = new Audio();
    refresh('[data-mini-action="tap"]');
    play(game.level.line.audio, null, '', 1, 1, played => {
      if (run !== game) return;
      cancelAnimationFrame(frame);
      if (played) {
        game.phase = 'result';
        game.clear = game.hit.size > 0;
        refresh('.mini-result h2');
      } else {
        game.phase = 'ready';
        game.feedback = '音频暂时未能播放，可以重新开始。';
        refresh('[data-mini-action="rhythm-start"]');
      }
    }, game.player);
    rhythmFrame(game);
  }

  function tap(game) {
    if (game?.phase !== 'playing' || !game.player || game.player.paused || !game.player.currentTime) return;
    const current = game.player.currentTime;
    const beat = game.level.beats.findIndex((at, i) => !game.hit.has(i) && Math.abs(current - at) <= tapTolerance);
    if (beat !== -1) game.hit.add(beat);
    else game.extra++;
    document.querySelector('#mini-beat-count').textContent = game.hit.size + ' / ' + game.level.beats.length;
  }

  function drama(game) {
    const turn = game.level.steps[game.step];
    const answered = game.phase === 'correct';
    const choices = game.step % 2 ? [turn.other, turn.answer] : [turn.answer, turn.other];
    return `<div class="panel mini-stage">
      <p class="mini-note">${escape(game.level.setup)}</p>
      <div class="mini-speech"><span>对方说</span><strong lang="en">${escape(turn.prompt.en)}</strong>
      ${speakLine(turn.prompt, '听对方说')}
      <details><summary>看中文提示</summary><p>${escape(turn.prompt.zh)}</p></details></div>
      <div class="mini-choices" role="group" aria-label="选择英文回应">${choices.map(choice =>
        button(`<strong lang="en">${escape(choice.en)}</strong><small>${escape(choice.zh)}</small>`, 'drama-answer', 'mini-choice',
          `data-correct="${choice === turn.answer}" ${answered ? 'disabled' : ''}`)).join('')}</div>
      <p class="mini-feedback" role="status">${escape(game.feedback)}</p>
      ${answered ? `<div class="mini-actions">${speakLine(turn.answer, '听我的正确回应')}${button(game.step + 1 < game.level.steps.length ? '继续剧情' : '看结局', 'next', 'primary')}</div>` : ''}
    </div>`;
  }

  function auction(game) {
    const [key, reserve] = game.level.lots[game.step];
    const {pool} = game.level;
    const reviewed = game.phase === 'review';
    const distractors = pool.filter(id => id !== key);
    const cards = [distractors[game.step % distractors.length], distractors[(game.step + 1) % distractors.length]];
    cards.splice(game.step % 3, 0, key);
    return `<div class="panel mini-stage">
      <div class="mini-wallet"><strong>还剩 ${game.purse} 枚游戏币</strong><span>第 ${game.step+1} / ${game.level.lots.length} 拍</span></div>
      <div class="mini-checklist" aria-label="采购清单">${game.level.wants.map(id => `<span class="${game.bought.includes(id) ? 'is-bought' : ''}">
        ${object(words[id])}${escape(words[id].zh)}<span>${game.bought.includes(id) ? ' ✓' : ''}</span></span>`).join('')}</div>
      ${reviewed ? `<p class="mini-feedback" role="status">${escape(game.feedback)}</p><div class="mini-actions">
        ${speakLine(words[key], '再听 ' + key)}${button(finishedAuction(game) ? '查看结果' : '下一拍', 'next', 'primary')}</div>`
        : `<p class="mini-note">听清拍品，再选图和出价。至少 ${reserve} 枚才能拍到，拍错也会花掉出价。</p>
        <div class="mini-actions">${button(icon('volume-2') + (game.heard ? '再听拍品' : '听英文拍品'), 'lot-audio', 'primary')}${button('跳过这一拍', 'lot-pass', 'secondary')}</div>
        <div class="mini-choices mini-lot" role="group" aria-label="选择拍品">${cards.map(id =>
          button(object(words[id]) + '<strong>' + escape(words[id].zh) + '</strong>', 'lot-select', 'mini-choice',
            `data-item="${id}" aria-pressed="${game.selected === id}" ${game.heard ? '' : 'disabled'}`)).join('')}</div>
        <div class="mini-actions" role="group" aria-label="选择出价">${[1,2,3].map(amount =>
          button(amount + ' 枚', 'lot-price', 'secondary',
            `data-price="${amount}" aria-pressed="${game.bid === amount}" ${!game.selected || amount > game.purse ? 'disabled' : ''}`)).join('')}
          ${button('确认出价', 'lot-confirm', 'primary', game.selected && game.bid ? '' : 'disabled')}
        </div>`}
    </div>`;
  }

  function finishedAuction(game) {
    return game.level.wants.every(word => game.bought.includes(word)) || game.step + 1 === game.level.lots.length || game.purse === 0;
  }

  function lotResult(game, pass = false) {
    const [key, reserve] = game.level.lots[game.step];
    const reveal = '这一拍是 ' + key + '（' + words[key].zh + '）。';
    if (!pass && (!game.heard || !game.selected || !game.bid || game.bid > game.purse)) return;
    if (pass) game.feedback = '已跳过。' + reveal;
    else if (game.bid < reserve) game.feedback = '出价低于起拍价，这次没有花掉游戏币。' + reveal;
    else {
      game.purse -= game.bid;
      if (game.selected !== key) game.feedback = '拍品认错了，花掉 ' + game.bid + ' 枚。' + reveal;
      else if (!game.level.wants.includes(key) || game.bought.includes(key)) game.feedback = '听对了。这件物品不需要再买，花掉 ' + game.bid + ' 枚。';
      else {
        game.bought.push(key);
        game.feedback = '拍到了' + words[key].zh + '，花掉 ' + game.bid + ' 枚。';
      }
    }
    stopAudio();
    game.phase = 'review';
    refresh('[data-mini-action="next"]');
  }

  function next(game) {
    stopAudio();
    if (game.mode === 'auction' ? finishedAuction(game) : game.step + 1 === game.level.steps.length) {
      game.phase = 'result';
      game.clear = game.mode === 'drama' || game.bought.length === game.level.wants.length;
      refresh('.mini-result h2');
    } else {
      game.step++;
      game.phase = 'ready';
      game.heard = false;
      game.selected = game.feedback = '';
      game.bid = 0;
      refresh(game.mode === 'auction' ? '[data-mini-action="lot-audio"]' : '.mini-speech summary');
    }
  }

  function shareUrl(game) {
    return website + '#arcade/' + game.mode + '/' + game.level.id;
  }

  async function share(game) {
    if (game.sharing) return;
    game.sharing = true;
    const url = shareUrl(game);
    try {
      if (navigator.share) {
        try {
          await navigator.share({title:game.level.title + ' · 声芽英语', text:'来试试这局英语小游戏。', url});
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        if (run !== game) return;
        game.shareMessage = '试玩链接已复制。';
        refresh('[data-mini-action="share"]');
      } catch {
        if (run !== game) return;
        game.showUrl = true;
        refresh('#mini-share');
        document.querySelector('#mini-share')?.select();
      }
    } finally {
      game.sharing = false;
    }
  }

  function result(game) {
    const mode = modes[game.mode];
    const levelIndex = mode.levels.indexOf(game.level);
    const after = mode.levels[levelIndex + 1];
    let title, detail, recap;
    if (game.mode === 'rhythm') {
      title = '节奏练习完成';
      detail = `踩中 ${game.hit.size} / ${game.level.beats.length} 个重音${game.extra ? '，多敲了 ' + game.extra + ' 下' : ''}。再听一遍，照着节奏说整句。`;
      recap = game.level.line;
    } else if (game.mode === 'drama') {
      title = '误会解开了';
      detail = game.feedback;
      recap = game.level.steps[game.step].answer;
    } else {
      title = game.clear ? '清单拍齐了' : '拍卖结束';
      detail = `拍到 ${game.bought.length} / ${game.level.wants.length} 件目标物品，还剩 ${game.purse} 枚游戏币。`;
    }
    return `<div class="panel mini-stage mini-result">
      <h2 tabindex="-1">${title}</h2><p>${escape(detail)}</p>
      ${recap ? `<div class="mini-speech"><strong lang="en">${escape(recap.en)}</strong><span>${escape(recap.zh)}</span>
        <div class="mini-actions">${speakLine(recap)}${recorder('录下我的跟说', 18)}</div></div>` : ''}
      <div class="mini-actions">
        ${after ? `<a class="primary" href="#arcade/${game.mode}/${after.id}">下一局</a>` : ''}
        ${button('再玩一次', 'retry')}${button('发给朋友', 'share', 'soft')}
      </div>
      <p class="mini-share-status" role="status">${escape(game.shareMessage)}</p>
      ${game.showUrl ? `<label for="mini-share">长按或选中复制试玩链接</label><input class="field" id="mini-share" readonly value="${escape(shareUrl(game))}">` : ''}
      ${game.clear ? `<a class="link mini-star" href="${repository}" target="_blank" rel="noopener noreferrer">喜欢这局？在 GitHub 点个 Star</a>` : ''}
    </div>`;
  }

  function view(mode, id) {
    if (!Object.hasOwn(modes, mode)) return hub();
    const level = modes[mode].levels.find(item => item.id === id) || modes[mode].levels[0];
    if (run?.level !== level) start(mode, level);
    return `<section class="mini-page">
      <a class="back" href="#arcade">${icon('chevron-left')} 一分钟英语游戏</a>
      <div class="mini-heading"><div><p>${modes[mode].title}</p><h1>${level.title}</h1></div>${object({emoji:level.emoji})}</div>
      ${run.phase === 'result' ? result(run) : {rhythm, drama, auction}[mode](run)}
    </section>`;
  }

  function action(control) {
    const game = run;
    if (!game) return;
    switch (control.dataset.miniAction) {
      case 'rhythm-start': rhythmStart(game); break;
      case 'tap': tap(game); break;
      case 'drama-answer': {
        const turn = game.level.steps[game.step];
        const correct = control.dataset.correct === 'true';
        game.feedback = correct ? turn.win : turn.miss;
        if (correct) game.phase = 'correct';
        refresh(correct ? '[data-mini-action="next"]' : '.mini-choices button');
        break;
      }
      case 'lot-audio': {
        const step = game.step;
        play(words[game.level.lots[step][0]].audio, control, '', 1, 1, played => {
          if (!played || run !== game || game.step !== step || game.phase !== 'ready' || game.heard) return;
          game.heard = true;
          refresh('[data-mini-action="lot-audio"]');
        });
        break;
      }
      case 'lot-select':
        game.selected = control.dataset.item;
        refresh('[data-mini-action="lot-select"][aria-pressed="true"]');
        break;
      case 'lot-price':
        game.bid = Number(control.dataset.price);
        refresh('[data-mini-action="lot-price"][aria-pressed="true"]');
        break;
      case 'lot-pass': lotResult(game, true); break;
      case 'lot-confirm': lotResult(game); break;
      case 'next': next(game); break;
      case 'retry':
        stopAudio();
        start(game.mode, game.level);
        refresh('.mini-stage button');
        break;
      case 'share': share(game); break;
    }
  }

  function key(event) {
    if (event.code !== 'Space' || !event.target.matches?.('[data-mini-action="tap"]')) return;
    event.preventDefault();
    if (!event.repeat) tap(run);
  }

  function leave() {
    run = null;
    cancelAnimationFrame(frame);
  }

  return {entry, view, action, key, leave};
};
