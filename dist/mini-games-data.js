'use strict';

window.MINI_GAMES = (() => {
  const line = (en, zh, clip) => ({en, zh, audio:'phrases/arcade/' + clip + '.mp3'});
  const rooms = Object.fromEntries(window.PRACTICE_GAMES.rooms.map(room => [room.id, room.words]));
  const words = Object.fromEntries(window.PHONICS.flatMap(lesson =>
    lesson.sounds.map(word => [word.word, {...word, en:word.word}])));
  for (const word of [...rooms.harbor, ...rooms.farm]) words[word.en] = word;

  return {
    rhythm:{
      title:'英语节奏机', desc:'重音亮起来时敲一下，再跟着节奏说整句。', icon:'audio-lines',
      levels:[
        {id:'tea', title:'点一杯茶', emoji:'🍵', parts:["I'd like a", 'cup of', 'tea.'], beats:[1.55,2.45], line:line("I'd like a cup of tea.", '我想要一杯茶。', 'rhythm-tea')},
        {id:'left', title:'到路口左转', emoji:'🗺️', parts:['Turn', 'left at the', 'corner.'], beats:[1.31,2.31], line:line('Turn left at the corner.', '在拐角左转。', 'rhythm-left')},
        {id:'window', title:'坐到窗边', emoji:'🪑', parts:['Take a', 'seat by the', 'window.'], beats:[1.39,2.63], line:line('Take a seat by the window.', '请坐到窗边。', 'rhythm-window')}
      ]
    },
    drama:{
      title:'英文误会剧场', desc:'让角色听懂你的意思，看剧情怎么变。', icon:'messages-square',
      levels:[
        {
          id:'drink', title:'冰茶变热茶', emoji:'🍵', setup:'你点的是冰茶，店员却端来了热茶。先请对方核对订单。',
          steps:[
            {
              prompt:line("Here's your hot tea.", '这是您的热茶。', 'drink-hot'),
              answer:line('Could you check the order, please?', '可以帮我核对一下订单吗？', 'drink-check'),
              other:{en:'Could I see the menu?', zh:'可以给我看看菜单吗？'},
              miss:'店员递来了菜单，桌上的热茶还在。试着请店员核对订单。',
              win:'店员拿起小票，问你刚才点了什么。'
            },
            {
              prompt:line('What did you order?', '您点的是哪一样？', 'drink-order'),
              answer:line('I ordered iced tea.', '我点的是冰茶。', 'drink-iced'),
              other:{en:'I ordered hot tea.', zh:'我点的是热茶。'},
              miss:'店员指了指热茶。想想怎么表达你点的冷饮。',
              win:'店员明白了，把冰茶送到桌上。'
            }
          ]
        },
        {
          id:'train', title:'站台听岔了', emoji:'🚢', setup:'行李轮子太吵，你没听清检票员说的站台号码。先请对方重复。',
          steps:[
            {
              prompt:line('The train leaves from platform two.', '火车从二号站台发车。', 'train-first'),
              answer:line('Could you say that again?', '你可以再说一遍吗？', 'train-repeat'),
              other:{en:'Where is the ticket office?', zh:'售票处在哪里？'},
              miss:'检票员给你指了售票处。你还需要让对方重复站台号码。',
              win:'检票员放慢速度，重复了站台号码。'
            },
            {
              prompt:line("Platform two. That's the one next to the stairs.", '二号站台，就在楼梯旁边。', 'train-again'),
              answer:line('Platform two, right?', '是二号站台，对吗？', 'train-confirm'),
              other:{en:'Platform three, right?', zh:'是三号站台，对吗？'},
              miss:'检票员摇了摇头。听清 two 和 three，再确认一次。',
              win:'检票员点头，你赶上了二号站台的火车。'
            }
          ]
        }
      ]
    },
    auction:{
      title:'声音拍卖会', desc:'听音选物，用十枚游戏币拍齐清单。', icon:'layers-3',
      levels:[
        {
          id:'harbor', title:'码头集市', emoji:'🚢', wants:['ship','fish','key'],
          pool:['sheep','ship','fish','key','cat'],
          lots:[['sheep',1],['ship',2],['fish',3],['cat',1],['key',2],['ship',3],['fish',3],['key',1]]
        },
        {
          id:'farm', title:'农场集市', emoji:'🐐', wants:['coat','goat','sheep'],
          pool:['coat','goat','sheep','cat','fish'],
          lots:[['cat',1],['coat',3],['goat',2],['fish',1],['sheep',2],['goat',2],['coat',2],['sheep',1]]
        }
      ]
    },
    words
  };
})();
