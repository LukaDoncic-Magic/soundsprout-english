'use strict';
const $ = s => document.querySelector(s);
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(window.ICONS[name] || '')+'</svg>';
const resource = path => window.BUNDLED?.[path] || path;
const stages = {
  sound:{name:'音标启蒙',desc:'看口形、做动作，记住每个声音',icon:'audio-lines'},
  words:{name:'生活词汇',desc:'把单词放进看得见的生活场景',icon:'book-open'},
  lines:{name:'开口短句',desc:'用学过的词，说出自己的第一句话',icon:'mic'},
  talk:{name:'情景对话',desc:'扮演对话中的你，练习真实的来回交流',icon:'messages-square'}
};
const lessons = [
  ...window.PHONICS.map(l => ({...l,stage:'sound',intro:l.goal,minutes:5,turns:[],cards:l.sounds.map(c=>({...c,en:c.word,note:c.tip}))})),
  ...window.COURSE_LESSONS
];
const byId = Object.fromEntries(lessons.map(l=>[l.id,l]));
const cards = Object.fromEntries(lessons.flatMap(l => l.cards.map((c,i) => [l.id+'_'+i,{...c,key:l.id+'_'+i,lesson:l.id,stage:l.stage}])));
const keyFor = (l,i) => l.id+'_'+i;
const initialState = () => ({done:[],sessions:{},notes:{},saved:{},last:''});
const storageKey='soundsprout.zh.v1';
const themeKey='soundsprout.theme';
function applyTheme(t){
 const dark=t==='dark'||(t!=='light'&&window.matchMedia?.('(prefers-color-scheme: dark)').matches);
 document.documentElement.dataset.theme=dark?'dark':'light';
 const tb=$('#theme-toggle');if(tb){tb.innerHTML=icon(dark?'sun':'moon');tb.setAttribute('aria-label',dark?'切换浅色模式':'切换深色模式')}
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#0b1120':'#f5f7fb';
}
applyTheme(localStorage.getItem(themeKey));
let state=initialState();
try {const data=JSON.parse(localStorage.getItem(storageKey));if(data && Array.isArray(data.done) && data.sessions && data.notes && data.saved) state={...state,...data}}catch{}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{toast('浏览器无法保存进度，本次仍可继续学习。')}}
function toast(s){$('#toast').textContent=s;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').textContent='',3200)}
function btn(text,action,cls='secondary',data='',ic=''){return '<button type="button" class="'+cls+'" data-action="'+action+'" '+data+'>'+ (ic?icon(ic):'')+text+'</button>'}
function audioButton(path,label='听示范',cls='secondary',word=''){return btn(esc(label),'audio',cls,'data-src="'+esc(path)+'" data-word="'+esc(word)+'" aria-label="'+esc(label)+'"','volume-2')}
function object(c){const pic=window.OBJECTS?.[c.emoji];return '<span class="object" aria-hidden="true">'+(pic?'<img src="'+resource(pic)+'" alt="">':esc(c.emoji))+'</span>'}
function badge(stage){return '<span class="stageIcon '+stage+'">'+icon(stages[stage].icon)+'</span>'}
function navigate(hash){if(location.hash==='#'+hash) render(true);else location.hash=hash}
function parts(){return location.hash.slice(1).split('/')}
function readyLesson(){if(byId[state.last]&&!state.done.includes(state.last))return byId[state.last];return lessons.find(l=>!state.done.includes(l.id))||lessons[0]}
function fmtIdx(n){return String(n).padStart(2,'0')}
const navs=[['home','layout-dashboard','首页'],['route','route','学习路线'],['playground','gamepad-2','游乐场'],['cards','layers-3','联想卡片'],['talk','messages-square','情景对话']];
const zhNavs=[['zh','layout-dashboard','Overview'],['zh/tones','audio-lines','4 Tones'],['zh/hanzi','book-open','Hanzi'],['zh/scenes','messages-square','Dialogues'],['zh/culture','layers-3','Culture']];
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function markActive(){if(!Array.isArray(state.days))state.days=[];const k=dayKey();if(!state.days.includes(k)){state.days.push(k);state.days=state.days.slice(-400);save()}}
function streak(){const set=new Set(state.days||[]);const d=new Date();if(!set.has(dayKey(d)))d.setDate(d.getDate()-1);let n=0;while(set.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}return n}
function dueCount(){const now=Date.now();return Object.values(state.saved).filter(s=>(s?.due||0)<=now).length}
function greeting(){const h=new Date().getHours();return h<5?'夜深了':h<11?'早上好':h<14?'中午好':h<18?'下午好':'晚上好'}
let previewIdx=0;
const previewKeys=()=>[keyFor(lessons[0],0),keyFor(lessons[0],1),keyFor(byId['words-2'],2)];
function home(){
 const l=readyLesson(), first=l===lessons[0], learned=state.done.length;
 const c=cards[previewKeys()[previewIdx]];const label=state.sessions[l.id]!=null&&!state.done.includes(l.id)?'继续学习':'开始学习';
 const date=new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(new Date());
 const heroImg=first?'<img class="heroArt" src="'+resource('art/harbor.jpg')+'" alt="戴船长帽的小羊站在橘红色渡船上">':'<div class="heroArt nextArt">'+object(l.cards[0])+'</div>';
 const fresh=!learned&&!(state.days||[]).length, s=streak(), due=dueCount();
 const stats='<div class="homeStats"><span class="stat'+(s?' hot':'')+'">'+icon('flame')+'<b>'+s+'</b> 天连续</span><span class="stat">'+icon('book-open')+'<b>'+learned+'</b> / '+lessons.length+' 课</span><a class="stat" href="#cards/due">'+icon('layers-3')+'<b>'+due+'</b> 张待复习</a></div>';
 const onboard=fresh?'<section class="onboard" aria-labelledby="onboard-title"><div class="onboardHead"><span class="onboardBadge">零基础入口</span><h2 id="onboard-title">第一次来？跟着这 3 步走</h2><p>不用注册、不用背单词表，先让耳朵听出区别。</p></div><ol class="onboardSteps">'+
  '<li><a href="challenge/index.html"><span class="stepNo">1</span><span><strong>60 秒试玩</strong><small>听出 sheep 和 ship 的区别</small></span></a></li>'+
  '<li><button type="button" data-action="start" data-id="'+lessons[0].id+'"><span class="stepNo">2</span><span><strong>上第一课</strong><small>5 分钟，记住 2 个音标</small></span></button></li>'+
  '<li><a href="#playground"><span class="stepNo">3</span><span><strong>挑个游戏玩</strong><small>'+playground.items.length+' 种玩法随便选</small></span></a></li></ol></section>':'';
 return '<div class="heading"><div><h1>'+greeting()+(fresh?'，欢迎来到声芽 🌱':'，今天练 5 分钟？')+'</h1><span class="date">'+icon('calendar-days')+esc(date)+'</span></div>'+stats+'</div>'+onboard+
 '<section class="hero">'+heroImg+'<div class="heroCopy"><div class="heroKicker"><span class="kickerDot"></span>今日推荐 <small>LESSON '+fmtIdx(lessons.indexOf(l)+1)+'</small></div><h2>'+esc(first?'一只羊，一艘船':l.title)+'</h2><p>'+esc(first?'想象小羊站在船头，用 sheep 和 ship 听出 /i/ 和 /ɪ/ 的区别。':l.intro)+'</p><div class="meta">'+icon(stages[l.stage].icon)+stages[l.stage].name+'<span>·</span>'+icon('clock-3')+'约 '+l.minutes+' 分钟</div><div class="heroBottom">'+btn(label,'start','primary','data-id="'+l.id+'"','play')+(first?'<a class="link" href="challenge/index.html">先玩 60 秒挑战</a>':'')+'</div></div></section>'+
 '<div class="quickRow"><a class="quick daily" href="daily/index.html"><span class="quickEmoji" aria-hidden="true">📅</span><span><strong>每日挑战</strong><small>今天的 3 道题，和朋友比一比</small></span></a>'+
 '<a class="quick review" href="#daily"><span class="quickEmoji" aria-hidden="true">🔁</span><span><strong>今日复练</strong><small>'+(dailyPractice.dueCount()?'有 '+dailyPractice.dueCount()+' 道错题到期':'答错的题会自动回来')+'</small></span></a>'+
 '<a class="quick task" href="#play/today"><span class="quickEmoji" aria-hidden="true">🔥</span><span><strong>三分钟任务</strong><small>攒连续打卡天数</small></span></a></div>'+
 '<section class="homeSection"><div class="sectionHead"><h2>今天玩点什么</h2><a class="link" href="#playground">全部 '+playground.items.length+' 种玩法 '+icon('chevron-right')+'</a></div>'+playground.featured()+'</section>'+
 '<div class="homeGrid"><section><div class="sectionHead"><h2>学习路线</h2><span class="sub">已完成 '+learned+' / '+lessons.length+' 课</span></div><div class="panel routeList">'+Object.entries(stages).map(([id,s])=>{const ls=lessons.filter(l=>l.stage===id);return '<button class="stageRow" data-action="stage" data-stage="'+id+'">'+badge(id)+'<span class="stageText"><strong>'+s.name+'</strong><small>'+s.desc+'</small></span><span class="stageCount">'+ls.filter(l=>state.done.includes(l.id)).length+' / '+ls.length+' 课</span>'+icon('chevron-right')+'</button>'}).join('')+'</div></section>'+
 '<section><div class="sectionHead"><h2>联想卡片</h2><a class="link" href="#cards">全部卡片 '+icon('chevron-right')+'</a></div><div class="memoryTile"><div class="memoryTop"><span class="inline">'+icon('layers-3')+' 画面记忆</span><span>'+fmtIdx(previewIdx+1)+' / 03</span></div><div class="memoryBody">'+object(c)+'<div class="symbolWord" lang="en">'+esc(c.en)+'</div><div class="trans">'+(c.ipa?'/'+esc(c.ipa)+'/　·　':'')+esc(c.zh)+'</div></div><div class="memoryFoot">'+audioButton(c.audio,'听例词','link',c.en)+btn('换一张','preview','link','','shuffle')+'</div></div></section></div>'
}
function route(stage,talkOnly=false){if(!stages[stage])stage='sound';const ls=lessons.filter(l=>l.stage===stage);const title=talkOnly?'情景对话':'学习路线';
 return '<h1>'+title+'</h1><p class="intro">'+(talkOnly?'听对方怎么说，想象自己就在现场，再用英语回答。':'从音标启蒙到生活对话。按顺序学，也可以打开感兴趣的一课。')+'</p>'+
 (stage==='talk'?'<div class="homePractice">'+speakingClub.entry()+actionIsland.entry()+practiceGames.entry()+shopOrders.entry()+officeEnglish.entry()+shortDrama.entry()+seekRoom.entry()+pictureSentence.entry()+listenReply.entry()+'</div>':'')+
 (!talkOnly?'<div class="tabs">'+Object.keys(stages).map(s=>'<a class="pill '+(s===stage?'on':'')+'" href="#route/'+s+'">'+stages[s].name+'</a>').join('')+'</div>':'')+
 '<div class="lessonGrid">'+ls.map((l,i)=>'<button class="lessonItem panel '+stage+'" data-action="start" data-id="'+l.id+'"><span class="topline"><span class="miniObj" aria-hidden="true">'+object(l.cards[0])+'</span><span>'+ (state.done.includes(l.id)?'✓ 已完成':state.sessions[l.id]!=null?'学习中':'约 '+l.minutes+' 分钟')+'</span></span><span class="tag">第 '+fmtIdx(i+1)+' 课</span><h3>'+esc(l.title)+'</h3><p>'+esc(l.intro)+'</p></button>').join('')+'</div>'
}
let face=false, feedback='', choice=null, passed=false, turnExample=false, turnAnswered=false, myReply='';
function resetInteractions(){face=false;feedback='';choice=null;passed=false;turnExample=false;turnAnswered=false;myReply=''}
function steps(l){return [...l.cards.flatMap((_,i)=>[{type:'card',i},{type:'recall',i}]),{type:'quiz'},...l.turns.map((_,i)=>({type:'turn',i})),{type:'finish'}]}
function currentStep(l){const all=steps(l);return all[Math.min(Math.max(0,Number(state.sessions[l.id])||0),all.length-1)]}
function sectionTitle(t){return ({card:'画面联想',recall:'遮住答案回忆',quiz:'课末小测',turn:'角色扮演',finish:'本课完成'})[t]}
function remember(key){if(!state.saved[key])state.saved[key]={due:0,level:0};save()}
function cleanCue(str){return String(str||'').replace(/\/[^/]+\//g,'这个音').replace(/[a-zA-Z][a-zA-Z'’ -]*/g,'这个词').replace(/。{2,}/g,'。')}
function mnemonic(c){return cleanCue(c.anchor||c.cue)}
function noteView(key){return state.notes[key]?'<p class="userNote">我的联想 · '+esc(state.notes[key])+'</p>':''}
function noteEdit(key){return '<details><summary>写下自己的联想</summary><label for="memo">什么画面最能帮你想起它？</label><textarea id="memo" class="field" rows="2" maxlength="240">'+esc(state.notes[key]||'')+'</textarea>'+btn('保存联想','note','soft','data-key="'+key+'"')+'</details>'}
function recorder(label='录下我的跟读',seconds=45){return '<div class="controls recorder">'+btn(esc(label),'record','secondary','data-record-label="'+esc(label)+'" data-record-seconds="'+seconds+'"','mic')+'<span class="ownPlayback"></span></div>'}
function studyCard(l,i){const c=cards[keyFor(l,i)];return '<div class="learnTop"><span class="inline">'+icon('layers-3')+' 联想卡 '+(i+1)+' / '+l.cards.length+'</span><span>'+btn(state.saved[c.key]?'已加入复习':'加入复习','bookmark','link','data-key="'+c.key+'"','bookmark')+practiceLab.wordButton(c.key)+'</span></div>'+
 '<div class="learnHero">'+object(c)+'<div>'+(c.symbol?'<div class="bigIPA">/'+esc(c.symbol)+'/</div><div><b lang="en">'+esc(c.en)+'</b>　/'+esc(c.ipa)+'/　'+esc(c.zh)+'</div>':'<div class="bigEn" lang="en">'+esc(c.en)+'</div><div>'+esc(c.zh)+'</div>')+'</div></div>'+
 '<div class="cueBox"><strong>'+ (c.symbol?'用动作找到这个音':'想象这个场景')+'</strong><p>'+esc(c.anchor||c.cue)+'</p></div>'+
 (c.symbol?'<p class="detailText">'+esc(c.cue)+'</p>':'')+'<p class="detailText">'+esc(c.note)+'</p>'+
 '<div class="controls">'+(c.soundAudio?audioButton(c.soundAudio,'听音标示范','soft'):'')+audioButton(c.audio,c.symbol?'听例词':'听示范','soft',c.en)+ '<button class="secondary" data-action="audio" data-rate="0.78" data-src="'+esc(c.audio)+'" data-word="'+esc(c.en)+'">'+icon('ear')+'慢速听</button></div>'+recorder()+noteView(c.key)+noteEdit(c.key)
}
const stableOptions={};
function optionsFor(c){if(stableOptions[c.key])return stableOptions[c.key];const pool=byId[c.lesson].cards.map(x=>x.symbol).filter(x=>x!==c.symbol);const opts=[c.symbol,...pool.slice(0,2)];for(let i=opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]]}return stableOptions[c.key]=opts}
function answers(opts,correct){return '<div class="choices">'+opts.map((opt,i)=>btn(esc(opt),'choose','choice '+(choice===i?(i===correct?'correct':'wrong'):''),'data-idx="'+i+'"'+(passed?' disabled':''))).join('')+'</div>'}
function feedbackUI(){return '<p role="status" class="feedback '+(passed?'':'error')+'">'+esc(feedback)+'</p>'}
function recall(l,i){const c=cards[keyFor(l,i)];const opts=c.symbol?optionsFor(c):[];return '<div class="recallScene">'+object(c)+'</div><p class="detailText">'+esc(mnemonic(c))+'</p><h2 class="question">'+(c.symbol?'这个动作和声音对应哪个音标？':l.stage==='words'?'看画面，拼出这个词。':'用英语说出这句话。')+'</h2>'+
 audioButton(c.audio,c.symbol?'听例词':'再听一遍','soft',c.en)+noteView(c.key)+
 (c.symbol?answers(opts.map(s=>'/'+s+'/'),opts.indexOf(c.symbol)):l.stage==='words'?'<form id="spell"><label for="spelling">'+esc(c.zh)+'</label><input class="field" id="spelling" placeholder="输入英文单词" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="secondary" '+(passed?'disabled':'')+'>核对拼写</button></form>':'<div class="controls">'+btn(face?'收起示范':'说完，看示范','flip','secondary')+'</div>')+
 (face?'<div class="cueBox"><strong>示范表达</strong><b lang="en">'+esc(c.en)+'</b><p>'+esc(c.zh)+'</p></div>':'')+
 (!c.symbol&&l.stage==='words'&&!passed?btn(face?'收起提示':'看看拼写提示','flip','link'):'')+feedbackUI()+
 (!c.symbol&&l.stage!=='words'?recorder():'')
}
function quiz(l){const q=l.quiz;return '<span class="tag">课末小测</span><h2 class="question">'+esc(q.prompt)+'</h2>'+(q.audio?'<div class="controls">'+audioButton(q.audio,'播放题目','soft',q.word)+'</div>':'')+answers(q.options,q.answer)+feedbackUI()}
function talk(l,i){const t=l.turns[i];return '<div class="learnTop">角色扮演 · 第 '+(i+1)+' / '+l.turns.length+' 轮</div><div class="talkBubble"><p lang="en">'+esc(t.en)+'</p><p>'+esc(t.zh)+'</p></div>'+audioButton(t.audio,'听对方说','soft',t.en)+'<div class="cueBox"><strong>轮到你了 '+esc(t.emoji)+'</strong><p>'+esc(t.cue)+'</p></div>'+recorder()+'<label for="reply">也可以写下你的回答</label><textarea id="reply" rows="2" class="field" placeholder="用英语回应对方">'+esc(myReply)+'</textarea><div class="controls">'+btn('我说好了，对照示范','respond','primary')+(turnExample?'':btn('需要一点提示','talkHint','link'))+'</div>'+
 (turnExample?'<div class="cueBox"><strong>一种自然的回答</strong><p lang="en">'+esc(t.model)+'</p>'+audioButton(t.modelAudio,'听回答','link',t.model)+'<div class="detailText">也可以说 '+t.alternatives.map(esc).join(' / ')+'</div></div>':'')+
 (turnAnswered?'<p class="feedback">对照场景目标和示范，听听自己有没有把意思说清楚。</p>':'')
}
function writingToggle() {
 return '<button type="button" class="secondary writing-toggle" data-writing-toggle aria-controls="writing-panel" aria-expanded="false"><span aria-hidden="true">✎</span> 跟写面板</button>';
}
function writingExample(card) {
 if (card.symbol) return {key:'symbol',label:'音标',text:card.symbol};
 return {key:'word',label:card.stage==='words'?'单词':'短句',text:card.en};
}
function writingExercise(page, lesson) {
 if (page === 'cards' && cards[reviewKey]) {
  const card = cards[reviewKey];
  return {
   id:'review/'+reviewKey,
   examples:face?[writingExample(card)]:[],
   ipa:Boolean(card.symbol),
   hint:face?'对照答案，把刚才想起的内容再写一遍。':'先看画面，试着把想起的内容写下来。'
  };
 }
 if (page !== 'lesson' || !lesson) return null;
 const step = currentStep(lesson);
 if (step.type === 'finish') return null;
 if (step.type === 'quiz') {
  return {id:lesson.id+'/quiz',examples:[],ipa:lesson.stage==='sound',hint:'听题或看提示，在这里写下你的想法。'};
 }
 if (step.type === 'turn') {
  return {
   id:lesson.id+'/turn/'+step.i,
   examples:turnExample?[{key:'reply',label:'示范回答',text:lesson.turns[step.i].model}]:[],
   hint:turnExample?'对照示范，也可以写下自己的说法。':'先想象场景，再把你想说的话写下来。'
  };
 }
 const card = cards[keyFor(lesson,step.i)];
 const learning = step.type === 'card';
 const examples = learning || face || passed ? [writingExample(card)] : [];
 if (learning && card.symbol) examples.push({key:'word',label:'例词',text:card.en});
 return {
  id:card.key+'/'+step.type,
  examples,
  ipa:Boolean(card.symbol),
  showGuide:learning,
  hint:learning?'照着范字练一遍，再隐藏范字试着回忆。':'凭画面或声音回忆，写下你想到的内容。'
 };
}
function study(l){const all=steps(l),idx=Math.min(Number(state.sessions[l.id])||0,all.length-1),st=all[idx];
 const done=st.type==='finish';const canContinue=st.type==='card'||(st.type==='recall'&&(passed||(!l.cards[st.i].symbol&&l.stage!=='words'&&face)))||(st.type==='quiz'&&passed)||(st.type==='turn'&&turnAnswered);
 return '<div class="narrow"><a class="back" href="#'+(l.stage==='talk'?'talk':'route/'+l.stage)+'">'+icon('chevron-left')+' 返回'+(l.stage==='talk'?'情景对话':'学习路线')+'</a><div class="lessonTitle">'+badge(l.stage)+'<div><div class="tag">'+stages[l.stage].name+'</div><h1>'+esc(l.title)+'</h1></div></div><div class="stepHeader"><div class="spread"><span class="sub">'+sectionTitle(st.type)+'</span><div class="stepActions"><span class="sub">'+(done?'已完成':('步骤 '+(idx+1)+' / '+(all.length-1)))+'</span>'+(done?'':writingToggle())+'</div></div><div class="meter"><span style="width:'+Math.round(idx/(all.length-1)*100)+'%"></span></div></div><article class="panel learnCard">'+
 (done?'<div class="recallScene"><span class="roundSymbol sound" style="margin:auto">'+icon('check')+'</span><h2 class="question">学完了「'+esc(l.title)+'」</h2><p>本课的 '+l.cards.length+' 张联想卡已放入复习。下次先凭画面回忆，再听一遍。</p></div>':st.type==='card'?studyCard(l,st.i):st.type==='recall'?recall(l,st.i):st.type==='quiz'?quiz(l):talk(l,st.i))+'</article><div class="lessonFoot">'+
 (done?'<a class="secondary" href="#cards/saved">复习联想卡</a>'+ (lessons.indexOf(l)<lessons.length-1?btn('学习下一课','start','primary','data-id="'+lessons[lessons.indexOf(l)+1].id+'"'):'<a class="primary" href="#home">返回首页</a>'):btn(idx?'上一步':'返回课程','prev','secondary')+btn(st.type==='card'?'试着回忆':idx===all.length-2?'完成本课':'下一步','next','primary',canContinue?'':'disabled'))+'</div></div>'
}
let reviewKey='',reviewIdx=0;
function reviewPool(filter){return Object.values(cards).filter(c=>filter==='saved'?state.saved[c.key]:filter==='due'?state.saved[c.key]?.due<=Date.now():stages[filter]?c.stage===filter:true)}
function review(filter='all'){
 const pool=reviewPool(filter);reviewIdx=Math.min(Math.max(reviewIdx,0),Math.max(0,pool.length-1));const c=pool[reviewIdx];reviewKey=c?.key||'';
 const filters=[['all','全部'],['due','到期复习'],['saved','我的复习'],...Object.entries(stages).map(([k,v])=>[k,v.name])];
 const body=c?'<div class="reviewCenter"><article class="panel learnCard"><div class="learnTop"><span class="tag">'+stages[c.stage].name+'</span><div class="stepActions"><span>'+ (reviewIdx+1)+' / '+pool.length+'</span>'+writingToggle()+'</div></div><div class="recallScene">'+object(c)+'</div><h2>'+esc(face?(c.symbol?'/'+c.symbol+'/ · '+c.en:c.en):(c.symbol?'从画面想起音标':'从画面想起英语'))+'</h2><div class="cueBox"><strong>'+ (face?'联想与发音':'记忆线索')+'</strong><p>'+esc(face?(c.anchor||c.cue):mnemonic(c))+'</p></div>'+noteView(c.key)+
 (face?'<p>'+esc(c.zh)+'　'+esc(c.ipa?'/'+c.ipa+'/':'')+'</p><div class="controls">'+(c.soundAudio?audioButton(c.soundAudio,'听音标示范','soft'):'')+audioButton(c.audio,'听示范','soft',c.en)+'</div><div class="controls">'+btn('还没记住','rate','secondary','data-level="again"')+btn('想起来了','rate','primary','data-level="good"')+'</div>':btn('想好了，看答案','flip','primary'))+'</article><div class="lessonFoot">'+btn('上一张','reviewPrev','secondary',reviewIdx?'':'disabled')+btn('下一张','reviewNext','secondary',reviewIdx<pool.length-1?'':'disabled')+'</div></div>':
 '<div class="panel blank"><h2>'+ (filter==='due'?'暂时没有到期的卡片':'还没有收藏的卡片')+'</h2><p class="intro">学完一课，或在学习卡上点「加入复习」，就能在这里练习。</p><a class="primary" href="#route/sound">去学音标</a></div>';
 return '<h1>联想卡片</h1><p class="intro">先看画面、做动作，说出你想起的声音或英语，再翻开答案。</p><div class="tabs">'+filters.map(([k,v])=>'<a class="pill '+(filter===k?'on':'')+'" href="#cards/'+k+'">'+v+'</a>').join('')+'</div>'+body
}
function openDialog(title,body){$('#dialogTitle').textContent=title;$('#dialogBody').innerHTML=body;$('#modal').showModal()}
function progress(){
 openDialog('我的学习进度','<div class="stats"><div><b class="count">'+state.done.length+' / '+lessons.length+'</b><small>已完成课数</small></div><div><b class="count">'+Object.keys(state.saved).length+'</b><small>复习卡片</small></div></div><div class="progressList">'+Object.entries(stages).map(([k,s])=>{const ls=lessons.filter(l=>l.stage===k);return '<div class="spread"><b>'+s.name+'</b><span>'+ls.filter(l=>state.done.includes(l.id)).length+' / '+ls.length+' 课</span></div>'}).join('')+'</div><p class="footnote">进度和个人联想保存在当前浏览器。跟读录音仅供当次回放。</p>')
}
function shortcutsHelp(){
 const isZh=parts()[0]==='zh';
 const rows=isZh
  ?[['1 – 5','Switch sidebar tabs (Overview → Culture)'],['D','Toggle Dark / Light mode'],['L','Switch Learn Chinese ⇄ Learn English'],['?','Show this keyboard shortcuts guide'],['Esc','Close dialog']]
  :[['1 – 5','切换左侧主导航（首页 → 情景对话）'],['Space / R','播放或重听当前卡片示范音频'],['← / →','课内上一步 / 下一步，或切换复习卡片'],['D','一键切换深色 / 浅色模式'],['L','一键切换 学英语 ⇄ Learn 中文'],['?','打开快捷键说明'],['Esc','关闭当前弹窗']];
 openDialog(isZh?'Keyboard Shortcuts':'键盘快捷键','<div class="kbdList">'+rows.map(([k,d])=>'<div class="kbdRow"><kbd>'+k+'</kbd><span>'+d+'</span></div>').join('')+'</div>')
}
function sources(){openDialog('开源项目与素材','<div class="source"><strong>Qwerty Learner · 约 2.4 万星</strong><p>借鉴发音、音标提示和默写练习，用画面与声音引导英文拼写。</p><a href="https://github.com/RealKai42/qwerty-learner" target="_blank" rel="noreferrer">查看 GitHub 项目</a></div><div class="source"><strong>Enjoy · 所在仓库约 4.0 万星</strong><p>借鉴逐句听读与录音对比，用自己的声音练习对话。星数核对于 2026 年 12 月 1 日。</p><a href="https://github.com/ZuodaoTech/everyone-can-use-english" target="_blank" rel="noreferrer">查看 GitHub 项目</a></div><div class="source"><strong>课程、词典与音频</strong><p>中文联想和情景为本应用编写。美式例词参考 CMUdict，例词与课句使用 Piper 合成。音标示范包含真人录音和合成音频，部分辅音带有辅助元音。</p><a href="https://github.com/cmusphinx/cmudict" target="_blank" rel="noreferrer">CMUdict</a> · <a href="https://github.com/NewDanishPhonetics/IPA-sound-files" target="_blank" rel="noreferrer">IPA 音频</a> · <a href="https://github.com/OHF-Voice/piper1-gpl" target="_blank" rel="noreferrer">Piper</a></div><div class="source"><strong>插画与图标</strong><p>首课场景和咖啡店饮品图由 ImageGen 生成。记忆图示来自 OpenMoji（CC BY-SA 4.0），界面图标来自 Lucide（ISC / MIT）。</p><a href="https://openmoji.org/" target="_blank" rel="noreferrer">OpenMoji</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">图示许可</a> · <a href="https://lucide.dev/license" target="_blank" rel="noreferrer">Lucide 许可</a></div>'+ (window.LICENSE_TEXT?'<details><summary>素材授权原文</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(window.LICENSE_TEXT)+'</pre></details>':'<a href="licenses/notices.txt" target="_blank">素材授权原文</a>'))}
function render(top=false){
 const [page,arg,extra]=parts();const l=byId[arg];const isZh=page==='zh';
 if(!isZh)window.zhHub?.stopAudio();
 if(page&&!['home','route','cards','talk','playground','zh'].includes(page))markActive();
 const sw=$('#track-switch'), br=$('.brand'), brTxt=$('.brand > span:last-child');
 if(sw){sw.href=isZh?'#home':'#zh';sw.textContent=isZh?'🇨🇳 学英语':'🌏 Learn 中文';sw.classList.toggle('is-zh',isZh)}
 if(br){br.href=isZh?'#zh':'#home'}
 if(brTxt){brTxt.textContent=isZh?'SoundSprout 中文':'声芽英语'}
 if(isZh){
  const cur=arg?'zh/'+arg:'zh';
  $('#nav').innerHTML=zhNavs.map(([id,ic,name],i)=>'<a class="'+(cur===id?'active':'')+'" '+(cur===id?'aria-current="page"':'')+' href="#'+id+'">'+icon(ic)+'<span class="navLabel">'+name+'</span><kbd class="navKey">'+(i+1)+'</kbd></a>').join('');
  $('#main-content').innerHTML=window.zhHub.view(arg);
  window.writingPad.setContext(null);
  document.title=($('#main h1')?.textContent||'Learn Chinese')+' · SoundSprout';
  if(top){window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
  window.zhHub.mount(arg);
  syncRecorder();
  return;
 }
 let active=['daily','word-sprint','play','lab','challenges','town','studio','sound-match','arcade','action-island','playground'].includes(page)?'playground':['picture','listen-reply','seek-room','short-drama','office-english','shop-orders','club','ai'].includes(page)?'talk':page==='lesson'?(l?.stage==='talk'?'talk':'route'):page||'home';
 if(!navs.some(n=>n[0]===active))active='home';
 $('#nav').innerHTML=navs.map(([id,ic,name],i)=>'<a class="'+(active===id?'active':'')+'" '+(active===id?'aria-current="page"':'')+' href="#'+id+'">'+icon(ic)+'<span class="navLabel">'+name+'</span><kbd class="navKey">'+(i+1)+'</kbd></a>').join('');
 $('#main-content').innerHTML=page==='arcade'?miniGames.view(arg,extra):page==='action-island'?actionIsland.view(arg):page==='sound-match'?soundMatch.view(arg):page==='ai'?aiCoach.view(arg):page==='studio'?studio.view(arg):page==='town'?town.view(arg,extra):page==='club'?speakingClub.view(arg):page==='challenges'?challengeWorkshop.view(arg):page==='lab'?practiceLab.view(arg):page==='play'?practiceGames.view(arg):page==='shop-orders'?shopOrders.view():page==='office-english'?officeEnglish.view():page==='short-drama'?shortDrama.view():page==='word-sprint'?wordSprint.view():page==='seek-room'?seekRoom.view():page==='listen-reply'?listenReply.view():page==='daily'?dailyPractice.view():page==='picture'?pictureSentence.view():page==='lesson'&&l?study(l):page==='route'?route(arg):page==='talk'?route('talk',true):page==='cards'?review(arg||'all'):page==='playground'?playground.view(arg):home();
 window.writingPad.setContext(page==='picture'?pictureSentence.writingContext():writingExercise(page,l));
 document.title=($('#main h1')?.textContent||'学习工作台')+' · 声芽英语';
 if(top){window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
 if(page==='studio')studio.mount(arg);
 if(page==='ai')aiCoach.mount();
 syncRecorder()
}
let currentAudio=null,mediaStream=null,rec=null,ownUrl='',pendingMic=false,generation=0,recordTimer=0,recordStart=0;
function silence(){if(currentAudio){currentAudio.pause();currentAudio=null}window.zhHub?.stopAudio();document.querySelectorAll('.isPlaying').forEach(e=>e.classList.remove('isPlaying'));if(window.speechSynthesis)window.speechSynthesis.cancel()}
function cleanupRecording(){generation++;pendingMic=false;clearTimeout(recordTimer);if(rec?.state==='recording')rec.stop();rec=null;mediaStream?.getTracks().forEach(t=>t.stop());mediaStream=null;if(ownUrl)URL.revokeObjectURL(ownUrl);ownUrl=''}
function syncRecorder(){
 const on=rec?.state==='recording', busy=pendingMic||Boolean(rec);
 document.querySelectorAll('[data-action="record"]').forEach(b=>{
  b.classList.toggle('recording',on);
  b.innerHTML=icon(on?'square':'mic')+(on?'停止录音':pendingMic?'等待麦克风…':busy?'正在处理录音…':ownUrl?'重新录音':esc(b.dataset.recordLabel||'录下我的跟读'));
  b.disabled=busy&&!on;
 });
 document.querySelectorAll('.ownPlayback').forEach(e=>e.innerHTML=ownUrl&&!busy?btn('听我的录音','own','soft','','play'):'');
 document.querySelectorAll('[data-requires-take]').forEach(b=>b.disabled=busy||!ownUrl);
 document.querySelectorAll('button[data-disable-during-take],[data-disable-during-take] button').forEach(b=>b.disabled=busy);
}
function takeRecording(){
 if(rec||pendingMic)return '';
 const url=ownUrl;
 ownUrl='';
 return url;
}
function play(src,button,word='',rate=1,repeats=1,onComplete,player){
 if(!src)return;
 const playing=button?.classList.contains('isPlaying');
 silence();
 if(playing)return;
 if(rec||pendingMic){
  toast('先完成录音，再播放示范。');
  onComplete?.(false);
  return;
 }
 const audio=player||new Audio();
 audio.src=resource(src);
 currentAudio=audio;
 audio.playbackRate=rate;
 button?.classList.add('isPlaying');
 const playAudio=()=>audio.play().catch(error=>{
  button?.classList.remove('isPlaying');
  if(error.name==='AbortError'||currentAudio!==audio)return;
  if(onComplete){
   toast('当前句子未能播放，可以重新播放句单。');
   onComplete(false);
  }else if(word&&window.speechSynthesis){
   const utterance=new SpeechSynthesisUtterance(word);
   utterance.lang='en-US';
   utterance.rate=rate*.9;
   utterance.onerror=()=>toast('音频未能播放，请检查浏览器的音频设置。');
   speechSynthesis.speak(utterance);
  }else{
   toast('音频未能播放，请检查浏览器的音频设置。');
  }
 });
 audio.onended=()=>{
  if(currentAudio!==audio)return;
  if(--repeats>0){
   audio.currentTime=0;
   playAudio();
   return;
  }
  button?.classList.remove('isPlaying');
  currentAudio=null;
  onComplete?.(true);
 };
 playAudio();
}
function speakEnglish(line,rate=1,onComplete){
 if(rec||pendingMic){toast('先结束录音，再听示范。');onComplete?.(false);return;}
 if(!window.SpeechSynthesisUtterance||!window.speechSynthesis){
  toast('这台设备暂时没有可用的英文语音。');onComplete?.(false);return;
 }
 silence();
 const utterance=new SpeechSynthesisUtterance(line);
 utterance.lang='en-US';
 utterance.rate=rate;
 const voice=speechSynthesis.getVoices().find(item=>item.localService&&/^en[-_]/i.test(item.lang));
 if(voice)utterance.voice=voice;
 utterance.onend=()=>onComplete?.(true);
 utterance.onerror=error=>{
  if(['canceled','interrupted'].includes(error.error))return;
  toast('英文示范暂时无法播放。');
  onComplete?.(false);
 };
 speechSynthesis.speak(utterance);
}
async function record(seconds=45){
 if(rec?.state==='recording'){
  if(performance.now()-recordStart<450){toast('再录一小会儿，然后停止。');return}
  rec.stop();syncRecorder();return
 }
 if(rec||pendingMic)return;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('当前浏览器无法录音。可以朗读后对照示范，对话中也可以打字。');return}
 silence();const gen=generation;pendingMic=true;syncRecorder();
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(gen!==generation){stream.getTracks().forEach(t=>t.stop());return}
 mediaStream=stream;const r=new MediaRecorder(stream);rec=r;const parts=[];r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
 r.onstop=()=>{
  stream.getTracks().forEach(t=>t.stop());if(gen!==generation)return;clearTimeout(recordTimer);
  if(parts.length){if(ownUrl)URL.revokeObjectURL(ownUrl);ownUrl=URL.createObjectURL(new Blob(parts,{type:r.mimeType||parts[0].type}));}
  else toast('这次没有录到声音，可以再试一次。');
  rec=null;mediaStream=null;syncRecorder();
 };
 r.onerror=()=>{
  if(gen!==generation)return;
  generation++;clearTimeout(recordTimer);stream.getTracks().forEach(t=>t.stop());rec=null;mediaStream=null;pendingMic=false;
  toast('录音中断，可以重新录制。');syncRecorder();
 };
 r.start();recordStart=performance.now();recordTimer=setTimeout(()=>{if(r.state==='recording'){r.stop();syncRecorder();}},seconds*1000)
 }catch(e){if(gen===generation){mediaStream?.getTracks().forEach(t=>t.stop());mediaStream=null;rec=null;toast(e.name==='NotAllowedError'?'麦克风未获授权。你可以直接跟读，或在对话框中打字。':'麦克风不可用，可以直接跟读或打字。')}}finally{if(gen===generation){pendingMic=false;syncRecorder()}}
}
function advance(l,dir){const all=steps(l);const pos=Number(state.sessions[l.id])||0;if(pos+dir<0){navigate(l.stage==='talk'?'talk':'route/'+l.stage);return}const next=Math.min(all.length-1,pos+dir);state.sessions[l.id]=next;state.last=l.id;if(all[next].type==='finish'){speakingClub.recordLesson(l.id);if(!state.done.includes(l.id))state.done.push(l.id);l.cards.forEach((_,i)=>{const k=keyFor(l,i);if(!state.saved[k])state.saved[k]={due:0,level:0}})}save();resetInteractions();silence();cleanupRecording();render(true)}
function start(l){if(!l)return;if(currentStep(l).type==='finish')state.sessions[l.id]=0;else state.sessions[l.id]??=0;state.last=l.id;save();navigate('lesson/'+l.id)}
function checkChoice(l,n){
 const st=currentStep(l);const q=st.type==='quiz'?l.quiz:null;
 const c=q?null:cards[keyFor(l,st.i)];const answer=q?q.answer:optionsFor(c).indexOf(c.symbol);choice=n;passed=n===answer;
 feedback=passed?(q?(q.explanation||q.explain||'答对了！'):('答对了！'+c.en+' 中的目标音是 /'+c.symbol+'/。')):(q?'再想一想场景，或重新听题，试试另一个选项。':'再做一次画面里的动作，听听例词，然后重选。');
 if(!passed){
  if(c) remember(c.key);
  const added=c?dailyPractice.record('card',c.key):dailyPractice.recordQuiz(l);
  if(added) feedback+=' 已加入今日复练。';
 }
 render();
 if(passed) $('.lessonFoot [data-action=next]')?.focus();
 else $('.choice[data-idx="'+n+'"]')?.focus()
}
function gradeReview(remembered){
 const item=state.saved[reviewKey]||{level:0,due:0};item.level=remembered?Math.min(item.level+1,5):0;
 const days=[0,1,3,7,14,30];item.due=Date.now()+(remembered?days[item.level]*86400000:600000);state.saved[reviewKey]=item;save();
 if(!remembered) dailyPractice.record('card',reviewKey);
 toast(remembered?days[item.level]+' 天后再复习':'10 分钟后再复习');if(parts()[1]!=='due')reviewIdx=(reviewIdx+1)%Math.max(1,reviewPool(parts()[1]||'all').length);face=false;silence();render()
}
function clearPracticeMedia(){silence();cleanupRecording()}
const miniGames=window.createMiniGames({escape:esc,object,icon,audioButton,play,recorder,render,stopAudio:clearPracticeMedia});
const actionIsland=window.createActionIsland({escape:esc,icon,object,render,speak:speakEnglish,stopAudio:silence,onMiss:word=>{const target=String(word).toLowerCase();const card=Object.values(cards).find(item=>{const en=String(item.en||'').toLowerCase().replace(/[^a-z]+/g,' ').trim();return en===target||en.split(' ')[0]===target});if(card){dailyPractice.record('card',card.key);return true}return false}});
const pictureSentence=window.createPictureSentence({
 escape:esc,audioButton,resource,recorder,writingToggle,render,clearMedia:clearPracticeMedia,notify:toast,
 onMistake:(drink,reason)=>dailyPractice.record('picture',reason,drink)
});
const listenReply=window.createListenReply({
 escape:esc,audioButton,icon,resource,recorder,render,play,clearMedia:clearPracticeMedia,notify:toast,
 onHint:()=>dailyPractice.record('listen','cafe-service')
});
const officeEnglish=window.createOfficeEnglish({
 escape:esc,icon,resource,audioButton,recorder,render,clearMedia:clearPracticeMedia,notify:toast,
 onMiss:id=>dailyPractice.record('office',id)
});
const shopOrders=window.createShopOrders({
 escape:esc,resource,photo:pictureSentence.drinkPhoto,audioButton,recorder,play,render,clearMedia:clearPracticeMedia,notify:toast,
 onMiss:id=>dailyPractice.record('shop',id)
});
const dailyPractice=window.createDailyPractice({
 escape:esc,audioButton,object,icon,mnemonic,recorder,render,clearMedia:clearPracticeMedia,notify:toast,
 cards,lessons:byId,pictureSentence,listenReply,officeEnglish,shopOrders
});
const seekRoom=window.createSeekRoom({escape:esc,audioButton,icon,object,resource,recorder,render,clearMedia:clearPracticeMedia});
const wordSprint=window.createWordSprint({
 cards,escape:esc,icon,object,mnemonic,audioButton,play,stopAudio:silence,render,
 onMiss:key=>dailyPractice.record('card',key)
});
const shortDrama=window.createShortDrama({escape:esc,icon,resource,audioButton,play,recorder,takeRecording,clearMedia:clearPracticeMedia,render});
const practiceGames=window.createPracticeGames({escape:esc,object,icon,audioButton,recorder,render,clearMedia:clearPracticeMedia,notify:toast});
const soundMatch=window.createSoundMatch({escape:esc,object,icon,audioButton,play,render,stopAudio:silence,notify:toast});
const practiceLab=window.createPracticeLab({escape:esc,object,icon,audioButton,recorder,play,render,clearMedia:clearPracticeMedia,notify:toast,cards});
const challengeWorkshop=window.createChallengeWorkshop({escape:esc,object,icon,audioButton,render,clearMedia:clearPracticeMedia,notify:toast});
const speakingClub=window.createSpeakingClub({escape:esc,object,icon,audioButton,recorder,play,stopAudio:silence,render,clearMedia:clearPracticeMedia,notify:toast,lessons:byId,speak:speakEnglish});
const town=window.createTown({escape:esc,icon,object,resource,audioButton,play,render,clearMedia:clearPracticeMedia,navigate,notify:toast,lessons:byId,onComplete:speakingClub.recordTown,onMistake:id=>studio.remember(id)});
const studio=window.createStudio({escape:esc,icon,object,resource,audioButton,play,stopAudio:silence,render,clearMedia:clearPracticeMedia,recorder,notify:toast,isRecording:()=>!!rec||pendingMic,cards});
const aiCoach=window.createAiCoach({escape:esc,icon,object,render,notify:toast,navigate,speak:speakEnglish,recorder,
 recordedBlob:async()=>ownUrl ? (await fetch(ownUrl)).blob() : null,clearMedia:clearPracticeMedia,
 client:window.createAiClient(resource),savePhrase:speakingClub.saveAiPhrase,recordCompletion:speakingClub.recordAi});
document.addEventListener('click',e=>{
 const miniControl=e.target.closest('[data-mini-action]');
 if(miniControl&&!miniControl.disabled&&parts()[0]==='arcade'){miniGames.action(miniControl);return;}
 const islandControl=e.target.closest('[data-island-action]');
 if(islandControl&&!islandControl.disabled&&parts()[0]==='action-island'){actionIsland.action(islandControl);return;}
 const matchControl=e.target.closest('[data-match-action]');
 if(matchControl&&!matchControl.disabled&&parts()[0]==='sound-match'){soundMatch.action(matchControl,e);return;}
 const aiControl=e.target.closest('[data-ai-action]');
 if(aiControl&&!aiControl.disabled&&parts()[0]==='ai'){aiCoach.action(aiControl);return;}
 if(parts()[0]==='studio'){
  const control=e.target.closest('[data-studio-action]');
  if(control&&!control.disabled){studio.action(parts()[1],control);return;}
  if(e.target.matches('[data-studio-photo-image]')){studio.photoPoint(e.target,e);return;}
 }
 const townControl=e.target.closest('[data-town-action]');
 if(townControl&&!townControl.disabled&&parts()[0]==='town'){
  town.action(parts()[1],parts()[2],townControl);
  return;
 }
 const clubControl=e.target.closest('[data-club-action]');
 if(clubControl&&!clubControl.disabled&&parts()[0]==='club'){
  speakingClub.action(parts()[1],clubControl);
  return;
 }
 const challengeControl=e.target.closest('[data-challenge-action]');
 if(challengeControl&&!challengeControl.disabled&&parts()[0]==='challenges'){
  challengeWorkshop.action(parts()[1],challengeControl);
  return;
 }
 const labControl=e.target.closest('[data-lab-action]');
 if(labControl&&!labControl.disabled&&parts()[0]==='lab'){
  practiceLab.action(parts()[1],labControl);
  return;
 }
 const gameControl=e.target.closest('[data-game-action]');
 if(gameControl&&!gameControl.disabled&&parts()[0]==='play'){
  practiceGames.action(parts()[1],gameControl);
  return;
 }
 const shopControl=e.target.closest('[data-shop-action]');
 if(shopControl&&!shopControl.disabled&&parts()[0]==='shop-orders'){
  shopOrders.action(shopControl);
  return;
 }
 const officeControl=e.target.closest('[data-office-action]');
 if(officeControl&&!officeControl.disabled&&parts()[0]==='office-english'){
  officeEnglish.action(officeControl);
  return;
 }
 const dubControl=e.target.closest('[data-dub-action]');
 if(dubControl&&!dubControl.disabled&&parts()[0]==='short-drama'){
  shortDrama.action(dubControl);
  return;
 }
 const zhControl=e.target.closest('[data-zh]');
 if(zhControl&&parts()[0]==='zh'){
  window.zhHub.handleClick(zhControl,()=>render());
  return;
 }
 const sprintControl=e.target.closest('[data-sprint-action]');
 if(sprintControl&&!sprintControl.disabled&&parts()[0]==='word-sprint'){
  wordSprint.action(sprintControl);
  return;
 }
 const seekControl=e.target.closest('[data-seek-action]');
 if(seekControl&&!seekControl.disabled&&parts()[0]==='seek-room'){
  seekRoom.action(seekControl);
  return;
 }
 const replyControl=e.target.closest('[data-reply-action]');
 if(replyControl&&!replyControl.disabled&&parts()[0]==='listen-reply'){
  listenReply.action(replyControl);
  return;
 }
 const dailyControl=e.target.closest('[data-daily-action]');
 if(dailyControl&&!dailyControl.disabled&&parts()[0]==='daily'){
  dailyPractice.action(dailyControl);
  return;
 }
 const pictureControl=e.target.closest('[data-picture-action]');
 if(pictureControl&&!pictureControl.disabled&&parts()[0]==='picture'){
  pictureSentence.action(pictureControl);
  return;
 }
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const d=b.dataset;const [,arg]=parts();const l=byId[arg];
 switch(d.action){
 case 'start':start(byId[d.id]);break;
 case 'stage':navigate('route/'+d.stage);break;
 case 'preview':previewIdx=(previewIdx+1)%3;silence();render();break;
 case 'progress':progress();break;
 case 'shortcuts':shortcutsHelp();break;
 case 'theme':{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem(themeKey,next)}catch{}applyTheme(next);break}
 case 'sources':sources();break;
 case 'close':$('#modal').close();break;
 case 'audio':speakingClub.interruptPlayback();play(d.src,b,d.word,Number(d.rate)||1);break;
 case 'record':studio.pauseVideo();speakingClub.interruptPlayback();record(Number(d.recordSeconds)||45);break;
 case 'own':studio.pauseVideo();speakingClub.interruptPlayback();if(ownUrl)play(ownUrl,b);break;
 case 'bookmark':remember(d.key);toast('已加入我的复习');b.innerHTML=icon('bookmark')+'已加入复习';break;
 case 'lab-collect':practiceLab.collect(d.key,b);break;
 case 'note':state.notes[d.key]=$('#memo').value.trim().slice(0,240);save();render();toast('已保存你的联想');break;
 case 'prev':if(l)advance(l,-1);break;
 case 'next':if(l)advance(l,1);break;
 case 'choose':checkChoice(l,Number(d.idx));break;
 case 'flip':{const spelling=$('#spelling')?.value;face=!face;render();if(spelling!=null)$('#spelling').value=spelling;$('#main [data-action=flip]')?.focus();break}
 case 'talkHint':myReply=$('#reply').value;turnExample=true;render();break;
 case 'respond':myReply=$('#reply').value;turnAnswered=true;turnExample=true;render();$('.lessonFoot [data-action=next]')?.focus();break;
 case 'reviewNext':case 'reviewPrev':reviewIdx+=d.action==='reviewNext'?1:-1;face=false;silence();render();break;
 case 'rate':gradeReview(d.level==='good');break
 }
});
document.addEventListener('pointerdown',e=>{
 if(parts()[0]==='ai'&&e.target.closest('[data-ai-action="voice"]:enabled'))aiCoach.holdStart(e);
});
document.addEventListener('pointerup',e=>aiCoach.holdEnd(e));
document.addEventListener('pointercancel',e=>aiCoach.holdEnd(e));
document.addEventListener('change',e=>{
 if(parts()[0]==='ai'&&e.target.id==='ai-provider')aiCoach.providerChange(e.target.value);
 if(parts()[0]==='ai'&&e.target.id==='ai-gateway-auth')aiCoach.gatewayChange(e.target.form);
 if(parts()[0]==='studio'&&e.target.matches('[data-studio-file]'))studio.file(parts()[1],e.target);
});
document.addEventListener('input',e=>{
 if(parts()[0]==='ai'&&e.target.id==='ai-gateway-url')aiCoach.gatewayChange(e.target.form);
 if(parts()[0]==='ai'&&e.target.id==='ai-key')aiCoach.bindDraftKey(e.target);
 if(e.target.id==='sprint-input'&&!e.isComposing)wordSprint.input(e.target.value);
 if(e.target.id==='picture-input')pictureSentence.input(e.target);
 if(e.target.id==='reply-input')listenReply.input(e.target.value);
});
document.addEventListener('compositionend',e=>{
 if(e.target.id==='sprint-input')wordSprint.input(e.target.value);
});
document.addEventListener('submit',e=>{
 if(parts()[0]==='ai'&&['ai-settings','ai-reply'].includes(e.target.id)){
  e.preventDefault();aiCoach.submit(e.target,e.submitter?.value);return;
 }
 if(parts()[0]==='studio'&&['studio-photo-point','studio-race-form'].includes(e.target.id)){
  e.preventDefault();studio.submit(parts()[1],e.target);return;
 }
 if(e.target.id==='town-date'&&parts()[0]==='town'){
  e.preventDefault();town.submit(e.target);return;
 }
 if(e.target.id==='club-search'&&parts()[0]==='club'){
  e.preventDefault();speakingClub.submit(e.target);return;
 }
 if(e.target.id==='challenge-form'||e.target.id==='challenge-diary'){
  e.preventDefault();challengeWorkshop.submit(parts()[1],e.target);return;
 }
 if(e.target.id==='lab-form'){e.preventDefault();practiceLab.submit(parts()[1],$('#lab-input').value);return}
 if(e.target.id==='sprint-answer'){e.preventDefault();wordSprint.submit($('#sprint-input').value);return}
 if(e.target.id==='seek-answer'){e.preventDefault();seekRoom.submit($('#seek-input').value);return}
 if(e.target.id==='reply-answer'){e.preventDefault();listenReply.submit($('#reply-input').value);return}
 if(e.target.id==='daily-answer'){e.preventDefault();dailyPractice.submit($('#daily-input').value);return}
 if(e.target.id==='picture-answer'){e.preventDefault();pictureSentence.submit(e.target);return}
 if(e.target.id!=='spell')return;e.preventDefault();const l=byId[parts()[1]],c=cards[keyFor(l,currentStep(l).i)];const val=$('#spelling').value.trim();passed=val.toLowerCase()===c.en.toLowerCase();feedback=passed?'拼对了！ '+c.en:'再听一遍，回想画面，试着重新拼写。';if(!passed){remember(c.key);if(val&&dailyPractice.record('card',c.key))feedback+=' 已加入今日复练。'}render();const field=$('#spelling');field.value=val;if(passed){$('.lessonFoot [data-action=next]')?.focus()}else{field.focus();field.select()}});
document.addEventListener('pointerdown',soundMatch.pointerDown);
document.addEventListener('pointerup',soundMatch.pointerEnd);
document.addEventListener('pointercancel',soundMatch.pointerEnd);
document.addEventListener('keydown',soundMatch.key);
document.addEventListener('keydown',miniGames.key);
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return;
 const tag=e.target?.tagName;
 if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||e.target?.isContentEditable)return;
 if($('#modal')?.open)return;
 const [page]=parts();
 const k=e.key;
 if(k==='?'||(k==='/'&&e.shiftKey)){e.preventDefault();shortcutsHelp();return}
 if(k==='d'||k==='D'){e.preventDefault();$('#theme-toggle')?.click();return}
 if(k==='l'||k==='L'){e.preventDefault();navigate(page==='zh'?'home':'zh');return}
 if(/^[1-5]$/.test(k)&&!['sound-match','arcade','action-island'].includes(page)){
  const list=page==='zh'?zhNavs:navs;
  const target=list[Number(k)-1]?.[0];
  if(target){e.preventDefault();navigate(target)}
  return;
 }
 if(page==='lesson'||page==='cards'){
  if((k===' '||k==='r'||k==='R')&&tag!=='BUTTON'&&tag!=='A'){
   const ab=$('#main-content [data-action="audio"]');
   if(ab){e.preventDefault();ab.click()}
  }else if(k==='ArrowRight'){
   const nx=$('#main-content .lessonFoot [data-action="next"]:not(:disabled), #main-content [data-action="reviewNext"]');
   if(nx){e.preventDefault();nx.click()}
  }else if(k==='ArrowLeft'){
   const pv=$('#main-content .lessonFoot [data-action="prev"], #main-content [data-action="reviewPrev"]');
   if(pv){e.preventDefault();pv.click()}
  }
 }
});
window.addEventListener('hashchange',()=>{miniGames.leave();actionIsland.leave();aiCoach.leave(parts()[0]==='ai');studio.leave();town.leave();speakingClub.leave();challengeWorkshop.leave();practiceLab.leave();practiceGames.leave();soundMatch.leave();shopOrders.leave();officeEnglish.leave();shortDrama.leave();wordSprint.leave();silence();cleanupRecording();resetInteractions();pictureSentence.leave();listenReply.leave();dailyPractice.leave();reviewIdx=0;render(true)});
window.addEventListener('pagehide',()=>{aiCoach.leave();studio.leave();town.leave();speakingClub.leave();challengeWorkshop.leave();practiceLab.leave();practiceGames.leave();shopOrders.leave();officeEnglish.leave();shortDrama.leave();silence();cleanupRecording()});
window.addEventListener('pageshow',e=>{if(e.persisted&&['short-drama','office-english','shop-orders','play','lab','challenges','club','town','studio','ai'].includes(parts()[0]))render(true)});
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#main').focus()});
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));render();
