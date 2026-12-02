'use strict';

window.PRACTICE_GAMES = {
  rooms:[
    {id:'harbor', title:'码头的两把钥匙', contrast:'/i/ 和 /ɪ/', art:'🚢', words:[
      {en:'sheep', zh:'绵羊', emoji:'🐑', audio:'phrases/games/harbor-sheep.mp3', tip:'看到小羊时微微展开嘴角，读 /i/。'},
      {en:'ship', zh:'轮船', emoji:'🚢', audio:'phrases/games/harbor-ship.mp3', tip:'看到船时放松嘴角，读 /ɪ/。'},
    ], line:'Choose the ship, please.', target:1},
    {id:'kitchen', title:'厨房的纸条', contrast:'/ɛ/ 和 /æ/', art:'🍳', words:[
      {en:'pen', zh:'笔', emoji:'🖊️', audio:'phrases/games/kitchen-pen.mp3', tip:'想象握笔写字，嘴轻轻张开，读 /ɛ/。'},
      {en:'pan', zh:'平底锅', emoji:'🍳', audio:'phrases/games/kitchen-pan.mp3', tip:'想象看到锅里的煎蛋，嘴再张大一点，读 /æ/。'},
    ], line:'Pick up the pan.', target:1},
    {id:'farm', title:'农场门口的暗号', contrast:'/k/ 和 /ɡ/', art:'🐐', words:[
      {en:'coat', zh:'外套', emoji:'🧥', audio:'phrases/games/farm-coat.mp3', tip:'想象把外套抖开。/k/ 有气流，喉咙没有先振动。'},
      {en:'goat', zh:'山羊', emoji:'🐐', audio:'phrases/games/farm-goat.mp3', tip:'想象山羊开口叫。发 /ɡ/ 时喉咙有振动。'},
    ], line:'Can you see the goat?', target:1},
  ],
  cases:[
    {id:'bag', title:'蓝包去了哪里', art:'👜', setup:'前台收到三个包。听清颜色、挂件和交来的时间，找出 Mia 的包。',
      clues:[['Mia','My bag is blue. It has a key ring.','我的包是蓝色的，上面挂着一个钥匙圈。'],
        ['前台','The blue bag with a key ring came in at two.','带钥匙圈的蓝包是两点交到前台的。'],
        ['店员','The other blue bag came in at three.','另一个蓝包是三点交来的。']],
      options:[['蓝色 · 钥匙圈 · 两点','👜'],['蓝色 · 钥匙圈 · 三点','👜'],['绿色 · 钥匙圈 · 两点','👜']],
      conclusion:'It’s the blue bag with a key ring.', zh:'是那个挂着钥匙圈的蓝色包。', tip:'把 blue、key ring 和 at two 这三个线索放在一起。'},
    {id:'box', title:'送错桌的纸盒', art:'🧾', setup:'咖啡店有三个形状一样的纸盒。根据留言和取货记录，找到 Leo 的那盒。',
      clues:[['Leo','My box has a green sticker.','我的盒子上有一张绿色贴纸。'],
        ['店员','I put Leo’s box by the window.','我把 Leo 的盒子放在窗边了。'],
        ['顾客','There is another green box by the door.','门边还有一个贴着绿色贴纸的盒子。']],
      options:[['绿色贴纸 · 窗边','🧾'],['绿色贴纸 · 门边','🧾'],['红色贴纸 · 窗边','🧾']],
      conclusion:'It’s the box with a green sticker by the window.', zh:'是窗边那个贴着绿色贴纸的盒子。', tip:'同样是 green sticker，再听清 by the window 和 by the door。'},
  ],
  guess:[
    ['sheep','绵羊','🐑','It says baa. It has soft wool.','它会咩咩叫，身上有柔软的羊毛。'],
    ['cat','猫','🐈','It says meow. It likes to sleep.','它会喵喵叫，爱睡觉。'],
    ['fish','鱼','🐟','It can swim. It lives in water.','它会游泳，生活在水里。'],
    ['goat','山羊','🐐','It has horns and can climb.','它长着角，很会攀爬。'],
    ['key','钥匙','🔑','It is small. It can open a door.','它小小的，可以开门。'],
    ['lamp','灯','💡','It gives you light at night.','它在夜里给你照明。'],
    ['bed','床','🛏️','You sleep on it at night.','你晚上在它上面睡觉。'],
    ['chair','椅子','🪑','You can sit on it.','你可以坐在它上面。'],
  ],
  trips:[
    {id:'airport', title:'机场登机', art:'🛫', tasks:[
      {line:'Your flight leaves from gate B twelve.', zh:'您的航班从 B12 登机口出发。', scene:'拿到登机牌后，问问 B12 在哪里。',
        answer:'Where is gate B twelve?', answerZh:'B12 登机口在哪里？', wrong:['Where is my hotel?','Can I have two tickets?'], tip:'gate 是登机口。用 Where is …? 问地点。'},
      {line:'May I see your boarding pass?', zh:'我可以看一下您的登机牌吗？', scene:'工作人员正等你递出登机牌。',
        answer:'Sure. Here you go.', answerZh:'当然。给您。', wrong:['I’d like a cup of tea.','How much is the room?'], tip:'想象把卡递过去。递东西时可以说 Here you go。'},
    ]},
    {id:'hotel', title:'酒店入住', art:'🔑', tasks:[
      {line:'Good evening. How can I help you?', zh:'晚上好。需要什么帮助？', scene:'你已经订了房，告诉前台你有预订。',
        answer:'I have a reservation.', answerZh:'我有预订。', wrong:['I’m looking for the station.','I’d like an iced coffee.'], tip:'想象前台翻开预订本。reservation 就是预订。'},
      {line:'Here’s your room key.', zh:'这是您的房间钥匙。', scene:'接过房卡，再问早餐几点开始。',
        answer:'What time does breakfast start?', answerZh:'早餐几点开始？', wrong:['Where is gate B twelve?','Is this your room?'], tip:'What time …? 用来问具体时间。'},
    ]},
    {id:'street', title:'街头搭车', art:'🗺️', tasks:[
      {line:'Hi there. Where are you going?', zh:'你好，你要去哪里？', scene:'公交车到了，先问它到不到市中心。',
        answer:'Does this bus go downtown?', answerZh:'这辆公交车去市中心吗？', wrong:['How much is breakfast?','Is this my suitcase?'], tip:'用 Does this bus go …? 确认公交车的目的地。'},
      {line:'Yes, the museum is three stops away.', zh:'是的，博物馆还有三站。', scene:'你怕坐过站，请司机到时提醒。',
        answer:'Could you tell me when to get off?', answerZh:'您能告诉我什么时候下车吗？', wrong:['Could you open the window?','Could you check my reservation?'], tip:'get off 是下车。Could you …? 可以礼貌求助。'},
    ]},
  ],
};
