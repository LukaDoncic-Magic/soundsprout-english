'use strict';

window.createWordSprint = function createWordSprint({cards, escape, icon, object, mnemonic, audioButton, play, stopAudio, render, onMiss}) {
  const seconds = 60;
  const practiceLength = 8;
  const storageKey = 'soundsprout.zh.word-sprint.v1';
  const vocabulary = [
    'bag', 'ball', 'bed', 'bird', 'boat', 'book', 'cake', 'cat', 'chair', 'coin', 'cup', 'door',
    'fish', 'goat', 'hat', 'jam', 'key', 'kite', 'lamp', 'moon', 'pen', 'sheep', 'ship', 'sun'
  ];
  const courseCards = Object.values(cards);
  const deck = vocabulary.map(word => courseCards.find(card =>
    card.stage === 'sound' && card.en === word && card.audio
  )).filter(Boolean);

  let best = {score:0, streak:0};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Number.isSafeInteger(saved?.score) && saved.score >= 0 &&
        Number.isSafeInteger(saved.streak) && saved.streak >= 0) best = saved;
  } catch {
    // The game can still be played without local storage.
  }
  let round = null;
  let timer = 0;

  function shuffle(list) {
    const shuffled = [...list];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  function lettersFor(word) {
    const decoys = shuffle([...'abcdefghijklmnopqrstuvwxyz'].filter(letter => !word.includes(letter))).slice(0, 2);
    return shuffle([...word, ...decoys]);
  }

  const card = () => round.questions[round.index];
  const remaining = () => Math.max(0, Math.ceil((round.deadline - performance.now()) / 1000));

  function control(label, action, variant = 'secondary', attributes = '') {
    return `<button type="button" class="${variant}" data-sprint-action="${action}" ${attributes}>${label}</button>`;
  }

  function entry() {
    return `<a class="picture-entry sprint-entry" href="#word-sprint">
      <span class="sprint-entry-icon">${icon('audio-lines')}</span>
      <span><strong>60 秒听音拼词</strong><small>听发音，拼单词，挑战自己的连对纪录。</small></span>
      <span class="picture-entry-action">去挑战</span>
    </a>`;
  }

  function stats(values) {
    return `<dl class="sprint-stats">${values.map(([label, value, id]) =>
      `<div><dt>${label}</dt><dd${id ? ` id="${id}"` : ''}>${value}</dd></div>`).join('')}</dl>`;
  }

  function welcome() {
    return `<section class="panel sprint-welcome">
      <div class="sprint-welcome-icon">${icon('audio-lines')}</div>
      <h2>听到单词，把它拼出来</h2>
      <p class="intro">从课程里的常用词随机出题。点字母或用键盘输入，拼错和跳过的词会进入今日复练。</p>
      ${stats([['历史最高分', best.score], ['最长连对', best.streak], ['题库单词', deck.length]])}
      <div class="controls sprint-mode">
        ${control(icon('clock-3') + '开始 60 秒挑战', 'timed', 'primary')}
        ${control('不限时练习', 'practice')}
      </div>
      <details class="sprint-rules"><summary>怎么玩</summary>
        <p>挑战每拼对一词得 100 分，连续首次拼对会加分。使用联想提示、拼错或跳过会中断连对。不限时练习每轮 ${Math.min(practiceLength, deck.length)} 词。</p>
      </details>
    </section>`;
  }

  function usedLetters() {
    const typed = [...round.draft];
    return round.letters.map(letter => {
      const index = typed.indexOf(letter);
      if (index < 0) return false;
      typed.splice(index, 1);
      return true;
    });
  }

  function keyboard() {
    const used = usedLetters();
    return round.letters.map((letter, index) => {
      const enabled = !used[index] && round.draft.length < card().en.length;
      return control(letter.toUpperCase(), 'letter', 'sprint-key',
        `lang="en" data-sprint-letter="${index}" ${enabled ? '' : 'disabled'}`);
    }).join('');
  }

  function task() {
    const sound = card();
    const left = round.timed ? remaining() : null;
    const clock = round.timed ? `<div class="sprint-clock${left <= 10 ? ' is-low' : ''}">
      <span>剩余时间 <b id="sprint-seconds">${left}</b> 秒</span>
      <progress id="sprint-clock" aria-label="剩余时间（秒）" max="${seconds}" value="${left}"></progress>
    </div>` : '';
    const scoreboard = [
      round.timed ? ['得分', round.score] : ['当前题目', `${round.index + 1} / ${round.questions.length}`],
      ['当前连对', round.streak, 'sprint-streak'], ['本局答对', round.correct]
    ];

    return `<section class="panel sprint-board" aria-labelledby="sprint-prompt">
      ${clock}${stats(scoreboard)}
      <h2 id="sprint-prompt" tabindex="-1">听发音，拼单词</h2>
      <div class="controls sprint-audio">
        ${control(icon('volume-2') + '播放单词', 'listen', 'primary')}
        ${control('慢速听', 'slow')}
        <span class="sprint-length">${sound.en.length} 个字母</span>
      </div>
      <form id="sprint-answer">
        <label for="sprint-input">你的拼写</label>
        <div class="sprint-type">
          <input id="sprint-input" class="field" type="text" lang="en" maxlength="${sound.en.length}" value="${escape(round.draft)}"
            placeholder="点字母或直接输入" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
            enterkeyhint="go" aria-describedby="sprint-feedback">
          <button id="sprint-check" class="primary" type="submit" ${round.draft ? '' : 'disabled'}>检查</button>
        </div>
        <div class="sprint-keys" role="group" aria-label="可选字母">${keyboard()}
          ${control('删一格', 'erase', 'sprint-erase secondary', round.draft ? '' : 'disabled')}
        </div>
      </form>
      <p id="sprint-feedback" class="sprint-feedback${round.error ? ' sprint-error' : ''}" role="status">${escape(round.feedback)}</p>
      ${round.hint ? `<div class="cueBox sprint-cue" id="sprint-cue" tabindex="-1">${object(sound)}
          <div><strong>${escape(sound.zh)}</strong><p>${escape(mnemonic(sound))}</p></div>
        </div>` : ''}
      <div class="controls sprint-actions">
        ${round.hint ? '' : control('看联想提示', 'hint', 'link')}
        ${control('跳过这个词', 'skip', 'link')}
        ${round.timed ? '' : control('结束练习', 'finish', 'link')}
      </div>
    </section>`;
  }

  function summary() {
    const results = [['答对单词', round.correct], ['最长连对', round.longest]];
    if (round.timed) results.unshift(['本局得分', round.score]);
    return `<section class="panel sprint-result">
      <h2 id="sprint-result-title" tabindex="-1">${round.reason}</h2>
      ${round.record ? '<p class="sprint-record">刷新个人最高分</p>' : ''}
      ${stats(results)}
      ${round.review.size ? `<h3>可以再练一遍的词</h3><ul class="sprint-review">${[...round.review.values()].map(sound =>
        `<li>${object(sound)}<span><strong lang="en">${escape(sound.en)}</strong><small>${escape(sound.zh)}</small></span>
          ${audioButton(sound.audio, '重听 ' + sound.en, 'soft', sound.en)}</li>`).join('')}</ul>` : ''}
      <div class="controls sprint-mode">
        ${control('再玩一轮', round.timed ? 'timed' : 'practice', 'primary')}
        ${round.review.size ? '<a class="secondary" href="#daily">去今日复练</a>' : ''}
        ${control('选择模式', 'menu')}
      </div>
    </section>`;
  }

  function view() {
    return `<div class="sprint-page"><h1 id="sprint-title" tabindex="-1">60 秒听音拼词</h1>
      ${round ? (round.reason ? summary() : task()) : welcome()}
    </div>`;
  }

  function finish(reason) {
    clearInterval(timer);
    stopAudio();
    round.reason = reason;
    if (round.timed && (round.score > best.score || round.longest > best.streak)) {
      round.record = round.score > best.score;
      best = {score:Math.max(best.score, round.score), streak:Math.max(best.streak, round.longest)};
      try { localStorage.setItem(storageKey, JSON.stringify(best)); } catch {}
    }
    render();
    document.querySelector('#sprint-result-title')?.focus();
  }

  function tick() {
    if (!round?.timed || round.reason) return;
    const time = remaining();
    if (time === 0) return finish('时间到');
    const clock = document.querySelector('#sprint-clock');
    if (clock && clock.value !== time) {
      clock.value = time;
      document.querySelector('#sprint-seconds').textContent = time;
      clock.parentElement.classList.toggle('is-low', time <= 10);
    }
  }

  function active() {
    if (!round || round.reason) return false;
    if (round.timed && remaining() === 0) {
      finish('时间到');
      return false;
    }
    return true;
  }

  function listen(rate = 1) {
    const button = document.querySelector(`[data-sprint-action="${rate === 1 ? 'listen' : 'slow'}"]`);
    play(card().audio, button, card().en, rate);
  }

  function showQuestion(useKeyboard) {
    Object.assign(round, {draft:'', hint:false, error:false, letters:lettersFor(card().en)});
    render();
    document.querySelector(useKeyboard ? '#sprint-input' : '#sprint-prompt')?.focus({preventScroll:true});
    listen();
  }

  function start(timed) {
    leave();
    const questions = shuffle(deck).slice(0, timed ? deck.length : practiceLength);
    round = {timed, questions, index:0, correct:0, score:0, streak:0, longest:0, feedback:'', review:new Map(),
      deadline:performance.now() + seconds * 1000};
    showQuestion(matchMedia('(pointer:fine)').matches);
    if (timed) timer = setInterval(tick, 200);
  }

  function next(message) {
    round.feedback = message;
    round.index++;
    if (round.index === round.questions.length) return finish('本轮完成');
    showQuestion(document.activeElement?.id === 'sprint-input' || matchMedia('(pointer:fine)').matches);
  }

  function setDraft(value) {
    const field = document.querySelector('#sprint-input');
    round.draft = value.normalize('NFKC').toLowerCase().replace(/[^a-z]/g, '').slice(0, card().en.length);
    if (field.value !== round.draft) field.value = round.draft;
    const used = usedLetters();
    document.querySelectorAll('[data-sprint-letter]').forEach((key, index) => {
      key.disabled = used[index] || round.draft.length === card().en.length;
    });
    document.querySelector('[data-sprint-action="erase"]').disabled = !round.draft;
    document.querySelector('#sprint-check').disabled = !round.draft;
  }

  function input(value) {
    if (active()) setDraft(value);
  }

  function feedback(message, error) {
    Object.assign(round, {feedback:message, error});
    const status = document.querySelector('#sprint-feedback');
    status.textContent = message;
    status.classList.toggle('sprint-error', error);
  }

  function markForReview() {
    if (round.review.has(card().key)) return;
    round.review.set(card().key, card());
    onMiss(card().key);
  }

  function submit(value) {
    if (!active()) return;
    setDraft(value);
    if (round.draft.length !== card().en.length) {
      feedback(`这个词有 ${card().en.length} 个字母。`, true);
      return;
    }
    if (round.draft !== card().en) {
      const fieldHadFocus = document.activeElement?.id === 'sprint-input';
      markForReview();
      round.streak = 0;
      document.querySelector('#sprint-streak').textContent = 0;
      setDraft('');
      feedback('还没拼对。已加入今日复练，重听一次再试试。', true);
      document.querySelector(fieldHadFocus ? '#sprint-input' : '[data-sprint-letter]')?.focus({preventScroll:true});
      return;
    }
    round.correct++;
    if (!round.hint && !round.review.has(card().key)) round.streak++;
    round.longest = Math.max(round.longest, round.streak);
    const score = 100 + Math.min(100, 25 * Math.max(0, round.streak - 1));
    round.score += score;
    next(`拼对了 · ${card().en}${round.timed ? '　+' + score + ' 分' : ''}`);
  }

  function action(button) {
    const actionName = button.dataset.sprintAction;
    if (actionName === 'timed' || actionName === 'practice') return start(actionName === 'timed');
    if (actionName === 'menu') {
      leave();
      render();
      document.querySelector('#sprint-title')?.focus();
      return;
    }
    if (!active()) return;
    switch (actionName) {
      case 'listen': listen(); break;
      case 'slow': listen(0.78); break;
      case 'letter': {
        const index = Number(button.dataset.sprintLetter);
        if (usedLetters()[index]) return;
        setDraft(round.draft + round.letters[index]);
        const nextButton = document.querySelector('[data-sprint-letter]:not(:disabled)') || document.querySelector('#sprint-check');
        nextButton.focus({preventScroll:true});
        break;
      }
      case 'erase':
        setDraft(round.draft.slice(0, -1));
        if (!round.draft) document.querySelector('[data-sprint-letter]')?.focus({preventScroll:true});
        break;
      case 'hint':
        round.hint = true;
        round.streak = 0;
        render();
        document.querySelector('#sprint-cue').focus({preventScroll:true});
        break;
      case 'skip':
        markForReview();
        round.streak = 0;
        next(`刚才的词是 ${card().en}。已加入今日复练。`);
        break;
      case 'finish': finish('练习结束'); break;
    }
  }

  function leave() {
    clearInterval(timer);
    if (round) stopAudio();
    round = null;
  }

  return {entry, view, action, input, submit, leave};
};
