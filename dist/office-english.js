'use strict';

window.createOfficeEnglish = function createOfficeEnglish({escape, icon, resource, audioButton, recorder, render, clearMedia, notify, onMiss}) {
  const levels = window.OFFICE_LEVELS;
  const turnsById = new Map(levels.flatMap(level=>level.turns.map(turn=>[turn.id, turn])));
  const storageKey = 'soundsprout.zh.office-english.v1';
  const art = 'art/office-english.webp';
  const maxHealth = 3;
  const balance = ({earned, unlocked})=>earned.reduce((sum, amount)=>sum+amount, 0)
    - levels.slice(0, unlocked).reduce((sum, level)=>sum+level.price, 0);
  let progress = readProgress() || {unlocked:1, earned:levels.map(()=>0)};
  let run = null;

  function readProgress() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey));
      if (!Number.isInteger(data?.unlocked) || !Array.isArray(data.earned)) return null;
      const unlocked = Math.max(1, Math.min(data.unlocked, levels.length));
      const earned = levels.map((level, index)=>index<unlocked &&
        [level.reward, level.reward+1].includes(data.earned[index]) ? data.earned[index] : 0);
      const restored = {unlocked, earned};
      return balance(restored)>=0 ? restored : null;
    } catch {
      return null;
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      notify('浏览器无法保存进度，本次仍可继续闯关。');
    }
  }

  function button(label, action, kind='secondary', value='', attributes='') {
    return `<button type="button" class="${kind}" data-office-action="${action}" data-office-value="${escape(value)}" ${attributes}>${label}</button>`;
  }

  function wallet() {
    return `<span class="office-wallet"><span aria-hidden="true">●</span> 屎币 <strong>${balance(progress)}</strong></span>`;
  }

  function entry() {
    return `<a class="picture-entry office-entry" href="#office-english">
      <span class="office-entry-icon">${icon('messages-square')}</span>
      <span><strong>职场英语闯关</strong><small>听 Boss 出招，用英语接话，赚屎币解锁新情景。</small></span>
      <span class="picture-entry-action">开始练习</span></a>`;
  }

  function speech(turn, part, label, slow=false) {
    const src = `phrases/office/${turn.id}-${part}.mp3`;
    return slow ? `<button type="button" class="secondary" data-action="audio" data-rate="0.78"
      data-src="${src}" data-word="${escape(turn[part])}">${label}</button>` : audioButton(src, label, 'soft', turn[part]);
  }

  function cover() {
    return `<img class="office-art" src="${resource(art)}" width="960" height="640" alt="下班前，老板搬来一摞工作，员工举起夹着三张彩色便签的板夹。">`;
  }

  function mapView() {
    return `<div class="office-cover">
      <div class="office-cover-copy"><h2 id="office-focus" tabindex="-1">今天准点下班！</h2>
        <p>听清 Boss 的招式，用英语反击。打赢赚屎币，解锁下一位 Boss。</p>
        ${button(progress.earned[0] ? '再练第一关' : '开始第一关', 'start', 'primary', 0)}
      </div>${cover()}
    </div>
    <div class="office-levels">${levels.map((level,index)=>{
      const unlocked = index<progress.unlocked;
      const done = progress.earned[index]>0;
      const ready = index===progress.unlocked && balance(progress)>=level.price;
      return `<article class="panel office-level" data-office-theme="${level.id}">
        <p class="office-level-meta"><span>第 ${index+1} 关</span><span>${done ? '已通关' : unlocked ? '可练习' : '待解锁'}</span></p>
        <h3>${escape(level.boss)}</h3><p>${escape(level.skill)}</p>
        ${unlocked ? button(done ? '再练一遍' : '进入练习', 'start', 'secondary', index, `aria-label="练习${escape(level.title)}"`) :
          button(`用 ${level.price} 屎币解锁`, 'unlock', 'secondary', index, `${ready ? '' : 'disabled'} aria-label="用 ${level.price} 屎币解锁${escape(level.title)}"`)}
      </article>`;
    }).join('')}</div>
    <p class="office-map-help">每次回应成功击掉 Boss 1 格血量。答错会被反击，卡住时可以看提示。</p>`;
  }

  function health(label, value, max, type) {
    return `<div class="office-health" data-health="${type}"><p><span>${label}</span> <strong>${value} / ${max}</strong></p>
      <progress class="office-meter" value="${value}" max="${max}" aria-label="${label}"></progress></div>`;
  }

  function bossView(level, turn) {
    const bossHp = level.turns.length-run.index-Number(run.phase==='echo');
    const portrait = level.id==='priority' ? `<img src="${resource(art)}" alt="">` : icon(level.id==='evidence' ? 'layers-3' : 'messages-square');
    return `<aside class="office-context" data-office-theme="${level.id}">
      <div class="office-boss-name"><div class="office-avatar" aria-hidden="true">${portrait}</div>
        <h2>${escape(level.boss)}</h2>${run.phase==='echo' ? '<span class="office-impact" aria-label="Boss 失去 1 格血量">−1</span>' : ''}</div>
      <div class="office-bars">${health('Boss 血量',bossHp,level.turns.length,'boss')}${health('你的血量',run.health,maxHealth,'player')}</div>
      <p class="office-move"><span>Boss 出招</span>「${escape(turn.move)}」</p><p class="office-scene">${escape(turn.scene)}</p>
      <div class="controls office-audio" data-disable-during-take>${speech(turn,'boss','听 Boss 出招')}${speech(turn,'boss','慢速听',true)}</div>
      ${run.hint || run.phase==='echo' ? `<p class="office-transcript" lang="en">${escape(turn.boss)}</p><p>${escape(turn.bossZh)}</p>` : ''}
    </aside>`;
  }

  function options(turn) {
    const answers = [turn.answer, ...turn.wrong];
    const position = (run.index+(turn.evidence ? 1 : 0)) % answers.length;
    return `<div class="choices office-choices">${answers.map((_,offset)=>{
      const index = (offset+answers.length-position) % answers.length;
      return button(`<span lang="en">${escape(answers[index])}</span>`, 'choose', 'choice', index,
        run.wrong.has('choose:'+index) ? 'disabled' : '');
    }).join('')}</div>`;
  }

  function evidenceView(turn) {
    return `<div class="office-evidence">${turn.evidence.map((item,index)=>button(
      `<span>${escape(item.title)}</span><strong lang="en">${escape(item.en)}</strong>${run.hint ? `<small>${escape(item.zh)}</small>` : ''}`,
      'evidence', 'choice office-evidence-card', index, run.wrong.has('evidence:'+index) ? 'disabled' : ''
    )).join('')}</div>`;
  }

  function chunkView(turn) {
    const picked = run.chunks.map((id,index)=>button(escape(turn.chunks[id]), 'remove', 'secondary office-chunk', index,
      `lang="en" aria-label="${escape(turn.chunks[id])}（移除）"`)).join('');
    const choices = turn.order.map(id=>button(escape(turn.chunks[id]), 'add', 'secondary office-chunk', id,
      `lang="en" ${run.chunks.includes(id) ? 'disabled' : ''}`)).join('');
    return `<div class="office-built" role="group" aria-label="你拼出的句子">${picked || '<span>依次点下面的词块</span>'}</div>
      <div class="office-chunks" role="group" aria-label="可用词块">${choices}</div>
      ${button('用这句出招','check','primary','',run.chunks.length===turn.chunks.length ? '' : 'disabled')}`;
  }

  function practiceView(turn) {
    const needEvidence = turn.evidence && run.evidence===null;
    const heading = needEvidence ? '找到英文证据再反击' : turn.chunks ? '拼出英文问题反击' : '选一句英文反击';
    const evidence = turn.evidence && !needEvidence ? turn.evidence[run.evidence] : null;
    return `<h2 id="office-focus" tabindex="-1">${heading}</h2>
      ${evidence ? `<p class="office-proof">${escape(evidence.title)} <strong lang="en">${escape(evidence.en)}</strong></p>` : ''}
      ${needEvidence ? evidenceView(turn) : turn.chunks ? chunkView(turn) : options(turn)}
      <p class="office-feedback" id="office-feedback" tabindex="-1" role="status">${escape(run.feedback)}</p>
      ${button(run.hint ? '收起中文和提示' : '看中文和句型提示', 'hint', 'link', '', `aria-expanded="${run.hint}" aria-controls="office-hint"`)}
      <div id="office-hint" class="office-hint"${run.hint ? '' : ' hidden'}><p>${escape(turn.bossZh)}</p>
        <strong lang="en">${escape(turn.phrase)}</strong><p>${escape(turn.cue)}</p></div>`;
  }

  function echoView(turn) {
    return `<h2 id="office-focus" tabindex="-1">${run.index+1===levels[run.level].turns.length ? '击败 Boss！' : '反击命中！'}</h2>
      <p class="office-reaction">${escape(turn.reaction)}</p>
      <p class="office-answer" lang="en">${escape(turn.answer)}</p><p>${escape(turn.zh)}</p>
      <div class="office-hint"><strong lang="en">${escape(turn.phrase)}</strong><p>${escape(turn.cue)}</p></div>
      <p class="office-speak">听示范，把刚才用到的英文说一遍。</p>
      <div class="controls office-audio" data-disable-during-take>${speech(turn,'answer','听回答示范')}${speech(turn,'answer','慢速跟读',true)}</div>
      ${recorder('录下我的跟读',20)}
      <div class="controls">${button(run.index+1===levels[run.level].turns.length ? '读完了，结算屎币' : '读完了，接下一招','next','primary','','data-disable-during-take')}</div>`;
  }

  function roundView(level) {
    const turn = level.turns[run.index];
    return `<div class="office-round-head"><div>${button('返回关卡','map','link')}<h2>${escape(level.title)}</h2></div>
      <p>第 ${run.index+1} / ${level.turns.length} 轮</p></div>
      <div class="office-round">${bossView(level,turn)}<section class="panel office-task">
        ${run.phase==='echo' ? echoView(turn) : practiceView(turn)}
      </section></div>`;
  }

  function winView(level) {
    const next = levels[run.level+1];
    const index = run.level+1;
    return `<section class="panel office-win">
      <p class="office-win-badge">击败 Boss</p><h2 id="office-focus" tabindex="-1">${escape(level.title)}</h2>
      <p>${escape(level.win)}</p>
      <p class="office-reward">${run.reward ? `这次获得 ${run.reward} 枚屎币` : '已领取本关的屎币'}${run.bonus ? ' · 独立答对三轮' : ''}</p>
      <h3>这关练过的英文</h3><ul class="office-recap">${level.turns.map(turn=>`<li>
        <div><strong lang="en">${escape(turn.answer)}</strong><span>${escape(turn.zh)}</span></div>
        ${speech(turn,'answer',`听「${turn.zh.replace(/[。？]$/u,'')}」`)}
      </li>`).join('')}</ul>
      <div class="controls">${next ? (index<progress.unlocked ? button('练下一关','start','primary',index) :
        button(`用 ${next.price} 屎币解锁下一关`,'unlock','primary',index, balance(progress)>=next.price ? '' : 'disabled')) : ''}
        ${button('返回关卡','map',next ? 'secondary' : 'primary')}<a class="secondary" href="#daily">打开今日复练</a></div>
    </section>`;
  }

  function lostView(level) {
    const turn = level.turns[run.index];
    return `<section class="panel office-win">
      <p class="office-win-badge office-loss-badge">被 Boss 反击</p><h2 id="office-focus" tabindex="-1">先练会这句，再来挑战</h2>
      <p>${escape(turn.feedback)}</p><p class="office-answer" lang="en">${escape(turn.answer)}</p><p>${escape(turn.zh)}</p>
      <div class="office-hint"><strong lang="en">${escape(turn.phrase)}</strong><p>${escape(turn.cue)}</p></div>
      <div class="controls" data-disable-during-take>${speech(turn,'answer','听回答示范')}${speech(turn,'answer','慢速跟读',true)}</div>
      ${recorder('录下我的跟读',20)}
      <div class="controls">${button(`再挑战${escape(level.boss)}`,'start','primary',run.level,'data-disable-during-take')}
      ${button('返回关卡','map','secondary')}<a class="secondary" href="#daily">打开今日复练</a></div>
    </section>`;
  }

  function view() {
    const level = run && levels[run.level];
    const content = !run ? mapView() : run.phase==='won' ? winView(level) : run.phase==='lost' ? lostView(level) : roundView(level);
    return `<div class="office-page"><div class="office-heading"><h1>职场英语闯关</h1>${wallet()}</div>${content}</div>`;
  }

  function refresh(selector, clear=true) {
    if (clear) clearMedia();
    render();
    if (selector) document.querySelector(selector)?.focus();
  }

  function startTurn(index) {
    Object.assign(run,{index, phase:'practice', evidence:null, chunks:[], hint:false, feedback:'', wrong:new Set()});
    refresh('#office-focus');
  }

  function start(index) {
    if (!levels[index] || index>=progress.unlocked) return;
    run = {level:index, health:maxHealth, assisted:new Set()};
    startTurn(0);
  }

  function unlock(index) {
    progress = readProgress() || progress;
    if (index===progress.unlocked && levels[index] && balance(progress)>=levels[index].price) {
      progress.unlocked++;
      saveProgress();
    }
    start(index);
  }

  function assist(turn) {
    if (run.assisted.has(turn.id)) return;
    run.assisted.add(turn.id);
    onMiss(turn.id);
  }

  function miss(turn, message, key) {
    if (key) run.wrong.add(key);
    run.feedback = '被 Boss 反击，扣 1 格血量。'+message;
    assist(turn);
    run.health--;
    if (run.health===0) run.phase = 'lost';
    refresh(run.phase==='lost' ? '#office-focus' : '#office-feedback');
  }

  function echo() {
    run.phase = 'echo';
    refresh('#office-focus');
  }

  function next(level) {
    if (run.index+1<level.turns.length) {
      startTurn(run.index+1);
      return;
    }
    progress = readProgress() || progress;
    run.bonus = run.assisted.size===0;
    const best = Math.max(level.reward+Number(run.bonus), progress.earned[run.level]);
    run.reward = best-progress.earned[run.level];
    progress.earned[run.level] = best;
    saveProgress();
    run.phase = 'won';
    refresh('#office-focus');
  }

  function action(control) {
    const action = control.dataset.officeAction;
    const value = Number(control.dataset.officeValue);
    if (action==='start') { start(value); return; }
    if (action==='unlock') { unlock(value); return; }
    if (action==='map') { leave(); refresh('#office-focus'); return; }
    if (!run || run.phase==='won' || run.phase==='lost') return;
    const level = levels[run.level];
    const turn = level.turns[run.index];
    if (run.phase==='echo') {
      if (action==='next') next(level);
      return;
    }
    switch (action) {
      case 'hint':
        run.hint = !run.hint;
        if (run.hint) assist(turn);
        refresh('[data-office-action="hint"]', false);
        break;
      case 'evidence':
        if (turn.evidence[value].correct) {
          run.evidence = value;
          run.feedback = '';
          refresh('#office-focus');
        } else miss(turn,'这条记录说的是另一件事。再对照 Boss 问的内容。','evidence:'+value);
        break;
      case 'choose':
        if (value===0) echo();
        else miss(turn,turn.feedback,'choose:'+value);
        break;
      case 'add':
        run.chunks.push(value);
        refresh(run.chunks.length===turn.chunks.length ? '[data-office-action="check"]' : '[data-office-action="add"]:not(:disabled)',false);
        break;
      case 'remove': {
        const [removed] = run.chunks.splice(value,1);
        refresh(`[data-office-action="add"][data-office-value="${removed}"]`,false);
        break;
      }
      case 'check':
        if (run.chunks.every((id,index)=>id===index)) echo();
        else {
          run.chunks = [];
          miss(turn,turn.feedback);
        }
        break;
    }
  }

  function reviewExercise(id, shuffle) {
    const turn = turnsById.get(id);
    return {
      title: '在职场再接一句', prompt: turn.scene,
      questionAudio: speech(turn,'boss','听 Boss 说'),
      options: shuffle([turn.answer,...turn.wrong].map((line,index)=>({id:String(index),label:`<span lang="en">${escape(line)}</span>`}))),
      correct: '0', answer: turn.answer, explanation: turn.zh+' '+turn.cue,
      solutionAudio: speech(turn,'answer','听回答示范'), recordLabel: '录下我的回答',
    };
  }

  function leave() {
    run = null;
    progress = readProgress() || progress;
  }

  return {entry, view, action, leave, reviewExercise, hasTurn:id=>turnsById.has(id)};
};
