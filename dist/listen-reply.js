'use strict';

window.createListenReply = function createListenReply({
  escape, audioButton, icon, resource, recorder, render, play, clearMedia, notify, onHint
}) {
  const question = {text:'For here or to go?', audio:'phrases/listen-cafe-question.flac'};
  const branches = {
    here: {
      name:'在店里喝',
      alt:'咖啡店的餐桌、椅子和桌上的陶瓷杯',
      answer:'For here, please.',
      answerAudio:'phrases/listen-cafe-here-answer.flac',
      clerk:'Sure, you can take a seat.',
      clerkAudio:'phrases/listen-cafe-here-clerk.flac',
      meaning:'好的，你可以找个位置坐。',
      forms:['for here','here','dine in','eat in','for here is fine','i will have it here',
        'ill have it here','id like it for here','i want to drink it here','can i have it for here']
    },
    go: {
      name:'打包带走',
      alt:'柜台上折好袋口的牛皮纸外带袋和带盖咖啡杯',
      answer:'To go, please.',
      answerAudio:'phrases/listen-cafe-go-answer.flac',
      clerk:"Sure, I'll put it in a bag.",
      clerkAudio:'phrases/listen-cafe-go-clerk.flac',
      meaning:'好的，我帮你装进袋子里。',
      forms:['to go','takeout','take out','takeaway','take away','i will take it to go',
        'ill take it to go','id like it to go','can i get it to go','can i have it to go']
    }
  };

  const storageKey = 'soundsprout.zh.listen-reply.v1';
  const fresh = () => ({hints:0, draft:'', branch:''});
  let state = fresh();
  let feedback = '';
  let transcript = false;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved.draft === 'string') {
      state.draft = saved.draft.slice(0,160);
      if (Number.isInteger(saved.hints) && saved.hints >= 0 && saved.hints <= 4) state.hints = saved.hints;
      if (Object.hasOwn(branches,saved.branch) && pickBranch(state.draft) === saved.branch) state.branch = saved.branch;
    }
  } catch {
    // The dialogue can still be used without saved progress.
  }

  function save(showWarning = true) {
    try {
      localStorage.setItem(storageKey,JSON.stringify(state));
    } catch {
      if (showWarning) notify('浏览器暂时无法保存对话进度，你仍可以继续。');
    }
  }

  function pickBranch(value) {
    const normalized = value.normalize('NFKC').toLowerCase().replace(/[’']/g,'')
      .replace(/\p{P}+/gu,' ').trim().replace(/\s+/g,' ')
      .replace(/^please /,'').replace(/ (?:please|thanks|thank you)$/,'');
    return Object.keys(branches).find(id=>branches[id].forms.includes(normalized)) || '';
  }

  function sceneImage(id, decorative=false) {
    const alt = decorative ? '' : branches[id].alt;
    return '<span class="reply-photo" data-scene="'+id+'"><img src="'+resource('art/cafe-reply.webp')+'" alt="'+escape(alt)+'"></span>';
  }

  function entry() {
    return '<a class="picture-entry reply-entry" href="#listen-reply">'+sceneImage('go',true)+
      '<span><strong>听懂对方，再接一句</strong><small>听店员问话，选择堂食或外带。</small></span>'+
      '<span class="picture-entry-action">'+(state.branch?'查看对话':'去练接话')+'</span></a>';
  }

  function control(label, action, kind='secondary') {
    return '<button type="button" class="'+kind+'" data-reply-action="'+action+'">'+label+'</button>';
  }

  function listenQuestion(label='听店员问话') {
    return audioButton(question.audio,label,'soft',question.text);
  }

  function answerModel(id) {
    const branch = branches[id];
    return audioButton(branch.answerAudio,'听'+(id==='here'?'堂食':'外带')+'回答','soft',branch.answer);
  }

  function sceneClues() {
    return '<div class="reply-scenes">'+sceneImage('here')+sceneImage('go')+'</div>';
  }

  function guidance() {
    const labels = ['慢速播放','看英文字幕','看中文提示','看参考回答'];
    const caption = state.hints>=2 ? '<div class="cueBox reply-caption"><b lang="en">'+question.text+'</b>'+
      (state.hints>=3 ? '<p>在这里喝，还是打包带走？</p>' : '')+'</div>' : '';
    const examples = state.hints===4 ? '<div class="cueBox reply-caption"><strong>参考回答</strong>'+
      '<p lang="en">'+branches.here.answer+' / '+branches.go.answer+'</p>'+
      '<div class="controls">'+answerModel('here')+answerModel('go')+'</div></div>' : '';
    return '<div class="controls reply-help">'+
      (state.hints>0 ? '<button type="button" class="secondary" data-action="audio" data-rate="0.78" data-src="'+question.audio+
        '" data-word="'+escape(question.text)+'">'+icon('ear')+'再慢听一次</button>' : '')+
      (state.hints<labels.length ? control(labels[state.hints],'hint','link') : '')+
      '</div><div class="reply-guidance" aria-live="polite">'+caption+examples+'</div>';
  }

  function questionView() {
    return '<article class="panel learnCard reply-task"><h2>店员问了什么？</h2>'+
      '<p class="intro">先听一句，看看桌椅和纸袋，想想店员在确认什么。</p>'+
      '<div class="controls">'+listenQuestion()+'</div>'+guidance()+
      '<form id="reply-answer"><label for="reply-input">先开口回答，再输入你刚说的英文</label>'+
      '<div class="picture-input-row"><input type="text" class="field" id="reply-input" lang="en" maxlength="160" required'+
      ' autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="'+escape(state.draft)+'">'+
      '<button class="primary">回答店员</button></div></form>'+
      '<p id="reply-feedback" class="feedback error" role="status">'+escape(feedback)+'</p>'+
      recorder('录下我的回答')+'</article>';
  }

  function branchView() {
    const branch = branches[state.branch];
    return '<article class="panel learnCard reply-task"><h2>店员接着说</h2>'+
      '<p class="reply-recognized">你的选择 · '+branch.name+'</p><p class="reply-own-text" lang="en">'+escape(state.draft)+'</p>'+
      '<div class="controls">'+audioButton(branch.clerkAudio,'听店员接话','soft',branch.clerk)+
      control(transcript?'收起字幕':'看店员说了什么','transcript','link')+'</div>'+
      (transcript ? '<div class="cueBox reply-caption"><b lang="en">'+escape(branch.clerk)+'</b><p>'+escape(branch.meaning)+'</p></div>' : '')+
      recorder('录下我的回答')+
      '<div class="lessonFoot"><a class="secondary" href="#talk">返回情景对话</a>'+
      control('试试另一种回答','restart','primary')+'</div></article>';
  }

  function view() {
    return '<section class="reply-page"><a class="back" href="#talk">返回情景对话</a>'+
      '<h1>听懂对方，再接一句</h1><p class="sub reply-sub">咖啡店 · 结账前</p>'+
      '<div class="reply-layout">'+(state.branch ?
        '<figure class="reply-result-visual">'+sceneImage(state.branch)+'<figcaption>'+branches[state.branch].name+'</figcaption></figure>' :
        '<section aria-label="咖啡店里的两个画面">'+sceneClues()+'</section>')+
      (state.branch?branchView():questionView())+'</div></section>';
  }

  function reviewExercise() {
    return {
      title:'听店员的问题，再接一句', prompt:'先听问题，看一眼场景，再说出堂食或外带的回答。最后用键盘核对。',
      visual:'<div class="daily-reply-scenes">'+sceneClues()+'</div>',
      questionAudio:listenQuestion(), recordLabel:'录下我的回答',
      answer:branches.here.answer+' / '+branches.go.answer,
      explanation:'“For here” 表示在店里喝，“to go” 表示打包带走。',
      solutionAudio:'<div class="controls">'+answerModel('here')+answerModel('go')+'</div>',
      accept:value=>Boolean(pickBranch(value))
    };
  }

  function input(value) {
    state.draft=value;
    feedback='';
    document.querySelector('#reply-feedback').textContent='';
    save(false);
  }

  function submit(value) {
    if (state.branch || !value.trim()) return;
    state.draft=value;
    state.branch=pickBranch(value);
    if (!state.branch) {
      feedback='还没识别出你选的是哪一种。可以用一句简短的英文表达其中一个选择。';
      save();
      render();
      document.querySelector('#reply-input')?.focus();
      return;
    }
    feedback='';
    transcript=false;
    save();
    render();
    const branch=branches[state.branch];
    const button=document.querySelector('.reply-task [data-action="audio"]');
    button?.focus();
    play(branch.clerkAudio,button,branch.clerk);
  }

  function leave() {
    feedback='';
    transcript=false;
  }

  function action(button) {
    switch (button.dataset.replyAction) {
      case 'hint':
        if (state.branch || state.hints>=4) return;
        state.hints++;
        if (state.hints===1) onHint();
        save();
        render();
        (document.querySelector('[data-reply-action="hint"]') || document.querySelector('#reply-input'))?.focus();
        if (state.hints===1) play(question.audio,document.querySelector('.reply-help [data-action="audio"]'),question.text,0.78);
        break;
      case 'transcript':
        transcript=!transcript;
        render();
        document.querySelector('[data-reply-action="transcript"]')?.focus();
        break;
      case 'restart':
        clearMedia();
        state=fresh();
        leave();
        save();
        render(true);
        break;
    }
  }

  return {action, entry, input, leave, reviewExercise, submit, view};
};
