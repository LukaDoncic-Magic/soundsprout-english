'use strict';

(() => {
  const root = document.getElementById('zhc-root');
  const player = document.getElementById('player');
  if (!root || !window.ZH_DATA) return;
  root.hidden = false;

  const tones = window.ZH_DATA.tones[0].items;
  const sent = window.ZH_DATA.challenge.sentence;
  const rounds = [tones[2], tones[0], tones[3]]; // mǎ (horse), mā (mom), mà (scold)

  const panels = [...root.querySelectorAll('[data-stage]')];
  const steps = [...root.querySelectorAll('.steps li')];
  const learnGrid = document.getElementById('learn-grid');
  const listenChoices = document.getElementById('listen-choices');
  const roundTag = document.getElementById('round-tag');
  const listenStatus = document.getElementById('listen-status');
  const nextRoundBtn = document.getElementById('next-round');
  const playQBtn = document.getElementById('play-question');

  let roundIdx = 0;
  let solved = false;
  let missed = false;
  let score = 0;
  let rec = null;
  let stream = null;
  let ownUrl = '';

  function play(relPath, text, btn, rate = 1) {
    document.querySelectorAll('.is-playing').forEach(x => x.classList.remove('is-playing'));
    player.pause();
    player.src = '../' + relPath;
    player.playbackRate = rate;
    if (btn) btn.classList.add('is-playing');
    const clear = () => btn?.classList.remove('is-playing');
    player.onended = clear;
    player.onerror = () => {
      clear();
      if (window.speechSynthesis && text) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'zh-CN';
        u.rate = rate * 0.9;
        window.speechSynthesis.speak(u);
      }
    };
    player.play().catch(() => player.onerror());
  }

  function showStage(name) {
    const idx = ['learn', 'listen', 'speak', 'result'].indexOf(name);
    steps.forEach((li, i) => {
      li.classList.toggle('done', i < idx);
      if (i === idx) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
    panels.forEach(p => { p.hidden = p.dataset.stage !== name; });
    root.querySelector(`[data-stage="${name}"] h2`)?.focus();
  }

  // Render Step 1: 4 tones
  learnGrid.innerHTML = tones.map(t => `
    <button type="button" class="tcard" data-learn-tone="${t.tone}">
      <span class="hz" lang="zh-CN">${t.hanzi}</span>
      <span class="py">Tone ${t.tone} · ${t.pinyin}</span>
      <span class="en">${t.en}</span>
      <small>${t.cue}</small>
      <svg viewBox="0 0 100 80" aria-hidden="true"><path d="${t.contour}"/></svg>
    </button>`).join('');

  learnGrid.addEventListener('click', e => {
    const btn = e.target.closest('[data-learn-tone]');
    if (!btn) return;
    const t = tones.find(x => x.tone === Number(btn.dataset.learnTone));
    if (t) play(t.audio, t.hanzi, btn);
  });

  function renderRound() {
    solved = false;
    missed = false;
    const target = rounds[roundIdx];
    roundTag.textContent = `Round ${roundIdx + 1} of ${rounds.length}`;
    listenStatus.textContent = 'Tap "Play Mystery Word", then pick the tone you heard.';
    listenStatus.classList.remove('err');
    nextRoundBtn.hidden = true;
    nextRoundBtn.textContent = roundIdx < rounds.length - 1 ? 'Next Round →' : 'Now Say Your First Sentence →';

    listenChoices.innerHTML = tones.map(t => `
      <button type="button" class="tcard" data-guess="${t.tone}">
        <span class="hz" lang="zh-CN">${t.hanzi}</span>
        <span class="py">Tone ${t.tone} · ${t.pinyin}</span>
        <span class="en">${t.en}</span>
        <svg viewBox="0 0 100 80" aria-hidden="true"><path d="${t.contour}"/></svg>
      </button>`).join('');
    play(target.audio, target.hanzi, playQBtn);
  }

  playQBtn.addEventListener('click', () => {
    const target = rounds[roundIdx];
    play(target.audio, target.hanzi, playQBtn);
  });

  listenChoices.addEventListener('click', e => {
    const btn = e.target.closest('[data-guess]');
    if (!btn || solved) return;
    const target = rounds[roundIdx];
    const guess = Number(btn.dataset.guess);
    if (guess === target.tone) {
      solved = true;
      if (!missed) score++;
      btn.classList.add('is-right');
      listenStatus.classList.remove('err');
      listenStatus.textContent = `🎉 Correct! That was Tone ${target.tone}: ${target.hanzi} (${target.pinyin}) = "${target.en}".`;
      nextRoundBtn.hidden = false;
    } else {
      missed = true;
      btn.classList.add('is-wrong');
      listenStatus.classList.add('err');
      listenStatus.textContent = `👂 Not quite! Listen again — hint: ${target.cue}`;
      play(target.audio, target.hanzi, playQBtn);
    }
  });

  document.getElementById('to-listen').addEventListener('click', () => {
    roundIdx = 0;
    score = 0;
    showStage('listen');
    renderRound();
  });

  nextRoundBtn.addEventListener('click', () => {
    if (roundIdx < rounds.length - 1) {
      roundIdx++;
      renderRound();
    } else {
      showStage('speak');
      play(sent.audio, sent.hanzi, document.getElementById('play-sent'));
    }
  });

  // Step 3: Sentence + Mic
  document.getElementById('sent-hz').textContent = sent.hanzi;
  document.getElementById('sent-py').textContent = sent.pinyin;
  document.getElementById('sent-en').textContent = sent.en;
  document.getElementById('sent-lit').textContent = `Word-by-word: "${sent.literal}"`;
  document.getElementById('play-sent').addEventListener('click', e => play(sent.audio, sent.hanzi, e.currentTarget, 1));
  document.getElementById('play-sent-slow').addEventListener('click', e => play(sent.audio, sent.hanzi, e.currentTarget, 0.75));

  const recBtn = document.getElementById('rec-sent');
  const recStatus = document.getElementById('rec-status');
  const ownAudio = document.getElementById('own-audio');
  recBtn.addEventListener('click', async () => {
    if (rec?.state === 'recording') { rec.stop(); return; }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      recStatus.textContent = 'Microphone recording isn’t supported in this browser — say it out loud anyway!';
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = ev => { if (ev.data.size) chunks.push(ev.data); };
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        if (ownUrl) URL.revokeObjectURL(ownUrl);
        ownUrl = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
        ownAudio.src = ownUrl;
        ownAudio.hidden = false;
        recBtn.textContent = '🎙 Record Again';
        recStatus.textContent = 'Great job! Hit play below to compare with the native voice.';
      };
      rec.start();
      recBtn.textContent = '⏹ Stop Recording';
      recStatus.textContent = 'Listening… say "Nǐ hǎo, wǒ yào yì bēi chá!"';
      setTimeout(() => { if (rec?.state === 'recording') rec.stop(); }, 10000);
    } catch {
      recStatus.textContent = 'Allow microphone access to record, or just speak aloud and hit Finish!';
    }
  });

  document.getElementById('to-result').addEventListener('click', () => {
    document.getElementById('res-summary').textContent =
      `You got ${score} / ${rounds.length} tones right on the first try and practiced ordering tea in Mandarin!`;
    showStage('result');
  });

  document.getElementById('replay-btn').addEventListener('click', () => showStage('learn'));
  document.getElementById('share-btn').addEventListener('click', async () => {
    const url = document.querySelector('link[rel="canonical"]').href;
    const st = document.getElementById('share-status');
    try {
      await navigator.clipboard.writeText(`I just tried the 60-second Mandarin tone challenge (Mom vs Horse)! Can you beat ${score}/${rounds.length}? ${url}`);
      st.textContent = '✅ Copied! Send it to a friend to test their ears.';
    } catch {
      st.textContent = 'Share this link: ' + url;
    }
  });
})();
