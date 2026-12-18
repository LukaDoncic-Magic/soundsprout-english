'use strict';
// SoundSprout Learn Chinese (声芽中文) — Interactive Mandarin Hub for Global Learners
window.zhHub = (() => {
  const KEY = 'soundsprout.zhlearn.v1';
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const res = p => window.BUNDLED?.[p] || p;

  const load = () => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || '{}');
      return {
        tonesRight: Number(d.tonesRight) || 0,
        hanzi: Array.isArray(d.hanzi) ? d.hanzi : [],
        scenes: Array.isArray(d.scenes) ? d.scenes : [],
        culture: Array.isArray(d.culture) ? d.culture : []
      };
    } catch {
      return { tonesRight: 0, hanzi: [], scenes: [], culture: [] };
    }
  };
  let prog = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch {} };

  // Local module UI state
  let toneGroupId = 'ma';
  let quizTarget = null;
  let quizAnswered = null;
  let quizStreak = 0;

  let hanziId = 'shan';
  let showGuide = true;
  let strokes = [];

  let sceneId = 'greet';
  let sceneTurn = 0;
  let sceneChoice = null;
  let showLiteral = false;

  let activeAudio = null;
  let activeBtn = null;

  function stopAudio() {
    if (activeAudio) { activeAudio.pause(); activeAudio = null; }
    if (activeBtn) { activeBtn.classList.remove('is-playing'); activeBtn = null; }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function playMandarin(src, text, btn, rate = 1) {
    stopAudio();
    const audio = new Audio(res(src));
    audio.playbackRate = rate;
    activeAudio = audio;
    if (btn) { activeBtn = btn; btn.classList.add('is-playing'); }
    const done = () => {
      if (activeAudio === audio) activeAudio = null;
      if (btn) btn.classList.remove('is-playing');
    };
    audio.addEventListener('ended', done);
    audio.addEventListener('error', () => {
      done();
      if (window.speechSynthesis && text) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'zh-CN';
        u.rate = rate * 0.9;
        window.speechSynthesis.speak(u);
      }
    });
    audio.play().catch(() => {
      done();
      if (window.speechSynthesis && text) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'zh-CN';
        u.rate = rate * 0.9;
        window.speechSynthesis.speak(u);
      }
    });
  }

  function audioBtn(src, text, label = 'Listen', cls = 'zh-audio', rate = 1) {
    return `<button type="button" class="${cls}" data-zh="play" data-src="${esc(src)}" data-text="${esc(text)}" data-rate="${rate}">🔊 ${esc(label)}</button>`;
  }

  function overview() {
    const D = window.ZH_DATA;
    return `
      <section class="zh-page">
        <div class="zh-head">
          <div>
            <span class="zh-kicker">SOUNDSPROUT · LEARN CHINESE</span>
            <h1>Learn Mandarin the Visual Way 🐼</h1>
            <p class="zh-sub">Zero prior Chinese needed. Master the 4 tones by ear, trace ancient pictographs, order tea, and discover 3,000 years of culture — 100% free &amp; offline.</p>
          </div>
          <div class="zh-stats">
            <span class="zh-stat">🎵 <b>${prog.tonesRight}</b> tones nailed</span>
            <span class="zh-stat">🖌️ <b>${prog.hanzi.length}</b> / ${D.hanzi.length} Hanzi</span>
            <span class="zh-stat">🍵 <b>${prog.scenes.length}</b> / ${D.scenes.length} dialogues</span>
            <span class="zh-stat">🏮 <b>${prog.culture.length}</b> / ${D.culture.length} culture</span>
          </div>
        </div>

        <section class="zh-hero">
          <div class="zh-hero-copy">
            <span class="zh-pill">60-SECOND FIRST CHALLENGE</span>
            <h2>Mom or Horse? <em>mā 妈 vs mǎ 马</em></h2>
            <p>In Mandarin, pitch changes meaning! Hear all 4 tones of <code>ma</code>, take a 3-question ear test, and speak your first real sentence: <strong>你好，我要一杯茶。</strong></p>
            <div class="zh-hero-actions">
              <a class="zh-btn primary" href="zh-challenge/index.html">▶ Play 60s Tone Challenge</a>
              <a class="zh-btn outline" href="#zh/tones">Open 4 Tones Lab →</a>
            </div>
          </div>
          <div class="zh-hero-visual" aria-label="Four tones preview">
            ${D.tones[0].items.map(t => `
              <button type="button" class="zh-tone-mini t${t.tone}" data-zh="play" data-src="${esc(t.audio)}" data-text="${esc(t.hanzi)}">
                <span class="zh-tone-num">Tone ${t.tone}</span>
                <strong class="zh-hz" lang="zh-CN">${t.hanzi}</strong>
                <span class="zh-py">${t.pinyin}</span>
                <small>${t.en}</small>
                <svg viewBox="0 0 100 80" aria-hidden="true"><path d="${t.contour}"/></svg>
              </button>`).join('')}
          </div>
        </section>

        <div class="zh-mod-grid">
          <a class="zh-mod-card m-tones" href="#zh/tones">
            <span class="zh-mod-icon">🎵</span>
            <span class="zh-mod-badge">${D.tones.length} tone sets + Quiz</span>
            <h3>Four Tones Lab</h3>
            <p>See animated pitch curves, compare minimal tone sets (<code>ma / shi / tang / ba</code>), and train your ear with blind quizzes.</p>
            <span class="zh-mod-go">Train your ear →</span>
          </a>
          <a class="zh-mod-card m-hanzi" href="#zh/hanzi">
            <span class="zh-mod-icon">🖌️</span>
            <span class="zh-mod-badge">${D.hanzi.length} pictographs + Canvas</span>
            <h3>Pictograph Hanzi &amp; Tracing</h3>
            <p>See how 山 (mountain), 火 (fire), and 茶 (tea) grew from drawings, trace them in a calligraphy grid, and combine LEGO radicals.</p>
            <span class="zh-mod-go">Explore &amp; write →</span>
          </a>
          <a class="zh-mod-card m-scenes" href="#zh/scenes">
            <span class="zh-mod-icon">🍵</span>
            <span class="zh-mod-badge">${D.scenes.length} real-life scenes</span>
            <h3>Survival &amp; Tea Dialogues</h3>
            <p>Greet new friends, order Longjing tea, request "not too spicy" at a night market, and ask directions — with literal word breakdowns.</p>
            <span class="zh-mod-go">Practice speaking →</span>
          </a>
          <a class="zh-mod-card m-culture" href="#zh/culture">
            <span class="zh-mod-icon">🏮</span>
            <span class="zh-mod-badge">${D.culture.length} stories + Tang Poem</span>
            <h3>Chinese Culture &amp; Poetry</h3>
            <p>Learn why locals tap two fingers for tea, what <em>Kung Fu</em> truly means, 4-character idioms, and recite Li Bai’s <em>Quiet Night Thought</em>.</p>
            <span class="zh-mod-go">Discover culture →</span>
          </a>
        </div>
      </section>`;
  }

  function tonesView() {
    const D = window.ZH_DATA;
    const g = D.tones.find(x => x.id === toneGroupId) || D.tones[0];
    const fb = quizAnswered
      ? (quizAnswered.tone === quizTarget.tone
          ? `<p class="zh-fb ok">🎉 Spot on! That was <strong>Tone ${quizTarget.tone}: ${quizTarget.hanzi} (${quizTarget.pinyin})</strong> — ${esc(quizTarget.en)}.</p>`
          : `<p class="zh-fb err">👂 Close! You picked Tone ${quizAnswered.tone}, but the voice said <strong>Tone ${quizTarget.tone}: ${quizTarget.hanzi} (${quizTarget.pinyin} · ${esc(quizTarget.en)})</strong>. Tip: ${esc(quizTarget.cue)}</p>`)
      : (quizTarget ? `<p class="zh-fb">🎧 Listen closely — which tone of <code>${esc(g.id)}</code> did you just hear?</p>` : '');

    return `
      <section class="zh-page">
        <div class="zh-subhead">
          <div>
            <a class="zh-back" href="#zh">← Learn Chinese Overview</a>
            <h1>🎵 Four Tones Lab (四声调)</h1>
            <p class="zh-sub">Click each card to hear the voice and follow the pitch curve with your hand in the air.</p>
          </div>
          <div class="zh-chips" role="group" aria-label="Tone families">
            ${D.tones.map(x => `<button type="button" class="zh-chip${x.id === g.id ? ' on' : ''}" data-zh="tone-group" data-id="${x.id}">${x.items[0].hanzi} ${x.id}</button>`).join('')}
          </div>
        </div>

        <div class="zh-panel">
          <div class="zh-panel-top">
            <div><h2>${esc(g.title)}</h2><p class="zh-sub">${esc(g.subtitle)}</p></div>
            <button type="button" class="zh-btn outline" data-zh="play-all-tones">🔊 Play All 4 in Order</button>
          </div>
          <div class="zh-tone-grid">
            ${g.items.map(t => `
              <button type="button" class="zh-tone-card t${t.tone}" data-zh="play" data-src="${esc(t.audio)}" data-text="${esc(t.hanzi)}">
                <div class="zh-tc-top"><span class="zh-tone-num">Tone ${t.tone}</span><span class="zh-tc-speaker">🔊</span></div>
                <div class="zh-tc-char" lang="zh-CN">${t.hanzi}</div>
                <div class="zh-tc-py">${t.pinyin}</div>
                <div class="zh-tc-en">${esc(t.en)}</div>
                <svg class="zh-curve" viewBox="0 0 100 80" aria-hidden="true">
                  <line x1="8" y1="20" x2="92" y2="20" class="guide"/>
                  <line x1="8" y1="45" x2="92" y2="45" class="guide"/>
                  <line x1="8" y1="70" x2="92" y2="70" class="guide"/>
                  <path d="${t.contour}" class="line"/>
                </svg>
                <p class="zh-tc-cue">${esc(t.cue)}</p>
              </button>`).join('')}
          </div>
        </div>

        <section class="zh-panel zh-quiz-panel">
          <div class="zh-panel-top">
            <div>
              <h2>🎧 Blind Ear-Trainer</h2>
              <p class="zh-sub">Test whether your ear can catch the pitch without seeing the answer. Streak: <strong>${quizStreak}</strong></p>
            </div>
            <button type="button" class="zh-btn primary" data-zh="tone-quiz-play">${quizTarget && !quizAnswered ? '🔊 Replay Mystery Tone' : '🎲 Play a Mystery Tone'}</button>
          </div>
          ${quizTarget ? `
            <div class="zh-quiz-opts">
              ${g.items.map(t => {
                const cls = quizAnswered
                  ? (t.tone === quizTarget.tone ? ' is-right' : (t.tone === quizAnswered.tone ? ' is-wrong' : ''))
                  : '';
                return `<button type="button" class="zh-quiz-opt${cls}" data-zh="tone-quiz-guess" data-tone="${t.tone}">
                  <strong>Tone ${t.tone}</strong>
                  <span lang="zh-CN">${t.hanzi} · ${t.pinyin}</span>
                  <small>${esc(t.en)}</small>
                </button>`;
              }).join('')}
            </div>` : ''}
          ${fb}
        </section>
      </section>`;
  }

  function hanziView() {
    const D = window.ZH_DATA;
    const h = D.hanzi.find(x => x.id === hanziId) || D.hanzi[0];
    const done = prog.hanzi.includes(h.id);
    return `
      <section class="zh-page">
        <div class="zh-subhead">
          <div>
            <a class="zh-back" href="#zh">← Learn Chinese Overview</a>
            <h1>🖌️ Pictograph Hanzi &amp; Calligraphy Pad</h1>
            <p class="zh-sub">Chinese characters aren’t random squiggles — they began as tiny pictures of the natural world. Pick one to discover its story and trace it!</p>
          </div>
        </div>

        <div class="zh-hz-strip" role="group" aria-label="Choose a character">
          ${D.hanzi.map(x => `
            <button type="button" class="zh-hz-pill${x.id === h.id ? ' on' : ''}${prog.hanzi.includes(x.id) ? ' done' : ''}" data-zh="hanzi-pick" data-id="${x.id}">
              <span lang="zh-CN">${x.char}</span>
              <small>${x.en.split('/')[0].trim()}</small>
            </button>`).join('')}
        </div>

        <div class="zh-hz-studio">
          <article class="zh-panel zh-hz-info">
            <div class="zh-evo">
              <div class="zh-evo-box">
                <span>Ancient Picture</span>
                <svg viewBox="0 0 100 100" aria-hidden="true">${h.svg}</svg>
              </div>
              <span class="zh-evo-arrow" aria-hidden="true">→</span>
              <div class="zh-evo-box modern">
                <span>Modern Hanzi</span>
                <strong lang="zh-CN">${h.char}</strong>
              </div>
            </div>
            <div class="zh-hz-meta">
              <div>
                <h2 class="zh-hz-title"><span lang="zh-CN">${h.char}</span> <em>${h.pinyin}</em> · ${esc(h.en)}</h2>
                <span class="zh-sub">${h.strokes} strokes</span>
              </div>
              ${audioBtn(h.audio, h.char, 'Hear ' + h.pinyin, 'zh-btn primary')}
            </div>
            <p class="zh-hz-story">💡 ${esc(h.story)}</p>
            <div class="zh-words">
              <h3>Real Words Built With <span lang="zh-CN">${h.char}</span></h3>
              <div class="zh-word-list">
                ${h.words.map(w => `<div class="zh-word-item"><strong lang="zh-CN">${w.hz}</strong> <span>${w.py}</span><small>${esc(w.en)}</small></div>`).join('')}
              </div>
            </div>
          </article>

          <article class="zh-panel zh-pad-card">
            <div class="zh-panel-top">
              <div>
                <h3>田字格 Calligraphy Practice</h3>
                <p class="zh-sub">Draw with mouse, finger, or stylus inside the red square.</p>
              </div>
              <button type="button" class="zh-btn ${done ? 'done' : 'outline'}" data-zh="hanzi-done" data-id="${h.id}">${done ? '✓ Practiced' : 'Mark Practiced'}</button>
            </div>
            <div class="zh-canvas-wrap">
              <canvas id="zh-trace" width="320" height="320" aria-label="Chinese character tracing grid for ${h.char}"></canvas>
            </div>
            <div class="zh-pad-tools">
              <button type="button" class="zh-btn outline sm" data-zh="pad-guide">${showGuide ? '👁 Hide Guide' : '👁 Show Guide'}</button>
              <button type="button" class="zh-btn outline sm" data-zh="pad-undo">↩ Undo</button>
              <button type="button" class="zh-btn outline sm" data-zh="pad-clear">🗑 Clear</button>
            </div>
          </article>
        </div>

        <section class="zh-panel zh-combos">
          <h2>🧩 Chinese Characters Work Like LEGO</h2>
          <p class="zh-sub">Combine simple pictures you just learned to unlock brand-new meanings instantly — click any card to hear it!</p>
          <div class="zh-combo-grid">
            ${D.combos.map(c => `
              <button type="button" class="zh-combo-card" data-zh="play" data-src="${esc(c.audio)}" data-text="${esc(c.result)}">
                <span class="zh-combo-eq" lang="zh-CN">${c.eq}</span>
                <span class="zh-combo-res" lang="zh-CN">= <strong>${c.result}</strong></span>
                <span class="zh-combo-py">${c.py} 🔊</span>
                <small>${esc(c.en)}</small>
              </button>`).join('')}
          </div>
        </section>
      </section>`;
  }

  function scenesView() {
    const D = window.ZH_DATA;
    const sc = D.scenes.find(x => x.id === sceneId) || D.scenes[0];
    const t = sc.turns[Math.min(sceneTurn, sc.turns.length - 1)];
    const picked = sceneChoice != null ? t.choices[sceneChoice] : null;
    const isLast = sceneTurn >= sc.turns.length - 1;

    return `
      <section class="zh-page">
        <div class="zh-subhead">
          <div>
            <a class="zh-back" href="#zh">← Learn Chinese Overview</a>
            <h1>🍵 Survival &amp; Culture Dialogues</h1>
            <p class="zh-sub">Listen to real Mandarin conversations, inspect the literal word-by-word meaning, pick your reply, and practice speaking aloud.</p>
          </div>
        </div>

        <div class="zh-scene-tabs">
          ${D.scenes.map(s => `
            <button type="button" class="zh-scene-tab${s.id === sc.id ? ' on' : ''}" data-zh="scene-pick" data-id="${s.id}">
              <img src="${esc(res(s.art))}" alt="">
              <span><strong>${esc(s.title)}</strong><small lang="zh-CN">${s.zhTitle}${prog.scenes.includes(s.id) ? ' · ✓' : ''}</small></span>
            </button>`).join('')}
        </div>

        <article class="zh-panel zh-dialogue">
          <div class="zh-dial-banner">
            <img src="${esc(res(sc.art))}" alt="${esc(sc.title)}">
            <div>
              <span class="zh-pill">Turn ${sceneTurn + 1} / ${sc.turns.length}</span>
              <h2>${esc(sc.title)} · <span lang="zh-CN">${sc.zhTitle}</span></h2>
              <p>${esc(sc.desc)}</p>
            </div>
          </div>

          <div class="zh-bubble">
            <div class="zh-bubble-head">
              <strong>${esc(t.speaker)}</strong>
              <div class="zh-audio-row">
                ${audioBtn(t.audio, t.hanzi, 'Normal', 'zh-btn primary sm', 1)}
                ${audioBtn(t.audio, t.hanzi, '0.75× Slow', 'zh-btn outline sm', 0.75)}
              </div>
            </div>
            <p class="zh-bubble-hz" lang="zh-CN">${esc(t.hanzi)}</p>
            <p class="zh-bubble-py">${esc(t.pinyin)}</p>
            <p class="zh-bubble-en">${esc(t.en)}</p>
            <button type="button" class="zh-lit-toggle" data-zh="toggle-literal">${showLiteral ? '▾ Hide literal gloss' : '▸ See word-by-word literal meaning'}</button>
            ${showLiteral ? `<p class="zh-lit-box">🔎 Literally: <em>"${esc(t.literal)}"</em></p>` : ''}
          </div>

          <div class="zh-choices">
            <h3>How do you reply?</h3>
            ${t.choices.map((c, idx) => {
              const cls = sceneChoice === idx ? (c.ok ? ' is-right' : ' is-wrong') : '';
              return `<div class="zh-choice-row${cls}">
                <button type="button" class="zh-choice-main" data-zh="scene-choose" data-idx="${idx}">
                  <strong lang="zh-CN">${esc(c.hanzi)}</strong>
                  <span>${esc(c.pinyin)}</span>
                  <small>${esc(c.en)}</small>
                </button>
                <button type="button" class="zh-choice-ear" data-zh="play" data-src="${esc(c.audio)}" data-text="${esc(c.hanzi)}" aria-label="Listen to option">🔊</button>
              </div>`;
            }).join('')}
          </div>

          ${picked ? `
            <div class="zh-fb ${picked.ok ? 'ok' : 'err'}">
              <strong>${picked.ok ? '🎉 Great reply!' : '💡 Try the other reply:'}</strong> ${esc(picked.tip)}
            </div>
            <div class="zh-dial-foot">
              <div class="controls recorder"><button type="button" class="secondary" data-action="record" data-record-label="🎙 Record yourself saying it" data-record-seconds="20">🎙 Record yourself saying it</button><span class="ownPlayback"></span></div>
              ${picked.ok ? (isLast
                ? `<button type="button" class="zh-btn primary" data-zh="scene-next">✓ Complete Scene &amp; Next →</button>`
                : `<button type="button" class="zh-btn primary" data-zh="scene-next">Next Turn →</button>`) : ''}
            </div>` : ''}
        </article>
      </section>`;
  }

  function cultureView() {
    const D = window.ZH_DATA;
    return `
      <section class="zh-page">
        <div class="zh-subhead">
          <div>
            <a class="zh-back" href="#zh">← Learn Chinese Overview</a>
            <h1>🏮 Chinese Culture &amp; Tang Poetry</h1>
            <p class="zh-sub">Language comes alive when you know the stories behind it. Tap any audio button to hear authentic Mandarin expressions and mark stories explored.</p>
          </div>
        </div>

        <div class="zh-culture-grid">
          ${D.culture.map(c => {
            const read = prog.culture.includes(c.id);
            const poemHtml = c.lines ? `
              <div class="zh-poem">
                ${c.lines.map(l => `
                  <div class="zh-poem-line">
                    <div>
                      <strong lang="zh-CN">${l.hz}</strong>
                      <span class="zh-poem-py">${l.py}</span>
                      <small>${esc(l.en)}</small>
                    </div>
                    <button type="button" class="zh-choice-ear" data-zh="play" data-src="${esc(l.audio)}" data-text="${esc(l.hz)}" aria-label="Listen line">🔊</button>
                  </div>`).join('')}
              </div>` : '';
            return `
              <article class="zh-panel zh-cul-card${c.lines ? ' span-all' : ''}">
                <div class="zh-cul-top">
                  <span class="zh-cul-emoji" aria-hidden="true">${c.emoji}</span>
                  <span class="zh-pill">${esc(c.tag)}</span>
                  <button type="button" class="zh-btn sm ${read ? 'done' : 'outline'}" data-zh="culture-read" data-id="${c.id}">${read ? '✓ Explored' : 'Mark Read'}</button>
                </div>
                <h2>${esc(c.title)}</h2>
                <div class="zh-cul-phrase">
                  <div>
                    <strong lang="zh-CN">${esc(c.phrase)}</strong>
                    <span>${esc(c.pinyin)}</span>
                    <small>${esc(c.phraseEn)}</small>
                  </div>
                  ${audioBtn(c.audio, c.phrase, c.lines ? 'Recite Poem' : 'Listen', 'zh-btn primary sm')}
                </div>
                <p class="zh-cul-body">${esc(c.body)}</p>
                ${poemHtml}
              </article>`;
          }).join('')}
        </div>
      </section>`;
  }

  function view(sub) {
    if (sub === 'tones') return tonesView();
    if (sub === 'hanzi') return hanziView();
    if (sub === 'scenes') return scenesView();
    if (sub === 'culture') return cultureView();
    return overview();
  }

  // Calligraphy Canvas Mount (田字格)
  function drawPad() {
    const canvas = document.getElementById('zh-trace');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(0, 0, W, H);

    // Tian-zi-ge red gridlines
    ctx.save();
    ctx.strokeStyle = '#e5b9ae';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2, 8); ctx.lineTo(W / 2, H - 8);
    ctx.moveTo(8, H / 2); ctx.lineTo(W - 8, H / 2);
    ctx.stroke();
    ctx.strokeStyle = '#f2dbd4';
    ctx.beginPath();
    ctx.moveTo(8, 8); ctx.lineTo(W - 8, H - 8);
    ctx.moveTo(W - 8, 8); ctx.lineTo(8, H - 8);
    ctx.stroke();
    ctx.restore();

    // Ghost character watermark
    if (showGuide) {
      const h = window.ZH_DATA.hanzi.find(x => x.id === hanziId) || window.ZH_DATA.hanzi[0];
      ctx.save();
      ctx.fillStyle = 'rgba(200, 75, 38, 0.14)';
      ctx.font = '210px "Kaiti SC", "STKaiti", "Songti SC", "PingFang SC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.char, W / 2, H / 2 + 8);
      ctx.restore();
    }

    // User brush strokes
    ctx.save();
    ctx.strokeStyle = '#1b3528';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of strokes) {
      if (!s.length) continue;
      ctx.beginPath();
      ctx.moveTo(s[0][0], s[0][1]);
      for (let i = 1; i < s.length; i++) ctx.lineTo(s[i][0], s[i][1]);
      if (s.length === 1) ctx.lineTo(s[0][0] + 0.1, s[0][1] + 0.1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function mount(sub) {
    if (sub !== 'hanzi') return;
    const canvas = document.getElementById('zh-trace');
    if (!canvas) return;
    drawPad();
    let drawing = false;
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) * (canvas.width / r.width), (e.clientY - r.top) * (canvas.height / r.height)];
    };
    canvas.onpointerdown = e => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      strokes.push([pos(e)]);
      drawPad();
    };
    canvas.onpointermove = e => {
      if (!drawing) return;
      strokes[strokes.length - 1].push(pos(e));
      drawPad();
    };
    const end = () => { drawing = false; };
    canvas.onpointerup = end;
    canvas.onpointercancel = end;
  }

  function rerender(renderFn) {
    if (typeof renderFn === 'function') renderFn();
  }

  function handleClick(el, renderFn) {
    const act = el.dataset.zh;
    const D = window.ZH_DATA;
    if (act === 'play') {
      playMandarin(el.dataset.src, el.dataset.text, el, Number(el.dataset.rate) || 1);
      return true;
    }
    if (act === 'tone-group') {
      toneGroupId = el.dataset.id;
      quizTarget = null;
      quizAnswered = null;
      rerender(renderFn);
      return true;
    }
    if (act === 'play-all-tones') {
      const g = D.tones.find(x => x.id === toneGroupId) || D.tones[0];
      let idx = 0;
      const next = () => {
        if (idx >= g.items.length) return;
        const item = g.items[idx++];
        stopAudio();
        const a = new Audio(res(item.audio));
        activeAudio = a;
        a.onended = () => setTimeout(next, 260);
        a.play().catch(() => {});
      };
      next();
      return true;
    }
    if (act === 'tone-quiz-play') {
      const g = D.tones.find(x => x.id === toneGroupId) || D.tones[0];
      if (!quizTarget || quizAnswered) {
        const pool = g.items.filter(x => !quizTarget || x.tone !== quizTarget.tone);
        quizTarget = pool[Math.floor(Math.random() * pool.length)];
        quizAnswered = null;
        rerender(renderFn);
      }
      playMandarin(quizTarget.audio, quizTarget.hanzi, null);
      return true;
    }
    if (act === 'tone-quiz-guess') {
      if (!quizTarget || quizAnswered) return true;
      const g = D.tones.find(x => x.id === toneGroupId) || D.tones[0];
      const tNum = Number(el.dataset.tone);
      quizAnswered = g.items.find(x => x.tone === tNum);
      if (tNum === quizTarget.tone) {
        quizStreak++;
        prog.tonesRight++;
        save();
      } else {
        quizStreak = 0;
      }
      rerender(renderFn);
      return true;
    }
    if (act === 'hanzi-pick') {
      hanziId = el.dataset.id;
      strokes = [];
      rerender(renderFn);
      return true;
    }
    if (act === 'hanzi-done') {
      const id = el.dataset.id;
      if (!prog.hanzi.includes(id)) { prog.hanzi.push(id); save(); }
      rerender(renderFn);
      return true;
    }
    if (act === 'pad-guide') { showGuide = !showGuide; rerender(renderFn); return true; }
    if (act === 'pad-undo') { strokes.pop(); drawPad(); return true; }
    if (act === 'pad-clear') { strokes = []; drawPad(); return true; }
    if (act === 'scene-pick') {
      sceneId = el.dataset.id;
      sceneTurn = 0;
      sceneChoice = null;
      showLiteral = false;
      rerender(renderFn);
      return true;
    }
    if (act === 'toggle-literal') { showLiteral = !showLiteral; rerender(renderFn); return true; }
    if (act === 'scene-choose') {
      const sc = D.scenes.find(x => x.id === sceneId) || D.scenes[0];
      const idx = Number(el.dataset.idx);
      sceneChoice = idx;
      const c = sc.turns[sceneTurn].choices[idx];
      playMandarin(c.audio, c.hanzi, null);
      rerender(renderFn);
      return true;
    }
    if (act === 'scene-next') {
      const sc = D.scenes.find(x => x.id === sceneId) || D.scenes[0];
      if (sceneTurn < sc.turns.length - 1) {
        sceneTurn++;
        sceneChoice = null;
        showLiteral = false;
      } else {
        if (!prog.scenes.includes(sc.id)) { prog.scenes.push(sc.id); save(); }
        const nextIdx = (D.scenes.findIndex(x => x.id === sc.id) + 1) % D.scenes.length;
        sceneId = D.scenes[nextIdx].id;
        sceneTurn = 0;
        sceneChoice = null;
        showLiteral = false;
      }
      rerender(renderFn);
      return true;
    }
    if (act === 'culture-read') {
      const id = el.dataset.id;
      if (!prog.culture.includes(id)) { prog.culture.push(id); save(); }
      rerender(renderFn);
      return true;
    }
    return false;
  }

  return { view, mount, handleClick, stopAudio };
})();
