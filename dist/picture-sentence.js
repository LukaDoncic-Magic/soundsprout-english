'use strict';

window.createPictureSentence = function createPictureSentence({
  escape, audioButton, resource, recorder, writingToggle, render, clearMedia, notify, onMistake
}) {
  const prefix = 'Can I have ';
  const ending = ', please?';
  const drinks = {
    water: {name:'水', picture:'透明玻璃杯里的清水', phrase:'some water', alternatives:['water','a glass of water']},
    tea: {name:'茶', picture:'透明茶杯里的琥珀色茶和旁边的茶包', phrase:'some tea', alternatives:['tea','a tea','a cup of tea']},
    coffee: {name:'咖啡', picture:'白色杯子里的深色咖啡和旁边的咖啡豆', phrase:'a coffee', alternatives:['coffee','some coffee','a cup of coffee']},
    milk: {name:'牛奶', picture:'玻璃杯里的白色牛奶和旁边的小奶壶', phrase:'some milk', alternatives:['milk','a glass of milk']}
  };
  const drinkIds = Object.keys(drinks);
  const swapIds = ['tea','coffee'];
  const stages = ['看图听示范','听写整句','看图换词','自己点单'];
  const storageKey = 'soundsprout.zh.picture-sentence.v1';
  const fresh = () => ({
    step:0, swap:'tea', challenge:'milk', drafts:{}, checked:{}
  });

  let practice = fresh();
  let revealed = false;
  let feedback = '';
  let wrong = false;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Number.isInteger(saved.step) && saved.step >= 0 && saved.step <= stages.length) {
      practice.step = saved.step;
      if (swapIds.includes(saved.swap)) practice.swap = saved.swap;
      if (drinkIds.includes(saved.challenge)) practice.challenge = saved.challenge;
      for (const id of ['water', ...swapIds]) {
        if (typeof saved.drafts?.[id] === 'string') practice.drafts[id] = saved.drafts[id].slice(0,240);
        if (saved.checked?.[id] === true) practice.checked[id] = true;
      }
    }
  } catch {
    // Practice is still available if it cannot be restored from this browser.
  }

  function save(showWarning = true) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(practice));
    } catch {
      if (showWarning) notify('浏览器暂时无法保存这次练习，你仍可以继续。');
    }
  }

  function activeDrink() {
    if (practice.step === 2) return practice.swap;
    if (practice.step === 3) return practice.challenge;
    return 'water';
  }

  function sentence(id) {
    return prefix + drinks[id].phrase + ending;
  }

  function playExample(id, label = '听示范') {
    return audioButton('phrases/cafe-'+id+'.flac',label,'soft',sentence(id));
  }

  function photo(id, decorative = false) {
    const alt = decorative ? '' : drinks[id].picture;
    return '<span class="drink-photo" data-drink="'+id+'"><img src="'+resource('art/cafe-menu.webp')+'" alt="'+escape(alt)+'"></span>';
  }

  function entry() {
    const label = practice.step > 0 && practice.step < stages.length ? '继续练习' : '开始练习';
    return '<a class="picture-entry" href="#picture">'+photo('coffee',true)+
      '<span><strong>看图换词说整句</strong><small>在咖啡店换一种饮品，用同一个句型点单。</small></span>'+
      '<span class="picture-entry-action">'+label+'</span></a>';
  }

  function control(label, action, {kind = 'secondary', id, disabled = false, pressed} = {}) {
    return '<button type="button" class="'+kind+'" data-picture-action="'+action+'"'+
      (id ? ' data-drink="'+id+'"' : '')+
      (disabled ? ' disabled' : '')+
      (pressed === undefined ? '' : ' aria-pressed="'+pressed+'"')+'>'+label+'</button>';
  }

  function example(id) {
    return '<p class="picture-example" lang="en">'+prefix+'<mark>'+
      escape(drinks[id].phrase)+'</mark>'+ending+'</p>';
  }

  function frame() {
    return '<p class="picture-example" lang="en">'+prefix+'<mark class="picture-slot">…</mark>'+ending+'</p>';
  }

  function choices(ids, selected) {
    return '<div class="picture-choices picture-choice-count-'+ids.length+'" role="group" aria-label="选择饮品">'+
      ids.map(id => control(photo(id,true)+'<span>'+drinks[id].name+
        (practice.step === 2 && practice.checked[id] ? '<span aria-label="已核对"> ✓</span>' : '')+
        '</span>','drink',{kind:'picture-choice',id,pressed:id===selected})).join('')+'</div>';
  }

  function answerField(id) {
    return '<form id="picture-answer"><label for="picture-input">输入整句英文</label>'+
      '<div class="picture-input-row"><input type="text" class="field" id="picture-input" lang="en" maxlength="240" required autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="'+escape(practice.drafts[id] || '')+'">'+
      '<button class="primary">核对</button></div></form>'+
      '<p id="picture-feedback" class="feedback'+(wrong?' error':'')+'" role="status">'+escape(feedback)+'</p>';
  }

  function renderStep(id) {
    switch (practice.step) {
      case 0:
        return '<h2>看着水杯，听一句点单</h2>'+example(id)+
          '<p>可以给我一些水吗？</p><p class="picture-tip">换饮品时，只换高亮的部分。句子开头和结尾保留。</p>'+
          '<div class="controls">'+playExample(id,'听整句')+'</div>';
      case 1:
        return '<h2>听完以后，打出整句话</h2><p class="picture-tip">可以多听几遍，大小写和标点不影响核对。</p>'+
          '<div class="controls">'+playExample(id,'播放听写')+'</div>'+answerField(id)+
          control(revealed?'收起示范':'看一下示范','reveal',{kind:'link'})+
          (revealed ? example(id) : '');
      case 2:
        return '<h2>换一杯，保留原来的句型</h2><p class="picture-tip">先看图开口说，再打出来核对。茶和咖啡各练一次。</p>'+
          choices(swapIds,id)+frame()+answerField(id)+
          control(revealed?'收起提示':'我需要一点提示','reveal',{kind:'link'})+
          (revealed || practice.checked[id] ? '<div class="picture-hint"><strong>一种说法</strong>'+example(id)+playExample(id)+'</div>' : '');
      default:
        return '<h2>轮到你点单了</h2><p class="picture-tip">想象店员正在等你的回答。选一杯饮品，用英语说出完整的一句话。</p>'+
          choices(drinkIds,id)+recorder('录下我的点单')+
          control(revealed?'收起示范':'我说完了，看看示范','reveal',{kind:revealed?'secondary':'primary'})+
          (revealed ? '<div class="picture-hint"><strong>对照示范</strong>'+example(id)+playExample(id)+'</div>' : '');
    }
  }

  function canAdvance() {
    if (practice.step === 1) return practice.checked.water === true;
    if (practice.step === 2) return swapIds.every(id=>practice.checked[id]);
    return practice.step !== 3 || revealed;
  }

  function view() {
    const done = practice.step === stages.length;
    const id = activeDrink();
    const displayTitle = '<div class="picture-heading"><div><h1>看图换词说整句</h1><p class="sub">咖啡店点单</p></div>'+
      (!done && (practice.step === 0 || practice.step === 3) ? writingToggle() : '')+'</div>';
    const progress = '<ol class="picture-flow" aria-label="练习步骤">'+stages.map((name,i)=>
      '<li'+(practice.step===i?' aria-current="step"':'')+' class="'+(practice.step>i?'passed':'')+'"><span>'+
      (practice.step>i?'✓':i+1)+'</span>'+name+'</li>').join('')+'</ol>';
    let content;
    if (done) {
      content = '<article class="panel blank picture-complete"><h2>你已经练完四个步骤</h2>'+
        '<p class="intro">下次看到菜单，试试用 <b lang="en">Can I have …, please?</b> 点自己想喝的饮品。</p>'+
        '<div class="controls"><a class="primary" href="#listen-reply">接着练听力接话</a>'+control('再练一次','restart')+'<a class="secondary" href="#talk">去练情景对话</a></div></article>';
    } else {
      const nextLabel = ['开始听写','换一种饮品','自己点一杯','完成练习'][practice.step];
      const next = practice.step === 2 && !canAdvance() && practice.checked[id]
        ? control('练另一杯','drink',{kind:'primary',id:swapIds.find(item=>item!==id)})
        : control(nextLabel,'next',{kind:'primary',disabled:!canAdvance()});
      content = '<div class="picture-practice"><figure class="picture-visual">'+photo(id)+
        '<figcaption>'+drinks[id].name+'</figcaption></figure><article class="panel picture-task">'+renderStep(id)+
        '<div class="lessonFoot">'+(practice.step ? control('上一步','prev') : '<a class="secondary" href="#talk">回到情景对话</a>')+next+'</div></article></div>';
    }
    return '<section class="picture-page"><a class="back" href="#home">返回学习首页</a>'+displayTitle+progress+content+'</section>';
  }

  function writingContext() {
    if (practice.step !== 0 && practice.step !== 3) return null;
    const id = activeDrink();
    const model = practice.step === 0 || revealed;
    return {
      id:'picture-cafe/'+practice.step+'/'+id,
      examples:model ? [{key:'word',label:'整句',text:sentence(id)}] : [],
      showGuide:practice.step === 0,
      hint:model?'可以听示范，再把整句写一遍。':'看着饮品，试着写下你会怎么点单。'
    };
  }

  function normalize(value) {
    return value.normalize('NFKC').toLowerCase().replace(/\p{P}+/gu,' ').trim().replace(/\s+/g,' ');
  }

  function matches(id, value, allowAlternatives) {
    const answer = normalize(value);
    const phrases = [drinks[id].phrase, ...(allowAlternatives ? drinks[id].alternatives : [])];
    return phrases.some(phrase => answer === normalize(prefix+phrase+ending));
  }

  function reviewExercise(previousDrink, reviews) {
    const candidates = drinkIds.filter(id => id !== previousDrink);
    const id = candidates[reviews % candidates.length];
    return {
      visual:'<figure class="daily-drink">'+photo(id)+'<figcaption>'+drinks[id].name+'</figcaption></figure>',
      title:'换一杯，重新点单',
      prompt:'看着饮品，先开口说一句完整的点单，再打出整句核对。',
      answer:sentence(id),
      explanation:'保留句子的开头和礼貌的结尾，中间换成你想喝的饮品。',
      solutionAudio:playExample(id,'听完整示范'),
      accept:value=>matches(id,value,true)
    };
  }

  function submit(form) {
    if (practice.step !== 1 && practice.step !== 2) return;
    const id = activeDrink();
    const value = form.querySelector('#picture-input').value;
    const answer = normalize(value);
    const accepted = matches(id,value,practice.step===2);

    practice.drafts[id] = value;
    wrong = !accepted;
    if (accepted) {
      practice.checked[id] = true;
      feedback = practice.step === 1 ? '听写正确！接下来试着只换饮品。' : '对了！你已经用英语点了'+drinks[id].name+'。';
    } else if (!answer.startsWith('can i have ')) {
      feedback = '留意开头的 Can I have，再接上你想点的饮品。';
    } else if (!answer.endsWith(' please')) {
      feedback = '句尾还需要 please。再试一次。';
    } else if (practice.step === 1) {
      feedback = '再听一次，留意饮品前面的词和拼写。';
    } else {
      feedback = '句型对了。看看图，检查换进去的饮品和拼写。';
    }
    if (!accepted && answer) {
      const missedEnding = answer.startsWith('can i have ') && !answer.endsWith(' please');
      if (onMistake(id,missedEnding?'ending':'sentence')) feedback += ' 已加入今日复练。';
    }
    save();
    render();
    const focus = accepted
      ? document.querySelector('[data-picture-action="next"]:not(:disabled), .picture-task .lessonFoot [data-picture-action="drink"]')
      : document.querySelector('#picture-input');
    focus?.focus();
  }

  function input(field) {
    practice.drafts[activeDrink()] = field.value;
    feedback = '';
    const status = document.querySelector('#picture-feedback');
    if (status.textContent) status.textContent = '';
    save(false);
  }

  function leave() {
    revealed = false;
    feedback = '';
    wrong = false;
  }

  function action(button) {
    switch (button.dataset.pictureAction) {
      case 'reveal':
        revealed = !revealed;
        render();
        document.querySelector('[data-picture-action="reveal"]')?.focus();
        return;
      case 'drink': {
        const id = button.dataset.drink;
        if (id === activeDrink()) return;
        if (practice.step === 2 && swapIds.includes(id)) practice.swap = id;
        else if (practice.step === 3 && drinkIds.includes(id)) practice.challenge = id;
        else return;
        leave();
        clearMedia();
        save();
        render();
        document.querySelector('.picture-choice[aria-pressed="true"]')?.focus();
        return;
      }
      case 'next':
        if (!canAdvance() || practice.step >= stages.length) return;
        practice.step++;
        break;
      case 'prev':
        if (practice.step === 0) return;
        practice.step--;
        break;
      case 'restart':
        practice = fresh();
        break;
      default:
        return;
    }
    leave();
    clearMedia();
    save();
    render(true);
  }

  return {action, entry, input, leave, reviewExercise, submit, view, writingContext, drinkPhoto:photo};
};
