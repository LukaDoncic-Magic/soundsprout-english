'use strict';

window.CHALLENGE_DATA = (()=>{
  const clips = {};
  function sound(id,en,zh='',voice=0) {
    clips[id] = {en,voice};
    return {src:`phrases/challenge/${id}.mp3`,en,zh};
  }
  const existing = (name,en,zh)=>({src:`phrases/games/${name}.mp3`,en,zh});
  const choice = (prompt,options,answer,tip,extra={})=>({type:'choice',prompt,options,answer,tip,...extra});
  const input = (prompt,fields,tip,extra={})=>({type:'input',prompt,fields,tip,...extra});
  const words = {
    window:sound('word-window','window','窗户'), banana:sound('word-banana','banana','香蕉'),
    afternoon:sound('word-afternoon','afternoon','下午'), table:sound('word-table','table','桌子'),
    umbrella:sound('word-umbrella','umbrella','雨伞'),
  };
  const pair=(a,b,x,answer,tip)=>({type:'choice',prompt:'依次听 A、B 和 X，判断 X 更像哪一个。',
    audio:[{...a,label:'听 A'},{...b,label:'听 B'},{...x,label:'听 X'}],options:['X 像 A','X 像 B'],answer,tip});
  const beat=(word,count,tip)=>({type:'beats',prompt:'每听到一个音节，拍一下。',audio:[word],answer:count,tip});
  const stress=(word,parts,answer,tip)=>choice('听单词，再找出重读的音节。',parts,answer,tip,{audio:[word],english:true});
  const number=(id,line,zh,key,tip)=>input('听清并记下编号。',[{label:'编号',answers:[key],code:true}],tip,{audio:[sound(id,line,zh)]});
  const clock=(id,line,zh,hour,minute,tip)=>({type:'clock',prompt:'听清时间，再拨动钟面。',audio:[sound(id,line,zh)],answer:[hour,minute],tip});
  const cash=(id,line,zh,answer,tip)=>({type:'cash',prompt:'听清价格和付款金额，把找零放到托盘。',audio:[sound(id,line,zh)],answer,tip});
  const schedule=(times,events,tip)=>({type:'schedule',prompt:'听三条安排，再给每件事选时间。',times,events,tip});
  const map=(start,places,steps,tip)=>({type:'map',prompt:'上方是北。每听一条指令，移动一格。',start,places,steps,tip});
  const directions={north:[-4,'向北','Go north one block.','向北走一格。'],south:[4,'向南','Go south one block.','向南走一格。'],
    west:[-1,'向西','Go west one block.','向西走一格。'],east:[1,'向东','Go east one block.','向东走一格。']};
  for(const [id,part] of Object.entries(directions)) part.push(sound('direction-'+id,part[2],part[3]));
  const dialogue=(context,turns,tip)=>({type:'order',prompt:'把四张对话卡按交流顺序排列。',context,turns,tip});
  const family=(root,prefix,suffix,word,tip)=>({type:'family',prompt:'给词根加词缀，拼出目标词。',context:word,root,prefix,suffix,tip});
  const recall=(id,line,zh,hidden,tip)=>input('先看原句，再逐步遮住字幕，最后凭记忆写出来。',[{label:'整句',answers:[line]}],tip,
    {type:'recall',hidden,audio:[sound(id,line,zh)]});
  const voicemail=(id,line,zh,fields,tip)=>input('听完留言，把需要记下的信息填进留言单。',fields,tip,{audio:[sound(id,line,zh)]});

  const menus = {
    lunch:[['Tomato soup','$4','vegetarian'],['Chicken salad','$7','contains chicken'],['Cheese sandwich','$6','vegetarian']],
    drinks:[['Hot tea','$3','hot'],['Iced coffee','$5','cold'],['Orange juice','$4','cold']],
  };
  const groups = [
    {title:'听辨',modes:[
      {id:'abx',title:'三音对比',art:'👂',desc:'听 A、B 和 X，找出 X 对应的声音。',items:[
        pair(existing('harbor-sheep','sheep','绵羊'),existing('harbor-ship','ship','轮船'),sound('abx-sheep','sheep'),0,'A 是 sheep，X 也是羊。嘴角微微展开读 /i/。'),
        pair(existing('kitchen-pen','pen','笔'),existing('kitchen-pan','pan','平底锅'),sound('abx-pan','pan'),1,'B 是 pan。读 /æ/ 时嘴比读 pen 的 /ɛ/ 张得更开。'),
        pair(existing('farm-coat','coat','外套'),existing('farm-goat','goat','山羊'),sound('abx-goat','goat'),1,'B 是 goat。发 /ɡ/ 时感受喉咙振动。'),
      ]},
      {id:'beats',title:'音节拍手',art:'👏',desc:'听一个音节拍一下，看你能不能跟上。',items:[
        beat(words.table,2,'ta·ble 有两拍，就像轻敲桌面两下。'),beat(words.banana,3,'ba·na·na 有三拍。中间那拍最重。'),
        beat(words.umbrella,3,'um·brel·la 有三拍。想象撑伞的三步动作。'),
      ]},
      {id:'stress',title:'单词重音',art:'🎵',desc:'听哪一拍更突出，再点出重读音节。',items:[
        stress(words.window,['win','dow'],0,'WIN·dow 的第一拍更响、更长。'),stress(words.banana,['ba','na','na'],1,'ba·NA·na 的第二拍最突出。'),
        stress(words.afternoon,['af','ter','noon'],2,'af·ter·NOON 的主重音在最后一拍。'),
      ]},
      {id:'homophones',title:'同音词侦探',art:'🔎',desc:'拼写听起来一样时，靠句意判断。',items:[
        choice('听完选出空缺词。',['right','write'],1,'write a note 表示写一张便条。',{english:true,context:'Please ___ a note.',audio:[sound('hom-write','Please write a note.','请写张便条。')]}),
        choice('听完选出空缺词。',['sea','see'],0,'blue sea 指蓝色的大海。',{english:true,context:'Look at the blue ___.',audio:[sound('hom-sea','Look at the blue sea.','看那片蓝色的大海。')]}),
        choice('听完选出空缺词。',['flower','flour'],1,'做面包用的是 flour（面粉）。',{english:true,context:'We need ___ to make bread.',audio:[sound('hom-flour','We need flour to make bread.','做面包需要面粉。')]}),
      ]},
      {id:'numbers',title:'数字速记',art:'🔢',desc:'从广播里记下柜号、订单号和登机口。',items:[
        number('num-locker','Your locker number is two oh five.','您的储物柜编号是 205。','205','编号里的 oh 可以表示 0。'),
        number('num-order','Order six one zero is ready.','610 号订单准备好了。','610','听清三个数字的顺序。'),
        number('num-gate','Please go to gate B thirty-eight.','请前往 B38 登机口。','B38','先记字母 B，再记 thirty-eight（38）。'),
      ]},
    ]},
    {title:'生活任务',modes:[
      {id:'clock',title:'听音拨钟',art:'🕑',desc:'听英语报时，用指针拨到正确时间。',items:[
        clock('clock-half','It’s half past seven.','现在是七点半。',7,30,'half past seven 是过了七点半小时。'),
        clock('clock-quarter','It’s a quarter to nine.','现在是八点四十五。',8,45,'a quarter to nine 表示距离九点还有十五分钟。'),
        clock('clock-ten','It’s ten past two.','现在是两点十分。',2,10,'past 后面说的是刚过的整点。'),
      ]},
      {id:'cash',title:'找零小挑战',art:'🪙',desc:'听价格和付款金额，再配出零钱。',items:[
        cash('cash-seven','It costs seven dollars. I paid ten.','七美元，我付了十美元。',3,'从 10 减去 7，找回 3 美元。'),
        cash('cash-twelve','The total is twelve dollars. Here’s twenty.','一共十二美元，我给您二十美元。',8,'从 20 减去 12，找回 8 美元。'),
        cash('cash-sixteen','It’s sixteen dollars. I have a twenty-dollar bill.','十六美元，我有一张二十美元纸币。',4,'二十美元减十六美元，找回四美元。'),
      ]},
      {id:'schedule',title:'听音排日程',art:'🗓️',desc:'把三条语音里的活动放到日历上。',items:[
        schedule(['9:00','12:00','15:00'],[
          ['见老师','9:00',sound('plan-teacher','Meet the teacher at nine.','九点见老师。')],
          ['午饭','12:00',sound('plan-lunch','Have lunch at noon.','中午吃午饭。')],
          ['打电话','15:00',sound('plan-call','Call Sam at three in the afternoon.','下午三点给 Sam 打电话。')],
        ],'noon 是正午，in the afternoon 是下午。'),
        schedule(['10:30','14:00','17:30'],[
          ['买票','10:30',sound('plan-ticket','Buy the tickets at half past ten.','十点半买票。')],
          ['到图书馆','14:00',sound('plan-library','Be at the library at two in the afternoon.','下午两点到图书馆。')],
          ['吃饭','17:30',sound('plan-dinner','Dinner is at five thirty.','晚餐是五点半。')],
        ],'half past ten 和 ten thirty 都表示十点半。'),
      ]},
      {id:'map',title:'听指令走地图',art:'🗺️',desc:'听英语方向，按路线走到车站或公园。',items:[
        map(12,{12:['这里出发','📍'],1:['车站','🚉'],11:['公园','🌳']},['north','east','north','north'],'复述一遍 north、east、north、north。'),
        map(3,{3:['这里出发','📍'],14:['公园','🌳'],9:['车站','🚉']},['south','west','south','south'],'走到地图下方要用 south，向左是 west。'),
      ]},
      {id:'voicemail',title:'留言单填空',art:'☎️',desc:'听一段电话留言，把名字、时间或地点记下来。',items:[
        voicemail('call-mia','Hi, this is Mia. Let’s meet on Sunday at the library.','你好，我是 Mia。我们周日在图书馆见。',[
          {label:'来电人',answers:['Mia']},{label:'哪一天',answers:['Sunday']},{label:'在哪见',answers:['library','the library']},
        ],'记住 who、when 和 where，完整的句子不用逐字抄写。'),
        voicemail('call-ben','This is Ben. The bus leaves at eight. Please wait by the front door.','我是 Ben。公交车八点出发。请在正门旁边等。',[
          {label:'来电人',answers:['Ben']},{label:'几点',answers:['eight','8','eight o’clock','8:00']},{label:'在哪里等',answers:['front door','the front door','by the front door']},
        ],'by the front door 指正门旁边。'),
      ]},
    ]},
    {title:'表达与词汇',modes:[
      {id:'dialogue',title:'对话排序',art:'💬',desc:'把打乱的整句排成一段自然对话。',items:[
        dialogue('在车站买去海边的单程票。',[
          ['旅客','Hi, I’d like a ticket to the coast.'],['售票员','One way or round trip?'],['旅客','One way, please.'],['售票员','Here’s your ticket.'],
        ],'先说目的地，再确认单程或往返，最后取票。'),
        dialogue('打电话改晚餐时间。',[
          ['A','Are we still meeting at six?'],['B','Could we meet at seven instead?'],['A','Seven works for me.'],['B','Great. See you then.'],
        ],'先确认旧时间，再提出新时间并回应，最后告别。'),
      ]},
      {id:'polite',title:'礼貌表达选择',art:'🤝',desc:'按对象和场景，选一句合适的说法。',items:[
        choice('想从陌生人身旁经过，你怎么开口？',['Excuse me. Could I get past?','Move.','See you later.'],0,'Excuse me 可以先引起注意，Could I …? 让请求更客气。',{english:true}),
        choice('你把邻居的包碰掉了，怎么回应？',['You’re welcome.','I’m sorry. Let me pick it up.','Good luck!'],1,'先道歉，再表示愿意帮忙。',{english:true}),
        choice('店员刚帮你找到丢失的手机。',['It’s not mine.','I need it now.','Thank you for your help.'],2,'Thank you for … 可以具体说清感谢的原因。',{english:true}),
      ]},
      {id:'menu',title:'看懂菜单',art:'🧾',desc:'按预算、冷热和菜单标注挑选餐点。',items:[
        choice('预算 $5，想点一份标了 vegetarian 的餐。',['Tomato soup','Chicken salad','Cheese sandwich'],0,'Tomato soup 同时符合素食和价格要求。',{table:menus.lunch,english:true}),
        choice('要一杯冷的，最多花 $4。',['Hot tea','Iced coffee','Orange juice'],2,'Orange juice 标了 cold，而且只要 $4。',{table:menus.drinks,english:true}),
        choice('点一份番茄汤和一份奶酪三明治，一共多少？',['$7','$10','$11'],1,'$4 加 $6，一共 $10。',{table:menus.lunch,english:true}),
      ]},
      {id:'chat',title:'聊天补句',art:'📱',desc:'给真实生活中的短消息接一句。',items:[
        choice('朋友问你到哪了。你已经出门，正在路上。',['I’m on my way.','I lost my key.','It looks cold.'],0,'on my way 就是在去的路上。',{context:'Where are you? Are you coming?',english:true}),
        choice('对方道歉说会晚到五分钟。你想让对方放心。',['Leave it here.','No worries. See you soon.','What’s the price?'],1,'No worries 是熟人聊天里常见的「没关系」。',{context:'Sorry, I’ll be five minutes late.',english:true}),
        choice('群里有人问你周六能不能来。你想晚点再确定。',['Have some tea.','I’m on my way.','I’ll let you know later.'],2,'I’ll let you know 表示你稍后会告诉对方。',{context:'Can you come on Saturday?',english:true}),
      ]},
      {id:'family',title:'词族积木',art:'🧱',desc:'选前缀和后缀，把熟词变成新词。',items:[
        family('happy','un','','不高兴的','un- 表示相反。un + happy 组成 unhappy。'),
        family('help','','ful','有帮助的','-ful 能把 help 变成形容词 helpful。'),
        family('quick','','ly','快速地','-ly 能把 quick 变成副词 quickly。'),
      ]},
    ]},
    {title:'创作与挑战',modes:[
      {id:'rewrite',title:'句型变身',art:'✏️',desc:'把原句改成问句、否定句或过去时。',items:[
        input('把肯定句改成一般疑问句。',[{label:'改完的句子',answers:['Does she work here?']}],'Does 后面的 works 变回 work。',{context:'She works here.'}),
        input('把肯定句改成否定句。',[{label:'改完的句子',answers:['I don’t like cold tea.','I do not like cold tea.']}],'主语是 I，可以用 don’t 或 do not。',{context:'I like cold tea.'}),
        input('改成过去时，并把 every day 换成 yesterday。',[{label:'改完的句子',answers:['He walked to school yesterday.','Yesterday he walked to school.']}],'walk 的过去式是 walked。',{context:'He walks to school every day.'}),
      ]},
      {id:'collocations',title:'搭配拼桌',art:'🍽️',desc:'选一个词，和句子后半段搭成自然表达。',items:[
        choice('选出常见的英语搭配。',['do','take','make'],1,'take a picture 表示拍照。',{context:'___ a picture',english:true}),
        choice('选出常见的英语搭配。',['make','do','take'],0,'make a plan 表示制订计划。',{context:'___ a plan',english:true}),
        choice('选出常见的英语搭配。',['make','do','catch'],2,'catch the bus 表示赶上公交车。',{context:'___ the bus',english:true}),
      ]},
      {id:'recall',title:'消失字幕',art:'🎞️',desc:'从看整句到遮关键词，再试着复现。',items:[
        recall('recall-rain','I always carry an umbrella.','我总是随身带伞。',[2,4],'想象雨天出门前拿了伞。'),
        recall('recall-window','Let’s sit by the window.','我们坐窗边吧。',[2,4],'by the window 表示靠窗。'),
        recall('recall-note','Could you leave a message?','您可以留个口信吗？',[2,4],'leave a message 是留言。'),
      ]},
      {id:'journal',title:'三行英文日记',art:'📒',desc:'写今天做的事、感受和明天的计划。'},
      {id:'mix',title:'随机挑战机',art:'🎲',desc:'随机抽三项不同玩法，练完一组换下一组。'},
    ]},
  ];
  return {groups,clips,directions};
})();
