'use strict';

window.createActionIsland = function createActionIsland({escape, icon, object, render, speak, stopAudio, onMiss}) {
  const games = {
    maze: {title:'小羊指令迷宫', emoji:'🐑', desc:'听懂 Go forward、Turn left、Turn right，用英语指挥小羊找钥匙。', levels:[
      {id:'harbor',name:'码头寻钥匙',size:4,start:[0,3],dir:0,key:[0,1],goal:[3,1],walls:[[1,3],[1,2],[2,2]]},
      {id:'garden',name:'花园小门',size:4,start:[3,3],dir:0,key:[3,1],goal:[0,1],walls:[[2,3],[2,2],[1,2]]}
    ]},
    mystery: {title:'英语线索侦探', emoji:'🕵️', desc:'听两条英文线索，从画面里找出答案。', levels:[
      {id:'farm',name:'农场里的朋友',clues:['I live on a farm.','I have soft wool.'],answer:'sheep',choices:['sheep','ship','goat']},
      {id:'kitchen',name:'厨房里的东西',clues:['You can drink from me.','I am in the kitchen.'],answer:'cup',choices:['cup','key','pen']}
    ]},
    chain: {title:'单词接龙列车', emoji:'🚂', desc:'沿着单词最后一个字母接新词，把列车一节节开起来。', levels:[
      {id:'garden',name:'花园列车',words:['cat','tea','afternoon','name','excuse']},
      {id:'picnic',name:'野餐列车',words:['pen','net','tea','afternoon','name']}
    ]},
    echo: {title:'听音记忆回声', emoji:'🔊', desc:'先听一串英语单词，再按听到的顺序点图复现。', levels:[
      {id:'harbor',name:'码头回声',words:['sheep','key','ship','fish']},
      {id:'picnic',name:'野餐回声',words:['cup','pen','tea','book']}
    ]},
    room: {title:'英语房间魔法', emoji:'🏡', desc:'排好英文指令，让房间里的物品跟着变化。', levels:[
      {id:'morning',name:'早晨房间',orders:[['Turn','on','the','lamp'],['Open','the','window'],['Put','the','book','on','the','desk']],pool:['Turn','on','the','lamp','Open','window','Put','the','book','on','desk'],emoji:['💡','🪟','📖']},
      {id:'bedtime',name:'睡前房间',orders:[['Close','the','window'],['Turn','off','the','lamp'],['Put','the','book','on','the','bed']],pool:['Close','the','window','Turn','off','lamp','Put','the','book','on','bed'],emoji:['🪟','💡','📖']}
    ]},
    story: {title:'英语互动小故事', emoji:'📖', desc:'选一句英文回应，看看故事会走向哪个结局。', levels:[
      {id:'wallet',name:'咖啡店失物招领',opening:{scene:'你在咖啡店发现一只钱包。失主着急地说：',line:'I lost my wallet.',hint:'我把钱包弄丢了。',choices:[
        {en:'Is this yours?',zh:'这是你的吗？',branch:'help'},
        {en:'I am busy.',zh:'我很忙。',branch:'busy'}
      ]},branches:{
        help:{scene:'对方松了口气，说：',line:'Yes, thank you!',hint:'是的，谢谢你！',choices:[
          {en:'Here you are.',zh:'给你。',ending:'失主拿回钱包，笑着向你道谢。',endingEn:'You helped someone today.'},
          {en:'You are welcome.',zh:'不客气。',ending:'你们一起把钱包交给了店员。',endingEn:'The wallet is safe.'}
        ]},
        busy:{scene:'店员看到钱包，问你：',line:'Can you help?',hint:'你能帮忙吗？',choices:[
          {en:'Let us ask the staff.',zh:'我们问问店员吧。',ending:'店员找到失主，钱包平安回家。',endingEn:'The owner found the wallet.'},
          {en:'I can help now.',zh:'我现在可以帮忙。',ending:'你决定停下来帮忙，失主很感激。',endingEn:'You chose to help.'}
        ]}
      }},
      {id:'station',name:'车站问路',opening:{scene:'你在车站看地图。一位旅客问：',line:'Can you help me?',hint:'你能帮帮我吗？',choices:[
        {en:'I need platform two.',zh:'我需要找二号站台。',branch:'ask'},
        {en:'Yes, let us look.',zh:'好，我们一起找。',branch:'together'}
      ]},branches:{
        ask:{scene:'旅客指着地图，说：',line:'Platform two is over there.',hint:'二号站台在那边。',choices:[
          {en:'Thank you for your help.',zh:'谢谢你的帮助。',ending:'你们确认了方向，一起走向二号站台。',endingEn:'You found platform two.'},
          {en:'Is it near the stairs?',zh:'它在楼梯附近吗？',ending:'你们核对了地标，顺利找到站台。',endingEn:'You found the right platform.'}
        ]},
        together:{scene:'地图上有几个站台。旅客问：',line:'Which platform do we need?',hint:'我们需要哪个站台？',choices:[
          {en:'We need platform two.',zh:'我们要去二号站台。',ending:'旅客跟你一起找到了二号站台。',endingEn:'You went to platform two together.'},
          {en:'Let us ask the staff.',zh:'我们问问工作人员吧。',ending:'工作人员告诉你们正确的方向。',endingEn:'The staff showed you the way.'}
        ]}
      }}
    ]},
    custom: {title:'自制英语关卡', emoji:'✍️', desc:'写一句你想练的英文，生成可分享的组句关卡。', levels:[]}
  };
  const words = {
    sheep:{en:'sheep',zh:'绵羊',emoji:'🐑'}, ship:{en:'ship',zh:'轮船',emoji:'🚢'},
    goat:{en:'goat',zh:'山羊',emoji:'🐐'}, cup:{en:'cup',zh:'杯子',emoji:'🥤'},
    key:{en:'key',zh:'钥匙',emoji:'🔑'}, pen:{en:'pen',zh:'钢笔',emoji:'🖊️'},
    fish:{en:'fish',zh:'鱼',emoji:'🐟'}, book:{en:'book',zh:'书',emoji:'📖'},
    cat:{en:'cat',zh:'猫',emoji:'🐈'}, tea:{en:'tea',zh:'茶',emoji:'🍵'},
    apple:{en:'apple',zh:'苹果',emoji:'🍎'}, egg:{en:'egg',zh:'鸡蛋',emoji:'🥚'},
    net:{en:'net',zh:'网',emoji:'🥅'}, afternoon:{en:'afternoon',zh:'下午',emoji:'🌤️'},
    name:{en:'name',zh:'名字',emoji:'🏷️'}, excuse:{en:'excuse',zh:'打扰一下',emoji:'🗣️'}
  };
  const directions = [[0,-1],[1,0],[0,1],[-1,0]];
  const customKey='soundsprout.action-island.custom.v1';
  let customLevels=[];
  try { const saved=JSON.parse(localStorage.getItem(customKey)||'[]'); if(Array.isArray(saved)) customLevels=saved.map(item=>cleanCustom(item)).filter(Boolean); } catch {}
  let game = null, timer = 0, hubMessage='';

  function cleanCustom(value) {
    if (!value || typeof value!=='object') return null;
    const title=String(value.title||'').trim().slice(0,32), hint=String(value.hint||'').trim().slice(0,100);
    const phrase=String(value.phrase||'').trim().replace(/[.!?]+$/,'');
    const tokens=phrase.split(/\s+/).filter(Boolean);
    if(!title||!hint||tokens.length<2||tokens.length>12||!tokens.every(word=>/^[A-Za-z]+(?:['-][A-Za-z]+)*$/.test(word))) return null;
    return {id:String(value.id||'').slice(0,32),title,hint,phrase,tokens};
  }
  function saveCustomLevels() { try { localStorage.setItem(customKey,JSON.stringify(customLevels)); return true; } catch { hubMessage='本机存储不可用，这次编辑的关卡未能保存。'; return false; } }
  function localDate() { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function safeDate(value) { if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return localDate();const d=new Date(value+'T00:00:00');return !Number.isNaN(d.getTime())&&d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')===value?value:localDate(); }
  function sharedLevel(level) { return 'https://lukadoncic-magic.github.io/soundsprout-english/index.html#action-island/custom/'+encodeURIComponent(JSON.stringify({title:level.title,hint:level.hint,phrase:level.phrase})); }
  function levelFromRef(ref) {
    const local=customLevels.find(item=>item.id===ref);
    if(local) return cleanCustom(local);
    try { return cleanCustom(JSON.parse(decodeURIComponent(ref))); } catch { return null; }
  }
  function startCustom(level, ref) {
    if(!level) return;
    stopAudio();
    const pool=level.tokens.slice().reverse();
    game={mode:'custom',level:{id:'custom',name:level.title,hint:level.hint,orders:[level.tokens],pool,emoji:['🧩']},index:0,
      phase:'play',step:0,chosen:[],customRef:ref,feedback:'',x:0,y:0,dir:0,hasKey:false,chain:0,echoAt:0};
  }
  function seededDaily(day) {
    const ids=Object.keys(words); let seed=Array.from(day).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,17); const chosen=[];
    while(chosen.length<5) { seed=(seed*1664525+1013904223)>>>0; const word=ids[seed%ids.length]; if(!chosen.includes(word)) chosen.push(word); }
    return chosen.map((answer,index)=>{
      const others=ids.filter(id=>id!==answer); seed=(seed*1664525+1013904223)>>>0; const distractors=[];
      while(distractors.length<2) { seed=(seed*1664525+1013904223)>>>0; const item=others[seed%others.length]; if(!distractors.includes(item)) distractors.push(item); }
      return {answer,choices:[answer,...distractors].sort((a,b)=>((ids.indexOf(a)+seed+index)%ids.length)-((ids.indexOf(b)+seed+index)%ids.length))};
    });
  }
  function startDaily(day) {
    stopAudio();
    game={mode:'daily',day,questions:seededDaily(day),step:0,score:0,misses:0,startedAt:Date.now(),answered:false,correct:false,phase:'play',feedback:'',shareMessage:''};
  }
  async function shareText(title,text) {
    try {
      if(navigator.share) { await navigator.share({title,text}); return '已打开分享面板。'; }
      if(navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return '分享内容已复制，可以发给朋友。'; }
      window.prompt('复制下面的分享内容',text); return '可以复制弹出的分享内容发给朋友。';
    } catch (error) { if(error?.name==='AbortError')return '分享已取消。';try{window.prompt('复制下面的分享内容',text);return '可以复制弹出的分享内容发给朋友。';}catch{return '分享暂时不可用，请稍后再试。';} }
  }

  function btn(label, action, cls, data) {
    return '<button type="button" class="' + (cls || 'secondary') + '" data-island-action="' + action + '" ' + (data || '') + '>' + label + '</button>';
  }
  function entry() {
    return '<a class="picture-entry game-entry" href="#action-island"><span class="game-entry-icon">🏝️</span><span><strong>英语动作岛</strong><small>互动故事、好友挑战和自制关卡</small></span><span class="picture-entry-action">去闯关</span></a>';
  }
  function hub() {
    const cards=Object.entries(games).filter(([id])=>id!=='custom').map(([id,item])=>'<article class="panel island-card"><div class="island-card-emoji" aria-hidden="true">'+item.emoji+'</div><h2>'+item.title+'</h2><p>'+item.desc+'</p><a class="primary" href="#action-island/'+id+'/1">开始玩</a><small>'+item.levels.length+' 个关卡 · 约 1 分钟一局</small></article>').join('');
    const saved=customLevels.length?'<div class="island-custom-list"><h3>我的关卡</h3>'+customLevels.map(level=>'<article class="island-custom-row"><div><strong>'+escape(level.title)+'</strong><small>'+escape(level.phrase)+'</small></div><a class="secondary" href="#action-island/custom/'+escape(level.id)+'">开始</a>'+btn('分享','custom-share','soft','data-custom-id="'+escape(level.id)+'"')+btn('删除','custom-delete','soft','data-custom-id="'+escape(level.id)+'"')+'</article>').join('')+'</div>':'';
    return '<section class="island-page"><div class="island-title"><div><span class="island-kicker">PLAY · LISTEN · REMEMBER</span><h1>英语动作岛</h1><p class="intro">把英语放进小任务里：听一听、想一想、动手完成。</p></div><span class="island-hero" aria-hidden="true">🏝️</span></div><div class="island-cards">'+cards+'</div>'+
      '<article class="panel island-social-card"><div class="island-card-emoji" aria-hidden="true">🏁</div><div><h2>好友每日挑战</h2><p>今天的五道听音题每天固定。把同一挑战发给朋友，比比谁答得又快又准。</p><a class="primary" href="#action-island/daily/'+localDate()+'">开始今日挑战</a></div></article>'+
      '<article class="panel island-maker"><div class="island-maker-heading"><span class="island-card-emoji" aria-hidden="true">✍️</span><div><h2>自己做一个英语关卡</h2><p>写一个情境和英文句子，生成可保存、可分享的组句挑战。</p></div></div><div class="island-maker-fields"><label>关卡名称<input id="island-custom-title" class="field" maxlength="32" placeholder="例如：请朋友关窗"></label><label>中文提示<input id="island-custom-hint" class="field" maxlength="100" placeholder="例如：请朋友把窗户关上"></label><label>英文句子<input id="island-custom-phrase" class="field" maxlength="120" lang="en" placeholder="例如：Please close the window." autocomplete="off" autocapitalize="off" spellcheck="false"></label></div><p class="island-maker-help">支持 2–12 个英文单词，可用撇号或连字符。保存后能在本机继续玩，也能分享给朋友。</p>'+btn('生成关卡','custom-save','primary')+'<p class="island-feedback" role="status">'+escape(hubMessage)+'</p>'+saved+'</article>'+
      '<p class="island-footnote">答错也可以重试。听示范、看中文提示，再自己完成一次。</p></section>';
  }
  function miss(word) { return onMiss?.(word) ? ' 已加入今日复练。' : ''; }
  function start(mode, index) {
    const level = games[mode]?.levels[index];
    if (!level) return;
    stopAudio();
    clearTimeout(timer);
    game = {mode, level, index, x:level.start?.[0] || 0, y:level.start?.[1] || 0, dir:level.dir || 0,
      hasKey:false, step:0, chain:0, echoAt:0, storyStep:0, storyBranch:'', feedback:'', phase:'play', chosen:[]};
  }
  function heading(g) {
    return '<div class="island-heading"><div><a class="link" href="#action-island">← 返回动作岛</a><h1>' + games[g.mode].title + '</h1><p class="intro">' +
      escape(g.level.name) + ' · 第 ' + (g.index + 1) + ' 关 / ' + (g.mode==='custom'?1:games[g.mode].levels.length) + '</p></div><span class="island-level-emoji" aria-hidden="true">' + games[g.mode].emoji + '</span></div>';
  }
  function result(g, title, detail) {
    const next = g.mode!=='custom' && g.index + 1 < games[g.mode].levels.length;
    const importCustom=g.mode==='custom'&&!customLevels.some(item=>item.title===g.level.name&&item.phrase===g.level.orders[0].join(' '));
    return '<div class="panel island-stage island-result"><span class="island-win" aria-hidden="true">🌟</span><h2>' + title + '</h2><p>' + detail + '</p><div class="island-actions">' +
      (next ? btn('下一关', 'next', 'primary') : '<a class="primary" href="#action-island">回动作岛</a>') +
      (importCustom?btn('保存到我的关卡','custom-import','secondary'):'') + btn('再玩一次', 'retry', 'secondary') + '</div></div>';
  }
  function maze(g) {
    if (g.phase === 'won') return result(g, '小羊找到宝藏啦！', '你听懂了方向指令：Go forward · Turn left · Turn right。');
    const {size,start,key,goal,walls} = g.level;
    const tiles = [];
    for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
      const wall = walls.some(p=>p[0]===x&&p[1]===y), here=g.x===x&&g.y===y;
      const mark = here ? '<span class="island-sheep" style="transform:rotate(' + (g.dir*90) + 'deg)" aria-label="小羊">🐑</span>' :
        key[0]===x&&key[1]===y&&!g.hasKey ? '🔑' : goal[0]===x&&goal[1]===y ? '🚪' : wall ? '🌳' : '';
      tiles.push('<div class="island-tile ' + (wall?'island-wall':'') + (here?' island-here':'') + '" aria-label="' +
        (here?'小羊':key[0]===x&&key[1]===y&&!g.hasKey?'钥匙':goal[0]===x&&goal[1]===y?'出口':wall?'树':'空地') + '">' + mark + '</div>');
    }
    const commands=[['forward','Go forward'],['left','Turn left'],['right','Turn right']];
    return '<div class="panel island-stage"><p class="island-instruction">🗺️ 把小羊带到钥匙，再走到出口。点击英文指令，小羊会照着做。</p><div class="island-maze" style="--maze-size:' + size + '" role="img" aria-label="小羊迷宫">' + tiles.join('') + '</div><p class="island-key-status">' + (g.hasKey?'🔑 已拿到钥匙':'目标：🔑 钥匙 → 🚪 出口') + '</p><div class="island-actions">' +
      commands.map(([id,label])=>btn(label,'move','secondary','data-move="' + id + '"')).join('') +
      btn('听方向示范','say','soft','data-say="Go forward. Turn left. Turn right."') + '</div><p class="island-feedback" role="status">' + escape(g.feedback) + '</p></div>';
  }
  function mystery(g) {
    if (g.phase === 'won') return result(g, '线索拼起来，答案就出现了！', words[g.level.answer].en + ' = ' + words[g.level.answer].zh + '。');
    return '<div class="panel island-stage"><p class="island-instruction">听线索，想想它描述的是谁或什么。</p><div class="island-clues">' +
      g.level.clues.map((line,i)=>'<div><span>线索 ' + (i+1) + '</span><strong lang="en">' + escape(line) + '</strong>' +
        btn('🔊 听这句','say','soft','data-say="' + escape(line) + '"') + '</div>').join('') +
      '</div><details class="island-hint"><summary>看中文提示</summary><p>' + (g.level.answer==='sheep'?'我住在农场，会咩咩叫。':g.level.answer==='cup'?'我在厨房里，可以用来喝东西。':'') + '</p></details><p class="island-question">Who am I? / What am I?</p><div class="island-choice-grid">' +
      g.level.choices.map(id=>btn('<span class="island-choice-emoji">' + words[id].emoji + '</span><span>' + words[id].en + '</span><small>' + words[id].zh + '</small>','guess','island-choice','data-word="' + id + '"')).join('') +
      '</div><p class="island-feedback" role="status">' + escape(g.feedback) + '</p></div>';
  }
  function chain(g) {
    if (g.phase === 'won') return result(g, '列车到站！', '你接出了 ' + g.level.words.join(' → ') + '，每个新词都从上个词的尾字母出发。');
    const wordsForLevel=g.level.words, expected=wordsForLevel[g.chain+1], seed=wordsForLevel[g.chain];
    const distractors=Object.keys(words).filter(id=>id!==expected&&id[0]!==seed.slice(-1)).slice(0,2);
    const choices=[expected,...distractors].sort();
    return '<div class="panel island-stage"><p class="island-instruction">新车厢要以 <strong>' + escape(seed.slice(-1).toUpperCase()) + '</strong> 开头。找一个从这个字母开始的词，接上列车。</p><div class="island-train">' +
      wordsForLevel.slice(0,g.chain+1).map(id=>'<span>' + words[id].emoji + '<small lang="en">' + id + '</small></span>').join('<b aria-hidden="true">→</b>') + '</div><div class="island-choice-grid">' +
      choices.map(id=>btn('<span class="island-choice-emoji">' + words[id].emoji + '</span><span>' + words[id].en + '</span><small>' + words[id].zh + '</small>','chain-pick','island-choice','data-word="' + id + '"')).join('') +
      '</div><p class="island-feedback" role="status">' + escape(g.feedback) + '</p></div>';
  }
  function echo(g) {
    if (g.phase === 'won') return result(g, '回声记住啦！', '你按顺序找回了 ' + g.level.words.slice(0,4).join('、') + '。');
    const length=g.echoAt+2, sequence=g.level.words.slice(0,length);
    const options=Object.keys(words).filter(id=>sequence.includes(id)||['cup','key','pen','cat','tea'].includes(id)).slice(0,6);
    return '<div class="panel island-stage"><p class="island-instruction">先听完，再按同样的顺序点出听到的单词。每过一轮，序列会变长。</p><div class="island-actions">' +
      btn('▶ 播放单词序列','echo-play','primary') + '<span class="island-round">第 ' + (g.echoAt+1) + ' / 3 轮</span></div><div class="island-choice-grid island-echo-choices">' +
      options.map(id=>btn('<span class="island-choice-emoji">' + words[id].emoji + '</span><span>' + words[id].en + '</span><small>' + words[id].zh + '</small>','echo-pick','island-choice','data-word="' + id + '"')).join('') +
      '</div><p class="island-feedback" role="status">' + escape(g.feedback || (g.chosen.length?'已记住 ' + g.chosen.length + ' 个，再继续。':'')) + '</p></div>';
  }
  function room(g) {
    if (g.phase === 'won') return result(g, g.mode==='custom'?'自制关卡完成！':'房间变好了！', g.mode==='custom'?escape(g.level.orders[0].join(' '))+'<br>'+escape(g.level.hint):'你用英文完成了 ' + g.level.orders.length + ' 条生活指令。');
    const target=g.level.orders[g.step], phrase=g.chosen.map(i=>g.level.pool[i]);
    return '<div class="panel island-stage"><p class="island-instruction">把下面的词按顺序排好，念一遍英文指令，看看房间有什么变化。</p><div class="island-room" aria-label="正在变化的房间">' +
      g.level.emoji.map((em,i)=>'<span class="' + (i<g.step?'island-changed':'') + '">' + em + '</span>').join('') + '</div><div class="island-phrase" lang="en" aria-live="polite">' + (phrase.map(w=>'<span>' + escape(w) + '</span>').join(' ') || '点击下方单词组句') + '</div><div class="island-word-bank">' +
      g.level.pool.map((word,i)=>g.chosen.includes(i)?'':btn(word,'room-word','secondary','data-token="' + i + '"')).join('') +
      '</div><div class="island-actions">' + btn('撤销一个词','room-undo','soft',g.chosen.length?'':'disabled') + btn('清空重排','room-clear','soft',g.chosen.length?'':'disabled') + '</div><p class="island-feedback" role="status">' + escape(g.feedback) + '</p><details class="island-hint"><summary>查看中文提示</summary><p>' +
      (g.mode==='custom'?escape(g.level.hint):g.step===0?(g.level.id==='morning'?'打开台灯。':'关上窗户。'):g.step===1?(g.level.id==='morning'?'打开窗户。':'关掉台灯。'):'把书放到合适的位置。') + '</p></details></div>';
  }
  function story(g) {
    if(g.phase==='won') return result(g,'故事结局',escape(g.storyEnding.ending)+'<br><span lang="en">'+escape(g.storyEnding.endingEn)+'</span>');
    const scene=g.storyStep===0?g.level.opening:g.level.branches[g.storyBranch];
    return '<div class="panel island-stage island-story"><div class="island-story-scene"><span>故事现场</span><p>'+escape(scene.scene)+'</p><strong lang="en">'+escape(scene.line)+'</strong>'+btn('🔊 听这句','say','soft','data-say="'+escape(scene.line)+'"')+'<details class="island-hint"><summary>看中文提示</summary><p>'+escape(scene.hint)+'</p></details></div><p class="island-instruction">选一句你会说的话，看看接下来发生什么。</p><div class="island-story-choices">'+scene.choices.map((choice,index)=>btn('<strong lang="en">'+escape(choice.en)+'</strong><small>'+escape(choice.zh)+'</small>','story-choice','island-story-choice','data-choice="'+index+'"')).join('')+'</div><p class="island-feedback" role="status">'+escape(g.feedback)+'</p></div>';
  }
  function daily(g) {
    if(g.phase==='won') {
      const seconds=Math.max(1,Math.round((Date.now()-g.startedAt)/1000)), score=g.score+'/5';
      const shareUrl='https://lukadoncic-magic.github.io/soundsprout-english/index.html#action-island/daily/'+g.day;
      return '<section class="island-page"><div class="island-heading"><div><a class="link" href="#action-island">← 返回动作岛</a><h1>好友每日挑战</h1><p class="intro">挑战日期：'+escape(g.day)+'</p></div><span class="island-level-emoji">🏁</span></div><div class="panel island-stage island-result"><span class="island-win">🏆</span><h2>今日成绩：'+score+'</h2><p>答错 '+g.misses+' 题 · 用时 '+Math.floor(seconds/60)+' 分 '+String(seconds%60).padStart(2,'0')+' 秒</p><p>把同一天的挑战链接发给朋友，大家会玩到相同的五道题。</p><div class="island-actions">'+btn('分享成绩和挑战链接','daily-share','primary')+''+btn('再玩一次','daily-retry','secondary')+'</div><p class="island-feedback" role="status">'+escape(g.shareMessage)+'</p><details class="island-hint"><summary>手动复制挑战链接</summary><p class="island-share-url">'+escape(shareUrl)+'</p></details></div></section>';
    }
    const question=g.questions[g.step], answered=g.answered;
    return '<section class="island-page"><div class="island-heading"><div><a class="link" href="#action-island">← 返回动作岛</a><h1>好友每日挑战</h1><p class="intro">'+escape(g.day)+' · 第 '+(g.step+1)+' / 5 题</p></div><span class="island-level-emoji">🏁</span></div><div class="panel island-stage"><p class="island-instruction">先听英文单词，再选择对应的图片。做完后分享成绩，和朋友比一比。</p><div class="island-actions">'+btn('🔊 听今日题目','daily-listen','primary')+'<span class="island-round">得分 '+g.score+' / 5</span></div><div class="island-choice-grid">'+question.choices.map(id=>btn('<span class="island-choice-emoji">'+words[id].emoji+'</span><span>'+words[id].zh+'</span>'+(answered?'<small lang="en">'+words[id].en+'</small>':''),'daily-answer','island-choice','data-word="'+id+'" '+(answered?'disabled':''))).join('')+'</div><p class="island-feedback" role="status">'+escape(g.feedback)+'</p>'+ (answered?btn(g.step===4?'查看成绩':'下一题','daily-next','primary'):'')+'</div></section>';
  }
  function saveFromForm() {
    const level=cleanCustom({title:document.querySelector('#island-custom-title')?.value,hint:document.querySelector('#island-custom-hint')?.value,phrase:document.querySelector('#island-custom-phrase')?.value});
    if(!level) { hubMessage='请填写名称、中文提示和 2–12 个英文单词；单词只用字母、撇号或连字符。';const status=document.querySelector('.island-maker .island-feedback');if(status)status.textContent=hubMessage;document.querySelector('#island-custom-phrase')?.focus();return; }
    level.id=Date.now().toString(36)+Math.random().toString(36).slice(2,6); customLevels.unshift(level);
    hubMessage=saveCustomLevels()?'关卡已保存。可以马上玩，或分享链接给朋友。':'本机存储不可用，关卡暂时只在当前页面保留。'; render();
  }
  function customPage(ref) {
    const level=levelFromRef(ref);
    if(!level) return '<section class="island-page"><a class="link" href="#action-island">← 返回动作岛</a><div class="panel island-stage"><h1>找不到这个自制关卡</h1><p>分享链接可能不完整，请让朋友重新发送。</p></div></section>';
    if(!game||game.mode!=='custom'||game.customRef!==ref) startCustom(level,ref);
    return '<section class="island-page">'+heading(game)+room(game)+'</section>';
  }
  function view(mode) {
    if (!mode) return hub();
    const routePart=location.hash.split('/')[2]||'';
    if(mode==='daily') {
      const day=safeDate(routePart);
      if(!game||game.mode!=='daily'||game.day!==day) startDaily(day);
      return daily(game);
    }
    if(mode==='custom') return customPage(routePart);
    if(!games[mode]) return hub();
    const byId=games[mode].levels.findIndex(x=>x.id===routePart), index=Number.isInteger(Number(routePart))?Math.max(0,Math.min(games[mode].levels.length-1,Number(routePart)-1)):Math.max(0,byId);
    if (!game || game.mode!==mode || game.level.id!==games[mode].levels[index].id) start(mode,index);
    return '<section class="island-page">' + heading(game) + (mode==='maze'?maze(game):mode==='mystery'?mystery(game):mode==='chain'?chain(game):mode==='echo'?echo(game):mode==='story'?story(game):room(game)) + '</section>';
  }
  function advance(g) {
    if (g.index+1<games[g.mode].levels.length) {
      location.hash='action-island/' + g.mode + '/' + (g.index+2);
    } else {
      g.phase='won';
      render();
    }
  }
  function action(control) {
    const g=game, act=control.dataset.islandAction;
    if (act==='custom-save') { saveFromForm(); return; }
    if (act==='custom-delete') { customLevels=customLevels.filter(item=>item.id!==control.dataset.customId);saveCustomLevels();hubMessage='关卡已从本机删除。';render();return; }
    if (act==='custom-share') { const level=customLevels.find(item=>item.id===control.dataset.customId);if(level)shareText('分享一个声芽英语自制关卡',sharedLevel(level)).then(message=>{hubMessage=message;render()});return; }
    if (act==='custom-import'&&g?.mode==='custom') {const phrase=g.level.orders[0].join(' ');if(!customLevels.some(item=>item.title===g.level.name&&item.phrase===phrase)){const item=cleanCustom({title:g.level.name,hint:g.level.hint,phrase,id:Date.now().toString(36)});if(item){customLevels.unshift(item);hubMessage=saveCustomLevels()?'分享的关卡已保存到本机。':'无法写入本机存储。';}}else hubMessage='这个关卡已在你的列表里。';location.hash='action-island';return; }
    if (!g) return;
    if (act==='say') { speak(control.dataset.say || '',.86); return; }
    if (act==='daily-listen') { const question=g.questions[g.step];if(question)speak(question.answer,.82);return; }
    if (act==='daily-retry'&&g.mode==='daily') { startDaily(g.day);render();return; }
    if (act==='daily-answer'&&g.mode==='daily'&&!g.answered) {
      g.answered=true;g.correct=control.dataset.word===g.questions[g.step].answer;
      if(g.correct) {g.score++;g.feedback='答对了：'+words[g.questions[g.step].answer].en+'，'+words[g.questions[g.step].answer].zh+'。';}
      else {g.misses++;g.feedback='答案是 '+words[g.questions[g.step].answer].en+'（'+words[g.questions[g.step].answer].zh+'）。'+miss(control.dataset.word);}
      render();return;
    }
    if (act==='daily-next'&&g.mode==='daily'&&g.answered) {if(g.step===4)g.phase='won';else{g.step++;g.answered=false;g.feedback='';}render();return;}
    if (act==='daily-share'&&g.mode==='daily') {const elapsed=Math.max(1,Math.round((Date.now()-g.startedAt)/1000)),url='https://lukadoncic-magic.github.io/soundsprout-english/index.html#action-island/daily/'+g.day;shareText('声芽英语好友每日挑战','我在 '+g.day+' 的英语听力挑战得了 '+g.score+'/5，用时 '+elapsed+' 秒。你也来试试同一组题：'+url).then(message=>{g.shareMessage=message;render()});return;}
    if (act==='story-choice'&&g.mode==='story') {
      const scene=g.storyStep===0?g.level.opening:g.level.branches[g.storyBranch],choice=scene.choices[Number(control.dataset.choice)];
      if(!choice)return;speak(choice.en,.9);g.feedback='';
      if(g.storyStep===0){g.storyBranch=choice.branch;g.storyStep=1;}else{g.storyEnding=choice;g.phase='won';}
      render();return;
    }
    if (act==='next') { advance(g); return; }
    if (act==='retry') { if(g.mode==='custom'){const level=levelFromRef(g.customRef);startCustom(level,g.customRef);}else if(g.mode==='daily')startDaily(g.day);else start(g.mode,g.index);render();return; }
    if (act==='move'&&g.mode==='maze') {
      const move=control.dataset.move;
      speak(move==='forward'?'Go forward.':move==='left'?'Turn left.':'Turn right.',.86);
      if (move==='left') g.dir=(g.dir+3)%4;
      else if (move==='right') g.dir=(g.dir+1)%4;
      else {
        const nx=g.x+directions[g.dir][0], ny=g.y+directions[g.dir][1];
        if (nx<0||ny<0||nx>=g.level.size||ny>=g.level.size||g.level.walls.some(p=>p[0]===nx&&p[1]===ny)) {
          g.feedback='前面有树或围墙。试试转向，再用 Go forward。';
        } else {
          g.x=nx; g.y=ny; g.feedback='';
          if (g.x===g.level.key[0]&&g.y===g.level.key[1]) {g.hasKey=true;g.feedback='拿到钥匙啦！ Pick up the key!';}
          if (g.x===g.level.goal[0]&&g.y===g.level.goal[1]) {
            if (g.hasKey) {g.phase='won';}
            else g.feedback='出口锁住了，先去找钥匙！';
          }
        }
      }
      render(); return;
    }
    if (act==='guess'&&g.mode==='mystery') {
      if (control.dataset.word===g.level.answer) {g.phase='won';g.feedback='答对了！';}
      else {g.feedback='再听听线索。' + (control.dataset.word==='ship'?' ship 是轮船，线索说的是农场动物。':'') + miss(control.dataset.word);}
      render(); return;
    }
    if (act==='chain-pick'&&g.mode==='chain') {
      const expected=g.level.words[g.chain+1], picked=control.dataset.word;
      if (picked===expected) {g.chain++;g.feedback='接得好！ ' + picked + ' 的尾字母是 ' + picked.slice(-1).toUpperCase() + '。';if(g.chain===g.level.words.length-1)g.phase='won';}
      else {g.feedback='想想 ' + g.level.words[g.chain] + ' 最后一个字母是什么，再找首字母相同的单词。' + miss(picked);}
      render(); return;
    }
    if (act==='echo-play'&&g.mode==='echo') {
      clearTimeout(timer); stopAudio();
      const sequence=g.level.words.slice(0,g.echoAt+2).join(' … ');
      g.feedback='仔细听，记住顺序。';render();
      speak(sequence,.76);return;
    }
    if (act==='echo-pick'&&g.mode==='echo') {
      const sequence=g.level.words.slice(0,g.echoAt+2), expected=sequence[g.chosen.length];
      if (control.dataset.word===expected) {
        g.chosen.push(control.dataset.word);
        if(g.chosen.length===sequence.length){g.chosen=[];g.echoAt++;g.feedback='顺序全对！准备好下一轮了吗？';if(g.echoAt===3)g.phase='won';}
        else g.feedback='';
      } else {g.chosen=[];g.feedback='顺序不一样。再播放一次，听清第一个词。' + miss(control.dataset.word);}
      render();return;
    }
    if (act==='room-word'&&g.mode==='room') {
      const token=Number(control.dataset.token);
      g.chosen.push(token);
      if(g.chosen.length===g.level.orders[g.step].length) {
        const phrase=g.chosen.map(i=>g.level.pool[i]);
        if(phrase.join(' ')===g.level.orders[g.step].join(' ')) {
          const line=phrase.join(' ') + '.';
          speak(line,.88);g.step++;g.chosen=[];g.feedback='很好，房间里的物品变了！';
          if(g.step===g.level.orders.length)g.phase='won';
        } else {
          g.feedback='词还没有排成正确的指令。可以撤销后重排。';
        }
      }
      render();return;
    }
    if (act==='room-undo'&&g.mode==='room') {g.chosen.pop();g.feedback='';render();return;}
    if (act==='room-clear'&&g.mode==='room') {g.chosen=[];g.feedback='';render();}
  }
  function leave() { clearTimeout(timer); stopAudio(); game=null; }
  return {entry,view,action,leave};
};
