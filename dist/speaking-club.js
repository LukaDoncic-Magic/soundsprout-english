'use strict';

window.createSpeakingClub = function createSpeakingClub({escape, object, icon, audioButton, recorder, play, stopAudio, render, clearMedia, notify, lessons, speak}) {
  const {scenes, placement, rescue} = window.SPEAKING_CLUB_DATA;
  const sceneById = new Map(scenes.map(scene => [scene.id, scene]));
  const rescuePhrases = rescue.map(([id, title, en, zh, hint, cue, emoji]) => ({
    id:'rescue-'+id, title, en, zh, hint, cue, emoji, category:'开口自救',
  }));
  const phrases = [...scenes.flatMap(scene => scene.turns.flatMap(turn => turn.choices.filter(choice => choice.target)
    .map(choice => ({...choice, title:scene.title, category:scene.category, emoji:scene.emoji})))), ...rescuePhrases];
  const phraseById = new Map(phrases.map(phrase => [phrase.id, phrase]));
  const endings = new Set(scenes.flatMap(scene => scene.turns.slice(1).flatMap(turn => turn.choices.filter(choice => choice.target).map(choice => choice.id))));
  const skillNames = {sound:'听音认词', lines:'读懂短句', talk:'接住对话'};
  const starts = {sound:'p1', lines:'lines-1', talk:'talk-1'};
  const areas = [
    ['partner','双人搭档练','两个人轮流拿同一台设备，面对面把对话说完。','messages-square'],
    ['check','开口起点测','做九道小题，找到适合你的第一课。','route'],
    ['book','口袋句库','搜中文或英文，收藏想带走的句子。','book-open'],
    ['review','间隔复习','看场景想整句，按记忆情况安排下次。','clock-3'],
    ['pairs','翻牌记语块','把盖住的英文语块与生活联想配成对。','layers-3'],
    ['rescue','口语自救卡','没听清、没听懂或需要想一想时，可以这样说。','messages-square'],
    ['repair','失手回练','回到曾经接错话的场景，再试一次。','shuffle'],
    ['calendar','练习日历与周挑战','查看练习日、解锁成就和周任务进度。','calendar-days'],
  ];
  const storageKey = 'soundsprout.zh.speaking-club.v1';
  const intervals = [1,3,7,14,30];
  const initial = () => ({saved:{}, endings:[], missed:[], days:{}, placement:null, best:{}, personal:{}});
  let data = read(initial());
  let session = null;
  let filters = {query:'', category:'', saved:false};
  let playlist = null;
  let listeningGap = 0;
  const allPhrases = () => [...phrases,...Object.values(data.personal)];
  const findPhrase = id => phraseById.get(id) || data.personal[id];
  const identity = en => en.toLowerCase().trim().replaceAll('’',"'").replace(/[.!?]+$/,'');


  function dayKey(date = new Date()) {
    const two = n => String(n).padStart(2,'0');
    return `${date.getFullYear()}-${two(date.getMonth()+1)}-${two(date.getDate())}`;
  }

  function shiftDay(date, offset) {
    const shifted = new Date(date);
    shifted.setDate(shifted.getDate()+offset);
    return shifted;
  }

  function read(fallback) {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey));
      if (!stored || typeof stored !== 'object') return fallback;
      const cleanList = (items, predicate) => Array.isArray(items) ? [...new Set(items.filter(predicate))] : [];
      const out = initial();
      out.endings = cleanList(stored.endings, id => endings.has(id));
      out.missed = cleanList(stored.missed, id => sceneById.has(id));
      for (const [id, item] of Object.entries(stored.personal || {})) {
        if (/^ai-[a-z0-9-]+$/i.test(id) && typeof item?.en === 'string' && typeof item?.zh === 'string' &&
          item.en.length <= 180 && item.zh.length <= 120 && typeof item.title === 'string') {
          out.personal[id] = personalPhrase(id,item,item.title.slice(0,50),typeof item.emoji==='string' ? item.emoji.slice(0,10) : '💬');
        }
      }
      const known = id => phraseById.has(id) || Object.hasOwn(out.personal,id);
      for (const [id, item] of Object.entries(stored.saved || {})) {
        if (known(id) && Number.isInteger(item?.step) && item.step >= 0 && item.step <= intervals.length &&
          Number.isFinite(item.due) && item.due >= 0) out.saved[id] = {step:item.step, due:item.due};
      }
      for (const [date, entry] of Object.entries(stored.days || {})) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !entry || typeof entry !== 'object') continue;
        out.days[date] = {
          scenes:cleanList(entry.scenes,id => sceneById.has(id)),
          reviews:cleanList(entry.reviews,known),
          lessons:cleanList(entry.lessons,id => Object.hasOwn(lessons,id)),
          paired:entry.paired === true,
          checked:entry.checked === true,
          town:entry.town === true,
          ai:entry.ai === true,
        };
      }
      if (Array.isArray(stored.placement) && stored.placement.length === placement.length &&
        stored.placement.every((answer,i) => Number.isInteger(answer) && placement[i].choices[answer] !== undefined)) {
        out.placement = stored.placement;
      }
      for (const count of [3,5]) {
        const best = stored.best?.[count];
        if (Number.isInteger(best) && best >= count) out.best[count] = best;
      }
      return out;
    } catch {
      return fallback;
    }
  }

  function update(change) {
    data = read(data);
    change(data);
    try {localStorage.setItem(storageKey,JSON.stringify(data));}
    catch {notify('浏览器无法保存口语记录，本次仍可继续练习。');}
  }

  function activity(state) {
    return state.days[dayKey()] ||= {scenes:[], reviews:[], lessons:[], paired:false, checked:false, town:false, ai:false};
  }

  function recordLesson(id) {
    update(state => {
      const ids = activity(state).lessons;
      if (!ids.includes(id)) ids.push(id);
    });
  }

  function recordTown() {
    update(state => {activity(state).town = true;});
  }

  function recordAi() {
    update(state => {activity(state).ai = true;});
  }

  function personalPhrase(id,item,title,emoji) {
    return {id,en:item.en,zh:item.zh,title,emoji,category:'AI 情景陪练',hint:item.en,
      cue:'回想当时说这句话的场景，再说一遍。',generated:true};
  }

  function saveAiPhrase(item,title,emoji) {
    if (!item?.en || !item.zh || item.en.length > 180 || item.zh.length > 120) return false;
    update(state => {
      const match = [...phrases,...Object.values(state.personal)].find(phrase => identity(phrase.en)===identity(item.en));
      const id = match?.id || 'ai-'+(window.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2));
      if (!match) state.personal[id] = personalPhrase(id,item,title,emoji);
      state.saved[id] ||= {step:0,due:0};
    });
    return true;
  }

  function shuffle(list) {
    const ordered = [...list];
    for (let i = ordered.length-1; i > 0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [ordered[i],ordered[j]] = [ordered[j],ordered[i]];
    }
    return ordered;
  }

  function button(label, action, value = '', className = 'secondary', attributes = '') {
    return `<button type="button" class="${className}" data-club-action="${action}" data-value="${escape(value)}" ${attributes}>${escape(label)}</button>`;
  }

  function audio(id, label, spoken, slow = false) {
    const control = audioButton(`phrases/speaking-club/${id}.mp3`,label,'soft',spoken);
    return slow ? control.replace('data-action="audio"','data-action="audio" data-rate="0.75"') : control;
  }

  function art(emoji) {
    return object({emoji});
  }

  function link(route, label, className = 'secondary') {
    return `<a class="${className}" href="#club${route ? '/'+route : ''}">${escape(label)}</a>`;
  }

  function heading(title, intro = '') {
    return `<a class="back" href="#club">${icon('chevron-left')}开口俱乐部</a><h1>${escape(title)}</h1>${intro ? `<p class="intro">${escape(intro)}</p>` : ''}`;
  }

  function selectMode(mode) {
    if (session?.mode !== mode) session = {mode};
    return session;
  }

  function changePage(selector = '#club-focus') {
    clearMedia();
    render();
    document.querySelector(selector)?.focus();
  }

  function duePhrases() {
    const now = Date.now();
    return allPhrases().filter(phrase => data.saved[phrase.id]?.due <= now)
      .sort((a,b) => data.saved[a.id].due - data.saved[b.id].due);
  }

  function entry() {
    return `<a class="picture-entry club-entry" href="#club"><span class="picture-entry-icon">${icon('messages-square')}</span>
      <span><strong>开口俱乐部</strong><small>在生活对话里做选择，把想用的英文变成自己的口袋句。</small></span>${icon('chevron-right')}</a>`;
  }

  function hub() {
    const total = scenes.filter(scene => scene.turns.slice(1).some(turn => turn.choices.some(choice => data.endings.includes(choice.id)))).length;
    const due = duePhrases().length;
    const next = due ? ['review',`复习 ${due} 个到期口袋句`] : !data.placement ? ['check','找到我的开口起点'] :
      data.missed.length ? ['repair','回练一次卡住的对话'] : [scenes[0].id,'试试第一场对话'];
    return `<div class="club club-hub">
      <a class="back" href="#home">${icon('chevron-left')}学习首页</a>
      <section class="club-banner">
        <div><h1>开口俱乐部</h1><p>先听对方说，选一句接上。想试另一种说法，就走另一条对话路线。</p>${link(next[0],next[1],'primary')}</div>
        <div class="club-banner-art" aria-hidden="true">${art('👋')}<span>${icon('messages-square')}</span>${art('🔑')}</div>
      </section>
      <div class="panel ai-club-entry"><div><h2>AI 情景陪练</h2><p>用自己的话接住三轮对话。</p></div><a class="primary" href="#ai">打开陪练</a></div>
      <section class="club-section"><div class="sectionHead"><h2>生活对话</h2><span class="sub">已完成 ${total} / ${scenes.length} 个场景</span></div>
        <div class="club-scene-grid">${scenes.map(scene => {
          const count = scene.turns.slice(1).flatMap(turn => turn.choices).filter(choice => data.endings.includes(choice.id)).length;
          return `<a class="panel club-scene" href="#club/${scene.id}">
            <span class="club-scene-top">${art(scene.emoji)}<small>${count ? `${count} / 4 个结局` : escape(scene.category)}</small></span>
            <strong>${escape(scene.title)}</strong><span>${escape(scene.goal)}</span>
          </a>`;
        }).join('')}</div>
      </section>
      <section class="club-section"><h2>继续练习</h2><div class="club-tools">${areas.map(([id,title,description,mark]) =>
        `<a class="panel" href="#club/${id}"><span class="club-icon">${icon(mark)}</span><span><strong>${title}</strong><small>${description}</small></span>${icon('chevron-right')}</a>`).join('')}</div>
      </section>
    </div>`;
  }

  function saveButton(id) {
    const saved = !!data.saved[id];
    return button(saved ? '已收藏' : '收藏这句','save',id,'secondary',
      `aria-pressed="${saved}" aria-label="${saved ? '取消收藏' : '收藏'} ${escape(findPhrase(id).en)}"`);
  }

  function phraseAudio(phrase,label,slow=false) {
    return phrase.generated ? button(label,'voice',phrase.id,'soft',slow?'data-voice-slow="true"':'')
      : audio(phrase.id,label,phrase.en,slow);
  }

  function phraseCard(phrase, showTitle = true) {
    return `<article class="club-phrase" data-club-phrase="${phrase.id}">
      ${showTitle ? `<span class="tag">${escape(phrase.title)}</span>` : ''}
      <p class="club-en" lang="en">${escape(phrase.en)}</p><p>${escape(phrase.zh)}</p>
      <p class="club-cue">${escape(phrase.cue)}</p>
      <div class="controls">${phraseAudio(phrase,'听整句')}${phraseAudio(phrase,'慢速听',true)}${saveButton(phrase.id)}</div>
    </article>`;
  }

  function sceneView(scene) {
    const run = selectMode(scene.id);
    const turns = run.turns;
    const banner = `<div class="club-scene-title">${art(scene.emoji)}<p>${escape(scene.goal)}</p></div>`;
    const open = `<div class="club club-flow">${heading(scene.title)}${banner}`;
    if (!turns) return open + `<section class="panel club-stage">
      <h2 id="club-focus" tabindex="-1">准备好接两轮话了吗？</h2>
      <p>想象自己就在现场。先听，试着说一句，再选一句发出去。</p>
      <div class="controls">${button('开始对话','begin-scene','','primary')}${link('rescue','先看看自救卡','link')}</div>
    </section></div>`;
    const turn = turns.at(-1);
    const transcript = turns.map(item => `<li>
      <div class="club-bubble"><span class="tag">对方</span><div class="controls">
        ${audio(item.turn.audio,'听对方',item.turn.line[0])}${audio(item.turn.audio,'慢速听对方',item.turn.line[0],true)}
        ${button(item.translation ? '隐藏文字' : '显示英文和中文','translation',item.turn.id,'link',`aria-expanded="${!!item.translation}"`)}
      </div>${item.translation ? `<p class="club-en" lang="en">${escape(item.turn.line[0])}</p><p>${escape(item.turn.line[1])}</p>` : ''}</div>
      ${item.choice ? `<div class="club-bubble club-me"><span class="tag">你的回应</span><p lang="en">${escape(item.choice.en)}</p><p>${escape(item.choice.zh)}</p><p class="club-cue">${escape(item.choice.cue)}</p>
        <div class="controls">${audio(item.choice.id,'听这句回应',item.choice.en)}${saveButton(item.choice.id)}</div></div>` : ''}
    </li>`).join('');
    let body;
    if (run.result) {
      body = `<h2 id="club-focus" tabindex="-1">你接住了这场对话</h2><p role="status">${escape(run.result)}</p>${recorder('录一遍刚才的回答',25)}
        <div class="controls">${button('换条路线再试','begin-scene','','primary')}${link('book','打开口袋句库')}${link('','其他场景','link')}</div>`;
    } else {
      const feedback = turn.wrong ? `<p class="club-note" id="club-feedback" role="status" tabindex="-1">${escape(turn.wrong.hint)}</p>` : '';
      body = `<h2 id="club-focus" tabindex="-1">第 ${turns.length} / 2 轮 · 你会怎么接？</h2>
        <div class="choices">${turn.turn.choices.map(choice =>
          `<button type="button" data-club-action="reply" data-disable-during-take data-value="${choice.id}" class="choice${choice === turn.wrong ? ' wrong' : ''}">
            <span lang="en">${escape(choice.en)}</span>${run.choiceHelp ? `<small>${escape(choice.zh)}</small>` : ''}
          </button>`).join('')}</div>
        ${feedback}<div class="controls">${button(run.choiceHelp ? '隐藏选项翻译' : '看选项翻译','choice-help','','link',`aria-expanded="${!!run.choiceHelp}"`)}</div>
        ${recorder('录下我的回答',25)}`;
    }
    return open + `<ol class="club-chat">${transcript}</ol><section class="panel club-stage">${body}</section></div>`;
  }

  function partnerView() {
    const run = selectMode('partner');
    const open = `<div class="club club-flow">${heading('双人搭档练','两个人面对面。A 扮演场景里的对方，B 听完用英语接话。')}`;
    if (!run.scene) return open+`<div class="club-tools">${scenes.map(scene =>
      `<button type="button" class="panel club-partner-option" data-club-action="partner-start" data-value="${scene.id}">
        ${art(scene.emoji)}<span><strong>${escape(scene.title)}</strong><small>${escape(scene.goal)}</small></span>${icon('chevron-right')}
      </button>`).join('')}</div></div>`;
    const banner = `<div class="club-scene-title">${art(run.scene.emoji)}<p>${escape(run.scene.title)}</p></div>`;
    const panel = open+banner+'<section class="panel club-stage">';
    const end = '</section></div>';
    const turnNumber = run.turn.id === 'start' ? 1 : 2;
    if (run.result) return panel+`<h2 id="club-focus" tabindex="-1">你们说完了两轮</h2><p role="status">${escape(run.result)}</p>
      <div class="controls">${button('换个场景','partner-restart','','primary')}${button('交换角色，再练一次','partner-start',run.scene.id)}</div>`+end;
    const player = run.phase.startsWith('a') ? 'A' : 'B';
    const turnLabel = `<span class="tag">第 ${turnNumber} / 2 轮 · 搭档 ${player}</span>`;
    if (run.phase.endsWith('cover')) {
      return panel+turnLabel+`<h2 id="club-focus" tabindex="-1">把设备交给 ${player}</h2>
        <p>上一位搭档的台词已收起。拿到设备的人可以打开自己的任务。</p>
        <div class="controls">${button('打开我的任务','partner-reveal','','primary')}</div>`+end;
    }
    if (run.phase === 'a-read') return panel+turnLabel+`<h2 id="club-focus" tabindex="-1">把这句话说给 B 听</h2>
      <p class="club-en" lang="en">${escape(run.turn.line[0])}</p><p>${escape(run.turn.line[1])}</p>
      <div class="controls">${audio(run.turn.audio,'听示范',run.turn.line[0])}${audio(run.turn.audio,'慢速听示范',run.turn.line[0],true)}</div>
      <div class="controls">${button('收起台词，交给 B','partner-handoff','','primary')}</div>`+end;
    return panel+turnLabel+`<h2 id="club-focus" tabindex="-1">听完 A，试着开口接一句</h2><p>${escape(run.scene.goal)}</p>
      <details><summary>需要时看回应示范</summary><ul class="club-results">${run.turn.choices.filter(choice => choice.target).map(choice =>
        `<li><b lang="en">${escape(choice.en)}</b> ${escape(choice.zh)}</li>`).join('')}</ul></details>
      <p class="sub">说完后，选最接近你刚才回答的意思。</p>
      <div class="choices">${run.turn.choices.filter(choice => choice.target).map(choice =>
        button(choice.zh,'partner-reply',choice.id,'choice')).join('')}</div>`+end;
  }

  function checkView() {
    const run = selectMode('check');
    const open = `<div class="club club-flow">${heading('开口起点测','九题小测，只用来推荐声芽英语里的第一步。')}<section class="panel club-stage">`;
    if (!run.answers && !data.placement) {
      return open+`<h2 id="club-focus" tabindex="-1">从哪儿开始学？</h2><p>听词、读短句、选对话回应，每类三题。</p>
        <div class="controls">${button('开始小测','begin-check','','primary')}</div></section></div>`;
    }
    if (!run.answers) {
      const correct = {sound:0,lines:0,talk:0};
      placement.forEach((q,i) => {if (q.answer === data.placement[i]) correct[q.skill]++;});
      const start = Object.keys(correct).find(skill => correct[skill] < 2);
      const recommendation = start
        ? `<button class="primary" type="button" data-action="start" data-id="${starts[start]}">${escape(lessons[starts[start]].title)}</button>`
        : link('meeting','去练一个分支对话','primary');
      return open+`<h2 id="club-focus" tabindex="-1">你的开口起点</h2><div class="club-scores">${Object.entries(correct).map(([skill,score]) =>
        `<div><strong>${score} / 3</strong><span>${skillNames[skill]}</span></div>`).join('')}</div>
        <p>推荐从这里继续</p><div class="controls">${recommendation}${button('再测一次','begin-check')}</div>
        <details><summary>查看每题的答案</summary><ol class="club-results">${placement.map((q,i) =>
          `<li>${escape(q.spoken || q.line || q.prompt)} <b>${escape(q.choices[q.answer])}</b><small>${q.answer === data.placement[i] ?
            '答对了' : '你的选择 · '+escape(q.choices[data.placement[i]])}</small></li>`).join('')}</ol></details></section></div>`;
    }
    const i = run.answers.length;
    const question = placement[i];
    return open+`<div class="sub">${skillNames[question.skill]} · 第 ${i+1} / ${placement.length} 题</div>
      <progress aria-label="小测进度" max="${placement.length}" value="${i}"></progress>
      <h2 id="club-focus" tabindex="-1">${escape(question.prompt)}</h2>
      ${question.line ? `<p class="club-en" lang="en">${escape(question.line)}</p>` : ''}
      ${question.audio ? `<div class="controls">${audio(question.audio,'听题',question.spoken)}${audio(question.audio,'慢速听题',question.spoken,true)}</div>` : ''}
      <div class="choices">${question.choices.map((choice,index) => `<button type="button" class="choice" data-club-action="assessment" data-value="${index}" lang="${question.audio ? 'zh-CN' : 'en'}">${escape(choice)}</button>`).join('')}</div>
      </section></div>`;
  }

  function bookResults() {
    const query = filters.query.toLocaleLowerCase().replaceAll('’',"'");
    return allPhrases().filter(phrase =>
      (!filters.category || phrase.category === filters.category) && (!filters.saved || data.saved[phrase.id]) &&
      [phrase.en,phrase.zh,phrase.title,phrase.hint].some(text => text.toLocaleLowerCase().replaceAll('’',"'").includes(query)));
  }

  function bookView() {
    const categories = [...new Set(allPhrases().map(phrase => phrase.category))];
    const results = bookResults();
    const listening = !!playlist;
    return `<div class="club">${heading('口袋句库','找到适合一个场景的句子，收藏起来反复用。')}
      <form id="club-search" class="panel club-filter">
        <label>搜英文、中文或场景<input class="field" type="search" name="query" maxlength="80" value="${escape(filters.query)}" placeholder="例如：座位"></label>
        <label>场景<select class="field" name="category"><option value="">全部场景</option>${categories.map(category =>
          `<option ${filters.category === category ? 'selected' : ''}>${escape(category)}</option>`).join('')}</select></label>
        <label class="club-check"><input type="checkbox" name="saved"${filters.saved ? ' checked' : ''}>只看收藏</label>
        <button type="submit" class="primary">筛选句子</button>
      </form>
      <div class="club-listen">
        <p id="club-focus" role="status" tabindex="-1">${listening ? `连听第 ${playlist.index+1} / ${playlist.items.length} 句` :
          `${results.length} 句 · 已收藏 ${Object.keys(data.saved).length} 句`}</p>
        <div class="controls">
          ${button(listening ? '停止连听' : '连听当前句单','playlist','','secondary',!results.length ? ' disabled' : '')}
          ${button(listeningGap ? '跟读停顿已开启' : '每句后留两秒跟读','listening-gap','','secondary',`aria-pressed="${!!listeningGap}"`)}
          ${link('review','去间隔复习','link')}
        </div>
      </div>
      ${results.length ? `<div class="club-phrase-grid">${results.map(phrase => phraseCard(phrase)).join('')}</div>` :
        '<div class="panel blank">这里没有匹配的句子。可以换个搜索词，或取消「只看收藏」。</div>'}
    </div>`;
  }

  function stopPlaylist() {
    if (!playlist) return false;
    clearTimeout(playlist.timer);
    playlist = null;
    stopAudio();
    return true;
  }

  function playNext() {
    const current = playlist;
    const phrase = current?.items[current.index];
    if (!phrase) return;
    const position = document.querySelector('#club-focus');
    if (position) position.textContent = `连听第 ${current.index+1} / ${current.items.length} 句 · ${phrase.title}`;
    document.querySelector('.club-phrase.is-listening')?.classList.remove('is-listening');
    const row = document.querySelector(`[data-club-phrase="${phrase.id}"]`);
    row?.classList.add('is-listening');
    const next = ok => {
      if (playlist !== current) return;
      if (!ok || current.index+1 === current.items.length) {
        interruptPlayback();
        return;
      }
      current.timer = setTimeout(() => {
        if (playlist !== current) return;
        current.index++;
        playNext();
      }, listeningGap);
    };
    if (phrase.generated) speak(phrase.en,1,next);
    else play(`phrases/speaking-club/${phrase.id}.mp3`,row?.querySelector('[data-action="audio"]'),phrase.en,1,1,next,current.player);
  }

  function interruptPlayback() {
    if (!stopPlaylist()) return;
    document.querySelector('.club-phrase.is-listening')?.classList.remove('is-listening');
    const control = document.querySelector('[data-club-action="playlist"]');
    if (control) control.textContent = '连听当前句单';
    const position = document.querySelector('#club-focus');
    if (position) position.textContent = `${bookResults().length} 句 · 已收藏 ${Object.keys(data.saved).length} 句`;
  }

  function reviewView() {
    const run = selectMode('review');
    const open = `<div class="club club-flow">${heading('口袋句间隔复习','先看画面线索说整句，再翻开核对。')}<section class="panel club-stage">`;
    const phrase = findPhrase(run.queue?.[0]);
    const count = duePhrases().length;
    if (!phrase) return open+`<h2 id="club-focus" tabindex="-1">${run.completed ? '这一轮复习结束' : `今天有 ${count} 句到期`}</h2>
      <p>${run.completed ? `已经复习 ${run.completed} 句。说得出的句子会晚些再见，记不住的句子十分钟后回来。`
        : '在口袋句库收藏一句，它就会进入你的复习计划。'}</p>
      <div class="controls">${count ? button('开始到期复习','begin-review','','primary') : ''}${link('book','打开口袋句库',count ? 'secondary' : 'primary')}</div></section></div>`;
    return open+`<span class="sub">本轮剩余 ${run.queue.length} 句</span>
      <div class="club-scene-title">${art(phrase.emoji)}<h2 id="club-focus" tabindex="-1">${escape(phrase.zh)}</h2></div>
      <p class="club-cue">${escape(phrase.cue)}</p>
      ${run.show ? `<p class="club-en" lang="en">${escape(phrase.en)}</p><div class="controls">
        ${phraseAudio(phrase,'听示范')}${phraseAudio(phrase,'慢速听示范',true)}</div>
        <div class="controls">${button('我说出来了','grade','good','primary')}${button('还需要练','grade','again')}</div>` :
        `<div class="controls">${button('翻开核对','reveal','','primary')}</div>`}
      </section></div>`;
  }

  function pairView() {
    const run = selectMode('pairs');
    const open = `<div class="club club-flow">${heading('翻牌记语块','一张是英文语块，一张是中文与生活画面。翻到同一句就留下来。')}<section class="panel club-stage">`;
    const restart = `<div class="controls">${button('玩 3 对','pair-start',3,'primary')}${button('玩 5 对','pair-start',5)}</div>
      <p class="sub">${[3,5].map(count => `${count} 对最佳：${data.best[count] ? `${data.best[count]} 次对比` : '待挑战'}`).join(' · ')}</p>`;
    if (!run.tiles) return open+`<h2 id="club-focus" tabindex="-1">找出藏起来的搭档</h2>${restart}</section></div>`;
    if (run.matched.length === run.tiles.length) return open+`<h2 id="club-focus" tabindex="-1">全部配对成功</h2>
      <p>用了 ${run.moves} 次对比，完成 ${run.tiles.length/2} 对。${run.best ? '刷新了个人最佳！' : ''}</p>${restart}</section></div>`;
    const waiting = run.open.length === 2;
    return open+`<div class="sectionHead"><h2 id="club-focus" tabindex="-1">已找到 ${run.matched.length/2} / ${run.tiles.length/2} 对</h2><span class="sub">${run.moves} 次对比</span></div>
      <div class="club-tiles ${run.tiles.length === 10 ? 'wide' : ''}">${run.tiles.map((tile,index) => {
        const matched = run.matched.includes(index);
        const flipped = matched || run.open.includes(index);
        const label = flipped ? (tile.side === 'en' ? tile.phrase.hint : tile.phrase.zh) : `翻开第 ${index+1} 张`;
        return `<button type="button" class="club-tile${flipped ? ' flipped' : ''}${matched ? ' matched' : ''}" data-club-action="tile" data-value="${index}"
          aria-label="${escape(label)}" aria-pressed="${flipped}" ${matched || waiting ? 'disabled' : ''}>${flipped ?
            (tile.side === 'en' ? `<span lang="en">${escape(tile.phrase.hint)}</span>` : `${art(tile.phrase.emoji)}<span>${escape(tile.phrase.zh)}</span>`) :
            icon('layers-3')}</button>`;
      }).join('')}</div>
      ${waiting ? `<p class="club-note" role="status">这两张是不同的句子，可以记下它们的位置。</p>
        <div class="controls">${button('盖回去，再试一对','pair-reset','','primary','id="club-pair-next"')}</div>` : ''}
      <details><summary>先看看本轮的语块</summary><ul class="club-results">${run.tiles.filter(tile => tile.side === 'en').map(({phrase}) =>
        `<li><b lang="en">${escape(phrase.hint)}</b> ${escape(phrase.zh)}</li>`).join('')}</ul></details>
      </section></div>`;
  }

  function rescueView() {
    return `<div class="club">${heading('口语自救卡','没听清时可以先开口请求帮助。')}
      <div class="club-phrase-grid">${rescuePhrases.map(phrase => phraseCard(phrase)).join('')}</div></div>`;
  }

  function repairView() {
    return `<div class="club club-flow">${heading('失手回练','遇到接不上话的场景，可以练到整轮都接住。')}
      <div class="club-tools">${data.missed.length ? data.missed.map(id => {
        const scene = sceneById.get(id);
        return `<a class="panel" href="#club/${id}">${art(scene.emoji)}<span><strong>${escape(scene.title)}</strong>
          <small>${escape(scene.goal)}</small></span>${icon('chevron-right')}</a>`;
      }).join('') : `<div class="panel blank"><p>现在没有待回练的对话。</p>${link('','挑一个生活场景','link')}</div>`}</div></div>`;
  }

  function calendarView() {
    const today = new Date();
    const daysSinceMonday = (today.getDay()+6)%7;
    const monday = shiftDay(today,-daysSinceMonday);
    const week = Array.from({length:7},(_,index) => data.days[dayKey(shiftDay(monday,index))]);
    const days = week.filter(Boolean).length;
    const sceneCount = new Set(week.flatMap(day => day?.scenes || [])).size;
    const reviewCount = new Set(week.flatMap(day => day?.reviews || [])).size;
    const quests = [
      [days,2,'本周有两天练习','', '去练习'],
      [sceneCount,2,'完成两个不同的生活场景','', '挑一个场景'],
      [reviewCount,3,'复习三个不同的口袋句','review','去复习'],
    ];
    const explorations = scenes.some(scene => scene.turns.slice(1).flatMap(turn => turn.choices).filter(choice => data.endings.includes(choice.id)).length >= 2);
    const marks = [
      ['第一次接上话',data.endings.length > 0],
      ['一场对话，两种结局',explorations],
      ['三对翻牌全对',!!data.best[3] && data.best[3] === 3],
      ['六个场景都练过',scenes.every(scene => data.endings.some(id => id.startsWith(scene.id+'-')))],
    ];
    const dateLabel = date => new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric'}).format(date);
    return `<div class="club club-flow">${heading('练习日历与周挑战','完成主线课、起点测、生活对话、翻牌、复习口袋句、完成小镇任务或 AI 陪练，就会在日历上留下记录。')}
      <section class="panel club-stage"><div class="sectionHead"><h2>最近五周</h2><span class="sub">共练习 ${Object.keys(data.days).length} 天</span></div>
      <div class="club-calendar" role="group" aria-label="最近五周练习日历">
        ${['一','二','三','四','五','六','日'].map(label => `<span class="sub">${label}</span>`).join('')}
        ${Array.from({length:35},(_,i) => {
          const date = shiftDay(monday,i-28), key = dayKey(date), done = !!data.days[key];
          const title = `${dateLabel(date)}${done ? '已练习' : key > dayKey(today) ? '未到' : '无记录'}`;
          return `<span class="club-day${done ? ' practiced' : ''}${key === dayKey(today) ? ' today' : ''}" aria-label="${title}" title="${title}">${date.getDate()}${done ? '<b aria-hidden="true">·</b>' : ''}</span>`;
        }).join('')}</div>
      </section>
      <section class="panel club-stage"><div class="sectionHead"><h2>本周挑战</h2><span class="sub">${dateLabel(monday)} – ${dateLabel(shiftDay(monday,6))}</span></div>
        ${quests.map(([count,goal,label,route,cta]) => `<div class="club-quest"><div class="spread"><b>${label}</b><small>${Math.min(count,goal)} / ${goal}</small></div>
          <progress aria-label="${label}" max="${goal}" value="${Math.min(count,goal)}"></progress>${count >= goal ? '<span class="tag">已完成</span>' : link(route,cta,'link')}</div>`).join('')}
      </section>
      <section class="panel club-stage"><h2>我的成就</h2><ul class="club-marks">${marks.map(([name,earned]) =>
        `<li class="${earned ? 'earned' : ''}">${icon(earned ? 'check' : 'square')}<span>${name}</span><small>${earned ? '已达成' : '未达成'}</small></li>`).join('')}</ul></section>
      </div>`;
  }

  function view(mode) {
    data = read(data);
    if (sceneById.has(mode)) return sceneView(sceneById.get(mode));
    if (mode === 'partner') return partnerView();
    if (mode === 'check') return checkView();
    if (mode === 'book') return bookView();
    if (mode === 'review') return reviewView();
    if (mode === 'pairs') return pairView();
    if (mode === 'rescue') return rescueView();
    if (mode === 'repair') return repairView();
    if (mode === 'calendar') return calendarView();
    return hub();
  }

  function sceneAction(scene, action, value) {
    const run = selectMode(scene.id);
    if (action === 'begin-scene') {
      session = {mode:scene.id, turns:[{turn:scene.turns[0]}]};
      changePage();
      return;
    }
    const turn = run.turns?.at(-1);
    if (!turn) return;
    if (action === 'translation' || action === 'choice-help') {
      if (action === 'translation') {
        const item = run.turns.find(item => item.turn.id === value);
        if (!item) return;
        item.translation = !item.translation;
      } else {
        run.choiceHelp = !run.choiceHelp;
      }
      stopAudio();
      render();
      document.querySelector(`[data-club-action="${action}"][data-value="${value}"]`)?.focus({preventScroll:true});
      return;
    }
    if (action !== 'reply' || run.result) return;
    const choice = turn.turn.choices.find(choice => choice.id === value);
    if (!choice) return;
    if (!choice.target) {
      run.missed = true;
      turn.wrong = choice;
      update(state => {
        if (!state.missed.includes(scene.id)) state.missed.push(scene.id);
      });
      changePage('#club-feedback');
      return;
    }
    turn.choice = choice;
    const next = scene.turns.find(next => next.id === choice.target);
    if (next) {
      run.turns.push({turn:next});
    } else {
      run.result = choice.target;
      completeScene(scene.id,choice.id,!run.missed);
    }
    changePage();
  }

  function completeScene(id, ending, clean) {
    update(state => {
      if (!state.endings.includes(ending)) state.endings.push(ending);
      const visited = activity(state).scenes;
      if (!visited.includes(id)) visited.push(id);
      if (clean) state.missed = state.missed.filter(scene => scene !== id);
    });
  }

  function partnerAction(action, value) {
    const run = selectMode('partner');
    if (action === 'partner-start' && sceneById.has(value)) {
      const scene = sceneById.get(value);
      session = {mode:'partner',scene,turn:scene.turns[0],phase:'a-cover'};
    } else if (action === 'partner-reveal' && run.phase?.endsWith('cover')) {
      run.phase = run.phase[0]+'-read';
    } else if (action === 'partner-handoff' && run.phase === 'a-read') {
      run.phase = 'b-cover';
    } else if (action === 'partner-reply' && run.phase === 'b-read' && !run.result) {
      const choice = run.turn.choices.find(choice => choice.id === value && choice.target);
      if (!choice) return;
      const next = run.scene.turns.find(turn => turn.id === choice.target);
      if (next) {
        run.turn = next;
        run.phase = 'a-cover';
      } else {
        run.result = choice.target;
        completeScene(run.scene.id,choice.id,false);
      }
    } else if (action === 'partner-restart') {
      session = null;
    } else {
      return;
    }
    changePage();
  }

  function checkAction(action, value) {
    const run = selectMode('check');
    if (action === 'begin-check') {
      run.answers = [];
    } else {
      const q = placement[run.answers?.length];
      if (action !== 'assessment' || q?.choices[Number(value)] === undefined) return;
      run.answers.push(Number(value));
      if (run.answers.length === placement.length) {
        update(state => {
          state.placement = [...run.answers];
          activity(state).checked = true;
        });
        run.answers = null;
      }
    }
    changePage();
  }

  function reviewAction(action, value) {
    const run = selectMode('review');
    if (action === 'begin-review') {
      run.queue = duePhrases().map(phrase => phrase.id);
      run.completed = 0;
      run.show = false;
    } else if (action === 'reveal' && run.queue?.length) {
      run.show = true;
    } else if (action === 'grade' && run.show && run.queue?.length) {
      const id = run.queue.shift();
      update(state => {
        const saved = state.saved[id];
        if (!saved) return;
        const remembered = value === 'good';
        const step = remembered ? Math.min(saved.step+1,intervals.length) : 0;
        state.saved[id] = {step,due:Date.now()+(remembered ? intervals[step-1]*86400000 : 600000)};
        const reviews = activity(state).reviews;
        if (!reviews.includes(id)) reviews.push(id);
      });
      run.completed++;
      run.show = false;
    } else {
      return;
    }
    changePage();
  }

  function pairAction(action, value) {
    const run = selectMode('pairs');
    if (action === 'pair-start') {
      const size = Number(value);
      if (size !== 3 && size !== 5) return;
      const tiles = shuffle(phrases).slice(0,size).flatMap(phrase => [{phrase,side:'en'},{phrase,side:'zh'}]);
      session = {mode:'pairs',tiles:shuffle(tiles),matched:[],open:[],moves:0};
      changePage('[data-club-action="tile"]');
      return;
    }
    if (!run.tiles) return;
    if (action === 'pair-reset' && run.open.length === 2) {
      run.open = [];
      const next = run.tiles.findIndex((_,index) => !run.matched.includes(index));
      changePage(`[data-club-action="tile"][data-value="${next}"]`);
      return;
    }
    const index = Number(value);
    if (action !== 'tile' || !run.tiles[index] || run.matched.includes(index) || run.open.includes(index) || run.open.length === 2) return;
    run.open.push(index);
    if (run.open.length === 2) {
      const [first,second] = run.open;
      run.moves++;
      if (run.tiles[first].phrase.id === run.tiles[second].phrase.id) {
        run.matched.push(first,second);
        run.open = [];
        if (run.matched.length === run.tiles.length) {
          const size = run.tiles.length/2;
          update(state => {
            run.best = !state.best[size] || run.moves < state.best[size];
            if (run.best) state.best[size] = run.moves;
            activity(state).paired = true;
          });
          changePage();
          return;
        }
      }
    }
    const next = run.tiles.findIndex((_,index) => !run.matched.includes(index) && !run.open.includes(index));
    changePage(run.open.length === 2 ? '#club-pair-next' : `[data-club-action="tile"][data-value="${next}"]`);
  }

  function submit(form) {
    stopPlaylist();
    const fields = new FormData(form);
    filters = {query:String(fields.get('query')||'').trim().slice(0,80),category:String(fields.get('category')||''),saved:fields.has('saved')};
    changePage();
  }

  function action(mode, control) {
    const {clubAction:command,value} = control.dataset;
    if (command === 'voice' && findPhrase(value)) {
      interruptPlayback();
      speak(findPhrase(value).en,control.dataset.voiceSlow ? .75 : 1);
      return;
    }
    if (command === 'save' && findPhrase(value)) {
      stopPlaylist();
      update(state => {
        if (state.saved[value]) delete state.saved[value];
        else state.saved[value] = {step:0,due:0};
      });
      stopAudio();
      render();
      const matching = document.querySelector(`[data-club-action="save"][data-value="${value}"]`);
      (matching || document.querySelector('#club-focus'))?.focus({preventScroll:true});
      return;
    }
    if (sceneById.has(mode)) sceneAction(sceneById.get(mode),command,value);
    else if (mode === 'partner') partnerAction(command,value);
    else if (mode === 'check') checkAction(command,value);
    else if (mode === 'review') reviewAction(command,value);
    else if (mode === 'pairs') pairAction(command,value);
    else if (mode === 'book' && command === 'listening-gap') {
      listeningGap = listeningGap ? 0 : 2000;
      control.setAttribute('aria-pressed',Boolean(listeningGap));
      control.textContent = listeningGap ? '跟读停顿已开启' : '每句后留两秒跟读';
    } else if (mode === 'book' && command === 'playlist') {
      if (playlist) {
        interruptPlayback();
        return;
      }
      const items = bookResults();
      if (!items.length) return;
      clearMedia();
      playlist = {items,index:0,timer:0,player:new Audio()};
      render();
      document.querySelector('[data-club-action="playlist"]')?.focus({preventScroll:true});
      playNext();
    }
  }

  function leave() {
    stopPlaylist();
    session = null;
  }

  return {entry,view,action,submit,leave,recordLesson,recordTown,recordAi,saveAiPhrase,interruptPlayback};
};
