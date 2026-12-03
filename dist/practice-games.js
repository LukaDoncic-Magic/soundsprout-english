'use strict';

window.createPracticeGames = function createPracticeGames({escape, object, icon, audioButton, recorder, render, clearMedia, notify}) {
  const {rooms,cases,guess,trips} = window.PRACTICE_GAMES;
  const modules = {
    sounds:{title:'音标机关屋', desc:'听出相近的音，选对图打开机关。', art:'🔑', levels:rooms},
    cases:{title:'英语侦探社', desc:'把听到的时间、颜色和地点对起来。', art:'🧾', levels:cases},
    guess:{title:'双人你说我猜', desc:'在同一台设备上轮流说线索、猜图片。', art:'🤝'},
    travel:{title:'旅行英语护照', desc:'从机场到酒店，再坐车去市中心。', art:'🗺️', levels:trips},
    today:{title:'每日三分钟任务', desc:'每天做三道短题，完成后累计连续天数。', art:'🗓️'},
  };
  const storageKey = 'soundsprout.zh.practice-games.v1';
  const valid = new Set(Object.entries(modules).flatMap(([mode,meta])=>(meta.levels||[]).map(level=>`${mode}/${level.id}`)));
  let progress = load();
  let run = null;

  function load() {
    const data = {done:[], days:{}};
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(stored?.done)) data.done = [...new Set(stored.done.filter(id=>valid.has(id)))];
      for (const [day,count] of Object.entries(stored?.days||{})) {
        if (/^\d{1,8}$/.test(day) && Number.isInteger(count) && count>=1 && count<=3) data.days[day]=count;
      }
    } catch {}
    return data;
  }

  function save() {
    try {
      const stored = load();
      progress.done = [...new Set([...stored.done,...progress.done])];
      for (const [day,count] of Object.entries(stored.days)) progress.days[day] = Math.max(progress.days[day]||0,count);
      localStorage.setItem(storageKey,JSON.stringify(progress));
    }
    catch { notify('浏览器暂时无法保存互动练习进度。'); }
  }

  function dayNumber() {
    const now = new Date();
    return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
  }

  function streak(day) {
    let count = 0;
    if (progress.days[day]!==3) day--;
    for (;progress.days[day]===3;day--) count++;
    return count;
  }

  function button(label, action, value='', kind='secondary', extra='') {
    return `<button class="${kind}" type="button" data-game-action="${action}" data-value="${escape(value)}" ${extra}>${label}</button>`;
  }

  function entry(daily=false) {
    return `<a class="picture-entry game-entry" href="#play${daily?'/today':''}">
      <span class="game-entry-icon">${icon(daily?'clock-3':'layers-3')}</span>
      <span><strong>${daily?modules.today.title:'互动练习'}</strong><small>${daily?`${progress.days[dayNumber()]||0} / 3 题 · 连续 ${streak(dayNumber())} 天`:'听音开门、破案、双人猜图和旅行对话'}</small></span>
      <span class="picture-entry-action">${daily?'去做任务':'选玩法'}</span></a>`;
  }

  function art(emoji) { return object({emoji}); }

  function hub() {
    return `<div class="game-hub-head"><div><h1>互动练习</h1><p>用英语开机关、找线索、和朋友玩，或完成今天的三道题。</p></div>${art('🗺️')}</div>
      <div class="game-deck">${Object.entries(modules).map(([id,meta])=>`<article class="panel game-card" data-game-theme="${id}">
        ${art(meta.art)}<div><h2>${meta.title}</h2><p>${meta.desc}</p><a class="primary" href="#play/${id}">开始${id==='today'?'任务':'练习'}<span class="game-sr"> · ${meta.title}</span></a></div>
      </article>`).join('')}</div>`;
  }

  const audio = (id,en,label,zh='')=>({src:`phrases/games/${id}.mp3`,en,label,zh});
  function hear(clip,slow=false) {
    return slow ? `<button class="secondary" type="button" data-action="audio" data-rate="0.78" data-src="${escape(clip.src)}"
      data-word="${escape(clip.en)}" aria-label="慢速 · ${escape(clip.label)}">慢速</button>` : audioButton(clip.src,clip.label,'soft',clip.en);
  }

  function shuffle(items) {
    const result = [...items];
    for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
    return result;
  }

  function soundTask(room,index) {
    const phrase = index===2;
    const correct = phrase ? room.target : index;
    const word = room.words[correct];
    const example = {...word,src:word.audio};
    return {
      title:phrase?'听整句，找钥匙':'听声音，选一张图',
      prompt:phrase?'听清指令里提到的物品。':'听一个词，选出你听到的物品。',
      clips:[phrase ? audio(room.id+'-clue',room.line,'听整句线索') : {...example,label:'听机关里的声音'}],
      choices:room.words.map(item=>({label:item.zh,emoji:item.emoji})), correct,
      cues:room.words.map(item=>({...item,src:item.audio,label:'听 '+item.en})),
      solution:{en:phrase?room.line:word.en, zh:word.zh, tip:word.tip,
        clip:phrase ? audio(room.id+'-clue',room.line,'再听整句') : {...example,label:'再听例词'}},
      miss:'再对照两个物品的声音。点开提示，可以分别听它们的发音。',
    };
  }

  function caseTask(item) {
    return {
      title:'听证词，指出是哪一件', prompt:item.setup,
      clips:item.clues.map(([name,en,zh],index)=>audio(`${item.id}-w${index}`,en,`听${name}的证词`,zh)),
      choices:item.options.map(([label,emoji])=>({label,emoji,shade:label.startsWith('蓝色')?'blue':label.startsWith('红色')?'red':'green'})), correct:0,
      solution:{en:item.conclusion,zh:item.zh,tip:item.tip,clip:audio(`${item.id}-solution`,item.conclusion,'听英语结论'),record:true},
      miss:'这件物品只符合一部分线索。把描述和时间或地点一起核对。',
    };
  }

  function tripTask(trip,index) {
    const task = trip.tasks[index];
    return {
      title:'听完对方，用英语回应', prompt:task.scene,
      clips:[audio(`${trip.id}-${index}-line`,task.line,'听对方说',task.zh)],
      choices:[task.answer,...task.wrong].map(label=>({label,english:true})), correct:0,
      solution:{en:task.answer,zh:task.answerZh,tip:task.tip,clip:audio(`${trip.id}-${index}-reply`,task.answer,'听回应示范'),record:true},
      hint:task.tip, miss:'再想想你现在想问什么，选一句能解决眼前事情的话。',
    };
  }

  function menu(mode) {
    const meta = modules[mode];
    if (mode==='today') return dailyStart();
    if (mode==='guess') return `<section class="panel game-panel"><h2 id="game-focus" tabindex="-1">两个人用一台设备</h2>
      <p>描述的人先看秘密图片，用英语说线索。把设备交给同伴后，再由同伴选图。每轮交换角色，共六轮。</p>
      <div class="controls">${button('开始双人局','start','','primary')}</div></section>`;
    const count = meta.levels.filter(level=>progress.done.includes(`${mode}/${level.id}`)).length;
    const status = mode==='travel' ? `护照印章 ${count} / ${meta.levels.length}` : `已完成 ${count} / ${meta.levels.length}`;
    return `<p class="game-counter">${status}</p><div class="game-deck">${meta.levels.map(level=>`<article class="panel game-card" data-game-theme="${mode}">
      ${art(level.art)}<div><h2>${escape(level.title)}</h2><p>${escape(level.contrast||level.setup||'听两句旅途对话，练开口回应。')}</p>
      ${mode==='travel' && progress.done.includes(`${mode}/${level.id}`)?'<span class="game-stamp">已盖章</span>':''}
      ${button(progress.done.includes(`${mode}/${level.id}`)?'再练一次':'开始挑战','start',level.id,'primary',`aria-label="练习${escape(level.title)}"`)}</div></article>`).join('')}</div>`;
  }

  function dailyStart() {
    const day = dayNumber();
    const count = progress.days[day]||0;
    return `<section class="panel game-panel game-daily"><h2 id="game-focus" tabindex="-1">${count===3?'今天三题都完成了':'每天三道短题'}</h2>
      <p>${new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric'}).format(new Date())} · 已完成 ${count} / 3 · 连续 ${streak(day)} 天</p>
      <p>每天从听音、线索和旅行对话中各选一题。可以分开做，进度会保留。</p>
      <div class="controls">${count===3 ? '<a class="primary" href="#play">选其他练习</a>' : button(count?'继续今天的任务':'开始今天的任务','start','','primary')}</div></section>`;
  }

  function transcript(task) {
    if (!run.hint) return '';
    if (task.cues) return `<div class="game-hint">${task.cues.map(cue=>`<p>${escape(cue.tip)} ${hear(cue)}</p>`).join('')}</div>`;
    return `<div class="game-hint">${task.clips.map(clip=>`<p><strong lang="en">${escape(clip.en)}</strong><br>${escape(clip.zh)}</p>`).join('')}
      ${task.hint?`<p>${escape(task.hint)}</p>`:''}</div>`;
  }

  function solution(task) {
    const {en,zh,tip,clip,record} = task.solution;
    return `<section class="panel game-panel"><h2 id="game-focus" tabindex="-1">${run.mode==='cases'?'找对了，说出结论':'答对了'}</h2>
      <p class="game-en" lang="en">${escape(en)}</p><p>${escape(zh)}</p><p class="game-hint">${escape(tip)}</p>
      <div class="controls" data-disable-during-take>${hear(clip)}${hear(clip,true)}</div>${record?recorder('录下我的复述',20):''}
      ${button(run.index+1===run.tasks.length?'查看结果':'下一题','next','','primary','data-disable-during-take')}</section>`;
  }

  function quiz() {
    if (run.phase==='done') return result();
    const task = run.tasks[run.index];
    return `<div class="game-run"><p class="game-counter">${escape(run.title)} · ${run.index+1} / ${run.tasks.length}</p>
      ${run.phase==='answer' ? solution(task) : `<section class="panel game-panel"><h2 id="game-focus" tabindex="-1">${task.title}</h2>
        <p>${escape(task.prompt)}</p><div class="game-clips">${task.clips.map(clip=>`<div class="controls">${hear(clip)}${hear(clip,true)}</div>`).join('')}</div>
        ${button(run.hint?'收起提示':'看字幕或联想提示','hint','','link',`aria-expanded="${run.hint}"`)}${transcript(task)}
        <div class="game-choices">${run.order.map(index=>{const item=task.choices[index];return button(
          `${item.emoji?art(item.emoji):''}<span${item.english?' lang="en"':''}>${escape(item.label)}</span>`,'choose',index,'choice',
          `${run.wrong.has(index)?'disabled':''} ${item.shade?`data-game-shade="${item.shade}"`:''}`);}).join('')}</div>
        <p id="game-feedback" class="game-feedback" role="status" tabindex="-1">${escape(run.feedback)}</p></section>`}</div>`;
  }

  function guessView() {
    if (run.phase==='done') return `<section class="panel game-panel"><h2 id="game-focus" tabindex="-1">六轮猜图完成</h2>
      <p>玩家 1 猜对 ${run.score[0]} / 3 张，玩家 2 猜对 ${run.score[1]} / 3 张。</p>
      <div class="controls">${button('再玩一局','start','','primary')}${button('返回玩法','menu')}</div></section>`;
    const card = run.deck[run.index];
    const [en,zh,emoji,clue,translation] = card;
    const speaker = run.index%2+1, listener = 3-speaker;
    let content;
    if (run.phase==='describe') content = `<h2 id="game-focus" tabindex="-1">玩家 ${speaker} 看图说线索</h2>
      <div class="game-secret">${art(emoji)}<p><b lang="en">${escape(en)}</b> · ${escape(zh)}</p></div>
      <p>描述外形或用途，把词名留给伙伴猜。</p><details><summary>我需要一句英文提示</summary><p lang="en">${escape(clue)}</p><p>${escape(translation)}</p></details>
      <div class="controls">${button('藏起图片，交给伙伴','pass','','primary')}</div>`;
    else if (run.phase==='handoff') content = `<h2 id="game-focus" tabindex="-1">现在传给玩家 ${listener}</h2>
      <p>听伙伴说完英语线索，再打开图片选项。</p><div class="controls">${button('我来猜','guess','','primary')}</div>`;
    else if (run.phase==='guess') content = `<h2 id="game-focus" tabindex="-1">玩家 ${listener} 选一张图</h2>
      <div class="game-choices">${run.options.map((item,index)=>button(`${art(item[2])}<span>${escape(item[1])}</span>`,'guess-answer',index,'choice')).join('')}</div>`;
    else content = `<h2 id="game-focus" tabindex="-1">${run.correct?'猜中了！':'来看这一轮的答案'}</h2>
      <div class="game-secret">${art(emoji)}<p><b lang="en">${escape(en)}</b> · ${escape(zh)}</p></div>
      <p lang="en">${escape(clue)}</p><p>${escape(translation)}</p><div class="controls">${button(run.index===5?'看本局结果':'交换角色，下一轮','guess-next','','primary')}</div>`;
    return `<section class="panel game-panel game-guess"><p class="game-counter">第 ${run.index+1} / 6 轮</p>${content}</section>`;
  }

  function result() {
    const message = {sounds:'机关打开了。',cases:'线索已核实，案件结案。',travel:'已获得这站的护照印章。',today:`今天三题都完成了。连续练习 ${streak(dayNumber())} 天。`};
    return `<section class="panel game-panel"><h2 id="game-focus" tabindex="-1">${escape(message[run.mode])}</h2>
      <div class="controls">${run.mode==='today'?'<a class="primary" href="#play">选其他练习</a>':button('返回关卡','menu','','primary')}</div></section>`;
  }

  function view(mode) {
    if (!Object.hasOwn(modules,mode)) return `<div class="game-page">${hub()}</div>`;
    const meta = modules[mode];
    const content = run?.mode===mode ? (mode==='guess'?guessView():quiz()) : menu(mode);
    return `<div class="game-page" data-game-theme="${mode}"><a class="back" href="#play">返回互动练习</a>
      <div class="game-header"><div><h1>${meta.title}</h1><p>${meta.desc}</p></div>${art(meta.art)}</div>${content}</div>`;
  }

  function refresh(selector='#game-focus', clear=true) {
    if (clear) clearMedia();
    render();
    document.querySelector(selector)?.focus();
  }

  function resetQuestion(index) {
    const task = run.tasks[index];
    Object.assign(run,{index,phase:'question',hint:false,wrong:new Set(),feedback:'',order:shuffle(task.choices.map((_,index)=>index))});
    refresh();
  }

  function resetGuess(index) {
    const card = run.deck[index];
    const group = guess.indexOf(card)<4 ? guess.slice(0,4) : guess.slice(4);
    const others = shuffle(group.filter(item=>item!==card)).slice(0,2);
    Object.assign(run,{index,phase:'describe',options:shuffle([card,...others])});
    refresh();
  }

  function start(mode,id) {
    if (mode==='guess') {
      run = {mode,deck:shuffle(guess).slice(0,6),score:[0,0]};
      resetGuess(0);
      return;
    }
    if (mode==='today') {
      const day = dayNumber();
      const index = progress.days[day]||0;
      if (index===3) return;
      run = {mode,day,title:'每日三分钟任务',tasks:[soundTask(rooms[day%rooms.length],day%2),
        caseTask(cases[day%cases.length]),tripTask(trips[day%trips.length],Math.floor(day/trips.length)%2)]};
      resetQuestion(index);
      return;
    }
    const level = modules[mode]?.levels?.find(level=>level.id===id);
    if (!level) return;
    const tasks = mode==='sounds' ? [...shuffle([0,1]),2].map(index=>soundTask(level,index)) :
      mode==='cases' ? [caseTask(level)] : level.tasks.map((_,index)=>tripTask(level,index));
    run = {mode,id,title:level.title,tasks};
    resetQuestion(0);
  }

  function choose(index) {
    const task = run.tasks[run.index];
    if (index!==task.correct) {
      run.wrong.add(index);
      run.feedback = task.miss;
      refresh('#game-feedback',false);
      return;
    }
    run.phase = 'answer';
    if (run.mode==='today') {
      progress.days[run.day] = Math.max(progress.days[run.day]||0,run.index+1);
      save();
    }
    refresh();
  }

  function next() {
    if (run.index+1<run.tasks.length) { resetQuestion(run.index+1); return; }
    if (run.mode!=='today') {
      const key = `${run.mode}/${run.id}`;
      if (!progress.done.includes(key)) { progress.done.push(key); save(); }
    }
    run.phase = 'done';
    refresh();
  }

  function guessAction(action,value) {
    if (action==='pass' && run.phase==='describe') run.phase='handoff';
    else if (action==='guess' && run.phase==='handoff') run.phase='guess';
    else if (action==='guess-answer' && run.phase==='guess') {
      run.correct = run.options[value]===run.deck[run.index];
      if (run.correct) run.score[1-run.index%2]++;
      run.phase = 'reveal';
    } else if (action==='guess-next' && run.phase==='reveal') {
      if (run.index<5) { resetGuess(run.index+1); return; }
      run.phase = 'done';
    } else return;
    refresh();
  }

  function action(mode,control) {
    const {gameAction:action,value} = control.dataset;
    if (action==='start') { start(mode,value); return; }
    if (action==='menu' || (run?.mode==='today' && run.day!==dayNumber())) { leave(); refresh(); return; }
    if (run?.mode!==mode) return;
    if (mode==='guess') { guessAction(action,Number(value)); return; }
    if (action==='next' && run.phase==='answer') next();
    if (run.phase!=='question') return;
    if (action==='choose') choose(Number(value));
    if (action==='hint') { run.hint=!run.hint; refresh('[data-game-action="hint"]',false); }
  }

  function leave() { run=null; }
  return {entry,view,action,leave};
};
