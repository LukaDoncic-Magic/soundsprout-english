'use strict';

window.createPracticeLab = function createPracticeLab({escape, object, icon, audioButton, recorder, play, render, clearMedia, notify, cards}) {
  const {sentences,grammar,words,stories,podcasts,replies} = window.PRACTICE_LAB_DATA;
  const modes = {
    match:['看图词义配对','把英文单词与中文图卡连起来。','🧩'],
    sentence:['句子拼图','按顺序拼出一句完整的话。','🧱'],
    dictation:['整句听写','把听到的英文打出来，再核对用词。','🎧'],
    grammar:['语法找茬','找出句子里有问题的词，再把它改对。','🖊️'],
    reading:['分级故事','读原创短篇，点词查意思，再答一道题。','📖'],
    podcast:['迷你播客','听一条生活消息，找出重点和具体细节。','🎙️'],
    shadow:['影子跟读','调语速、重复听，再录音对照。','🗣️'],
    vocab:['我的生词本','收藏想记住的词，标记熟悉或导出。','📒'],
    reply:['情景自由应答','听完对方的话，用自己的英文回应。','💬'],
    stats:['每周学习目标','查看最近七天完成了多少练习。','🗓️'],
  };
  const matchSets = [
    ['听音联想',['course/p1_0','course/p1_1','course/p3_2','course/p3_3']],
    ['家里与路上',['window','blanket','crosswalk','umbrella']],
    ['周末出门',['bakery','receipt','library','platform']],
  ];
  const vocabulary = new Map([
    ...Object.entries(words).map(([id,[en,zh,emoji,tip]])=>[id,{en,zh,emoji,tip,audio:`phrases/lab/word-${id}.mp3`}]),
    ...Object.entries(cards).filter(([,card])=>card.stage==='sound'||card.stage==='words').map(([id,card])=>
      ['course/'+id,{en:card.en,zh:card.zh,emoji:card.emoji,tip:card.anchor||card.cue,audio:card.audio}]),
  ]);
  const store = window.createPracticeLabStore(vocabulary.keys(),Object.keys(modes).filter(id=>!['stats','vocab'].includes(id)),notify);
  let run = null;
  let vocabFilter = 'all';

  const media = id=>`phrases/lab/${id}.mp3`;
  const art = emoji=>object({emoji});
  function control(label, action, value='', kind='secondary', attrs='') {
    return `<button type="button" class="${kind}" data-lab-action="${action}" data-value="${escape(value)}" ${attrs}>${label}</button>`;
  }

  function shuffle(values) {
    const out = [...values];
    for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
    return out;
  }

  function en(text) { return `<span lang="en">${escape(text)}</span>`; }

  function hear(src,text,label='听示范',slow=false) {
    return slow ? `<button type="button" class="secondary" data-action="audio" data-rate="0.78" data-src="${escape(src)}"
      data-word="${escape(text)}">${escape(label)}</button>` : audioButton(src,label,'soft',text);
  }

  function entry() {
    return `<a class="picture-entry lab-entry" href="#lab"><span class="lab-entry-icon">${icon('book-open')}</span>
      <span><strong>专项训练</strong><small>配对、听写、阅读、跟读和情景回应</small></span><span class="picture-entry-action">选训练</span></a>`;
  }

  function hub() {
    return `<div class="lab-header"><div><h1>专项训练</h1><p>选一项你今天想练的能力。各项可单独开始。</p></div>${art('📖')}</div>
      <div class="lab-list">${Object.entries(modes).map(([id,[title,desc,emoji]])=>`<a class="panel lab-card" href="#lab/${id}">
        ${art(emoji)}<div><h2>${title}</h2><p>${desc}</p></div>${icon('chevron-right')}</a>`).join('')}</div>`;
  }

  function levels(items,details) {
    return `<div class="lab-list">${items.map((item,index)=>`<section class="panel lab-card">${art(item.art||'📖')}<div>
      <h2>${escape(item.title)}</h2><p>${escape(details(item))}</p>
      ${control('打开','start',index,'primary',`aria-label="打开${escape(item.title)}"`)}</div></section>`).join('')}</div>`;
  }

  function menu(mode) {
    if(mode==='match') return levels(matchSets.map(([title,ids])=>({title,ids,art:vocabulary.get(ids[0]).emoji})),item=>`${item.ids.length} 组词卡`);
    if(mode==='reading') return levels(stories,item=>`${item.level} · ${item.paragraphs.length} 段`);
    if(mode==='podcast') return levels(podcasts,item=>`${item.parts.length} 段音频 · ${item.questions.length} 道理解题`);
    if(mode==='vocab') return vocabView();
    if(mode==='stats') return statsView();
    const detail = {sentence:'六道题。按中文和画面提示，把英文词块排好。',dictation:'六道题。支持慢速听和提示，核对时忽略大小写和标点。',
      grammar:'六道题。先找出一个需要改的词，再选择正确形式。',shadow:'六句话。先听节奏，再试着跟上示范，最后对照自己的录音。',
      reply:'三个生活场景。每题可以用多种常见说法回答。'};
    return `<section class="panel lab-panel"><h2 id="lab-focus" tabindex="-1">准备好，开始练习</h2><p>${detail[mode]}</p>
      <div class="controls">${control('开始练习','start',0,'primary')}</div></section>`;
  }

  function view(mode) {
    if(!Object.hasOwn(modes,mode)) return `<div class="lab-page">${hub()}</div>`;
    const [title,desc,emoji]=modes[mode];
    let body;
    if(run?.mode===mode) {
      if(run.done) body = result();
      else if(mode==='match') body = matching();
      else if(mode==='shadow') body = shadow();
      else if(mode==='reading'||mode==='podcast') body = comprehension();
      else body = exercise();
    } else body = menu(mode);
    return `<div class="lab-page" data-lab-mode="${mode}"><a class="back" href="#lab">返回专项训练</a>
      <div class="lab-header"><div><h1>${title}</h1><p>${desc}</p></div>${art(emoji)}</div>${body}</div>`;
  }

  function matching() {
    const column=(ids,side)=>`<div class="lab-match-col" role="group" aria-label="${side==='left'?'英文单词':'中文图卡'}">${ids.map(id=>{
      const item=vocabulary.get(id);
      const matched=run.matched.has(id);
      const label=(side==='left'?en(item.en):art(item.emoji)+escape(item.zh))+(matched?'<span class="lab-matched">已配对</span>':'');
      return control(label,side,id,'choice',`${matched?'disabled':''} aria-pressed="${run[side]===id}"`);
    }).join('')}</div>`;
    return `<section class="panel lab-panel"><h2 id="lab-focus" tabindex="-1">${escape(matchSets[run.set][0])}</h2>
      <p>从两列各选一张卡 · 已配 ${run.matched.size} / ${run.words.length} 组</p>
      <div class="lab-match">${column(run.words,'left')}${column(run.chinese,'right')}</div>${feedback()}</section>`;
  }

  function match(side,id) {
    if(run.matched.has(id)||!run.words.includes(id)) return;
    run[side]=run[side]===id?'':id;
    if(!run.left||!run.right) { refresh(`[data-lab-action="${side}"][data-value="${id}"]`,false); return; }
    const correct=run.left===run.right;
    if(correct) run.matched.add(id);
    run.message=correct?'配对成功。':'画面和词义没对上。可以再试一次。';
    run.left=run.right='';
    if(run.matched.size===run.words.length) finish();
    else refresh('#lab-feedback',false);
  }

  function sentence() {
    const [,zh,,emoji]=sentences[run.index];
    const used=run.tokens.map((id,index)=>control(en(run.words[id]),'remove-token',index,'secondary',`aria-label="移除 ${escape(run.words[id])}"`));
    const pool=run.order.map(id=>control(en(run.words[id]),'token',id,'secondary',run.tokens.includes(id)?'disabled':''));
    return `<div class="lab-picture-line">${art(emoji)}<p>${escape(zh)}</p></div>
      <div class="lab-build" role="group" aria-label="已拼词块">${used.join('')||'<span>按顺序点词块</span>'}</div>
      <div class="controls lab-tokens" role="group" aria-label="可用词块">${pool.join('')}</div>
      ${control('核对顺序','check','','primary',run.tokens.length===run.words.length?'':'disabled')}`;
  }

  function grammarText() {
    const [text,,good,other]=grammar[run.index];
    const parts=text.split(/\s+/);
    if(run.grammarFound) return `<p class="lab-en" lang="en">${escape(text)}</p><p>选一个更合适的词。</p>
      <div class="controls">${run.order.map(index=>control(en([good,other][index]),'fix',index)).join('')}</div>`;
    return `<p>点一下需要改的词。</p><div class="controls lab-tokens" role="group" aria-label="句子里的词">
      ${parts.map((word,index)=>control(en(word),'find',index)).join('')}</div>`;
  }

  function textTask() {
    const reply=run.mode==='reply';
    const data=reply?replies[run.index]:null;
    const line=reply?data.line:sentences[run.index][0];
    const src=reply?media(`reply-${run.index}-prompt`):media(`sentence-${run.index}`);
    return `${reply?`<p>${escape(data.prompt)}</p>`:''}<div class="controls" data-disable-during-take>
      ${hear(src,line,reply?'听对方说':'听整句')}${hear(src,line,'慢速听',true)}</div>
      ${reply?recorder('录下我的回答',20):''}<form id="lab-form"><label for="lab-input">${reply?'用英文写出你的回应':'输入你听到的英文'}</label>
      <div class="lab-form-row"><input class="field" id="lab-input" lang="en" required maxlength="180" autocomplete="off"
        autocapitalize="off" spellcheck="false" value="${escape(run.draft)}"><button class="primary" data-disable-during-take>核对</button></div></form>
      ${reply&&run.hint?`<p class="lab-note">对方说的是「${escape(data.lineZh)}」</p>${control('对照示范后继续','example','','link','data-disable-during-take')}`:''}`;
  }

  function solution() {
    const i=run.index;
    if(run.mode==='grammar') {
      const [text,bad,good,,zh,tip]=grammar[i];
      const corrected=text.split(' ').map(word=>word===bad?good:word).join(' ');
      return {text:corrected,zh,tip};
    }
    if(run.mode==='reply') {
      const item=replies[i];
      return {text:item.answers[0],zh:item.zh,tip:item.frame,src:media(`reply-${i}-answer`),alternatives:item.answers.slice(1,3)};
    }
    const [text,zh,tip]=sentences[i];
    return {text,zh,tip,src:media(`sentence-${i}`)};
  }

  function example() {
    const {text,zh,tip,src,alternatives}=solution();
    return `<p class="lab-en" lang="en">${escape(text)}</p><p>${escape(zh)}</p><p class="lab-note">${escape(tip)}</p>
      ${alternatives?.length?`<p>也可以说 ${alternatives.map(en).join(' · ')}</p>`:''}${src?`<div class="controls">${hear(src,text)}</div>`:''}`;
  }

  function feedback() {
    return `<p class="lab-feedback" role="status" id="lab-feedback" tabindex="-1">${escape(run.message||'')}</p>`;
  }

  function exercise() {
    const title={sentence:'拼出完整句子',dictation:'听一句，写一句',grammar:'找出并改正错误',reply:replies[run.index]?.name};
    const body = run.solved ? example() : run.mode==='sentence' ? sentence() : run.mode==='grammar' ? grammarText() : textTask();
    const hint = solution();
    const tip = run.mode==='dictation' ? `第一个词是 ${hint.text.split(' ')[0]}。${hint.tip}` : hint.tip;
    return `<section class="panel lab-panel"><p class="lab-meta">第 ${run.index+1} / ${run.length} 题</p>
      <h2 id="lab-focus" tabindex="-1">${run.solved?(run.compared?'对照示范':'答对了'):title[run.mode]}</h2>${body}${feedback()}
      ${run.solved ? control(run.index+1===run.length?'看本组结果':'下一题','next','','primary') :
        `<div class="controls">${control(run.hint?'收起提示':'看联想或句型提示','hint','','link','data-disable-during-take')}</div>${run.hint?`<p class="lab-note">${escape(tip)}</p>`:''}`}</section>`;
  }

  function normal(text) {
    return text.normalize('NFKC').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  }

  function submit(mode,value) {
    if(run?.mode!==mode||run.solved||!['reply','dictation'].includes(mode)) return;
    run.draft=value.trim();
    const actual=normal(run.draft);
    if(!actual) return;
    const expected=mode==='reply'?replies[run.index].answers:[sentences[run.index][0]];
    if(expected.some(text=>normal(text)===actual)) { correct(); return; }
    if(mode==='dictation') {
      const target=normal(expected[0]).split(' ');
      const typed=actual.split(' ');
      const mismatch=target.findIndex((word,i)=>word!==typed[i]);
      run.message=mismatch<0?'前面的词都对了。检查句末有没有多打的词。':`复听第 ${mismatch+1} 个词附近，看看用词或拼写。`;
    } else run.message='这句还没和本题收录的说法匹配。可以换一种说法，或看示范后继续。';
    refresh('#lab-feedback',false);
  }

  function comprehension() {
    const reading=run.mode==='reading';
    const item=(reading?stories:podcasts)[run.set];
    const body=reading ? item.paragraphs.map((part,index)=>`<section class="lab-paragraph">
      ${hear(media(`${item.id}-${index}`),part.en,`听第 ${index+1} 段`)}<p class="lab-reading" lang="en">${escape(part.en)}</p>
      <details><summary>看中文</summary><p>${escape(part.zh)}</p></details>
      ${part.words.map(id=>control(en(vocabulary.get(id).en),'lookup',id,'link')).join('')}</section>`).join('') :
      item.parts.map(([text,zh],index)=>`<section class="lab-paragraph"><h3>第 ${index+1} 段</h3>
      <div class="controls">${hear(media(`${item.id}-${index}`),text,`听第 ${index+1} 段`)}${hear(media(`${item.id}-${index}`),text,`慢速听第 ${index+1} 段`,true)}</div>
      <details><summary>看双语稿</summary><p lang="en">${escape(text)}</p><p>${escape(zh)}</p></details></section>`).join('');
    const [question,options,answer]=reading?[item.question,item.choices,item.correct]:item.questions[run.index];
    return `<section class="panel lab-panel"><h2 id="lab-focus" tabindex="-1">${escape(item.title)}</h2>${body}
      ${reading&&run.lookup?wordCard(run.lookup,true):''}<section class="lab-understand"><h3>${escape(question)}</h3>
      <div class="choices">${options.map((label,index)=>control(escape(label),'comprehend',index,`choice${run.solved&&answer===index?' correct':''}`,run.solved?'disabled':'')).join('')}</div>
      ${feedback()}${run.solved?control(run.index+1===run.length?'结束本篇':'下一道理解题','next','','primary'):''}</section></section>`;
  }

  function shadow() {
    const [text,zh,tip,emoji]=sentences[run.index];
    const option=(value,label,selected)=>`<option value="${value}" ${value===selected?'selected':''}>${label}</option>`;
    return `<section class="panel lab-panel"><p class="lab-meta">第 ${run.index+1} / ${sentences.length} 句</p>
      <h2 id="lab-focus" tabindex="-1">跟上这句话的节奏</h2><div class="lab-picture-line">${art(emoji)}<div>
      <p class="lab-en" lang="en">${escape(text)}</p><p>${escape(zh)}</p></div></div><p class="lab-note">${escape(tip)}</p>
      <div class="controls" data-disable-during-take><label>语速 <select id="lab-speed">${[[0.78,'慢速'],[1,'原速'],[0.65,'更慢']].map(([value,label])=>option(value,label,run.speed||0.78)).join('')}</select></label>
      <label>重复 <select id="lab-repeat">${[1,3,5].map(value=>option(value,value+' 遍',run.repeat||1)).join('')}</select></label>
      ${control('播放／停止示范','loop','','soft')}</div>${recorder('录下我的跟读',20)}
      ${control(run.index+1===sentences.length?'跟完了，看本组结果':'跟完了，换下一句','next','','primary','data-disable-during-take')}</section>`;
  }

  function wordCard(id,lookup=false) {
    const word=vocabulary.get(id);
    const saved=store.state().saved;
    return `<article class="lab-word"><div>${art(word.emoji)}<div><strong lang="en" tabindex="-1">${escape(word.en)}</strong><p>${escape(word.zh)}</p></div></div>
      <p>${escape(word.tip||'')}</p><div class="controls">${hear(word.audio,word.en,'听单词')}
      ${lookup?control(Object.hasOwn(saved,id)?'已收藏':'加入生词本','save-word',id,'secondary',Object.hasOwn(saved,id)?'disabled':''):
        control(saved[id]===1?'改为待练':'标记熟悉','known',id)+control('移除','remove-word',id,'link')}</div></article>`;
  }

  function vocabView() {
    const saved=store.state().saved;
    const entries=Object.keys(saved).filter(id=>vocabFilter==='all'||saved[id]===Number(vocabFilter));
    return `<section class="panel lab-panel"><h2 id="lab-focus" tabindex="-1">已收藏 ${Object.keys(saved).length} 条</h2>
      <p>在课程联想卡和分级故事里加入想复习的词。</p><div class="controls">${[['all','全部'],['0','待练'],['1','熟悉']].map(([id,label])=>
        control(label,'filter',id,'secondary',`aria-pressed="${id===vocabFilter}"`)).join('')}
      ${control('导出 TSV','export','','soft',Object.keys(saved).length?'':'disabled')}</div>
      ${entries.length?entries.map(id=>wordCard(id)).join(''):'<p class="lab-note">这里会显示符合筛选条件的词。</p>'}</section>`;
  }

  function statsView() {
    const week=store.week();
    const max=Math.max(1,...week.days.map(day=>day.count));
    const kinds=Object.entries(week.totals);
    return `<section class="panel lab-panel"><h2 id="lab-focus" tabindex="-1">最近七天</h2>
      <p>已练 ${week.active} 天，目标 ${week.goal} 天。记录在专项训练里完成的练习组数。</p>
      <div class="controls" role="group" aria-label="每周练习天数目标">${[3,5,7].map(n=>control(`每周 ${n} 天`,'goal',n,'secondary',`aria-pressed="${week.goal===n}"`)).join('')}</div>
      <ul class="lab-week">${week.days.map(day=>`<li><span>${day.label}${day.today?'（今天）':''}</span>
        <meter min="0" max="${max}" value="${day.count}" aria-label="${day.label} 完成组数"></meter><strong>${day.count} 组</strong></li>`).join('')}</ul>
      ${kinds.length?`<ul class="lab-totals">${kinds.map(([id,count])=>`<li>${modes[id][0]} <strong>${count} 组</strong></li>`).join('')}</ul>`:''}</section>`;
  }

  function exportWords() {
    const saved=store.state().saved;
    const rows=Object.keys(saved).map(id=>{const word=vocabulary.get(id);return [word.en,word.zh,saved[id]?'熟悉':'待练'];});
    if(!rows.length) return;
    const cell=value=>value.replace(/[\r\n\t]/g,' ').replace(/^[=+@-]/,"'$&");
    const content='\ufeff'+[['English','中文','状态'],...rows].map(row=>row.map(cell).join('\t')).join('\n');
    const url=URL.createObjectURL(new Blob([content],{type:'text/tab-separated-values;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='soundsprout-words.tsv';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }

  function result() {
    const message=run.mode==='match'?`已配对 ${run.words.length} 组词卡。`:
      run.mode==='reply'?`已练 ${run.length} 个场景，其中 ${run.length-run.examples} 题核对通过。`:'已记下这组训练，可以换一组继续。';
    return `<section class="panel lab-panel"><h2 id="lab-focus" tabindex="-1">本组训练完成</h2><p>${message}</p>
      <div class="controls">${control('再练一组','menu','','primary')}<a class="secondary" href="#lab/stats">查看每周目标</a></div></section>`;
  }

  function refresh(selector='#lab-focus',clear=true) {
    const opened=[...document.querySelectorAll('.lab-paragraph details')].map(details=>details.open);
    if(clear) clearMedia();
    render();
    document.querySelectorAll('.lab-paragraph details').forEach((details,index)=>{details.open=Boolean(opened[index]);});
    document.querySelector(selector)?.focus();
  }

  function reset(index) {
    Object.assign(run,{index,solved:false,compared:false,draft:'',hint:false,message:'',grammarFound:false});
    if(run.mode==='sentence') {
      run.words=sentences[index][0].split(' ');
      run.order=shuffle(run.words.map((_,i)=>i));
      if(run.order.every((id,i)=>id===i)) run.order.push(run.order.shift());
      run.tokens=[];
    }
    if(run.mode==='grammar') run.order=shuffle([0,1]);
    refresh();
  }

  function start(mode,index) {
    if(mode==='match') {
      if(!matchSets[index]) return;
      const words=matchSets[index][1];
      run={mode,set:index,words:shuffle(words),chinese:shuffle(words),matched:new Set(),left:'',right:''};
      refresh();return;
    }
    const length={sentence:sentences.length,dictation:sentences.length,grammar:grammar.length,reading:1,
      podcast:podcasts[index]?.questions.length,shadow:sentences.length,reply:replies.length}[mode];
    if(!length||(mode==='reading'&&!stories[index])) return;
    run={mode,set:index,length,examples:0};
    reset(0);
  }

  function note(message) { run.message=message;refresh('#lab-feedback',false); }
  function correct() { run.solved=true;run.message='';refresh(); }
  function finish() { store.finish(run.mode);run.done=true;refresh(); }
  function advance() { if(run.index+1===run.length) finish(); else reset(run.index+1); }

  function action(mode,button) {
    const {labAction:action,value}=button.dataset;
    if(action==='start') {start(mode,Number(value));return;}
    if(action==='menu') {leave();refresh();return;}
    if(mode==='stats'&&action==='goal') {store.goal(Number(value));refresh(`[data-lab-action="goal"][data-value="${value}"]`,false);return;}
    if(mode==='vocab') {
      if(action==='export') exportWords();
      if(action==='filter') {vocabFilter=value;refresh(`[data-lab-action="filter"][data-value="${value}"]`,false);}
      if(action==='known'||action==='remove-word') {
        store.saveWord(value,action==='known'?'known':'remove');refresh();
      }
      return;
    }
    if(run?.mode!==mode||run.done) return;
    if(mode==='match'&&['left','right'].includes(action)) {match(action,value);return;}
    if(mode==='shadow') {
      run.speed=Number(document.querySelector('#lab-speed').value);
      run.repeat=Number(document.querySelector('#lab-repeat').value);
    }
    if(action==='next'&&(run.solved||mode==='shadow')) {advance();return;}
    if(action==='loop'&&mode==='shadow') {
      play(media(`sentence-${run.index}`),button,sentences[run.index][0],run.speed,run.repeat);
      return;
    }
    if(action==='lookup'&&mode==='reading') {run.lookup=value;refresh('.lab-word strong',false);return;}
    if(action==='save-word'&&mode==='reading') {store.saveWord(value,'add');notify('已加入生词本');refresh('.lab-word strong',false);return;}
    if(run.solved) return;
    const i=Number(value);
    switch(action) {
      case 'token':
        run.tokens.push(i);refresh(run.tokens.length===run.words.length?'[data-lab-action="check"]':'[data-lab-action="token"]:not(:disabled)',false);break;
      case 'remove-token': {
        const [id]=run.tokens.splice(i,1);
        refresh(`[data-lab-action="token"][data-value="${id}"]`,false);break;
      }
      case 'check':
        if(run.tokens.map(id=>run.words[id]).join(' ')===run.words.join(' ')) correct();
        else note('读一遍你拼出的句子，再调整词块位置。');
        break;
      case 'find':
        if(grammar[run.index][0].split(' ')[i]===grammar[run.index][1]) {run.grammarFound=true;run.message='找对了，下一步选正确的形式。';refresh('#lab-feedback',false);}
        else note('再想想哪些词要和主语、数量或时间搭配。');
        break;
      case 'fix': if(i===0) correct();else note('再看看主语、数量或时间需要哪一种形式。');break;
      case 'comprehend': {
        const answer=mode==='reading'?stories[run.set].correct:podcasts[run.set].questions[run.index][2];
        if(i===answer) correct();else note(mode==='reading'?'回读原文，找找哪一句能证明答案。':'回听节目，注意提到的问题细节。');
        break;
      }
      case 'hint':
        run.draft=document.querySelector('#lab-input')?.value||'';
        run.hint=!run.hint;refresh('[data-lab-action="hint"]',false);break;
      case 'example': run.compared=true;run.examples++;correct();break;
    }
  }

  function wordButton(key) {
    const id='course/'+key;
    if(!vocabulary.has(id)) return '';
    const saved=Object.hasOwn(store.state().saved,id);
    return `<button class="link" type="button" data-action="lab-collect" data-key="${escape(id)}" ${saved?'disabled':''}>${saved?'已加入生词本':'加入生词本'}</button>`;
  }

  function collect(id,button) {
    if(!vocabulary.has(id)) return;
    store.saveWord(id,'add');button.textContent='已加入生词本';button.disabled=true;notify('已加入生词本');
  }

  function leave(){run=null;}
  return {entry,view,action,submit,wordButton,collect,leave};
};
