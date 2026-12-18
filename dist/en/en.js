'use strict';

(() => {
  const audio = document.getElementById('en-demo-audio');
  const playBtns = [...document.querySelectorAll('[data-zh-play]')];
  const quizPlay = document.getElementById('en-quiz-play');
  const quizChoices = document.getElementById('en-quiz-choices');
  const guessBtns = [...document.querySelectorAll('[data-zh-guess]')];
  const feedback = document.getElementById('en-quiz-feedback');
  if (!audio || !quizPlay) return;

  const map = {
    ma1: { src: '../audio/zh/tone-ma1.mp3', hz: '妈', label: 'Tone 1 · 妈 (mā = mom)', tip: 'High & steady pitch.' },
    ma2: { src: '../audio/zh/tone-ma2.mp3', hz: '麻', label: 'Tone 2 · 麻 (má = hemp)', tip: 'Rising upward like asking "Huh?"' },
    ma3: { src: '../audio/zh/tone-ma3.mp3', hz: '马', label: 'Tone 3 · 马 (mǎ = horse)', tip: 'Dips low, then gently rises.' },
    ma4: { src: '../audio/zh/tone-ma4.mp3', hz: '骂', label: 'Tone 4 · 骂 (mà = scold)', tip: 'Short, sharp downward drop!' }
  };
  const keys = Object.keys(map);
  let activeBtn = null;
  let target = null;
  let solved = false;
  let last = '';

  function clearPressed() {
    if (activeBtn) { activeBtn.setAttribute('aria-pressed', 'false'); activeBtn = null; }
  }

  async function playKey(k, btn) {
    clearPressed();
    audio.pause();
    audio.src = map[k].src;
    if (btn) { activeBtn = btn; btn.setAttribute('aria-pressed', 'true'); }
    try {
      await audio.play();
    } catch (err) {
      clearPressed();
      if (err?.name !== 'AbortError' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(map[k].hz);
        u.lang = 'zh-CN';
        window.speechSynthesis.speak(u);
      }
    }
  }

  audio.addEventListener('ended', clearPressed);
  audio.addEventListener('pause', clearPressed);
  playBtns.forEach(b => b.addEventListener('click', () => playKey(b.dataset.zhPlay, b)));

  quizPlay.addEventListener('click', () => {
    if (!target || solved) {
      const pool = keys.filter(k => k !== last);
      target = pool[Math.floor(Math.random() * pool.length)];
      last = target;
      solved = false;
      guessBtns.forEach(b => b.classList.remove('is-right', 'is-wrong'));
      feedback.classList.remove('warn');
      feedback.textContent = 'Listen closely — which tone of "ma" was that?';
      quizPlay.textContent = '🔊 Replay Mystery Tone';
    }
    quizChoices.hidden = false;
    playKey(target, null);
  });

  guessBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (!target) return;
      const g = btn.dataset.zhGuess;
      guessBtns.forEach(b => b.classList.remove('is-right', 'is-wrong'));
      if (g === target) {
        solved = true;
        btn.classList.add('is-right');
        feedback.classList.remove('warn');
        feedback.textContent = '🎉 Spot on! That was ' + map[target].label + ' — ' + map[target].tip;
        quizPlay.textContent = '🎲 Try Another Tone';
      } else {
        btn.classList.add('is-wrong');
        feedback.classList.add('warn');
        feedback.textContent = '👂 Close! That was actually ' + map[target].label + ' (' + map[target].tip + ') — replay to hear the curve!';
      }
    });
  });
})();
