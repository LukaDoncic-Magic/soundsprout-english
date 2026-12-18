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
      {id:'garden',name:'花园列车',words:['cat','tea','apple','egg','goat']},
      {id:'picnic',name:'野餐列车',words:['pen','nest','tea','apple','egg']}
    ]},
    echo: {title:'听音记忆回声', emoji:'🔊', desc:'先听一串英语单词，再按听到的顺序点图复现。', levels:[
      {id:'harbor',name:'码头回声',words:['sheep','key','ship','fish']},
      {id:'picnic',name:'野餐回声',words:['cup','pen','tea','book']}
    ]},
    room: {title:'英语房间魔法', emoji:'🏡', desc:'排好英文指令，让房间里的物品跟着变化。', levels:[
      {id:'morning',name:'早晨房间',orders:[['Turn','on','the','lamp'],['Open','the','window'],['Put','the','book','on','the','desk']],pool:['Turn','on','the','lamp','Open','window','Put','the','book','on','desk'],emoji:['💡','🪟','📖']},
      {id:'bedtime',name:'睡前房间',orders:[['Close','the','window'],['Turn','off','the','lamp'],['Put','the','book','on','the','bed']],pool:['Close','the','window','Turn','off','lamp','Put','the','book','on','bed'],emoji:['🪟','💡','📖']}
    ]}
  };
  const words = {
    sheep:{en:'sheep',zh:'绵羊',emoji:'🐑'}, ship:{en:'ship',zh:'轮船',emoji:'🚢'},
    goat:{en:'goat',zh:'山羊',emoji:'🐐'}, cup:{en:'cup',zh:'杯子',emoji:'🥤'},
    key:{en:'key',zh:'钥匙',emoji:'🔑'}, pen:{en:'pen',zh:'钢笔',emoji:'🖊️'},
    fish:{en:'fish',zh:'鱼',emoji:'🐟'}, book:{en:'book',zh:'书',emoji:'📖'},
    cat:{en:'cat',zh:'猫',emoji:'🐈'}, tea:{en:'tea',zh:'茶',emoji:'🍵'},
    apple:{en:'apple',zh:'苹果',emoji:'🍎'}, egg:{en:'egg',zh:'鸡蛋',emoji:'🥚'},
    nest:{en:'nest',zh:'鸟巢',emoji:'🪺'}
  };
  const directions = [[0,-1],[1,0],[0,1],[-1,0]];
  let game = null, timer = 0;

  function btn(label, action, cls, data) {
    return '<button type="button" class="' + (cls || 'secondary') + '" data-island-action="' + action + '" ' + (data || '') + '>' + label + '</button>';
  }
  function entry() {
    return '<a class="picture-entry game-entry" href="#action-island"><span class="game-entry-icon">🏝️</span><span><strong>英语动作岛</strong><small>指挥小羊、听线索、玩单词接龙</small></span><span class="picture-entry-action">去闯关</span></a>';
  }
  function hub() {
    return '<section class="island-page"><div class="island-title"><div><span class="island-kicker">PLAY · LISTEN · REMEMBER</span><h1>英语动作岛</h1><p class="intro">把英语放进小任务里：听一听、想一想、动手完成。</p></div><span class="island-hero" aria-hidden="true">🏝️</span></div><div class="island-cards">' +
      Object.entries(games).map(([id, item]) => '<article class="panel island-card"><div class="island-card-emoji" aria-hidden="true">' + item.emoji + '</div><h2>' + item.title + '</h2><p>' + item.desc + '</p><a class="primary" href="#action-island/' + id + '/1">开始玩</a><small>' + item.levels.length + ' 个关卡 · 约 1 分钟一局</small></article>').join('') +
      '</div><p class="island-footnote">答错也可以重试。听示范、看中文提示，再自己完成一次。</p></section>';
  }
  function miss(word) { return onMiss?.(word) ? ' 已加入今日复练。' : ''; }
  function start(mode, index) {
    const level = games[mode]?.levels[index];
    if (!level) return;
    stopAudio();
    clearTimeout(timer);
    game = {mode, level, index, x:level.start?.[0] || 0, y:level.start?.[1] || 0, dir:level.dir || 0,
      hasKey:false, step:0, chain:0, echoAt:0, feedback:'', phase:'play', chosen:[]};
  }
  function heading(g) {
    return '<div class="island-heading"><div><a class="link" href="#action-island">← 返回动作岛</a><h1>' + games[g.mode].title + '</h1><p class="intro">' +
      g.level.name + ' · 第 ' + (g.index + 1) + ' 关 / ' + games[g.mode].levels.length + '</p></div><span class="island-level-emoji" aria-hidden="true">' + games[g.mode].emoji + '</span></div>';
  }
  function result(g, title, detail) {
    const next = g.index + 1 < games[g.mode].levels.length;
    return '<div class="panel island-stage island-result"><span class="island-win" aria-hidden="true">🌟</span><h2>' + title + '</h2><p>' + detail + '</p><div class="island-actions">' +
      (next ? btn('下一关', 'next', 'primary') : '<a class="primary" href="#action-island">回动作岛</a>') +
      btn('再玩一次', 'retry', 'secondary') + '</div></div>';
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
      '</div><details class="island-hint"><summary>看中文提示</summary><p>' + (g.level.answer==='sheep'?'我住在农场，会咩咩叫。':g.level.answer==='cup'?'我在厨房里，可以用来喝东西。') + '</p></details><p class="island-question">Who am I? / What am I?</p><div class="island-choice-grid">' +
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
    if (g.phase === 'won') return result(g, '房间变好了！', '你用英文完成了 ' + g.level.orders.length + ' 条生活指令。');
    const target=g.level.orders[g.step], phrase=g.chosen.map(i=>g.level.pool[i]);
    return '<div class="panel island-stage"><p class="island-instruction">把下面的词按顺序排好，念一遍英文指令，看看房间有什么变化。</p><div class="island-room" aria-label="正在变化的房间">' +
      g.level.emoji.map((em,i)=>'<span class="' + (i<g.step?'island-changed':'') + '">' + em + '</span>').join('') + '</div><div class="island-phrase" lang="en" aria-live="polite">' + (phrase.map(w=>'<span>' + escape(w) + '</span>').join(' ') || '点击下方单词组句') + '</div><div class="island-word-bank">' +
      g.level.pool.map((word,i)=>g.chosen.includes(i)?'':btn(word,'room-word','secondary','data-token="' + i + '"')).join('') +
      '</div><div class="island-actions">' + btn('撤销一个词','room-undo','soft',g.chosen.length?'':'disabled') + btn('清空重排','room-clear','soft',g.chosen.length?'':'disabled') + '</div><p class="island-feedback" role="status">' + escape(g.feedback) + '</p><details class="island-hint"><summary>查看中文提示</summary><p>' +
      (g.step===0?(g.level.id==='morning'?'打开台灯。':'关上窗户。'):g.step===1?(g.level.id==='morning'?'打开窗户。':'关掉台灯。'):'把书放到合适的位置。') + '</p></details></div>';
  }
  function view(mode) {
    if (!mode || !games[mode]) return hub();
    const part=location.hash.split('/')[2], byId=games[mode].levels.findIndex(x=>x.id===part), index=Number.isInteger(Number(part))?Math.max(0,Math.min(games[mode].levels.length-1,Number(part)-1)):Math.max(0,byId);
    if (!game || game.mode!==mode || game.level.id!==games[mode].levels[index].id) start(mode,index);
    return '<section class="island-page">' + heading(game) + (mode==='maze'?maze(game):mode==='mystery'?mystery(game):mode==='chain'?chain(game):mode==='echo'?echo(game):room(game)) + '</section>';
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
    if (!game) return;
    const g=game, act=control.dataset.islandAction;
    if (act==='say') { speak(control.dataset.say || '',.86); return; }
    if (act==='next') { advance(g); return; }
    if (act==='retry') { start(g.mode,g.index); render(); return; }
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
