'use strict';

window.SHORT_DRAMA_SCENES = [
  {
    id:'umbrella', title:'拿错雨伞', setting:'雨天咖啡店',
    description:'两把伞长得一模一样。看看伞柄上的丝带，认出哪把是自己的。',
    image:'art/drama-umbrella.webp', alt:'咖啡店门边的两把黑伞，伞柄分别系着红色和蓝色丝带。',
    roles:['来拿伞的客人', '拿起伞的客人'],
    lines:[
      {speaker:0, en:'Excuse me, is that my umbrella?', zh:'打扰一下，那是我的伞吗？', cue:'想象你指着对方手里的伞，先用 Excuse me 开口。'},
      {speaker:1, en:'Maybe. They look exactly the same.', zh:'有可能。它们看起来一模一样。', cue:'看看两把一模一样的黑伞，把 the same 和画面连起来。'},
      {speaker:0, en:'Mine has a red ribbon on the handle.', zh:'我的伞柄上系着一条红丝带。', cue:'想象你把拇指放在伞柄的红丝带上。Mine 在这里指「我的伞」。'},
      {speaker:1, en:'This one does. The blue one must be mine.', zh:'这把有红丝带。那把蓝丝带的肯定是我的。', cue:'先低头看红丝带，再指向蓝丝带。用 This one 和 The blue one 区分两把伞。'},
      {speaker:0, en:"Here's yours. Let's trade.", zh:'你的在这儿。我们换一下吧。', cue:'想象你把蓝丝带的伞递过去。trade 在这里指交换。'},
      {speaker:1, en:'Thanks! Just in time for the rain.', zh:'谢谢！刚好赶上下雨。', cue:'想象雨点刚落下，你已经拿回自己的伞。把 just in time 和这个时刻连起来。'}
    ]
  },
  {
    id:'station', title:'火车换站台', setting:'清晨火车站',
    description:'火车临时换了站台。问清去哪里、怎么走，以及时间还够不够。',
    image:'art/drama-station.webp', alt:'火车站大厅的圆钟、向下的楼梯和窗外站台上的火车。',
    roles:['赶火车的旅客', '站务员'],
    lines:[
      {speaker:0, en:'Excuse me, does this train go to Boston?', zh:'打扰一下，这班火车去波士顿吗？', cue:'看向窗外的火车，用 Does this train go to…? 确认目的地。'},
      {speaker:1, en:'Yes, but it leaves from platform two today.', zh:'去，不过今天从二号站台发车。', cue:'想象你指着新站台的方向。platform two 就是二号站台。'},
      {speaker:0, en:'Platform two? I thought it was platform one.', zh:'二号站台？我以为是一号。', cue:'想象手里的信息还写着一号站台。用 I thought… 说出你刚才的想法。'},
      {speaker:1, en:'It changed this morning. Go down the stairs.', zh:'今天早上改了。请从楼梯下去。', cue:'看着图里的楼梯，想象自己一步步往下走。'},
      {speaker:0, en:'Got it. Do I still have time?', zh:'明白了。我还来得及吗？', cue:'抬头看看大厅的钟，然后问「Do I still have time?」'},
      {speaker:1, en:'Yes, you have five minutes. Follow the signs.', zh:'来得及，还有五分钟。跟着指示牌走。', cue:'想象用手比出五，再指向路标。Follow the signs 意思是跟着指示牌走。'}
    ]
  }
];
