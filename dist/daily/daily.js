'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const data = window.SoundSproutDay;
  const current = data.today();
  const requested = new URLSearchParams(location.search).get('date');
  const date = data.challengeDate(requested, current);
  const plan = data.plan(date);
  const content = byId('daily-content');
  const stages = [...content.querySelectorAll('[data-stage]')];
  const listen = content.querySelector('[data-daily="play"]');
  const next = content.querySelector('[data-daily="next"]');
  const saveCard = content.querySelector('[data-daily="save"]');
  const player = byId('player');
  const card = byId('score-card');
  const link = new URL(document.querySelector('link[rel="canonical"]').href);
  const storageKey = 'soundsprout.web.daily.v1';
  link.searchParams.set('date', date);
  let history = readHistory();
  let stage = 'intro';
  let index = 0;
  let heard = false;
  let answered = false;
  let marks = [];
  let playback = null;
  let sharing = false;

  function readHistory() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return Object.fromEntries(Object.entries(saved || {}).filter(([day, marks]) =>
        data.validDate(day) && day >= data.start && Array.isArray(marks) && marks.length === 3 &&
        marks.every(mark => typeof mark === 'boolean')
      ));
    } catch {
      return {};
    }
  }

  const score = values => values.filter(Boolean).length;

  function recordResult() {
    const stored = readHistory();
    const best = stored[date] || history[date];
    if (!best || score(marks) > score(best)) stored[date] = marks.slice();
    history = {...history, ...stored};
    try {
      localStorage.setItem(storageKey, JSON.stringify(history));
    } catch {}
  }

  function stopAudio() {
    playback = null;
    player.pause();
    listen.setAttribute('aria-pressed', 'false');
  }

  function show(nextStage, focus = true) {
    stopAudio();
    byId('audio-status').textContent = '';
    stage = nextStage;
    stages.forEach(panel => { panel.hidden = panel.dataset.stage !== stage; });
    if (focus) content.querySelector('[data-stage="' + stage + '"] h2').focus();
  }

  function optionButton(item) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'word-card';
    button.dataset.daily = 'answer';
    button.dataset.word = item.en;
    button.disabled = true;
    const art = document.createElement(item.art.startsWith('art/') ? 'img' : 'span');
    if (art instanceof HTMLImageElement) {
      art.src = '../' + item.art;
      art.width = art.height = 66;
      art.alt = '';
    } else {
      art.className = 'daily-emoji';
      art.setAttribute('aria-hidden', 'true');
      art.textContent = item.art;
    }
    const label = document.createElement('strong');
    label.textContent = item.zh;
    button.append(art, label);
    return button;
  }

  function setQuestion(focus = true) {
    const question = plan.questions[index];
    heard = answered = false;
    byId('question-count').textContent = '第 ' + (index + 1) + ' 题 / ' + plan.questions.length;
    byId('question-title').textContent = question.sentence ? '整句话提到了哪一样？' : '广播说的是哪一样？';
    byId('listen-label').textContent = '播放题目';
    byId('options').replaceChildren(...question.options.map(optionButton));
    byId('explanation').hidden = true;
    next.hidden = true;
    next.textContent = question.sentence ? '看成绩卡 →' : '下一题 →';
    show('question', focus);
  }

  async function play() {
    if (stage !== 'question') return;
    if (playback) {
      stopAudio();
      return;
    }

    const attempt = {};
    playback = attempt;
    listen.setAttribute('aria-pressed', 'true');
    byId('audio-status').textContent = '';
    player.src = '../' + plan.questions[index].audio;
    try {
      await player.play();
    } catch (error) {
      if (playback === attempt && error.name !== 'AbortError') {
        stopAudio();
        byId('audio-status').textContent = '声音暂时无法播放，请再试一次。';
      }
      return;
    }

    if (playback === attempt && !answered) {
      heard = true;
      byId('listen-label').textContent = '再听一遍';
      byId('options').querySelectorAll('button').forEach(button => { button.disabled = false; });
    }
  }

  function answer(selected) {
    if (stage !== 'question' || !heard || answered) return;
    const question = plan.questions[index];
    const correct = selected === question.answer.en;
    answered = true;
    marks.push(correct);
    byId('options').querySelectorAll('button').forEach(button => {
      button.disabled = true;
      button.classList.toggle('is-correct', button.dataset.word === question.answer.en);
      button.classList.toggle('is-wrong', !correct && button.dataset.word === selected);
    });
    byId('answer-note').textContent = correct ? '听对了！' : '看图记住这个词。';
    byId('answer-en').textContent = question.en;
    byId('answer-zh').textContent = question.zh + (question.sentence ? '' : '。' + question.tip);
    byId('explanation').hidden = false;
    next.hidden = false;
    next.focus();
  }

  function drawCard() {
    const ctx = card.getContext('2d');
    if (!ctx) return;
    const art = byId('cover');
    ctx.fillStyle = '#e9f2de';
    ctx.fillRect(0, 0, 720, 420);
    if (art.naturalWidth) {
      const crop = Math.min(art.naturalWidth, art.naturalHeight * 318 / 296);
      ctx.drawImage(art, (art.naturalWidth - crop) / 2, 0, crop, art.naturalHeight, 402, 0, 318, 296);
    }
    ctx.fillStyle = '#173930';
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText('声芽每日挑战', 34, 56, 350);
    ctx.font = '500 21px system-ui, sans-serif';
    ctx.fillText(date + ' · ' + plan.name, 34, 94, 350);
    ctx.font = '760 74px system-ui, sans-serif';
    ctx.fillText(score(marks) + ' / 3', 34, 185, 350);
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText('首次答对', 37, 218, 340);
    for (const [i, mark] of marks.entries()) {
      ctx.fillStyle = mark ? '#205844' : '#f6dfad';
      ctx.fillRect(37 + i * 54, 242, 43, 35);
      ctx.fillStyle = mark ? '#ffffff' : '#583f24';
      ctx.font = '700 21px system-ui, sans-serif';
      ctx.fillText(mark ? '✓' : '–', 51 + i * 54, 267);
    }
    ctx.fillStyle = '#173930';
    ctx.fillRect(0, 296, 720, 124);
    ctx.fillStyle = '#f9f9eb';
    ctx.font = '650 23px system-ui, sans-serif';
    ctx.fillText('你能听对几题？和我做同一组。', 34, 346, 650);
    ctx.font = '400 16px system-ui, sans-serif';
    ctx.fillText(link.host + link.pathname + link.search, 34, 381, 650);
    card.setAttribute('aria-label', '声芽每日挑战成绩卡，' + date + '，首次答对 ' + score(marks) + ' 题');
    card.hidden = saveCard.hidden = false;
  }

  function showResult(focus = true) {
    byId('result-label').textContent = '首次答对 ' + score(marks) + ' / 3 题。';
    byId('streak').textContent = '本机连续挑战 ' + data.streak(history, current) + ' 天';
    byId('share-status').textContent = '';
    byId('share-fallback').hidden = true;
    show('result', focus);
    drawCard();
  }

  function download() {
    if (stage !== 'result') return;
    card.toBlob(blob => {
      if (!blob) {
        byId('share-status').textContent = '成绩卡没能保存，可以截屏留存。';
        return;
      }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = '声芽每日挑战-' + date + '.png';
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
    }, 'image/png');
  }

  async function share() {
    if (sharing || stage !== 'result') return;
    sharing = true;
    const text = '声芽每日挑战 ' + date + ' · ' + score(marks) + '/3\n' +
      marks.map(mark => mark ? '🟩' : '🟨').join('') + '\n来和我做同一组题！';
    try {
      if (navigator.share) {
        try {
          await navigator.share({title:'声芽每日挑战', text, url:link.href});
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
      try {
        await navigator.clipboard.writeText(text + '\n' + link.href);
        byId('share-status').textContent = '成绩和同题链接已复制。';
      } catch {
        byId('share-fallback').hidden = false;
        byId('share-url').focus();
        byId('share-url').select();
      }
    } finally {
      sharing = false;
    }
  }

  player.addEventListener('ended', stopAudio);
  content.addEventListener('click', event => {
    const control = event.target.closest('button[data-daily]');
    if (!control || control.disabled) return;
    switch (control.dataset.daily) {
      case 'start': index = 0; marks = []; setQuestion(); break;
      case 'play': play(); break;
      case 'answer': answer(control.dataset.word); break;
      case 'next':
        if (!answered) return;
        index++;
        if (index < plan.questions.length) setQuestion();
        else {
          recordResult();
          showResult();
        }
        break;
      case 'share': share(); break;
      case 'save': download(); break;
    }
  });
  byId('cover').addEventListener('load', () => { if (stage === 'result') drawCard(); });
  byId('scene-title').textContent = plan.name;
  byId('day').dateTime = byId('day').textContent = date;
  byId('streak').textContent = '本机连续挑战 ' + data.streak(history, current) + ' 天';
  byId('past-date').min = data.start;
  byId('past-date').max = current;
  byId('past-date').value = date;
  byId('date-note').hidden = requested === null || requested === date;
  byId('today-link').hidden = date === current;
  byId('share-url').value = link.href;
  content.hidden = false;
  if (history[date]) {
    marks = history[date].slice();
    showResult(false);
  }
})();
