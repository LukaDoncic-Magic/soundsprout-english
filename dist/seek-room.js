'use strict';

window.createSeekRoom = function createSeekRoom({escape, audioButton, icon, object, resource, recorder, render, clearMedia}) {
  const roomImage = 'art/seek-room.webp';
  const storageKey = 'soundsprout.zh.seek-room.v1';
  const items = [
    {word:'bag', zh:'背包', emoji:'🎒', clue:'出门时背在肩上的东西。'},
    {word:'book', zh:'书', emoji:'📖', clue:'能翻开来读的一叠纸。'},
    {word:'key', zh:'钥匙', emoji:'🔑', clue:'转一转，就能把门打开。'}
  ];
  const places = [
    {id:'under-chair', en:'under the chair', zh:'椅子下面', clue:'想象你低下头，看看椅子下面。'},
    {id:'on-bed', en:'on the bed', zh:'床上', clue:'想象你把东西放在床单上。'},
    {id:'by-window', en:'by the window', zh:'窗边', clue:'想象你走到阳光洒进来的窗边。'}
  ];
  const steps = ['听词认物', '听句找位置', '开口回答'];
  const audioPath = (id) => 'phrases/seek-room/'+id+'.flac';
  let history = {completed:0, item:-1, place:-1};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Number.isSafeInteger(saved?.completed) && saved.completed>=0 &&
        Number.isInteger(saved.item) && items[saved.item] && Number.isInteger(saved.place) && places[saved.place]) {
      history = saved;
    }
  } catch {
    // A round can still run when local storage is unavailable.
  }
  let round = null;

  function control(text, action, variant='secondary') {
    return '<button type="button" class="'+variant+'" data-seek-action="'+action+'">'+text+'</button>';
  }

  function start(challenge) {
    const previousItem = round?.item ?? history.item;
    const previousPlace = round?.place ?? history.place;
    const place = previousPlace<0 ? 0 : (previousPlace+1+Math.floor(Math.random()*2))%places.length;
    const item = (previousItem+1)%items.length;
    round = {step:0, challenge, item, place, offset:Math.floor(Math.random()*places.length),
      hint:false, miss:'', found:false, draft:'', feedback:''};
    clearMedia();
    update('#seek-task-heading');
  }

  function entry() {
    return '<a class="picture-entry seek-entry" href="#seek-room">'+
      '<img src="'+resource(roomImage)+'" alt="" width="72" height="55">'+
      '<span><strong>英语寻物闯关</strong><small>听线索，找回房间里丢失的东西。</small></span>'+
      '<span class="picture-entry-action">去闯关</span></a>';
  }

  function tokens() {
    return places.map((place,index)=>{
      const item = items[(index+round.offset)%items.length];
      const label = round.step===0 ? item.zh : place.zh;
      const active = round.step===0 || (round.step===1 && !round.found);
      const correct = round.step>=1 && round.found && round.place===index;
      if (!active && !correct) return '';
      const showItem = round.step===0 || correct;
      const body = showItem ? object(round.step===0 ? item : items[round.item]) : '<span aria-hidden="true">'+(index+1)+'</span>';
      const style = 'seek-pin '+place.id+(showItem?' seek-object':'')+(round.miss===place.id?' seek-miss':'')+(correct?' seek-found':'');
      if (!active) return '<span class="'+style+'" role="img" aria-label="'+items[round.item].zh+'在'+label+'">'+body+'</span>';
      return '<button type="button" class="'+style+'" data-seek-action="pick" data-seek-place="'+index+'" aria-label="'+label+'">'+body+'</button>';
    }).join('');
  }

  function scene() {
    const hasPins = round && round.step<steps.length;
    return '<div class="seek-scene"><img src="'+resource(roomImage)+'" width="1200" height="800" alt="一间有椅子、床和窗户的房间">'+
      (hasPins ? tokens() : '')+'</div>';
  }

  function routeBar() {
    return '<ol class="seek-steps" aria-label="关卡步骤">'+steps.map((label,index)=>
      '<li '+(round.step===index?'aria-current="step"':'')+' class="'+(round.step>index?'passed':'')+'">'+
      '<span>'+(round.step>index?icon('check'):String(index+1))+'</span>'+label+'</li>').join('')+'</ol>';
  }

  function help(english, chinese) {
    if (round.challenge) return '';
    if (!round.hint) return control('看提示','hint','link');
    return '<div class="cueBox seek-help"><b lang="en">'+escape(english)+'</b><p>'+chinese+'</p></div>';
  }

  function task(heading, instructions, content) {
    return '<section class="panel seek-task"><h2 id="seek-task-heading" tabindex="-1">'+heading+'</h2>'+
      '<p class="intro">'+instructions+'</p>'+content+'</section>';
  }

  function playbar(id, text, label) {
    return '<div class="controls seek-controls">'+audioButton(audioPath(id),label,'primary',text)+
      '<button type="button" class="secondary" data-action="audio" data-src="'+audioPath(id)+'" data-rate="0.78" data-word="'+escape(text)+'">慢速听</button></div>';
  }

  function prompt() {
    const item = items[round.item];
    const place = places[round.place];
    const listen = 'Look '+place.en+'.';
    const question = "Where's the "+item.word+'?';
    const reply = "It's "+place.en+'.';
    const feedback = '<p class="feedback '+(round.miss?'error':'')+'" role="status">'+round.feedback+'</p>';
    if (round.step===0) {
      return task('你听到了哪个单词？','听发音，再点画面里的物品。',
        '<div class="controls">'+audioButton('audio/phonics/'+item.word+'.flac','播放单词','primary',item.word)+'</div>'+
        help(item.word,item.clue)+feedback);
    }
    if (round.step===1 && !round.found) {
      return task(item.zh+'藏在哪里？','听一句线索，点画面里对应的位置。',
        playbar('look-'+place.id,listen,'听线索')+help(listen,place.clue)+feedback);
    }
    if (round.step===1) {
      return task('找到'+item.zh+'了！',place.zh+' · '+place.en,
        '<div class="controls">'+audioButton(audioPath('look-'+place.id),'再听一次','soft',listen)+
        control('去回答问题','speak','primary')+'</div>');
    }
    return task('用英语说出它的位置','先听问题，试着开口回答。可以录下来，也可以打字检查。',
      playbar('where-'+item.word,question,'听问题')+
      '<form id="seek-answer"><label for="seek-input">检查你的回答</label><div class="picture-input-row">'+
      '<input id="seek-input" class="field" type="text" lang="en" maxlength="120" required autocomplete="off" '+
      'autocapitalize="off" autocorrect="off" spellcheck="false" value="'+escape(round.draft)+'">'+
      '<button type="submit" class="secondary">检查</button></div></form>'+feedback+recorder('录下我的回答')+
      (round.hint ? '<div class="cueBox seek-help"><b lang="en">'+reply+'</b><p>它在'+place.zh+'。</p>'+
        audioButton(audioPath('answer-'+place.id),'听参考回答','soft',reply)+'</div>'+control('完成关卡','finish','primary') :
        control('对照参考回答','hint','link')));
  }

  function view() {
    const heading = '<div class="seek-heading"><span class="sub">英语寻物闯关</span><h1>找回背包</h1></div>';
    let content;
    if (!round) {
      content = task('房间里少了什么？','听单词和位置线索，找回物品，再用英语回答。',
        '<div class="controls">'+control('开始闯关','start','primary')+control('无提示挑战','challenge')+'</div>');
    } else if (round.step===steps.length) {
      content = task('找到'+items[round.item].zh+'，通关了！','已完成 '+history.completed+' 局。再来一局，物品和位置都会换。',
        '<div class="controls">'+control('再玩一局',round.challenge?'challenge':'start','primary')+'<a class="secondary" href="#home">返回首页</a></div>');
    } else {
      content = prompt();
    }
    return '<div class="seek-page">'+heading+(round?routeBar():'')+'<div class="seek-layout">'+scene()+content+'</div></div>';
  }

  function update(selector) {
    render();
    document.querySelector(selector)?.focus({preventScroll:true});
  }

  function go(step) {
    clearMedia();
    Object.assign(round,{step,hint:false,miss:'',feedback:''});
    update('#seek-task-heading');
  }

  function finish() {
    history = {completed:history.completed+1,item:round.item,place:round.place};
    try {localStorage.setItem(storageKey,JSON.stringify(history));} catch {}
    go(steps.length);
  }

  function pick(index) {
    const place = places[index];
    if (!place) return;
    const wanted = round.step===0 ? (index+round.offset)%items.length===round.item : index===round.place;
    if (!wanted) {
      round.miss = place.id;
      round.feedback = round.step===0 ? '再听一遍，想想这个词指什么。' : '这里没有。重听线索，留意它说的位置。';
      update('[data-seek-place="'+index+'"]');
    } else if (round.step===0) {
      go(1);
    } else {
      clearMedia();
      Object.assign(round,{found:true,hint:false,miss:'',feedback:''});
      update('[data-seek-action="speak"]');
    }
  }

  function action(button) {
    const {seekAction,seekPlace} = button.dataset;
    if (seekAction==='start' || seekAction==='challenge') return start(seekAction==='challenge');
    if (!round) return;
    if (seekAction==='pick' && (round.step===0 || (round.step===1 && !round.found))) pick(Number(seekPlace));
    if (seekAction==='speak' && round.step===1 && round.found) go(2);
    if (seekAction==='hint') {
      round.hint = true;
      round.draft = document.querySelector('#seek-input')?.value || '';
      update(round.step===2?'[data-seek-action="finish"]':'#seek-task-heading');
    }
    if (seekAction==='finish' && round.step===2 && round.hint) finish();
  }

  function submit(value) {
    if (round?.step!==2) return;
    const normalized = value.toLowerCase().replace(/[’']/g,'').replace(/[^a-z\s]/g,' ').trim().replace(/\s+/g,' ');
    const place = places[round.place].en;
    const item = items[round.item].word;
    const answers = [place, 'its '+place, 'it is '+place, 'the '+item+' is '+place];
    if (answers.includes(normalized)) return finish();
    round.draft = value;
    round.miss = 'answer';
    round.feedback = '再看标记的位置，试着用 It’s 加上你听到的位置。';
    update('#seek-input');
  }

  return {entry,view,action,submit};
};
