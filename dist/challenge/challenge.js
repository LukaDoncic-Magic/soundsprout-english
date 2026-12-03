'use strict';

(() => {
  const content = document.querySelector('.game-content');
  const panels = [...content.querySelectorAll('[data-stage]')];
  const steps = [...content.querySelectorAll('.steps li')];
  const answerButtons = [...content.querySelectorAll('[data-action="answer"]')];
  const nextButton = content.querySelector('[data-action="next"]');
  const questionNumber = document.querySelector('#question-number');
  const questionAudioLabel = document.querySelector('#question-audio-label');
  const answerStatus = document.querySelector('#answer-status');
  const audioStatus = document.querySelector('#audio-status');
  const shareStatus = document.querySelector('#share-status');
  const shareFallback = document.querySelector('#share-fallback');
  const shareInput = document.querySelector('#share-url');
  const shareUrl = document.querySelector('link[rel="canonical"]').href;
  const player = document.querySelector('#player');
  const sounds = Object.fromEntries(window.PHONICS.find(lesson => lesson.id === 'p1')
    .sounds.map(sound => [sound.word, sound]));
  // Both words are tested once. The order is the same for everyone opening a shared link.
  const rounds = ['ship', 'sheep'];
  const wordClips = {
    sheep: '../phrases/games/harbor-sheep.mp3',
    ship: '../phrases/games/harbor-ship.mp3'
  };
  const retryHints = {
    sheep: '让嘴角轻轻向两边展开，再听听中间的声音。',
    ship: '把微笑放松一点，再听听中间的声音。'
  };
  let stage = 'learn';
  let round = 0;
  let heard = false;
  let solved = false;
  let missed = false;
  let firstTries = 0;
  let playback = null;
  let sharePending = false;

  function stopAudio() {
    const previous = playback;
    playback = null;
    player.pause();
    if (previous) previous.control.removeAttribute('aria-pressed');
  }

  function showStage(next) {
    stopAudio();
    audioStatus.textContent = '';
    stage = next;
    const currentStep = ['learn', 'listen', 'speak', 'result'].indexOf(stage);
    steps.forEach((step, index) => {
      step.classList.toggle('is-complete', index < currentStep);
      step.removeAttribute('aria-current');
      if (index === currentStep) step.setAttribute('aria-current', 'step');
    });
    panels.forEach(panel => {
      panel.hidden = panel.dataset.stage !== stage;
    });
    content.querySelector('[data-stage="' + stage + '"] h2').focus();
  }

  async function play(path, control) {
    const wasPlaying = playback?.control === control;
    stopAudio();
    audioStatus.textContent = '';
    if (wasPlaying) return false;

    const attempt = { control };
    playback = attempt;
    control.setAttribute('aria-pressed', 'true');
    player.src = path;
    try {
      await player.play();
      return playback === attempt;
    } catch (error) {
      if (playback === attempt && error.name !== 'AbortError') {
        stopAudio();
        audioStatus.textContent = '声音暂时没有播放，请再点一次播放按钮。';
      }
      return false;
    }
  }

  function setQuestion() {
    heard = solved = missed = false;
    questionNumber.textContent = '第 ' + (round + 1) + ' 题 / 共 ' + rounds.length + ' 题';
    questionAudioLabel.textContent = '播放题目';
    answerStatus.textContent = '';
    answerStatus.classList.remove('is-wrong');
    nextButton.hidden = true;
    nextButton.textContent = round + 1 < rounds.length ? '下一题 →' : '去跟说整句 →';
    answerButtons.forEach(button => {
      button.disabled = true;
      button.classList.remove('is-correct', 'is-wrong');
    });
  }

  async function playQuestion(button) {
    const playingRound = round;
    const started = await play(wordClips[rounds[round]], button);
    if (!started || stage !== 'listen' || round !== playingRound || solved) return;
    heard = true;
    questionAudioLabel.textContent = '再听一遍';
    answerButtons.forEach(choice => { choice.disabled = false; });
  }

  function answer(button) {
    if (stage !== 'listen' || !heard || solved) return;
    const target = rounds[round];
    const correct = button.dataset.word === target;
    answerButtons.forEach(choice => { choice.classList.remove('is-wrong'); });
    answerStatus.classList.toggle('is-wrong', !correct);
    if (!correct) {
      missed = true;
      button.classList.add('is-wrong');
      answerStatus.textContent = '再听一次。' + retryHints[target];
      return;
    }
    solved = true;
    if (!missed) firstTries += 1;
    answerStatus.textContent = '听对了！' + target + ' 是' + sounds[target].zh + '，中间是 /' + sounds[target].symbol + '/。';
    button.classList.add('is-correct');
    answerButtons.forEach(choice => { choice.disabled = true; });
    nextButton.hidden = false;
    nextButton.focus();
  }

  async function share() {
    if (sharePending) return;
    sharePending = true;
    try {
      if (navigator.share) {
        try {
          await navigator.share({ title: '小羊坐错船 · 声芽英语', text: '你听到的是小羊还是小船？来玩一局。', url: shareUrl });
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }

      try {
        await navigator.clipboard.writeText(shareUrl);
        shareStatus.textContent = '试玩链接已复制，可以发给朋友。';
      } catch {
        shareFallback.hidden = false;
        shareInput.focus();
        shareInput.select();
      }
    } finally {
      sharePending = false;
    }
  }

  player.addEventListener('ended', stopAudio);
  content.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;

    switch (button.dataset.action) {
      case 'word': play(wordClips[button.dataset.word], button); break;
      case 'start':
        round = firstTries = 0;
        setQuestion();
        showStage('listen');
        break;
      case 'question': playQuestion(button); break;
      case 'answer': answer(button); break;
      case 'next':
        if (!solved) return;
        round += 1;
        if (round < rounds.length) {
          setQuestion();
          showStage('listen');
        } else {
          showStage('speak');
        }
        break;
      case 'sentence': play('../phrases/challenge/i-see-a-ship.mp3', button); break;
      case 'finish':
        document.querySelector('#result-summary').textContent = '两道听辨都完成了，首次答对 ' + firstTries + ' / ' + rounds.length + ' 题。';
        showStage('result');
        break;
      case 'share': share(); break;
      case 'restart':
        shareFallback.hidden = true;
        shareStatus.textContent = '';
        showStage('learn');
        break;
    }
  });

  shareInput.value = shareUrl;
  content.hidden = false;
})();
