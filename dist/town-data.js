'use strict';

window.TOWN_DATA = {
  places:{
    market:['Market','集市','🧺'],
    library:['Library','图书馆','📖'],
    station:['Station','车站','🚉'],
    bakery:['Bakery','面包店','🍞'],
    cafe:['Café','咖啡店','☕'],
    park:['Park','公园','🌳'],
  },
  goods:{
    apples:['two apples','两个苹果','🍎','想象一只手拿一个苹果，刚好两只手。'],
    apple:['one apple','一个苹果','🍎'],
    bananas:['two bananas','两根香蕉','🍌'],
    water:['a bottle of water','一瓶水','💧','想象冰凉的透明水瓶。'],
    juice:['a bottle of juice','一瓶果汁','🧃'],
    cup:['a cup of water','一杯水','🥤'],
    sandwiches:['three sandwiches','三个三明治','🥪','三个人野餐，每人分到一份。'],
    sandwich:['one sandwich','一个三明治','🥪'],
    bread:['a loaf of bread','一条面包','🍞'],
    tags:['name tags','姓名贴','🏷️','想象刚认识的朋友把名字贴在衣服上。'],
    labels:['price tags','价格标签','🏷️'],
    cards:['postcards','明信片','📮'],
    paper:['paper cups','纸杯','🥤','想象杯壁是纸做的，捏一下会弯。'],
    mugs:['coffee mugs','马克杯','☕'],
    napkins:['paper napkins','纸餐巾','🧻'],
    newspaper:['a newspaper','一份报纸','📰','想象你展开报纸，听到纸张沙沙响。'],
    book:['a book','一本书','📖'],
    magazine:['a magazine','一本杂志','📖'],
    bluebag:['a blue bag','一个蓝色包','👜','想象把蓝色包挂在手腕上。'],
    redbag:['a red bag','一个红色包','👜'],
    bluecoat:['a blue coat','一件蓝外套','🧥'],
    scarf:['a striped scarf','一条条纹围巾','🧣','想象围巾上深浅相间的一道道条纹。'],
    plainscarf:['a plain scarf','一条纯色围巾','🧣'],
    gloves:['a pair of gloves','一双手套','🧤'],
    ticket:['a train ticket','一张火车票','🎟️','想象进站前捏在手里的那张票。'],
    busticket:['a bus ticket','一张公交车票','🎟️'],
    map:['a town map','一张小镇地图','🗺️'],
    icedtea:['a jug of iced tea','一壶冰茶','🧊','想象往大壶的茶里丢几块冰。'],
    hottea:['a pot of hot tea','一壶热茶','🍵'],
    emptyjug:['an empty jug','一个空壶','🫙'],
    bags:['paper bags','纸袋','🛍️','想象把面包塞进会发出沙沙声的纸袋里。'],
    boxes:['paper boxes','纸盒','📦'],
    tray:['a tray','一个托盘','🍽️'],
    sign:['a price sign','一块价格牌','🪧','想象摊位前举着一块写了价格的小牌子。'],
    poster:['an event poster','一张活动海报','🏷️'],
    list:['a shopping list','一份购物清单','🧾'],
  },
  errands:[
    {id:'picnic',title:'野餐还差三样',host:'Mia',story:'公园里已经铺好野餐毯了。听 Mia 的留言，把她要的东西带过去。',goal:'park',emoji:'🧺',
      intro:['Hi, it’s Mia. Could you bring two apples, a bottle of water, and three sandwiches to the park?', '嗨，我是 Mia。可以带两个苹果、一瓶水和三个三明治到公园吗？'],
      run:[
        ['market','apples','apple','bananas','Please get two apples from the market.','请去集市拿两个苹果。'],
        ['cafe','water','juice','cup','Get a bottle of water from the café, please.','请到咖啡店拿一瓶水。'],
        ['bakery','sandwiches','sandwich','bread','Pick up three sandwiches at the bakery.','去面包店拿三个三明治。'],
      ],
      finish:['Thanks! Now we have enough for everyone.', '谢谢！现在每个人都有份啦。'],
      course:'words-2',
    },
    {id:'reading',title:'读书会开场前',host:'Nora',story:'读书会马上开始，桌上少了几样东西。按图书管理员的留言备齐。',goal:'library',emoji:'📖',
      intro:['Hi, it’s Nora from the library. We need name tags, paper cups, and a newspaper for the reading club.', '你好，我是图书馆的 Nora。读书会需要姓名贴、纸杯和一份报纸。'],
      run:[
        ['market','tags','labels','cards','Pick up name tags at the market.','去集市拿姓名贴。'],
        ['cafe','paper','mugs','napkins','Ask for paper cups at the café.','到咖啡店要纸杯。'],
        ['station','newspaper','book','magazine','Get a newspaper from the station.','到车站拿一份报纸。'],
      ],
      finish:['You brought everything we need. Let’s get started!', '你把需要的东西都带来了。我们开始吧！'],
      course:'words-1',
    },
    {id:'station',title:'火车开走之前',host:'Jay',story:'Jay 的同伴把东西落在镇上了。听听颜色、花纹和车票类型，帮他找对。',goal:'station',emoji:'🎟️',
      intro:['I’m at the station. Can you bring me a blue bag, a striped scarf, and a train ticket?', '我在车站。你能带一个蓝色包、一条条纹围巾和一张火车票给我吗？'],
      run:[
        ['cafe','bluebag','redbag','bluecoat','We left a blue bag at the café.','我们把一个蓝色包落在咖啡店了。'],
        ['library','scarf','plainscarf','gloves','There’s a striped scarf at the library.','图书馆里有一条条纹围巾。'],
        ['park','ticket','busticket','map','Look for a train ticket at the park.','到公园找一张火车票。'],
      ],
      finish:['That’s all of it. We can catch our train now!', '东西全齐了。我们现在可以去赶火车啦！'],
      course:'words-3',
    },
    {id:'stalls',title:'早市摊位开张啦',host:'Sam',story:'Sam 要开张了，饮品、包装和标价各差一样。把他要的三样送到集市。',goal:'market',emoji:'🛍️',
      intro:['Our stall opens soon. Bring a jug of iced tea, paper bags, and a price sign to the market.', '我们的摊位快开张了。请把一壶冰茶、纸袋和一块价格牌带到集市。'],
      run:[
        ['cafe','icedtea','hottea','emptyjug','The café has a jug of iced tea for us.','咖啡店给我们准备了一壶冰茶。'],
        ['bakery','bags','boxes','tray','Please collect paper bags from the bakery.','请到面包店取纸袋。'],
        ['library','sign','poster','list','Pick up the price sign at the library.','到图书馆取价格牌。'],
      ],
      finish:['Perfect. Now we’re ready to open the stall!', '太好了。我们的摊位现在可以开张了！'],
      course:'lines-2',
    },
  ],
  shelves:[
    {id:'fruit', label:'水果', en:'Fruit', emoji:'🍎', words:[
      ['pear','梨','🍐'],['grapes','葡萄','🍇'],['peach','桃子','🍑'],['orange','橙子','🍊'],['lemon','柠檬','🍋'],['plum','李子','🍑'],
    ]},
    {id:'clothes', label:'衣物', en:'Clothes', emoji:'🧥', words:[
      ['sweater','毛衣','🧶'],['shirt','衬衫','👕'],['jacket','夹克','🧥'],['socks','袜子','🧦'],['skirt','裙子','👗'],['scarf','围巾','🧣'],
    ]},
    {id:'transport', label:'交通工具', en:'Transport', emoji:'🚐', words:[
      ['bus','公交车','🚐'],['train','火车','🚆'],['bicycle','自行车','🚲'],['ferry','渡轮','🚢'],['scooter','小型踏板车','🛵'],['helicopter','直升机','🚁'],
    ]},
    {id:'kitchen', label:'厨房用具', en:'Kitchen tools', emoji:'🥄', words:[
      ['spoon','勺子','🥄'],['fork','叉子','🍴'],['kettle','水壶','🫖'],['frying pan','平底锅','🍳'],['cutting board','砧板','🔪'],['bowl','碗','🥣'],
    ]},
    {id:'weather', label:'天气', en:'Weather', emoji:'🌤️', words:[
      ['rain','雨','🌧️'],['snow','雪','❄️'],['fog','雾','🌫️'],['wind','风','🌬️'],['hail','冰雹','🌨️'],['thunder','雷声','⛈️'],
    ]},
    {id:'desk', label:'文具', en:'Stationery', emoji:'🖊️', words:[
      ['pencil','铅笔','✏️'],['eraser','橡皮','✏️'],['stapler','订书机','📎'],['ruler','尺子','📏'],['notebook','笔记本','📓'],['paper clip','回形针','📎'],
    ]},
    {id:'animals', label:'动物', en:'Animals', emoji:'🐄', words:[
      ['rabbit','兔子','🐇'],['goat','山羊','🐐'],['duck','鸭子','🦆'],['horse','马','🐎'],['fox','狐狸','🦊'],['squirrel','松鼠','🐿️'],
    ]},
    {id:'music', label:'乐器', en:'Instruments', emoji:'🎵', words:[
      ['piano','钢琴','🎹'],['guitar','吉他','🎸'],['drum','鼓','🥁'],['violin','小提琴','🎻'],['trumpet','小号','🎺'],['flute','长笛','🪈'],
    ]},
    {id:'sports', label:'运动', en:'Sports', emoji:'⚽', words:[
      ['tennis','网球','🎾'],['basketball','篮球','🏀'],['swimming','游泳','🏊'],['skiing','滑雪','🎿'],['volleyball','排球','🏐'],['boxing','拳击','🥊'],
    ]},
  ],
};

for (const item of window.TOWN_DATA.errands) {
  item.stops = item.run.map(([place,need,otherA,otherB,en,zh],index) => {
    const choices = [otherA,otherB];
    choices.splice((index+item.id.length)%3,0,need);
    return {place,need,choices,en,zh,id:item.id+'-stop-'+index};
  });
  delete item.run;
}

for (const shelf of window.TOWN_DATA.shelves) {
  shelf.items = shelf.words.map(([en,zh,emoji],index) => ({en,zh,emoji,id:shelf.id+'-'+index,shelf:shelf.id}));
  delete shelf.words;
}
