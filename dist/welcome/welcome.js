'use strict';

(() => {
  const audio = document.getElementById('demo-audio');
  const playButtons = [...document.querySelectorAll('[data-play]')];
  const quizPlayBtn = document.getElementById('quiz-play');
  const quizChoices = document.getElementById('quiz-choices');
  const guessButtons = [...document.querySelectorAll('[data-guess]')];
  const feedback = document.getElementById('quiz-feedback');
  if (!audio || !quizPlayBtn) return;

  const clips = {
    sheep: '../phrases/games/harbor-sheep.mp3',
    ship: '../phrases/games/harbor-ship.mp3'
  };
  const info = {
    sheep: { label: 'sheep（绵羊 /i/）', tip: '嘴角微笑并轻轻拉长，听起来像“西——普”。' },
    ship: { label: 'ship（小船 /ɪ/）', tip: '嘴角放松、短促收尾，比 sheep 短半拍。' }
  };

  let activeBtn = null;
  let answer = null;
  let solved = false;
  let lastWord = '';

  function clearPressed() {
    if (activeBtn) {
      activeBtn.setAttribute('aria-pressed', 'false');
      activeBtn = null;
    }
  }

  function speakFallback(word) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  async function playClip(word, btn) {
    clearPressed();
    audio.pause();
    audio.src = clips[word];
    if (btn) {
      activeBtn = btn;
      btn.setAttribute('aria-pressed', 'true');
    }
    try {
      await audio.play();
    } catch (err) {
      clearPressed();
      if (err?.name !== 'AbortError') speakFallback(word);
    }
  }

  audio.addEventListener('ended', clearPressed);
  audio.addEventListener('pause', clearPressed);

  playButtons.forEach(btn => {
    btn.addEventListener('click', () => playClip(btn.dataset.play, btn));
  });

  quizPlayBtn.addEventListener('click', () => {
    // 尽量交替出题，让第二次点更有体验感
    if (!answer || solved) {
      answer = lastWord === 'sheep' ? 'ship' : lastWord === 'ship' ? 'sheep' : (Math.random() < 0.5 ? 'sheep' : 'ship');
      lastWord = answer;
      solved = false;
      guessButtons.forEach(b => b.classList.remove('is-right', 'is-wrong'));
      feedback.textContent = '仔细听一听，刚才读的是绵羊还是小船？';
      feedback.classList.remove('warn');
      quizPlayBtn.textContent = '🔊 再播一次';
    }
    quizChoices.hidden = false;
    playClip(answer, null);
  });

  guessButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (!answer) return;
      const guess = btn.dataset.guess;
      guessButtons.forEach(b => b.classList.remove('is-right', 'is-wrong'));
      if (guess === answer) {
        solved = true;
        btn.classList.add('is-right');
        feedback.classList.remove('warn');
        feedback.textContent = '🎉 听出来了！正是 ' + info[answer].label + ' —— ' + info[answer].tip;
        quizPlayBtn.textContent = '🎲 再考我一题';
      } else {
        btn.classList.add('is-wrong');
        feedback.classList.add('warn');
        feedback.textContent = '👂 差一点点！刚才其实是 ' + info[answer].label + '：' + info[answer].tip + ' 点上面「再播一次」听听看。';
      }
    });
  });
})();
