'use strict';

window.createChallengeWorkshop = function createChallengeWorkshop({escape, object, icon, audioButton, render, clearMedia, notify}) {
  const {groups,directions}=window.CHALLENGE_DATA;
  const modes=new Map(groups.flatMap(group=>group.modes.map(mode=>[mode.id,mode])));
  const key='soundsprout.zh.challenge-workshop.v1';
  const labels=['今天做了什么','当时感觉怎么样','明天有什么计划'];
  const frames=['Today I …','I felt …','Tomorrow I will …'];
  let current={done:[],entries:{},lastMix:[]};
  let run=null, activeDate='', diaryMessage='';

  function read() {
    try {
      const saved=JSON.parse(localStorage.getItem(key));
      if(!saved||typeof saved!=='object') return current;
      const done=Array.isArray(saved.done)?[...new Set(saved.done.filter(id=>modes.has(id)))]:[];
      const entries=Object.fromEntries(Object.entries(saved.entries||{}).filter(([date,lines])=>
        /^\d{4}-\d{2}-\d{2}$/.test(date)&&Array.isArray(lines)&&lines.length===3&&lines.every(line=>typeof line==='string'&&line.length<=280)));
      const lastMix=Array.isArray(saved.lastMix)?saved.lastMix.filter(id=>modes.get(id)?.items).slice(0,3):[];
      return {done,entries,lastMix};
    } catch { return current; }
  }

  function save(update) {
    current=read();
    update(current);
    try {localStorage.setItem(key,JSON.stringify(current));}
    catch {notify('浏览器暂时无法保存挑战工坊的记录。');}
  }

  function mark(id) {
    save(data=>{if(!data.done.includes(id)) data.done.push(id);});
  }

  function today() {
    const now=new Date();
    return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  }

  function button(label,action,value='',kind='secondary',attrs='') {
    return `<button type="button" class="${kind}" data-challenge-action="${action}" data-value="${escape(value)}" ${attrs}>${label}</button>`;
  }

  function art(emoji) { return object({emoji}); }
  function en(text) { return `<span lang="en">${escape(text)}</span>`; }

  function hear(clip,label='播放线索') {
    return `<div class="controls challenge-hear">${audioButton(clip.src,clip.label||label,'soft',clip.en)}
      <button class="secondary" type="button" data-action="audio" data-rate="0.78" data-src="${escape(clip.src)}" data-word="${escape(clip.en)}"
        aria-label="慢速 ${escape(clip.label||label)}">慢速</button></div>`;
  }

  function entry() {
    return `<a class="picture-entry challenge-entry" href="#challenges"><span class="challenge-entry-icon">${icon('layers-3')}</span>
      <span><strong>挑战工坊</strong><small>听音拨钟、走地图、写日记等 20 个英语小挑战</small></span><span class="picture-entry-action">选挑战</span></a>`;
  }

  function hub() {
    const done=read().done;
    return `<div class="challenge-head"><div><h1>挑战工坊</h1><p>挑一个生活任务，用刚听到或想到的英语完成它。</p></div>${art('🧩')}</div>
      ${groups.map((group,index)=>`<section class="challenge-group" data-challenge-group="${index}"><h2>${group.title}</h2>
        <div class="challenge-cards">${group.modes.map(mode=>`<a class="panel challenge-card" href="#challenges/${mode.id}">
          ${art(mode.art)}<div><strong>${mode.title}</strong><p>${mode.desc}</p></div>${done.includes(mode.id)?'<span class="challenge-done">完成</span>':''}</a>`).join('')}</div></section>`).join('')}`;
  }

  function menu(mode) {
    if(mode.id==='journal') return diary();
    const isMix=mode.id==='mix';
    return `<section class="panel challenge-panel"><h2 id="challenge-focus" tabindex="-1">${isMix?'今天抽到什么？':'准备开始'}</h2>
      <p>${isMix?'从工坊里抽三个不同玩法，每个做一题。再抽时会换一组。':`这组有 ${mode.items.length} 题。可以慢慢做，也可以看提示。`}</p>
      <div class="controls">${button(isMix?'抽三项':'开始挑战','start','','primary')}</div></section>`;
  }

  function diary() {
    const entries=read().entries;
    const date=activeDate||today();
    const values=entries[date]||['','',''];
    const recent=[...new Set([today(),...Object.keys(entries).sort().reverse().slice(0,7)])];
    return `<section class="panel challenge-panel"><h2 id="challenge-focus" tabindex="-1">${date} 的三句话</h2>
      <p>把这三句话存到当前设备，下次可以接着写。</p>
      <div class="controls challenge-diary-days">${recent.map(item=>button(item===today()?'今天':item,'day',item,'secondary',`aria-pressed="${item===date}"`)).join('')}</div>
      <form id="challenge-diary">${labels.map((label,index)=>`<label for="diary-${index}">${label} <span lang="en">${frames[index]}</span></label>
        <textarea class="field" id="diary-${index}" name="${index}" rows="2" maxlength="280" lang="en" required>${escape(values[index])}</textarea>`).join('')}
        <button class="primary">保存这三句</button></form>
      <p class="challenge-status" id="challenge-status" role="status" tabindex="-1">${escape(diaryMessage)}</p>
      <details><summary>看一份三句示范</summary><p lang="en">Today I walked to the park.<br>I felt happy.<br>Tomorrow I will take a book with me.</p></details></section>`;
  }

  function view(modeId) {
    const mode=modes.get(modeId);
    if(!mode) return `<div class="challenge-page">${hub()}</div>`;
    return `<div class="challenge-page"><a class="back" href="#challenges">返回挑战工坊</a>
      <div class="challenge-head"><div><h1>${mode.title}</h1><p>${mode.desc}</p></div>${art(mode.art)}</div>
      ${run?.mode===modeId ? (run.done?result():challenge()) : menu(mode)}</div>`;
  }

  function scene(item) {
    const table=item.table?`<div class="challenge-table"><table><thead><tr><th>餐点</th><th>价格</th><th>标注</th></tr></thead>
      <tbody>${item.table.map(row=>`<tr>${row.map(cell=>`<td lang="en">${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
    return table+(item.context?`<p class="challenge-context"${['family','order'].includes(item.type)?'':' lang="en"'}>${escape(item.context)}</p>`:'');
  }

  function hints(item) {
    if(!run.hint) return '';
    let clips=item.audio||[];
    if(item.type==='schedule') clips=item.events.map(event=>event[2]);
    if(item.type==='map') clips=[directions[item.steps[run.step]][4]];
    const lines=item.type==='recall'&&run.cover>0?'':clips.map(clip=>`<p>${en(clip.en)}${clip.zh?`<br>${escape(clip.zh)}`:''}</p>`).join('');
    return `<aside class="challenge-hint">${lines}<p>${escape(item.tip)}</p></aside>`;
  }

  function answer(item) {
    let text='';
    switch(item.type) {
      case 'choice':text=item.options[item.answer];break;
      case 'input':case 'recall':text=item.fields.map(field=>field.answers[0]).join(' · ');break;
      case 'beats':text=`${item.answer} 个音节`;break;
      case 'clock':text=`${item.answer[0]}:${String(item.answer[1]).padStart(2,'0')}`;break;
      case 'cash':text=`$${item.answer}`;break;
      case 'family': text=item.prefix+item.root+item.suffix;break;
      case 'schedule':text=item.events.map(([title,time])=>`${time} ${title}`).join(' · ');break;
      case 'map':text=`抵达${item.places[run.location]?.[0]||'目的地'}`;break;
    }
    const dialogue=item.type==='order'?`<ol class="challenge-turns">${item.turns.map(([who,line])=>`<li>${escape(who)} ${en(line)}</li>`).join('')}</ol>`:'';
    return `<h2 id="challenge-focus" tabindex="-1">做对了</h2>${text?`<p class="challenge-answer">${escape(text)}</p>`:''}${dialogue}
      <p class="challenge-hint">${escape(item.tip)}</p><div class="controls">${button(run.index+1===run.items.length?'查看结果':'下一题','next','','primary')}</div>`;
  }

  function fields(item) {
    return `<form id="challenge-form">${item.fields.map((field,index)=>`<label for="challenge-input-${index}">${escape(field.label)}</label>
      <input class="field" id="challenge-input-${index}" name="${index}" type="text" lang="en" required maxlength="180" autocomplete="off"
        autocapitalize="off" spellcheck="false" value="${escape(run.values[index]||'')}">`).join('')}<button class="primary">核对</button></form>`;
  }

  function clockFace() {
    const {hour,minute}=run;
    const display=`${hour}:${String(minute).padStart(2,'0')}`;
    return `<div class="challenge-clock" aria-hidden="true"><b class="top">12</b><b class="right">3</b><b class="bottom">6</b><b class="left">9</b>
      <div class="challenge-hour" style="--angle:${hour*30+minute/2}deg"></div>
      <div class="challenge-minute" style="--angle:${minute*6}deg"></div><div class="challenge-clock-center"></div></div>
      <p class="challenge-display" role="status">${display}</p><div class="controls">
      ${button('小时前一格','hour',-1)}${button('小时后一格','hour',1)}${button('分钟 −5','minute',-5)}${button('分钟 +5','minute',5)}</div>`;
  }

  function mapView(item) {
    const place=item.places[run.location]?.[0];
    return `<p>路线 ${run.step+1} / ${item.steps.length}</p>${hear(directions[item.steps[run.step]][4],'听方向')}
      <ol class="challenge-map" aria-label="四行四列地图">${Array.from({length:16},(_,index)=>{
        const here=index===run.location;
        const point=item.places[index];
        return `<li ${here?'aria-current="location"':''}>${here?'<strong>你</strong>':''}${point?art(point[1])+`<span>${escape(point[0])}</span>`:''}</li>`;
      }).join('')}</ol><p>当前位置第 ${Math.floor(run.location/4)+1} 行、第 ${run.location%4+1} 列${place?` · ${place}`:''}</p>
      <div class="controls">${Object.entries(directions).map(([id,part])=>button(`${part[1]} ${en(id)}`,'move',id)).join('')}</div>`;
  }

  function scheduleView(item) {
    return `<form id="challenge-form">${item.events.map(([name,,clip],index)=>`<div class="challenge-event">
      <label for="challenge-time-${index}">${escape(name)}</label>${hear(clip,`听${name}的时间`)}<select name="${index}" id="challenge-time-${index}" required>
      <option value="">选时间</option>${item.times.map(time=>`<option value="${time}" ${run.values[index]===time?'selected':''}>${time}</option>`).join('')}</select></div>`).join('')}
      <button class="primary">核对日程</button></form>`;
  }

  function arrange(item) {
    const card=(id,action,value,disabled='')=>button(`${escape(item.turns[id][0])} ${en(item.turns[id][1])}`,action,value,'secondary',disabled);
    return `<div class="challenge-arrange" role="group" aria-label="已排好的对话">${run.picked.length?run.picked.map((id,index)=>card(id,'unpick',index)).join(''):'<p>按顺序选下面的卡片</p>'}</div>
      <div class="challenge-arrange" role="group" aria-label="待选卡片">${run.order.map(id=>card(id,'pick',id,run.picked.includes(id)?'disabled':'')).join('')}</div>`;
  }

  function builder(item) {
    const selector=(label,action,options)=>`<fieldset><legend>${label}</legend><div class="controls">${options.map(value=>
      button(value?en(value):'空',action,value,'secondary',`aria-pressed="${run[action]===value}"`)).join('')}</div></fieldset>`;
    return `${selector('前缀','prefix',['','un','re'])}<p class="challenge-answer" lang="en">${run.prefix}<strong>${item.root}</strong>${run.suffix}</p>
      ${selector('后缀','suffix',['','ful','ly','less'])}`;
  }

  function recallView(item) {
    const text=item.audio[0].en.split(' ');
    const covered=text.map((word,index)=>run.cover===2||run.cover===1&&item.hidden.includes(index)?'____':word).join(' ');
    return `<p class="challenge-answer" lang="en">${escape(covered)}</p><p>${escape(item.audio[0].zh)}</p>
      <div class="controls">${run.cover<2?button(run.cover===0?'遮住关键词':'遮住整句','cover',run.cover+1,'primary'):''}
      ${run.cover?button('重新看字幕','cover',0,'link'):''}</div>${run.cover===2?fields(item):''}`;
  }

  function taskBody(item) {
    const check=(label='核对')=>button(label,'check','','primary');
    switch(item.type) {
      case 'choice': return `<div class="choices">${item.options.map((label,index)=>button(
        item.english?en(label):escape(label),'choose',index,'choice',item.english&&currentItem().mode==='stress'?`aria-label="第 ${index+1} 拍 ${escape(label)}"`:'')).join('')}</div>`;
      case 'input': return fields(item);
      case 'recall': return recallView(item);
      case 'beats': return `<p class="challenge-display" role="status">${run.beats} 拍</p><div class="controls">
        ${button('拍一下','beat','','secondary',run.beats===6?'disabled':'')}${button('撤回一拍','unbeat','','secondary',run.beats?'':'disabled')}${check()}</div>`;
      case 'clock':return clockFace()+check('核对钟面');
      case 'cash':return `<p class="challenge-display" role="status">托盘 $${run.coins.reduce((sum,n)=>sum+n,0)}</p><p>${run.coins.map(n=>'$'+n).join(' + ')||'请选择面额'}</p>
        <div class="controls">${[1,2,5].map(n=>button('$'+n,'coin',n,'secondary',run.coins.length>=12?'disabled':'')).join('')}
        ${button('撤回一枚','uncoin','','link',run.coins.length?'':'disabled')}${check('核对找零')}</div>`;
      case 'schedule':return scheduleView(item);
      case 'map':return mapView(item);
      case 'order':return arrange(item)+check('核对顺序');
      case 'family':return builder(item)+check('核对新词');
    }
  }

  function currentItem() { return run.items[run.index]; }

  function challenge() {
    const {mode,item}=currentItem();
    const howFar=`${modes.get(mode).title} · ${run.index+1} / ${run.items.length}`;
    const clips=item.type==='recall'&&run.cover===2?'':(item.audio||[]).map(clip=>hear(clip)).join('');
    return `<section class="panel challenge-panel"><p class="challenge-meta">${howFar}</p>${run.solved?answer(item):
      `<h2 id="challenge-focus" tabindex="-1">${escape(item.prompt)}</h2>${scene(item)}
      <div class="challenge-clips">${clips}</div>${taskBody(item)}
      <p id="challenge-status" class="challenge-status" tabindex="-1" role="status">${escape(run.message)}</p>
      ${button(run.hint?'收起提示':'看中文或提示','hint','','link',`aria-expanded="${run.hint}"`)}${hints(item)}`}</section>`;
  }

  function result() {
    return `<section class="panel challenge-panel"><h2 id="challenge-focus" tabindex="-1">挑战完成</h2>
      <p>完成 ${run.items.length} 题。${run.mode==='mix'?'这组包含 '+run.items.map(item=>modes.get(item.mode).title).join('、')+'。':''}</p>
      <div class="controls">${button(run.mode==='mix'?'再抽一组':'再玩一组','start','','primary')}<a class="secondary" href="#challenges">换个挑战</a></div></section>`;
  }

  function shuffle(values) {
    const out=[...values];
    for(let i=out.length-1;i>0;i--){const index=Math.floor(Math.random()*(i+1));[out[i],out[index]]=[out[index],out[i]];}
    return out;
  }

  function refresh(selector='#challenge-focus',clear=false) {
    if(clear) clearMedia();
    render();
    document.querySelector(selector)?.focus();
  }

  function setup(index) {
    const {item}=run.items[index];
    Object.assign(run,{index,solved:false,message:'',hint:false,values:{},coins:[],beats:0,hour:12,minute:0,step:0,location:item.start,
      picked:[],cover:0,prefix:'',suffix:'',order:item.type==='order'?shuffle(item.turns.map((_,i)=>i)):[]});
    if(run.order.length&&run.order.every((id,i)=>id===i)) run.order.push(run.order.shift());
    refresh('#challenge-focus',true);
  }

  function start(mode) {
    const selected=modes.get(mode);
    if(mode==='mix') {
      const eligible=[...modes.values()].filter(mode=>mode.items);
      const candidates=shuffle(eligible);
      const sample=candidates.slice(0,3);
      const last=read().lastMix;
      if(sample.every(mode=>last.includes(mode.id))) sample[2]=candidates[3];
      const items=sample.map(mode=>({mode:mode.id,item:mode.items[Math.floor(Math.random()*mode.items.length)]}));
      save(data=>{data.lastMix=sample.map(mode=>mode.id);});
      run={mode,items};
    } else {
      if(!selected?.items) return;
      run={mode,items:selected.items.map(item=>({mode,item}))};
    }
    setup(0);
  }

  function solved() {
    run.solved=true;
    refresh('#challenge-focus',true);
  }

  function message(text) {
    run.message=text;
    refresh('#challenge-status');
  }

  function check(item,value) {
    let valid=false;
    switch(item.type) {
      case 'choice': valid=Number(value)===item.answer;break;
      case 'beats': valid=run.beats===item.answer;break;
      case 'clock': valid=run.hour===item.answer[0]&&run.minute===item.answer[1];break;
      case 'cash':valid=run.coins.reduce((sum,n)=>sum+n,0)===item.answer;break;
      case 'family':valid=run.prefix===item.prefix&&run.suffix===item.suffix;break;
      case 'order':valid=run.picked.length===item.turns.length&&run.picked.every((id,index)=>id===index);break;
    }
    if(valid) solved();
    else message(item.type==='order'?'想一想哪句先开口，哪句是在回答。可以移回已排的卡片。':'这次没有对上。可以再听、改一改，或打开提示。');
  }

  function move(item,value) {
    if(value!==item.steps[run.step]) {message('这一步方向选错了。再听一次，位置保持在这一格。');return;}
    run.location+=directions[value][0];
    run.step++;
    if(run.step===item.steps.length) solved();
    else {run.hint=false;run.message='走对了一格。继续听下一步。';refresh('#challenge-focus',true);}
  }

  function capture() {
    const form=document.querySelector('#challenge-form');
    if(form) run.values=Object.fromEntries(new FormData(form));
  }

  function compare(text,code) {
    const clean=String(text??'').normalize('NFKC').toLowerCase();
    return code?clean.replace(/[\s-]/g,''):clean.replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  }

  function submit(mode,form) {
    const values=Object.fromEntries(new FormData(form));
    if(mode==='journal') {
      const lines=labels.map((_,i)=>(values[i]||'').trim().slice(0,280));
      if(!lines.every(line=>/[A-Za-z]/.test(line))) {diaryMessage='每一行先写一点英语，再保存。';render();
        lines.forEach((line,index)=>{document.querySelector(`#diary-${index}`).value=line;});
        document.querySelector('#challenge-status')?.focus();return;}
      save(data=>{data.entries[activeDate||today()]=lines;if(!data.done.includes('journal'))data.done.push('journal');});
      diaryMessage='三句话已经保存。';refresh('#challenge-status');return;
    }
    if(run?.mode!==mode||run.solved||run.done) return;
    const {item}=currentItem();
    run.values=values;
    if(item.type==='schedule') {
      if(item.events.every((event,index)=>event[1]===values[index])) solved();
      else message('还有安排没放对。可以只重听那条语音。');
      return;
    }
    if(item.type!=='input'&&(item.type!=='recall'||run.cover!==2)) return;
    const misses=item.fields.filter((field,index)=>!field.answers.some(answer=>compare(answer,field.code)===compare(values[index],field.code)));
    if(misses.length) message('再核对「'+misses.map(field=>field.label).join('、')+'」。');
    else solved();
  }

  function action(mode,control) {
    const {challengeAction:name,value}=control.dataset;
    if(name==='start') {start(mode);return;}
    if(mode==='journal'&&name==='day') {activeDate=value;diaryMessage='';refresh();return;}
    if(run?.mode!==mode||run.done) return;
    if(name==='next'&&run.solved) {
      if(run.index+1<run.items.length) setup(run.index+1);
      else {mark(mode);run.done=true;refresh('#challenge-focus',true);}
      return;
    }
    if(run.solved) return;
    const {item}=currentItem();
    if(name==='choose'||name==='check') {check(item,value);return;}
    if(name==='move') {move(item,value);return;}
    const n=Number(value);
    switch(name) {
      case 'hint':capture();run.hint=!run.hint;break;
      case 'cover':capture();run.cover=n;run.message='';break;
      case 'beat':run.beats=Math.min(run.beats+1,6);break;
      case 'unbeat':run.beats=Math.max(0,run.beats-1);break;
      case 'hour':run.hour=(run.hour+n+11)%12+1;break;
      case 'minute':run.minute=(run.minute+n+60)%60;break;
      case 'coin':run.coins.push(n);break;
      case 'uncoin':run.coins.pop();break;
      case 'pick':run.picked.push(n);break;
      case 'unpick':run.picked.splice(n,1);break;
      case 'prefix':case 'suffix':run[name]=value;break;
      default:return;
    }
    const focus=name==='cover'&&run.cover===2?'#challenge-input-0':`[data-challenge-action="${name}"][data-value="${value}"]:not(:disabled)`;
    refresh(focus);
  }

  function leave(){run=null;activeDate='';diaryMessage='';}
  return {entry,view,action,submit,leave};
};
