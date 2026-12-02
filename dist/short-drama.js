'use strict';

window.createShortDrama = function createShortDrama({escape, icon, resource, audioButton, play, recorder, takeRecording, clearMedia, render}) {
  const scenes = window.SHORT_DRAMA_SCENES;
  let scene = null;
  let round = null;
  let playback = null;
  let replayNotice = '';

  const sample = (index) => `phrases/drama/${scene.id}-${index + 1}.flac`;
  const mine = (index) => scene.lines[index].speaker === round.role;

  function control(label, action, kind = 'secondary', attributes = '') {
    return `<button type="button" class="${kind}" data-dub-action="${action}" ${attributes}>${label}</button>`;
  }

  function entry() {
    return `<a class="picture-entry dub-entry" href="#short-drama">
      <span class="dub-entry-icon">${icon('mic')}</span>
      <span><strong>给短剧配音</strong><small>选一个角色，用你的声音把故事演完。</small></span>
      <span class="picture-entry-action">选短剧</span>
    </a>`;
  }

  function image(episode) {
    return `<img class="dub-art" src="${resource(episode.image)}" alt="${escape(episode.alt)}" width="960" height="640">`;
  }

  function scenesView() {
    return `<p class="intro">系统扮演另一个角色。听对方说完，录下自己的台词，最后连起来听。</p>
      <div class="dub-library">${scenes.map(episode=>`<article class="panel dub-card">
        ${image(episode)}
        <div><p class="dub-location">${escape(episode.setting)} · ${episode.lines.length} 句</p>
          <h2>${escape(episode.title)}</h2><p>${escape(episode.description)}</p>
          ${control('选角色', 'scene', 'primary', `data-dub-scene="${escape(episode.id)}" aria-label="选角色 · ${escape(episode.title)}"`)}
        </div>
      </article>`).join('')}</div>`;
  }

  function rolesView() {
    return `<div class="dub-layout">
      <aside class="dub-scene">${image(scene)}<h2>${escape(scene.title)}</h2><p>${escape(scene.description)}</p></aside>
      <section class="panel dub-stage">
        <h2 id="dub-focus" tabindex="-1">你来演谁？</h2>
        <div class="dub-roles">${scene.roles.map((role, index)=>{
          const example = scene.lines.findIndex(line=>line.speaker === index);
          return `<div class="dub-role">
            <h3>${escape(role)}</h3>
            <div class="controls">${control('我要演这个角色', 'role', 'primary', `data-dub-role="${index}" aria-label="扮演${escape(role)}"`)}
              ${audioButton(sample(example), '试听角色', 'secondary', scene.lines[example].en)}</div>
          </div>`;
        }).join('')}</div>
        <p class="dub-privacy">录音只用于本次回听。退出短剧时会清除。</p>
        ${control('返回短剧列表', 'library', 'link')}
      </section>
    </div>`;
  }

  function turnView() {
    const index = round.index;
    const line = scene.lines[index];
    const isMine = mine(index);
    return `<div class="dub-layout">
      <aside class="dub-scene">${image(scene)}<h2>${escape(scene.title)}</h2>
        <p>你扮演${escape(scene.roles[round.role])}</p>
        <p class="dub-location">${round.editing ? '重录 · ' : ''}第 ${index + 1} / ${scene.lines.length} 句</p>
      </aside>
      <section class="panel dub-stage">
        <h2 id="dub-focus" tabindex="-1">${round.editing ? '重录这一句' : isMine ? '轮到你配音' : '先听对方说'}</h2>
        <div class="dub-line ${isMine ? 'dub-line-mine' : ''}">
          <p class="dub-speaker">${escape(scene.roles[line.speaker])}</p>
          <p class="dub-english" lang="en">${escape(line.en)}</p>
          <details><summary>中文和联想提示</summary><p>${escape(line.zh)}</p><p>${escape(line.cue)}</p></details>
        </div>
        <div class="controls dub-demo" data-disable-during-take>
          ${audioButton(sample(index), isMine ? '听我的台词示范' : '重听对方', 'soft', line.en)}
          <button type="button" class="secondary" data-action="audio" data-src="${sample(index)}" data-word="${escape(line.en)}" data-rate="0.78">慢速听</button>
          ${round.editing && round.clips.has(index) ? audioButton(round.clips.get(index), '听上次录音', 'secondary') : ''}
        </div>
        ${isMine ? `${recorder('录下这句', 20)}<div class="controls dub-step">
            ${control(round.editing ? '保存重录' : index === scene.lines.length - 1 ? '保存这句，回听整段' : '保存这句，继续', 'save', 'primary', 'data-requires-take disabled')}
            ${round.editing ? control('取消重录', 'cancel', 'link', 'data-disable-during-take') : control('用示范音继续', 'skip', 'link', 'data-disable-during-take')}
          </div>` : `<div class="controls dub-step">${control(index === scene.lines.length - 1 ? '回听整段' : '下一句', 'next', 'primary')}</div>`}
        ${round.editing ? '' : control('退出本段配音', 'exit', 'link')}
      </section>
    </div>`;
  }

  function resultView() {
    const yours = scene.lines.filter(line=>line.speaker === round.role).length;
    return `<section class="panel dub-result">
      <h2 id="dub-focus" tabindex="-1">回听《${escape(scene.title)}》</h2>
      <p class="intro">${round.clips.size} / ${yours} 句用了你的声音。可以从下方挑一句重录。</p>
      <div class="controls dub-player">
        ${control('播放我的短剧', 'my-cut', 'primary', round.clips.size ? '' : 'disabled')}
        ${control('听整段示范', 'original')}
      </div>
      <p class="dub-play-status" id="dub-play-status" role="status">${escape(replayNotice)}</p>
      <ol class="dub-track">${scene.lines.map((line, index)=>`<li data-dub-line="${index}">
        <span class="dub-track-number" aria-hidden="true">${index + 1}</span>
        <div><span class="dub-track-role">${escape(scene.roles[line.speaker])}${mine(index) ? (round.clips.has(index) ? ' · 我的录音' : ' · 示范音') : ''}</span>
          <p lang="en">${escape(line.en)}</p></div>
        ${mine(index) ? control(round.clips.has(index) ? '重录' : '补录', 'edit', 'secondary',
          `data-dub-index="${index}" aria-label="${round.clips.has(index) ? '重录' : '补录'}第 ${index + 1} 句"`) : ''}
      </li>`).join('')}</ol>
      <div class="controls">${control('换个角色', 'exit')}${control('选另一部短剧', 'library', 'link')}</div>
    </section>`;
  }

  function view() {
    const content = !scene ? scenesView() : !round ? rolesView() : round.done ? resultView() : turnView();
    return `<div class="dub-page"><h1 id="dub-title" tabindex="-1">给短剧配音</h1>${content}</div>`;
  }

  function stopPlayback() {
    if (playback) {
      const audio = playback.audio;
      playback = null;
      audio.onended = audio.onerror = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    replayNotice = '';
  }

  function clearRound() {
    stopPlayback();
    if (round) round.clips.forEach(url=>URL.revokeObjectURL(url));
    round = null;
  }

  function leave() {
    clearRound();
    scene = null;
  }

  function update(selector = '#dub-focus') {
    render();
    document.querySelector(selector)?.focus();
  }

  function showTurn() {
    clearMedia();
    update();
    if (!mine(round.index)) {
      const index = round.index;
      play(sample(index), document.querySelector('.dub-demo [data-action="audio"]'), scene.lines[index].en);
    }
  }

  function finish() {
    clearMedia();
    round.done = true;
    round.editing = false;
    update();
  }

  function advance() {
    if (round.editing || ++round.index === scene.lines.length) finish();
    else showTurn();
  }

  function saveTake() {
    const url = takeRecording();
    if (!url) return;
    const previous = round.clips.get(round.index);
    if (previous) URL.revokeObjectURL(previous);
    round.clips.set(round.index, url);
    advance();
  }

  function syncPlayback(message) {
    replayNotice = message;
    document.querySelector('#dub-play-status').textContent = message;
    document.querySelectorAll('[data-dub-line]').forEach((item, index)=>{
      if (playback?.index === index) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    for (const [action, label] of [['my-cut', '播放我的短剧'], ['original', '听整段示范']]) {
      const selected = playback && playback.original === (action === 'original');
      document.querySelector(`[data-dub-action="${action}"]`).textContent = selected ?
        (playback.paused ? '继续' : '暂停') + (playback.original ? '示范' : '短剧') : label;
    }
  }

  function playLine(track) {
    const index = track.index;
    track.paused = false;
    syncPlayback(`${track.original ? '示范' : '短剧'} · 正在播放第 ${index + 1} / ${scene.lines.length} 句`);
    track.audio.play().catch(error=>{
      if (playback !== track || track.index !== index || track.paused || error.name === 'AbortError') return;
      track.paused = true;
      syncPlayback('播放暂未开始。点「继续」重试当前一句。');
    });
  }

  function queueLine(track) {
    track.audio.src = resource((!track.original && round.clips.get(track.index)) || sample(track.index));
    if (track.paused) syncPlayback(`已暂停在第 ${track.index + 1} 句`);
    else playLine(track);
  }

  function togglePlayback(original) {
    if (playback && playback.original === original) {
      if (playback.paused) playLine(playback);
      else {
        playback.paused = true;
        playback.audio.pause();
        syncPlayback(`已暂停在第 ${playback.index + 1} 句`);
      }
      return;
    }
    stopPlayback();
    clearMedia();
    // Reuse one element for each cut so that subsequent lines can continue in WebKit.
    const track = {audio:new Audio(), original, index:0, paused:false};
    playback = track;
    track.audio.onended = () => {
      if (playback !== track) return;
      if (++track.index < scene.lines.length) queueLine(track);
      else {
        stopPlayback();
        syncPlayback('整段已播完。');
      }
    };
    track.audio.onerror = () => {
      if (playback !== track) return;
      stopPlayback();
      syncPlayback('这句暂时无法播放。可以重录，或听整段示范。');
    };
    queueLine(track);
  }

  function action(button) {
    const data = button.dataset;
    switch (data.dubAction) {
      case 'scene':
        clearMedia();
        scene = scenes.find(episode=>episode.id === data.dubScene);
        update();
        break;
      case 'role':
        round = {role:Number(data.dubRole), index:0, editing:false, done:false, clips:new Map()};
        showTurn();
        break;
      case 'next': case 'skip': advance(); break;
      case 'save': saveTake(); break;
      case 'edit':
        stopPlayback();
        round.index = Number(data.dubIndex);
        round.editing = true;
        round.done = false;
        showTurn();
        break;
      case 'cancel': finish(); break;
      case 'my-cut': case 'original': togglePlayback(data.dubAction === 'original'); break;
      case 'exit':
        clearMedia();
        clearRound();
        update();
        break;
      case 'library':
        clearMedia();
        leave();
        update('#dub-title');
        break;
    }
  }

  return {entry, view, action, leave};
};
