'use strict';

window.createDailyPractice = function createDailyPractice({
  escape, audioButton, object, icon, mnemonic, recorder, render, clearMedia, notify,
  cards, lessons, pictureSentence, listenReply, officeEnglish, shopOrders
}) {
  const storageKey = 'soundsprout.zh.daily-practice.v1';
  const roundSize = 5;
  const day = 24 * 60 * 60 * 1000;
  const retryDelay = 10 * 60 * 1000;
  const intervals = [1,3,7,14,30];
  const items = new Map();
  let round = null;

  function valid(kind, id) {
    if (typeof id !== 'string') return false;
    if (kind === 'card') return Object.hasOwn(cards,id);
    if (kind === 'quiz') return Object.hasOwn(lessons,id);
    if (kind === 'listen') return id === 'cafe-service';
    if (kind === 'office') return officeEnglish.hasTurn(id);
    if (kind === 'shop') return shopOrders.hasOrder(id);
    return kind === 'picture' && (id === 'ending' || id === 'sentence');
  }

  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(data)) {
      for (const item of data) {
        if (!item || !valid(item.kind,item.id) || !Number.isFinite(item.due)) continue;
        const count = value => Number.isSafeInteger(value) && value>=0 ? value : 0;
        items.set(item.kind+':'+item.id,{
          ...item, streak:count(item.streak), misses:count(item.misses), reviews:count(item.reviews)
        });
      }
    }
  } catch {
    // Keep the practice usable when browser storage is unavailable.
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify([...items.values()]));
    } catch {
      notify('浏览器暂时无法保存复练记录，本次仍可以继续。');
    }
  }

  function record(kind, id, drink) {
    if (!valid(kind,id)) return false;
    const key = kind+':'+id;
    const existing = items.get(key);
    items.set(key,{
      kind,id,drink, due:Date.now(), streak:0, misses:(existing?.misses||0)+1, reviews:existing?.reviews||0
    });
    save();
    return !existing;
  }

  function recordQuiz(lesson) {
    const quiz = lesson.quiz;
    const target = lesson.cards.findIndex(card =>
      card.symbol && card.en === quiz.word && '/'+card.symbol+'/' === quiz.options[quiz.answer]
    );
    return target>=0 ? record('card',lesson.id+'_'+target) : record('quiz',lesson.id);
  }

  function dueItems(now=Date.now()) {
    return [...items.values()].filter(item=>item.due<=now)
      .sort((a,b)=>b.misses-a.misses || a.due-b.due || a.id.localeCompare(b.id));
  }

  function shuffle(options) {
    for (let i=options.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [options[i],options[j]]=[options[j],options[i]];
    }
    return options;
  }

  function normalize(value) {
    return value.normalize('NFKC').toLowerCase().replace(/[’']/g,'')
      .replace(/\p{P}+/gu,' ').trim().replace(/\s+/g,' ');
  }

  function listen(card, label) {
    return audioButton(card.audio,label,'soft',card.en);
  }

  function cardTask(card, part) {
    const pair = card.lesson==='p1';
    const visual = '<div class="daily-object">'+object(card)+'<span>'+escape(card.zh)+'</span></div>';
    if (pair && part===0) {
      const options = ['p1_0','p1_1'].map(key=>({
        id:key, label:object(cards[key])+'<span>'+escape(cards[key].zh)+'</span>'
      }));
      return {
        title:'听声音，选一张图', prompt:'听这个词，想想它指的是哪一个物体。',
        questionAudio:listen(card,'播放题目'), options:shuffle(options), correct:card.key,
        answer:card.en, explanation:'注意单词中间的声音，再对照图片。',
        solutionAudio:listen(card,'听例词'), nextPart:true
      };
    }
    if (card.symbol && !pair) {
      const symbols = lessons[card.lesson].cards.map(sound=>sound.symbol).filter(symbol=>symbol!==card.symbol);
      return {
        title:'听例词，找出对应音标', prompt:'看图回忆口形，再听这个词，选出本课练过的声音。',
        visual, questionAudio:listen(card,'播放题目'),
        options:shuffle([card.symbol,...symbols.slice(0,3)].map(symbol=>({id:symbol,label:escape('/'+symbol+'/')}))),
        correct:card.symbol, answer:'/'+card.symbol+'/', explanation:card.anchor || card.note,
        solutionAudio:card.soundAudio ? audioButton(card.soundAudio,'听音标示范') : listen(card,'听例词')
      };
    }
    return {
      title:pair?'跟读，再拼出这个词':card.stage==='words'?'看图回忆单词':'看图回忆原句',
      prompt:pair?'听一次，跟着读一遍，再把单词打出来。':mnemonic(card),
      visual, questionAudio:pair?listen(card,'听例词'):'',
      recordLabel:pair?'录下我的跟读':'',
      answer:card.en, explanation:card.note || card.zh, solutionAudio:listen(card,'听示范'),
      accept:value=>normalize(value)===normalize(card.en)
    };
  }

  function quizTask(quiz) {
    return {
      title:'再做一次课末小测', prompt:quiz.prompt,
      questionAudio:quiz.audio?audioButton(quiz.audio,'播放题目','soft',quiz.word):'',
      options:shuffle(quiz.options.map((label,i)=>({id:String(i),label:escape(label)}))),
      correct:String(quiz.answer), answer:quiz.options[quiz.answer],
      explanation:quiz.explanation || quiz.explain
    };
  }

  function exercise(item, part=0) {
    if (item.kind==='card') return cardTask(cards[item.id],part);
    if (item.kind==='quiz') return quizTask(lessons[item.id].quiz);
    if (item.kind==='listen') return listenReply.reviewExercise();
    if (item.kind==='office') return officeEnglish.reviewExercise(item.id,shuffle);
    if (item.kind==='shop') return shopOrders.reviewExercise(item.id,shuffle);
    return {...pictureSentence.reviewExercise(item.drink,item.reviews),recordLabel:'录下我的点单'};
  }

  function entry() {
    const count = dueItems().length;
    return '<a class="picture-entry daily-entry" href="#daily"><span class="daily-entry-icon">'+icon('clock-3')+'</span>'+
      '<span><strong>今日复练</strong><small>'+ (count?'有 '+count+' 道错题到期':'练习中的错题会自动收进来')+
      '</small></span><span class="picture-entry-action">'+(count?'去复练':'查看')+'</span></a>';
  }

  function button(label, action, kind='secondary', value='') {
    return '<button type="button" class="'+kind+'" data-daily-action="'+action+'"'+
      (value?' data-value="'+escape(value)+'"':'')+'>'+label+'</button>';
  }

  function heading(text, intro='') {
    return '<a class="back" href="#home">返回学习首页</a><h1>'+text+'</h1>'+
      (intro?'<p class="intro">'+intro+'</p>':'');
  }

  function landing() {
    const count = dueItems().length;
    if (count) {
      return heading('今日复练','先练容易混淆的内容，每组最多 5 道。')+
        '<article class="panel blank daily-start"><h2>'+count+' 道到期错题</h2><p class="intro">换个问法，试试能不能想起来。</p>'+
        button('开始复练','start','primary')+'</article>';
    }
    const earliest = Math.min(...[...items.values()].map(item=>item.due));
    const time = new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
    const intro = items.size ? '下次复练时间为 '+time.format(earliest)+'。' : '新的错题会在答错后出现在这里。';
    return heading('今日复练')+'<article class="panel blank daily-start"><h2>当前没有到期错题</h2>'+
      '<p class="intro">'+intro+'</p><div class="controls"><a class="primary" href="#route/sound">去学音标</a>'+
      '<a class="secondary" href="#picture">去练看图点单</a></div></article>';
  }

  function solution(task) {
    if (!round.revealed && !round.checked) return '';
    return '<div class="cueBox"><strong>对照答案</strong><b lang="en">'+escape(task.answer)+'</b>'+
      (task.explanation?'<p>'+escape(task.explanation)+'</p>':'')+(task.solutionAudio||'')+'</div>';
  }

  function choices(task) {
    return '<div class="choices daily-choices'+(task.nextPart?' daily-picture-choices':'')+'">'+task.options.map(option=>{
      const isCorrect = round.checked && option.id===task.correct;
      const isWrong = round.wrong && option.id===round.selected;
      const tone = isCorrect?' correct':isWrong?' wrong':'';
      return '<button type="button" class="choice'+tone+'" data-daily-action="choose" data-value="'+escape(option.id)+'"'+
        (round.checked?' disabled':'')+'>'+option.label+'</button>';
    }).join('')+'</div>';
  }

  function answerForm() {
    return '<form id="daily-answer"><label for="daily-input">输入你想到的英文</label>'+
      '<div class="picture-input-row"><input type="text" id="daily-input" class="field" lang="en" required maxlength="240"'+
      ' autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="'+escape(round.draft)+'"'+
      (round.checked?' readonly':'')+'><button class="primary"'+(round.checked?' disabled':'')+'>核对</button></div></form>';
  }

  function question() {
    const task = round.task;
    const route = heading('今日复练')+
      '<p class="sub daily-progress">第 '+(round.index+1)+' / '+round.items.length+' 道</p>';
    return route+'<article class="panel learnCard daily-card"><h2>'+task.title+'</h2><p class="intro">'+
      escape(task.prompt)+'</p>'+(task.visual||'')+(task.questionAudio?'<div class="controls">'+task.questionAudio+'</div>':'')+
      (task.recordLabel?recorder(task.recordLabel):'')+(task.options?choices(task):answerForm())+
      '<p id="daily-feedback" class="feedback'+(round.wrong?' error':'')+'" role="status">'+escape(round.message)+'</p>'+
      solution(task)+'<div class="lessonFoot">'+(round.checked?'':button('稍后再练','skip','link'))+
      (round.checked ? button(round.index+1===round.items.length?'看本组结果':'下一题','next','primary')
        : button(round.revealed?'收起答案':'看一下答案','hint'))+'</div></article>';
  }

  function view() {
    let content;
    if (!round) content=landing();
    else if (round.index<round.items.length) content=question();
    else {
      content=heading('今日复练')+'<article class="panel blank daily-start"><h2>本组复练结束</h2>'+
        '<p class="intro">独立答对 '+round.correct+' 道，稍后再练 '+round.again+' 道。</p>'+
        '<div class="controls"><a class="primary" href="#home">返回首页</a>'+
        (dueItems().length?button('再选一组','start'):'')+'</div></article>';
    }
    return '<section class="narrow daily-page">'+content+'</section>';
  }

  function resetQuestion() {
    Object.assign(round,{
      task:exercise(round.items[round.index]), draft:'', message:'', revealed:false,
      hinted:false, checked:false, wrong:false, selected:''
    });
  }

  function move(skipped=false) {
    if (skipped) {
      round.again++;
      if (!round.hinted) {
        round.items[round.index].due=Date.now()+retryDelay;
        save();
      }
    }
    clearMedia();
    round.index++;
    if (round.index<round.items.length) resetQuestion();
    render(true);
  }

  function revisitSoon(missed) {
    if (round.hinted) return;
    const item = round.items[round.index];
    if (missed) item.misses++;
    item.streak=0;
    item.due=Date.now()+retryDelay;
    round.hinted=true;
    save();
  }

  function result(correct) {
    if (round.checked) return;
    if (correct && round.task.nextPart) {
      round.task=exercise(round.items[round.index],1);
      round.revealed=false;
      round.wrong=false;
      round.selected='';
      round.message='图片选对了。再试试把这个词拼出来。';
      clearMedia();
      render();
      document.querySelector('#daily-input')?.focus();
      return;
    }
    if (correct) {
      const item = round.items[round.index];
      item.reviews++;
      item.streak = round.hinted ? 0 : Math.min(item.streak+1,intervals.length);
      const days = intervals[item.streak-1];
      item.due = Date.now()+(round.hinted?retryDelay:days*day);
      round.checked=true;
      round.wrong=false;
      if (round.hinted) round.again++;
      else round.correct++;
      round.message=round.hinted?'这次练对了，约 10 分钟后再复练。':'答对了！'+days+' 天后再复练。';
      save();
    } else {
      revisitSoon(true);
      round.wrong=true;
      round.message=round.task.questionAudio?'再试一次。可以重听，或看一下答案。':'再想一想，也可以先看答案。';
    }
    render();
    const target=round.checked?'[data-daily-action="next"]':
      round.task.options?'[data-daily-action="choose"].wrong':'#daily-input';
    document.querySelector(target)?.focus();
  }

  function submit(value) {
    if (!round?.task.accept || !value.trim()) return;
    round.draft=value;
    result(round.task.accept(value));
  }

  function action(button) {
    switch (button.dataset.dailyAction) {
      case 'start': {
        const next = dueItems().slice(0,roundSize);
        if (!next.length) {round=null;render(true);return}
        round={items:next,index:0,correct:0,again:0};
        resetQuestion();
        render(true);
        break;
      }
      case 'choose':
        round.selected=button.dataset.value;
        result(round.selected===round.task.correct);
        break;
      case 'hint':
        round.draft=document.querySelector('#daily-input')?.value || '';
        round.revealed=!round.revealed;
        if (round.revealed) revisitSoon(false);
        render();
        document.querySelector('[data-daily-action="hint"]')?.focus();
        break;
      case 'next':
        if (round.checked) move();
        break;
      case 'skip':
        if (!round.checked) move(true);
        break;
    }
  }

  return {action, entry, dueCount:()=>dueItems().length, leave:()=>{round=null}, record, recordQuiz, submit, view};
};
