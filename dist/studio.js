'use strict';

window.createStudio = function createStudio({escape,icon,object,resource,audioButton,play,stopAudio,render,clearMedia,recorder,notify,isRecording,cards}) {
  const {photoWords,races,stories,comeback} = window.STUDIO_DATA;
  const vocabulary = new Map();
  const normalize = text => String(text || '').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'\s]/g,' ').replace(/\s+/g,' ').trim();
  for (const card of Object.values(cards)) if (card.audio) vocabulary.set(normalize(card.en),card.audio);
  for (const [word,,line] of photoWords) {
    vocabulary.set(normalize(word),`phrases/studio/photo-${word}.mp3`);
    vocabulary.set(normalize(line),`phrases/studio/photo-line-${word}.mp3`);
  }
  const modes = [
    ['photo','拍照造关卡','用自己的照片做听词点物，再指着实物说整句。','📷'],
    ['video','自带短片练台词','逐句停、重听、录下复述，再收藏原声台词。','🎬'],
    ['race','跟昨天的自己赛跑','听写同一组短句，追上一次的进度。','⏱️'],
    ['return','错词返场','小镇里选错的词，会出现在一段新对话里。','🔁'],
    ['story','点词破案','点开生词找线索，选出能证明谜底的原句。','🔎'],
  ];
  const byMode = new Map(modes.map(item=>[item[0],item]));
  const storage = 'soundsprout.zh.studio.v1';
  const getStart = () => ({history:{},queue:{},solved:[]});
  let memory = read(getStart());
  let run = null, timer = 0;

  function read(fallback) {
    try {
      const data=JSON.parse(localStorage.getItem(storage));
      if (data?.history && data.queue && Array.isArray(data.solved)) return data;
    } catch {}
    return fallback;
  }

  function update(change) {
    memory = read(memory);
    change(memory);
    try {localStorage.setItem(storage,JSON.stringify(memory));}
    catch {notify('设备暂时无法保存记录，本轮仍可继续。');}
  }

  function queued() {
    return Object.entries(memory.queue).filter(([id,record])=>Object.hasOwn(comeback,id) && Number.isInteger(record?.attempts))
      .sort((a,b)=>b[1].at-a[1].at);
  }

  function remember(id) {
    if (!Object.hasOwn(comeback,id)) return;
    update(data=>{
      const count = data.queue[id]?.attempts;
      data.queue[id] = {attempts:Number.isInteger(count) ? count+1 : 1,at:Date.now()};
    });
  }

  function button(text,action,value='',style='secondary',attrs='') {
    return `<button type="button" class="${style}" data-studio-action="${action}" data-value="${escape(value)}" ${attrs}>${escape(text)}</button>`;
  }

  function focus(selector='#studio-focus',resetMedia=true) {
    if (resetMedia) clearMedia();
    render();
    document.querySelector(selector)?.focus();
  }

  function sound(id,label,en,slow=false) {
    const output = audioButton(`phrases/studio/${id}.mp3`,label,'soft',en);
    return slow ? output.replace('data-action="audio"','data-action="audio" data-rate="0.75"') : output;
  }

  function speak(text,control) {
    if (isRecording()) {notify('先完成录音，再听示范。');return;}
    const path = vocabulary.get(normalize(text));
    if (path) {play(path,control,text);return;}
    stopAudio();
    if (!window.SpeechSynthesisUtterance || !window.speechSynthesis) {
      notify('这台设备暂无英文语音。可以打开文字提示继续练。');
      return;
    }
    const entry = new SpeechSynthesisUtterance(text);
    entry.lang = 'en-US';entry.rate = .88;
    entry.onerror = event=>{
      if (event.error!=='canceled' && event.error!=='interrupted') notify('这台设备暂无英文语音。可以看文字提示继续。');
    };
    speechSynthesis.speak(entry);
  }

  const api = {escape,button,resource,render,focus,sound,speak,recorder,clearMedia,notify,isRecording};
  const photo = window.createStudioPhoto(api);
  const video = window.createStudioVideo(api);

  function entry() {
    return `<a class="picture-entry studio-entry" href="#studio"><span class="picture-entry-icon">${icon('layers-3')}</span>
      <span><strong>学习工作室</strong><small>用自己的照片和短片练英语，也可以听写竞速、读故事破案。</small></span>${icon('chevron-right')}</a>`;
  }

  function hub() {
    return `<div class="studio studio-hub"><a class="back" href="#home">${icon('chevron-left')}学习首页</a>
      <div class="studio-hero"><div><h1>学习工作室</h1><p>把生活里的照片、台词和故事变成练习。</p></div>
        <div class="studio-hero-art" aria-hidden="true">${object({emoji:'🔑'})}${icon('audio-lines')}${object({emoji:'📖'})}</div></div>
      <div class="studio-grid">${modes.map(([id,title,detail,emoji])=>`<a class="panel studio-tile" href="#studio/${id}">
        ${object({emoji})}<div><h2>${title}</h2><p>${detail}</p></div>${icon('chevron-right')}</a>`).join('')}</div></div>`;
  }

  function validHistory(deck,old) {
    return old?.marks?.length===deck.lines.length && Array.isArray(old.marks) && old.marks.every((mark,i)=>
      Number.isFinite(mark) && mark>=0 && (!i || mark>=old.marks[i-1])) && Number.isFinite(old.total) &&
      old.total>=old.marks.at(-1) && Array.isArray(old.misses) && Array.isArray(old.hints);
  }

  function raceView() {
    if (run?.mode!=='race') return `<div class="studio-grid">${races.map(deck=>{
      const old = memory.history[deck.id];
      return `<article class="panel studio-panel"><h2>${deck.title}</h2><p class="sub">${deck.lines.length} 句
        ${validHistory(deck,old) ? ` · 上次 ${(old.total/1000).toFixed(1)} 秒` : ' · 首次记录将成为你的对手'}</p>
        <div class="controls">${button('开始这一组','race-start',deck.id,'primary')}</div></article>`;
    }).join('')}</div>`;
    const {deck,old,index,marks,misses,hints} = run;
    if (run.done) return `<section class="panel studio-panel"><h2 id="studio-focus" tabindex="-1">这一轮跑完了</h2>
      <p>${(run.total/1000).toFixed(1)} 秒 · ${misses.reduce((sum,n)=>sum+n,0)} 次改错 · ${hints.filter(Boolean).length} 次看提示</p>
      ${old ? `<p>${run.total<old.total ? '比上次快' : run.total===old.total ? '与上次用时相同' : '比上次多用'} ${(Math.abs(run.total-old.total)/1000).toFixed(1)} 秒。</p>` : '<p>这一轮已存好。下次会显示这次的进度作为对手。</p>'}
      <ol class="studio-results">${deck.lines.map((line,i)=>{
        const time = (marks[i]-(marks[i-1]||0))/1000;
        const previous = old && (old.marks[i]-(old.marks[i-1]||0))/1000;
        return `<li><b lang="en">${line.en}</b><span>${time.toFixed(1)} 秒${old ? ` · 上次 ${previous.toFixed(1)} 秒` : ''} · ${misses[i]} 次改错</span></li>`;
      }).join('')}</ol>
      <div class="controls">${button('挑战刚才的记录','race-start',deck.id,'primary')}${button('换一组','race-close')}</div></section>`;
    const line = deck.lines[index];
    return `<section class="panel studio-panel">
      <div class="sectionHead"><h2 id="studio-focus" tabindex="-1">第 ${index+1} / ${deck.lines.length} 句</h2><span class="sub" id="studio-race-time">0.0 秒</span></div>
      <div class="studio-tracks">
        <label>这一次<progress value="${index}" max="${deck.lines.length}" aria-label="这一次的完成进度"></progress></label>
        ${old ? `<label>你的上一次<progress id="studio-ghost" value="0" max="${deck.lines.length}" aria-label="上一次的进度"></progress></label>` : ''}
      </div>
      <div class="controls">${sound(line.audio,'听题',line.en)}${sound(line.audio,'慢速再听',line.en,true)}
        ${button(hints[index]?'已显示提示':'看英文提示','race-hint','','link',hints[index]?'disabled':'')}</div>
      ${hints[index] ? `<p class="studio-phrase" lang="en">${line.en}</p><p>${line.zh}</p>` : ''}
      <form id="studio-race-form"><label>听到什么，就打出整句
        <input class="field" name="answer" value="${escape(run.input || '')}" lang="en" maxlength="180" required autocomplete="off" spellcheck="false"></label>
        <button type="submit" class="primary">核对这句</button></form>
      <p id="studio-race-note" class="studio-msg" role="status">${escape(run.feedback || '')}</p></section>`;
  }

  function raceTick() {
    if (run?.mode!=='race' || run.done) return;
    const elapsed = performance.now()-run.started;
    const clock = document.querySelector('#studio-race-time');
    if (clock) clock.textContent = `${(elapsed/1000).toFixed(1)} 秒`;
    const marker = document.querySelector('#studio-ghost');
    if (marker) {
      const marks=run.old.marks;
      const next=marks.findIndex(mark=>mark>elapsed);
      const from=marks[next-1]||0;
      marker.value=next<0 ? marks.length : next+(elapsed-from)/(marks[next]-from);
    }
  }

  function closeRace() {
    clearInterval(timer);
    timer=0;
    run=null;
  }

  function raceAction(action,value) {
    if (action==='race-start') {
      const deck=races.find(deck=>deck.id===value);
      if (!deck) return;
      closeRace();
      const old=memory.history[deck.id];
      run = {mode:'race',deck,old:validHistory(deck,old)?old:null,started:performance.now(),index:0,
        marks:[],misses:deck.lines.map(()=>0),hints:deck.lines.map(()=>false)};
      timer=setInterval(raceTick,120);
      focus('#studio-race-form input');
    } else if (action==='race-close') {
      closeRace();focus();
    } else if (action==='race-hint' && run?.mode==='race' && !run.done) {
      run.input=document.querySelector('#studio-race-form input')?.value;
      run.hints[run.index]=true;
      focus('#studio-race-form input',false);raceTick();
    }
  }

  function raceSubmit(form) {
    if (run?.mode!=='race' || run.done) return;
    const input = String(new FormData(form).get('answer') || '');
    if (normalize(input)!==normalize(run.deck.lines[run.index].en)) {
      run.input=input;
      run.misses[run.index]++;
      run.feedback='还差一点。可以再听一次，或显示英文提示。';
      focus('#studio-race-form input',false);raceTick();
      return;
    }
    run.marks.push(performance.now()-run.started);
    run.input='';run.feedback='';
    if (++run.index===run.deck.lines.length) {
      clearInterval(timer);timer=0;
      run.done=true;run.total=run.marks.at(-1);
      const {marks,total,misses,hints}=run;
      update(data=>{data.history[run.deck.id]={marks,total,misses,hints};});
    }
    focus(run.done?'#studio-focus':'#studio-race-form input');
    raceTick();
  }

  function returnView() {
    if (run?.mode!=='return') {
      const list = queued();
      return `<section class="panel studio-panel">
        <h2 id="studio-focus" tabindex="-1">${list.length ? `${list.length} 个小镇表达等你接话` : '下一次，把小镇英语用在新场景里'}</h2>
        <p>${list.length ? '每轮先听对方，再选你真正想说的话。' : '小镇交错物品后，原来听漏的表达会进入这里。也可以先试玩一题。'}</p>
        <div class="controls">${button(list.length?'开始回练':'试一题','return-start','','primary')}<a href="#town" class="link">回小镇</a></div></section>`;
    }
    const current = run.items[run.index];
    if (!current) return `<section class="panel studio-panel"><h2 id="studio-focus" tabindex="-1">这一轮返场结束</h2>
      <p>${run.refreshed ? `有 ${run.refreshed} 个正式错词已掌握。` : '已经完成这组对话。'}${queued().length ? `还有 ${queued().length} 个表达可以回练。` : ''}</p>
      <div class="controls">${button('回到错词列表','return-close','','primary')}<a href="#town" class="link">回小镇</a></div></section>`;
    const [id] = current;
    const item = comeback[id];
    return `<section class="panel studio-panel"><div class="sectionHead"><h2 id="studio-focus" tabindex="-1">${item.scene}</h2><span class="sub">${run.index+1} / ${run.items.length}</span></div>
      <div class="controls">${sound(item.audio,'听对方说',item.prompt)}${sound(item.audio,'慢速听',item.prompt,true)}
        ${button(run.help?'收起提示':'看双语提示','return-hint','','link',`aria-expanded="${!!run.help}"`)}</div>
      ${run.help ? `<p class="studio-phrase" lang="en">${item.prompt}</p><p>${item.zh}</p>` : ''}
      <div class="choices">${item.choices.map((choice,index)=>button(choice,'return-answer',index,`choice${choice===run.chosen?(run.passed?' correct':' wrong'):''}`,
        `lang="en" ${run.passed?'disabled':''}`)).join('')}</div>
      <p id="studio-return-note" class="studio-msg" role="status" tabindex="-1">${escape(run.feedback || '')}</p>
      ${run.passed ? `<div class="controls">${sound(item.replyAudio,'听回应示范',item.answer)}${button('继续','return-next','','primary')}</div>` : ''}</section>`;
  }

  function returnAction(action,value) {
    if (action==='return-start') {
      const items=queued();
      run = {mode:'return',items:items.length ? items : [['water',null]],index:0,refreshed:0};
    } else if (action==='return-close') {
      run=null;
    } else if (run?.mode==='return' && run.items[run.index]) {
      const [id,record] = run.items[run.index];
      const item = comeback[id];
      if (action==='return-hint') {
        run.help=!run.help;focus('[data-studio-action="return-hint"]',false);
        return;
      }
      if (action==='return-answer' && !run.passed) {
        run.chosen=item.choices[Number(value)];
        run.passed=run.chosen===item.answer;
        if (!run.passed) {
          run.missed=true;
          run.feedback='这句话回应了别的东西。回想场景，再听一次问句。';
        } else {
          if (record && !run.missed) update(data=>{
            if (data.queue[id]?.attempts===record.attempts && data.queue[id]?.at===record.at) {
              delete data.queue[id];run.refreshed++;
            }
          });
          run.feedback=`接住了。可以跟读一遍。\u00a0 ${item.answerZh}`;
        }
        focus('#studio-return-note');
        return;
      }
      if (action!=='return-next' || !run.passed) return;
      Object.assign(run,{index:run.index+1,help:false,passed:false,missed:false,chosen:'',feedback:''});
    } else {
      return;
    }
    focus();
  }

  function storyView() {
    if (run?.mode!=='story') return `<div class="studio-grid">${stories.map(story=>`<article class="panel studio-panel">
      <div class="sectionHead"><h2>${story.title}</h2>${memory.solved.includes(story.id) ? '<span class="tag">已破案</span>' : object({emoji:story.emoji})}</div>
      <p>${story.intro}</p><div class="controls">${button('读这个故事','story-start',story.id,'primary')}</div></article>`).join('')}</div>`;
    const {story,word,evidence,answer,solved} = run;
    const gloss=story.words[word];
    return `<section class="panel studio-panel"><h2 id="studio-focus" tabindex="-1">${story.title}</h2><p>${story.intro}</p>
      ${gloss ? `<div class="studio-gloss" id="studio-gloss" tabindex="-1"><b lang="en">${escape(word)}</b>
        <span>${gloss.zh} · ${gloss.cue}</span>${sound(gloss.audio,'听这个词',word)}</div>` : ''}
      <div class="studio-story">${story.sentences.map(({en,audio},index)=>`<article class="${evidence===index?'marked':''}">
        <p lang="en">${en.split(/([a-z]+)/i).map(token=>Object.hasOwn(story.words,token.toLowerCase()) ?
          button(token,'story-word',token.toLowerCase(),'studio-word',`lang="en" aria-pressed="${word===token.toLowerCase()}"`) : escape(token)).join('')}</p>
        <div class="controls">${sound(audio,'听这一句',en)}${button(evidence===index?'已选作证据':'选这句作证据','story-evidence',index,'link',
          `aria-pressed="${evidence===index}" ${solved?'disabled':''}`)}</div></article>`).join('')}</div>
      <div class="studio-line"><h3>${story.question}</h3><div class="choices">${story.choices.map((option,index)=>
        button(option,'story-answer',index,`choice${answer===index?' selected':''}`,`aria-pressed="${answer===index}" ${solved?'disabled':''}`)).join('')}</div>
      <p id="studio-story-note" class="studio-msg" role="status" tabindex="-1">${escape(run.feedback || '')}</p>
      <div class="controls">${solved ? button('去读别的故事','story-close','','primary') : button('提交答案和证据','story-check','','primary')}</div></div>
      </section>`;
  }

  function storyAction(action,value) {
    if (action==='story-start') {
      const story=stories.find(story=>story.id===value);
      if (!story) return;
      run={mode:'story',story,word:'',evidence:-1,answer:-1,feedback:''};
    } else if (action==='story-close') {
      run=null;
    } else if (run?.mode==='story') {
      const story=run.story;
      if (action==='story-word' && Object.hasOwn(story.words,value)) {
        run.word=value;focus('#studio-gloss',false);return;
      }
      if (run.solved) return;
      if (action==='story-evidence' || action==='story-answer') {
        const number=Number(value);
        if (action==='story-evidence' && story.sentences[number]) run.evidence=number;
        if (action==='story-answer' && story.choices[number]) run.answer=number;
        run.feedback='';
        focus(`[data-studio-action="${action}"][data-value="${number}"]`,false);
        return;
      }
      if (action!=='story-check') return;
      if (run.answer<0 || run.evidence<0) run.feedback='选一个答案，并挑一句原文来证明它。';
      else if (run.answer!==story.answer) run.feedback='这个回答还不对。回到原文看看人物做了什么。';
      else if (run.evidence!==story.evidence) run.feedback='答案对了。再找一句最直接说明答案的原文。';
      else {
        run.solved=true;
        run.feedback='破案成功。'+story.explanation;
        update(data=>{if (!data.solved.includes(story.id)) data.solved.push(story.id);});
      }
      focus('#studio-story-note');return;
    } else {
      return;
    }
    focus();
  }

  function view(mode) {
    memory=read(memory);
    const entry=byMode.get(mode);
    if (!entry) return hub();
    const content = mode==='photo' ? photo.view() : mode==='video' ? video.view() :
      mode==='race' ? raceView() : mode==='return' ? returnView() : storyView();
    return `<div class="studio studio-flow"><a class="back" href="#studio">${icon('chevron-left')}学习工作室</a><h1>${entry[1]}</h1>
      <p class="intro">${entry[2]}</p>${content}</div>`;
  }

  function action(mode,control) {
    const {studioAction:command,value}=control.dataset;
    if (mode==='photo') photo.action(command,value,control);
    if (mode==='video') video.action(command,value,control);
    if (mode==='race') raceAction(command,value);
    if (mode==='return') returnAction(command,value);
    if (mode==='story') storyAction(command,value);
  }

  function file(mode,input) {
    if (mode==='photo' && input.dataset.studioFile==='photo') void photo.importPhoto(input.files[0]);
    if (mode==='video') void video.importFile(input.dataset.studioFile,input.files[0]);
  }

  function submit(mode,form) {
    if (mode==='photo' && form.id==='studio-photo-point') photo.submit();
    if (mode==='race' && form.id==='studio-race-form') raceSubmit(form);
  }

  function mount(mode) {
    if (mode==='video') video.mount();
    if (mode==='race') raceTick();
  }

  function leave() {
    photo.leave();video.leave();closeRace();
  }

  return {entry,view,action,file,submit,mount,leave,remember,photoPoint:photo.pointAt,pauseVideo:video.pause};
};
