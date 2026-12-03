'use strict';

window.STUDIO_DATA = {
  races:[
    {id:'morning',title:'出门前一分钟',emoji:'🔑',lines:[
      ['Where are my keys?','我的钥匙在哪里？'],
      ['They are on the desk.','它们在桌子上。'],
      ['Please close the window.','请关上窗户。'],
      ['I take the bus to work.','我坐公交车去上班。'],
    ]},
    {id:'cafe',title:'咖啡店的午后',emoji:'☕',lines:[
      ['Can I see the menu?','我能看看菜单吗？'],
      ['I would like some tea.','我想喝点茶。'],
      ['Could you make it cold?','可以把它做成冷饮吗？'],
      ['I will pay by card.','我会刷卡付款。'],
    ]},
    {id:'trip',title:'旅行路上',emoji:'🎟️',lines:[
      ['Where is the train station?','火车站在哪里？'],
      ['Go straight and turn left.','直走，然后左转。'],
      ['Is this seat free?','这个座位有人吗？'],
      ['The next train leaves at six.','下一列火车六点出发。'],
    ]},
  ],
  comeback:{
    apples:['在水果摊分给两位朋友。','How many apples do you need?','你需要几个苹果？','Two apples, please.','请给我两个苹果。',['Just one apple, please.','Two bananas, please.']],
    water:['水要装进包里带上火车。','Would you like a bottle or a cup of water?','你要一瓶水还是一杯水？','A bottle of water, please.','请给我一瓶水。',['A cup of water, please.','A bottle of juice, please.']],
    sandwiches:['你、朋友和司机都没吃午饭。','How many sandwiches should I pack?','要打包几个三明治？','Three sandwiches, please.','请给我三个三明治。',['One sandwich, please.','A loaf of bread, please.']],
    tags:['新同学要把自己的名字贴在衣服上。','What should everyone wear so we can learn their names?','大家戴什么才能互相记住名字？','Let’s give them name tags.','我们发给大家姓名贴吧。',['Let’s give them price tags.','Let’s give them postcards.']],
    paper:['音乐节摊位要用轻便的纸杯。','Do you need paper cups or coffee mugs?','你需要纸杯还是马克杯？','We need paper cups.','我们需要纸杯。',['We need coffee mugs.','We need paper napkins.']],
    newspaper:['你想看纸质的今日新闻。','What would you like to read?','你想读点什么？','I’d like a newspaper.','我想要一份报纸。',['I’d like a magazine.','I’d like a book.']],
    bluebag:['认领失物时，描述装东西的蓝色包。','What does your bag look like?','你的包长什么样？','It’s a blue bag.','那是一个蓝色包。',['It’s a red bag.','It’s a blue coat.']],
    scarf:['你要买有条纹的围巾作为礼物。','Do you want the plain one or the striped one?','你要纯色的，还是条纹的？','I’d like the striped scarf.','我想要有条纹的那条围巾。',['I’d like the plain scarf.','I’d like a pair of gloves.']],
    ticket:['你在售票机前想买火车票。','How are you getting there?','你要怎么去那儿？','I need a train ticket.','我需要一张火车票。',['I need a bus ticket.','I need a town map.']],
    icedtea:['天气很热，你想点一壶加冰的茶。','Would you like your tea hot or iced?','你想要热茶还是冰茶？','A jug of iced tea, please.','请给我一壶冰茶。',['A pot of hot tea, please.','An empty jug, please.']],
    bags:['把几块曲奇分开，装进纸袋给朋友。','How would you like me to pack the cookies?','你想让我怎么包装这些曲奇？','Could you put them in paper bags?','能把它们装进纸袋吗？',['Could you put them in paper boxes?','Could you put them on a tray?']],
    sign:['顾客只看到商品，想知道价格。','What should we put next to the apples?','我们应该在苹果旁边放什么？','Let’s put a price sign there.','我们在那里放个价格牌吧。',['Let’s put an event poster there.','Let’s put a shopping list there.']],
  },
  stories:[
    {id:'keys',title:'蓝杯子下的钥匙',emoji:'🔑',intro:'Mia 的钥匙不在原来的地方。找出谁把它挪走了。',
      paragraphs:[
        ['Mia left her keys beside a blue cup.','She went outside to get the mail.'],
        ['Leo came in to clean the table.','He put the keys under the blue cup so they would not fall.'],
        ['Nora came in later to water a plant.','She did not touch the table.'],
      ],
      words:{
        left:['落下；留下','想象人走开了，东西还在原处。'],
        beside:['在……旁边','想象两样东西并排放着。'],
        mail:['邮件；信件','想象打开门口的信箱。'],
        clean:['打扫','想象把桌面擦干净。'],
        under:['在……下面','想象把手伸到杯子底下。'],
        fall:['掉落','想象钥匙从桌边掉下去。'],
        plant:['植物','想象给窗边的绿植浇水。'],
        touch:['触碰','想象指尖碰到桌面。'],
      },question:'谁挪走了钥匙？',choices:['Nora','Leo','Mia'],answer:1,evidence:3,
      explanation:'上一句先说明进来的人是 Leo。紧接着这句说，他把钥匙放到蓝杯子下面了。',
    },
    {id:'seat',title:'窗边的空座',emoji:'🪑',intro:'咖啡店只剩一个空座。找到谁在等那张座位。',
      paragraphs:[
        ['Sam walked into a busy café.','A woman put a book on the chair by the window.'],
        ['Ben waited by the door for a takeout order.','Nina said, “I left my book on the chair because I’m coming back.”'],
        ['Jo picked up a coffee and went outside.','The chair stayed empty for a few minutes.'],
      ],
      words:{
        busy:['热闹的；繁忙的','想象咖啡店里坐了很多人。'],
        chair:['椅子','想象你伸手拉开一把椅子。'],
        window:['窗户','想象你能从玻璃看到街道。'],
        waited:['等候','想象一个人在门口等外卖。'],
        takeout:['外带食品','想象打包袋拎在手里。'],
        because:['因为','想象顺着这句话找到原因。'],
        empty:['空的','想象椅子上没有人。'],
        minutes:['分钟','想象时钟上的分针走了几格。'],
      },question:'谁打算回来坐在窗边？',choices:['Nina','Ben','Jo'],answer:0,evidence:3,
      explanation:'Nina 说，她把书留在椅子上，因为她还会回来。',
    },
    {id:'parcel',title:'消失的纸盒',emoji:'📦',intro:'门口的纸盒不见了。顺着英文线索找到它的新位置。',
      paragraphs:[
        ['A small box was by the front door.','Rain started, and the steps got wet.'],
        ['Lin picked up the box.','She carried it into the hall and left it under a bench.'],
        ['Kai checked the kitchen and the garden.','There was no box in either place.'],
      ],
      words:{
        box:['盒子','想象一个合上的纸盒。'],
        rain:['下雨；雨','想象屋檐滴下水。'],
        steps:['台阶','想象门口的几级台阶。'],
        wet:['湿的','想象脚踩在湿漉漉的台阶上。'],
        carried:['拿着移动','想象双手抱着一个纸盒往里走。'],
        hall:['门厅；走廊','想象推开门后走进去的地方。'],
        bench:['长凳','想象两个人并排坐的长椅。'],
        either:['两者中的任何一个','想象厨房和花园，两处都检查一遍。'],
      },question:'纸盒最后在哪里？',choices:['在厨房','在花园','在门厅的长凳下'],answer:2,evidence:3,
      explanation:'Lin 把纸盒带进门厅，再把它放到了长凳下面。',
    },
  ],
  photoWords:[
    ['keys','钥匙','My keys are on the desk.'],
    ['cup','杯子','This is my cup.'],
    ['lamp','台灯','The lamp is next to the cup.'],
    ['window','窗户','The window is open.'],
    ['book','书','I have a book.'],
    ['phone','手机','My phone is on the table.'],
    ['sheep','绵羊','I can see a sheep.'],
    ['ship','船','A ship is on the water.'],
    ['water','水','I can see the water.'],
  ],
};

for (const race of window.STUDIO_DATA.races) {
  race.lines = race.lines.map(([en,zh],index)=>({en,zh,audio:`race-${race.id}-${index}`}));
}

for (const story of window.STUDIO_DATA.stories) {
  story.sentences = story.paragraphs.flat().map((en,index)=>({en,audio:`story-${story.id}-${index}`}));
  story.words = Object.fromEntries(Object.entries(story.words).map(([word,[zh,cue]])=>
    [word,{zh,cue,audio:`word-${word}`}]));
}

for (const [id,example] of Object.entries(window.STUDIO_DATA.comeback)) {
  const [scene,prompt,zh,answer,answerZh,distractors] = example;
  const choices = [...distractors];
  choices.splice(id.length%3,0,answer);
  window.STUDIO_DATA.comeback[id] = {scene,prompt,zh,answer,answerZh,choices,audio:`comeback-${id}`,replyAudio:`reply-${id}`};
}
