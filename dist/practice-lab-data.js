'use strict';

window.PRACTICE_LAB_DATA = {
  sentences:[
    ['Could you open the window?','您能打开窗户吗？','想象屋里有点闷，你指了指窗户。','🪟'],
    ['The bus leaves at nine.','公交车九点出发。','想象车站时刻表上的九点。用 at 接具体时间。','🚐'],
    ['I left my keys on the desk.','我把钥匙落在桌上了。','想象桌面上闪着光的钥匙。left 在这里是「落下」。','🔑'],
    ['We can meet after lunch.','我们午饭后可以见面。','想象把约会时间写在午饭后面。','🗓️'],
    ['Is there a pharmacy nearby?','这附近有药房吗？','想象你拿着地图问附近有没有药房。','🗺️'],
    ['I need a larger bag.','我需要一个更大的包。','想象小包塞满了，再换一只大包。','👜'],
  ],
  grammar:[
    ['She go to work at eight.','go','goes','going','她八点去上班。','说日常习惯时，主语是 she，go 变成 goes。'],
    ['I have two cup of tea.','cup','cups','a cup','我有两杯茶。','two 表示两件。cup 可以数，复数加 s。'],
    ['We met in nine o’clock.','in','at','on','我们是九点见面的。','九点是具体时刻，时间前面用 at。'],
    ['There is two chairs here.','is','are','be','这里有两把椅子。','There are 后面接复数名词 two chairs。'],
    ['Did you went by bus?','went','go','goes','你是坐公交车去的吗？','Did 已经表示过去，后面用动词原形 go。'],
    ['My bag is big than yours.','big','bigger','biggest','我的包比你的大。','than 前面用比较级，big 双写 g 再加 er。'],
  ],
  words:{
    window:['window','窗户','🪟','想象阳光从窗户照进来。'],
    blanket:['blanket','毯子','🛏️','想象把毯子拉到肩膀上。'],
    basket:['basket','篮子','👜','想象篮子里露出一角面包。'],
    crosswalk:['crosswalk','人行横道','🗺️','想象脚下的斑马线。'],
    bakery:['bakery','面包店','🍞','闻到刚烤好的面包香。'],
    delay:['delay','延误','🕑','想象时刻表上的车晚来了。'],
    receipt:['receipt','收据','🧾','想象结账后手里多了一张小票。'],
    neighbor:['neighbor','邻居','👋','想象隔壁的人向你挥手。'],
    umbrella:['umbrella','雨伞','☂️','想象雨落在撑开的伞上。'],
    library:['library','图书馆','📖','想象一排安静的书架。'],
    grocery:['grocery store','杂货店','👜','想象推着购物篮走到蔬菜架。'],
    platform:['platform','站台','🚉','想象站在黄线内等车。'],
  },
  stories:[
    {id:'rain',level:'入门',title:'一把多出来的伞',art:'☂️',paragraphs:[
      {en:'It rains after school. Amy has an umbrella. Her neighbor has no umbrella.',zh:'放学后下雨了。Amy 有一把伞，她的邻居没有伞。',words:['umbrella','neighbor']},
      {en:'Amy opens the umbrella. They walk home together.',zh:'Amy 撑开伞。她们一起走回家。',words:[]},
    ], question:'Amy 最后做了什么？', choices:['和邻居共用一把伞回家','去图书馆等雨停','把伞留在学校'], correct:0},
    {id:'bread',level:'基础',title:'周六的面包香',art:'🍰',paragraphs:[
      {en:'On Saturday, Ben takes a basket to the bakery. He stops at the crosswalk and waits for the light.',zh:'星期六，Ben 提着篮子去面包店。他在人行横道前停下来等灯。',words:['basket','bakery','crosswalk']},
      {en:'The bakery has only one loaf left. Ben buys it and puts the receipt in his pocket.',zh:'面包店只剩一条面包。Ben 买下它，把收据放进口袋。',words:['receipt']},
    ],question:'Ben 把收据放在哪里？',choices:['篮子里','口袋里','面包袋里'],correct:1},
    {id:'train',level:'进阶',title:'晚到的火车',art:'🚉',paragraphs:[
      {en:'A delay on the railway gives Nora time to take a book back to the library. She checks the clock before she leaves the station.',zh:'火车延误让 Nora 有时间去图书馆还书。离开车站前她看了看时钟。',words:['delay','library']},
      {en:'When she returns, an announcement says the train will leave from platform four. She walks there with two minutes to spare.',zh:'她回来时，广播说火车将从四号站台出发。她走过去时还剩两分钟。',words:['platform']},
    ],question:'Nora 回到车站后听到了什么？',choices:['图书馆要关门了','火车已经取消','火车从四号站台出发'],correct:2},
  ],
  podcasts:[
    {id:'library-news',title:'图书馆通知',art:'📖',parts:[
      ['Welcome to the neighborhood update. The library will close early on Friday, at four in the afternoon. If you need to return a book, you can use the box beside the front door.', '欢迎收听社区消息。图书馆周五会在下午四点提前关门。还书可以用正门旁的箱子。'],
      ['On Saturday the library will open at ten. There will be a free story hour for children at eleven. You can talk to the person at the front desk if you want to join.', '星期六图书馆十点开门，十一点有免费的儿童故事时间。想参加可以联系前台。'],
    ],questions:[['周五几点关门？',['下午四点','上午十点','上午十一点'],0],['关门后把书还到哪里？',['把书交给前台','放进正门旁的箱子','放在门口椅子上'],1]]},
    {id:'picnic',title:'周末野餐计划',art:'🧺',parts:[
      ['Hi, this is Maya with a quick message about our picnic. We planned to meet on Saturday, but it may rain in the afternoon. Let’s meet on Sunday instead.', '你好，我是 Maya，想通知一下野餐安排。原定周六见，但下午可能下雨。我们改到周日吧。'],
      ['Please come to the park at noon. I’ll bring sandwiches. Can you bring a blanket and something to drink? If you’re late, call me when you arrive.', '请中午来公园。我带三明治。你能带毯子和喝的吗？如果来晚了，到了就打电话给我。'],
    ],questions:[['野餐改到哪一天？',['星期五','星期六','星期日'],2],['对方请你带什么？',['毯子和饮料','三明治和桌子','伞和书'],0]]},
  ],
  replies:[
    {name:'餐厅问食材',prompt:'你想知道这道菜里有没有花生。',line:'Would you like to order?', lineZh:'您想点餐了吗？',
      answers:['Does this have peanuts?','Are there peanuts in this?','Does this contain peanuts?','Does this dish have peanuts?'],
      zh:'这个里面有花生吗？', frame:'Does this have …?'},
    {name:'电话请对方回拨',prompt:'你现在正忙，想请对方晚点打回来。',line:'Hi, do you have a minute?',lineZh:'你好，你有空说几句吗？',
      answers:['Could you call me back later?','Can you call me back later?','Please call me back later.','Call me back later, please.'],
      zh:'你能晚一点给我回电话吗？',frame:'Could you … later?'},
    {name:'改到六点见',prompt:'你五点有事，提议改到六点。',line:'Does five work for you?',lineZh:'五点你方便吗？',
      answers:['Can we meet at six instead?','Could we meet at six instead?','Can we meet at 6 instead?','How about six instead?','Can we meet at six?','Let’s meet at six instead.'],
      zh:'我们可以改到六点见吗？',frame:'Can we meet at … instead?'},
  ],
};
