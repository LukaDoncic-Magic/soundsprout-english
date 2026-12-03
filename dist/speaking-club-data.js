'use strict';

window.SPEAKING_CLUB_DATA = {
  scenes:[
    {
      id:'switch-show', title:'电影开场前换座', emoji:'🎟️', category:'出门办事',
      goal:'你和朋友想坐在一起，问售票员能不能把座位换到同一排。',
      turns:[
        {
          line:['Can I see your tickets?', '能给我看看你们的票吗？'],
          choices:[
            ['Could we sit together?', '可以让我们坐在一起吗？', 'middle', 'sit together', '想象把两张票并排放在柜台上。'],
            ['Could we switch seats?', '我们可以换座位吗？', 'back', 'switch seats', '想象把手里的票递过去，再换回两张连座票。'],
            ['What time does the movie start?', '电影几点开始？', '', '这句问的是开场时间。你可以用 sit together 或 switch seats 提到座位。'],
          ],
        },
        {
          id:'middle', line:['I have two seats in the middle. Is that okay?', '中间有两个座位，可以吗？'],
          choices:[
            ['That works for us.', '这个位置我们可以。', '中间的两个连座已经换好，可以去观影了。', 'works for us', '想象你和朋友都点头，表示这个安排适合你们。'],
            ['Do you have anything closer to the back?', '还有更靠后一些的座位吗？', '售票员帮你找到倒数第二排的两个连座。', 'closer to the back', '想象手指沿着座位图往最后一排挪。'],
            ['How long is the movie?', '这部电影多长？', '', '对方在确认中间的座位是否可以。先接受，或问有没有别的位置。'],
          ],
        },
        {
          id:'back', line:['There are two seats in the back row.', '最后一排有两个座位。'],
          choices:[
            ['We’ll take those, please.', '我们就要那两个座位吧。', '你拿到了最后一排的连座票。', 'take those', '想象你指着屏幕上的两个空位。'],
            ['Are there two closer to the screen?', '有两个更靠近银幕的位置吗？', '售票员把你们换到了更靠前的两个连座。', 'closer to the screen', '想象手指朝银幕方向移动。'],
            ['Is the popcorn fresh?', '爆米花是现做的吗？', '', '对方在说最后一排的座位。先确认座位，再聊爆米花。'],
          ],
        },
      ],
    },
    {
      id:'parcel', title:'让快递换个放置点', emoji:'📦', category:'居家生活',
      goal:'快递员到了，但你不在家。告诉对方把包裹放在能安全取到的地方。',
      turns:[
        {
          line:['Hi, I have a package for you. Are you home?', '你好，有你的快递。你在家吗？'],
          choices:[
            ['Could you leave it by the door?', '能把它放在门旁吗？', 'door', 'leave it by the door', '想象门垫旁边多了一个包裹。'],
            ['Could you leave it at the front desk?', '能把它放在前台吗？', 'desk', 'leave it at the front desk', '想象前台工作人员把盒子收在柜台后。'],
            ['I can’t find my keys.', '我找不到钥匙了。', '', '这没有说清快递要放哪。试着用 leave it 加一个地点。'],
          ],
        },
        {
          id:'door', line:['Which door should I use?', '我应该放在哪扇门旁？'],
          choices:[
            ['Please use the side door.', '请放在侧门旁。', '包裹送到了侧门。', 'the side door', '想象从楼的侧边绕到一扇小门。'],
            ['The front door is fine.', '正门就可以了。', '包裹放在了正门旁。', 'The front door', '想象正对着街道的大门。'],
            ['My package is heavy.', '我的包裹很重。', '', '对方问的是哪扇门。试着用 front 或 side 描述门的位置。'],
          ],
        },
        {
          id:'desk', line:['What name should I give them?', '我要告诉前台是给谁的？'],
          choices:[
            ['It’s under the name Chen.', '登记的名字是 Chen。', '前台按 Chen 这个名字收好了包裹。', 'under the name Chen', '想象工作人员在签收表上找到 Chen。'],
            ['Please tell them it’s for Lin.', '请告诉他们这是给 Lin 的。', '前台给 Lin 留好了包裹。', 'it’s for Lin', '想象工作人员在盒子上贴了写着 Lin 的便签。'],
            ['I ordered it on Monday.', '我周一下的单。', '', '对方需要收件人的名字。用 for 加名字就能说清楚。'],
          ],
        },
      ],
    },
    {
      id:'takeout', title:'拿错的外卖怎么办', emoji:'🥡', category:'出门办事',
      goal:'袋子里的餐点不对。向店员说明情况，再选重做或退款。',
      turns:[
        {
          line:['Hi! Is there a problem with your order?', '你好，你的订单有什么问题吗？'],
          choices:[
            ['I think I got the wrong order.', '我好像拿错订单了。', 'replace', 'the wrong order', '想象打开袋子，发现里面的东西都不是你点的。'],
            ['One item is missing from my order.', '我的订单里少了一样东西。', 'missing', 'One item is missing', '想象小票上有三项，袋子里只有两样。'],
            ['The bag looks nice.', '袋子看起来不错。', '', '这句在夸袋子。你需要告诉店员是拿错，还是少了一样东西。'],
          ],
        },
        {
          id:'replace', line:['Sorry about that. We can make it again, or give you a refund.', '抱歉。我们可以重新做，或者帮你退款。'],
          choices:[
            ['Could you make it again, please?', '可以麻烦你们重新做一份吗？', '厨房正在给你重新做正确的餐点。', 'make it again', '想象厨师拿到一张新小票，重新做一份。'],
            ['I’d like a refund, please.', '麻烦帮我退款。', '店员为这个订单办理了退款。', 'I’d like a refund', '想象刚付出去的钱回到自己的卡里。'],
            ['I already paid for it.', '我已经付过钱了。', '', '店员让你在重做和退款里选一个。说出你想要的处理方式。'],
          ],
        },
        {
          id:'missing', line:['Which item is missing?', '少了哪一样？'],
          choices:[
            ['The fries are missing.', '薯条少了。', '店员补了一份薯条给你。', 'The fries', '想象袋子里原本放薯条的位置空着。'],
            ['I didn’t get my drink.', '我没收到我的饮料。', '店员把遗漏的饮料补给你了。', 'didn’t get my drink', '想象杯架上空着一个圆形的位置。'],
            ['I like this restaurant.', '我喜欢这家餐馆。', '', '先告诉店员少了哪样餐品，比如 fries 或 drink。'],
          ],
        },
      ],
    },
    {
      id:'lost-property', title:'到失物招领处找东西', emoji:'🔑', category:'出门办事',
      goal:'东西落在公共场所了。说清是什么，再给出一个容易认出的特征。',
      turns:[
        {
          line:['Welcome to lost and found. What are you looking for?', '你好，这里是失物招领处。你在找什么？'],
          choices:[
            ['I’m looking for my keys.', '我在找我的钥匙。', 'keys', 'looking for my keys', '想象摸了摸空口袋，回去找钥匙。'],
            ['I left my water bottle here.', '我把水瓶落在这里了。', 'bottle', 'left my water bottle here', '想象你走开后，桌上还留着自己的水瓶。'],
            ['Where is the exit?', '出口在哪里？', '', '这是问路。用 looking for 或 left 告诉工作人员你丢了什么。'],
          ],
        },
        {
          id:'keys', line:['What do your keys look like?', '你的钥匙长什么样？'],
          choices:[
            ['They have a red key ring.', '钥匙有一个红色钥匙圈。', '工作人员在盒子里找到了带红色钥匙圈的钥匙。', 'a red key ring', '想象几把钥匙串在一个红圈上。'],
            ['There are three keys on the ring.', '圈上有三把钥匙。', '工作人员按钥匙数量帮你找到了那一串。', 'three keys on the ring', '想象手指按顺序数过这三把钥匙。'],
            ['I have to go home.', '我得回家了。', '', '对方需要能认出钥匙的特征，例如数量或钥匙圈颜色。'],
          ],
        },
        {
          id:'bottle', line:['Can you tell me what it looks like?', '能告诉我它长什么样吗？'],
          choices:[
            ['It’s blue with a white lid.', '它是蓝色的，有个白盖子。', '工作人员找到了蓝色白盖的水瓶。', 'with a white lid', '想象给蓝瓶子拧上白色盖子。'],
            ['It has my name on it.', '上面有我的名字。', '你用水瓶上的名字确认了失物。', 'has my name on it', '想象把写着自己名字的标签贴到瓶身上。'],
            ['I drink water every day.', '我每天都喝水。', '', '试着描述瓶子的颜色、盖子或标签，方便对方辨认。'],
          ],
        },
      ],
    },
    {
      id:'flat', title:'看房时问清细节', emoji:'🏠', category:'居家生活',
      goal:'你正在看一间公寓。问租金里包不包水电，或确认能不能养宠物。',
      turns:[
        {
          line:['Do you have any questions about the apartment?', '关于这间公寓，你有什么想问的吗？'],
          choices:[
            ['Are utilities included in the rent?', '租金包含水电等费用吗？', 'rent', 'included in the rent', '想象把水电账单放进写着「房租」的信封。'],
            ['Are pets allowed here?', '这里允许养宠物吗？', 'pets', 'pets allowed', '想象门口贴了一个欢迎小猫的标志。'],
            ['Where’s the nearest airport?', '最近的机场在哪？', '', '先问与你入住有关的条件，可以问水电或宠物。'],
          ],
        },
        {
          id:'rent', line:['Water is included, but electricity is separate.', '包水费，不过电费另算。'],
          choices:[
            ['How much is the electricity bill each month?', '每个月电费大概多少？', '你问清了每个月电费的大致范围。', 'the electricity bill', '想象电费账单单独从信箱里抽出来。'],
            ['Does the rent include internet?', '租金包含网络吗？', '你确认了网络也需要单独办理。', 'include internet', '想象将 Wi-Fi 路由器和房租账单放在一起比较。'],
            ['I have a cat and a dog.', '我有一只猫和一只狗。', '', '这轮在聊费用。你可以继续问电费或网络。'],
          ],
        },
        {
          id:'pets', line:['Cats are okay. We don’t allow dogs.', '可以养猫。我们不允许养狗。'],
          choices:[
            ['Is there an extra fee for a cat?', '养猫需要额外付费吗？', '你问清了养猫是否有额外费用。', 'an extra fee', '想象在每月账单上加了一行宠物费。'],
            ['Could I bring two cats?', '我可以带两只猫入住吗？', '你确认了公寓是否接受两只猫。', 'bring two cats', '想象两只猫各坐在一个猫包里。'],
            ['What’s your favorite animal?', '你最喜欢什么动物？', '', '对方刚解释了宠物条款。继续问费用或允许的数量。'],
          ],
        },
      ],
    },
    {
      id:'meeting', title:'第一次参加兴趣小组', emoji:'👋', category:'认识新朋友',
      goal:'大家在做自我介绍。说说你为什么来，再接住对方的话题。',
      turns:[
        {
          line:['Hi, I’m Mia. What brings you here?', '你好，我是 Mia。你为什么来参加呀？'],
          choices:[
            ['I’m here to meet new people.', '我来这里是想认识新朋友。', 'people', 'meet new people', '想象第一次见面时，你向一群人挥手。'],
            ['I’d like to practice my English.', '我想练习英语。', 'english', 'practice my English', '想象把书上的一句话用在眼前的对话里。'],
            ['I’ll have a cup of coffee.', '我要一杯咖啡。', '', '这句话像是在点单。试着说你想认识朋友或练英语。'],
          ],
        },
        {
          id:'people', line:['Nice! What do you like to do on weekends?', '太好啦！你周末喜欢做什么？'],
          choices:[
            ['I like going for walks.', '我喜欢散步。', 'Mia 也喜欢散步，邀请你下次一起去。', 'going for walks', '想象穿上鞋，沿着公园小路轻松走一圈。'],
            ['I usually cook with friends.', '我通常和朋友一起做饭。', 'Mia 和你聊起了各自喜欢做的菜。', 'cook with friends', '想象大家站在厨房里，一边切菜一边聊天。'],
            ['It’s ten dollars.', '十美元。', '', '对方在问周末爱好。用 I like 或 I usually 开头试试。'],
          ],
        },
        {
          id:'english', line:['Great! Would you like to practice together?', '太好了！你愿意一起练习吗？'],
          choices:[
            ['Sure. Could we start with introductions?', '好啊。我们能从自我介绍开始吗？', '你们先用英语互相介绍自己。', 'start with introductions', '想象刚见面时，从自己的名字开始聊。'],
            ['Yes, please. Could you speak slowly?', '好呀。你能说慢一点吗？', 'Mia 放慢语速，用简单的话和你练习。', 'speak slowly', '想象手掌轻轻下压，提醒对方放慢。'],
            ['I have three keys.', '我有三把钥匙。', '', '这是一起练英语的邀请。先接受，再说你需要什么帮助。'],
          ],
        },
      ],
    },
  ],
  rescue:[
    ['repeat','请求重复','Could you say that again?','你可以再说一遍吗？','say that again','想象把刚才的句子倒回去，再放一遍。','🔁'],
    ['slow','请说慢一点','Could you speak a little more slowly?','你可以说得再慢一点吗？','a little more slowly','想象手掌向下压，示意放慢一点点。','🐢'],
    ['write','请对方写下来','Could you write that down for me?','你可以帮我把它写下来吗？','write that down','想象对方把陌生名字写在一张便签上。','📝'],
    ['mean','问清意思','What does that mean?','那是什么意思？','does that mean','想象指着一个你第一次见到的单词。','💬'],
    ['check','确认自己听对了','Did you say fifteen or fifty?','你说的是十五还是五十？','fifteen or fifty','想象账单上有 15 和 50 两个容易听错的数字。','🧾'],
    ['time','给自己留一点时间','Let me think for a second.','让我想一下。','think for a second','想象先抬起一根手指，再想一句怎么回答。','🕑'],
  ],
  placement:[
    {skill:'sound', prompt:'听一听，这个词指什么？', audio:'sheep', spoken:'Sheep', choices:['一艘船','一只绵羊','一把椅子'], answer:1},
    {skill:'sound', prompt:'听一听，这个词指什么？', audio:'cap', spoken:'Cap', choices:['一顶帽子','一个杯子','一张桌子'], answer:0},
    {skill:'sound', prompt:'听一听，这个词指什么？', audio:'three', spoken:'Three', choices:['树','二','三'], answer:2},
    {skill:'lines', prompt:'向对方借一支笔，哪句最合适？', choices:['Here is your pen.','Can I borrow a pen?','I lost my pen.'], answer:1},
    {skill:'lines', prompt:'你想说「我坐公交车上班」，怎么说？', choices:['I take the bus to work.','I work on the bus.','I wait for a bus after work.'], answer:0},
    {skill:'lines', prompt:'你想说「我们周五见面」，怎么说？', choices:['Let’s meet at five.','I can meet next week.','Let’s meet on Friday.'], answer:2},
    {skill:'talk', prompt:'对方没听清名字，你可以怎么帮忙？', line:'Sorry, I didn’t catch your name.', choices:['Nice weather today.','It’s Lin. L-I-N.','I don’t need a name tag.'], answer:1},
    {skill:'talk', prompt:'对方问你要堂食还是外带。你要外带，怎么回应？', line:'For here or to go?', choices:['To go, please.','For here, please.','No, I’m already here.'], answer:0},
    {skill:'talk', prompt:'你五点有空，两点没有。你怎么回应？', line:'Can you come at two?', choices:['Yes, see you at two.','Two is perfect for me.','Sorry, can I come at five instead?'], answer:2},
  ],
};

for (const scene of window.SPEAKING_CLUB_DATA.scenes) {
  scene.turns.forEach((turn, index) => {
    turn.id ||= 'start';
    turn.audio = `${scene.id}-${index}`;
    turn.choices = turn.choices.map(([en, zh, target, hint, cue], choice) => ({
      en, zh, target, hint, cue, id: `${turn.audio}-${choice}`,
    }));
    // Move the distractor so a learner can’t win by always tapping the same row.
    turn.choices.splice((index + scene.id.length) % 3, 0, turn.choices.pop());
  });
}
