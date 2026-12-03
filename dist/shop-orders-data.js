'use strict';

window.SHOP_SHIFTS = [
  {
    id:'drinks', title:'早班开门', summary:'听出饮品名，给顾客递对一杯。',
    menu:['coffee','tea','milk'],
    orders:[
      {
        id:'morning-coffee', en:'A coffee, please.', zh:'请给我一杯咖啡。',
        cue:'想象咖啡豆落在柜台上。coffee 就是咖啡。', cups:[['coffee']],
        confirm:'One coffee. Here you go.', confirmZh:'一杯咖啡。给您。',
      },
      {
        id:'morning-tea', en:'Can I have some tea, please?', zh:'可以给我来点茶吗？',
        cue:'想象用热水把茶包泡开。听到茶的名字 tea，就拿茶杯。', cups:[['tea']],
        confirm:'Here’s your tea.', confirmZh:'这是您的茶。',
      },
      {
        id:'morning-milk', en:'A glass of milk, please.', zh:'请给我一杯牛奶。',
        cue:'想象白色牛奶倒进透明玻璃杯。a glass of milk 就是一杯牛奶。', cups:[['milk']],
        confirm:'One glass of milk. Here you go.', confirmZh:'一杯牛奶。给您。',
      },
    ],
  },
  {
    id:'temperatures', title:'午后排长队', summary:'听出数量和冷热，配好一张多杯订单。',
    menu:['coffee','tea','water'], temperature:true,
    orders:[
      {
        id:'rush-coffees', en:'Two iced coffees, please.', zh:'请给我两杯冰咖啡。',
        cue:'伸出两根手指想 two，再想象杯子里碰撞的冰块。iced 是加冰的。',
        cups:[['coffee','iced'],['coffee','iced']], confirm:'Two iced coffees, right?', confirmZh:'两杯冰咖啡，对吗？',
      },
      {
        id:'rush-teas', en:'One hot tea and one iced tea, please.', zh:'请来一杯热茶和一杯冰茶。',
        cue:'想象两杯茶并排放着。一杯冒热气，是 hot tea。另一杯有冰块，是 iced tea。',
        cups:[['tea','hot'],['tea','iced']], confirm:'One hot tea and one iced tea. Got it.', confirmZh:'一杯热茶和一杯冰茶，明白了。',
      },
      {
        id:'rush-water', en:'One hot coffee and two glasses of ice water, please.', zh:'一杯热咖啡，再来两杯冰水。',
        cue:'想象一只咖啡杯冒热气，两只玻璃杯里有冰块。one 和 two 分别修饰后面的饮品。',
        cups:[['coffee','hot'],['water','iced'],['water','iced']],
        confirm:'One hot coffee and two glasses of ice water, right?', confirmZh:'一杯热咖啡和两杯冰水，对吗？',
      },
    ],
  },
  {
    id:'specials', title:'常客的特别订单', summary:'分清少糖与不加糖，再处理顾客的临时改口。',
    menu:['coffee','tea','water'], temperature:true, sugar:true,
    orders:[
      {
        id:'special-sugar', en:'Two iced coffees, please. One with no sugar.', zh:'两杯冰咖啡，其中一杯不加糖。',
        cue:'想象两杯冰咖啡，只有其中一杯的糖罐被划掉。one with no sugar 指其中一杯。',
        cups:[['coffee','iced','regular'],['coffee','iced','none']],
        confirm:'Two iced coffees. One without sugar, right?', confirmZh:'两杯冰咖啡，其中一杯不加糖，对吗？',
      },
      {
        id:'special-iced-tea', en:'A hot tea with less sugar, please.', zh:'一杯少糖的热茶。',
        cue:'想象一杯冒热气的茶，旁边只有半勺糖。less sugar 是少糖。',
        cups:[['tea','hot','less']],
        change:{en:'Actually, make it iced, please.', zh:'对了，帮我换成冰的吧。',
          cue:'把热茶换成加冰的茶。make it iced 改的是温度，少糖照旧。', cups:[['tea','iced','less']]},
        confirm:'An iced tea with less sugar, right?', confirmZh:'一杯少糖冰茶，对吗？',
      },
      {
        id:'special-coffee-change', en:'An iced tea and a hot coffee, please.', zh:'一杯冰茶和一杯热咖啡。',
        cue:'想象冰茶旁边还有一杯冒热气的咖啡。and 连接两杯饮品。',
        cups:[['tea','iced','regular'],['coffee','hot','regular']],
        change:{en:'Actually, make the coffee iced, with no sugar.', zh:'对了，咖啡换成冰的，不加糖。',
          cue:'听到 the coffee，就只换咖啡。冰茶留在原处，咖啡换成加冰、不加糖。',
          cups:[['tea','iced','regular'],['coffee','iced','none']]},
        confirm:'One iced tea and one iced coffee with no sugar. Is that right?', confirmZh:'一杯冰茶和一杯不加糖的冰咖啡，对吗？',
      },
    ],
  },
];
