'use strict';
// 游乐场：把散落在首页的 20 多个玩法收拢成可筛选的卡片墙
window.playground = (() => {
  const pic = p => window.BUNDLED?.[p] || p;
  const safe = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const cats = {
    listen: {name: '听力游戏', emoji: '🎧', tone: 'leaf'},
    speak:  {name: '开口说',   emoji: '🎤', tone: 'sky'},
    scene:  {name: '情景闯关', emoji: '🗺️', tone: 'sun'},
    drill:  {name: '专项训练', emoji: '🎯', tone: 'plum'},
    create: {name: '自己动手', emoji: '🎬', tone: 'rose'}
  };
  const items = [
    {id: 'daily', href: 'daily/index.html', title: '每日挑战', desc: '每天三道听力题，和朋友比同一套题', cat: 'listen', emoji: '📅', time: '1 分钟', tag: '每日更新', hot: 1},
    {id: 'challenge', href: 'challenge/index.html', title: '小羊坐错船', desc: 'sheep 还是 ship？零基础第一关', cat: 'listen', art: 'art/harbor.jpg', time: '60 秒', tag: '新手必玩', hot: 1},
    {id: 'rescue', href: '#sound-match/puzzles', title: '两步救小羊', desc: '听懂目标，只用两步解开三消残局', cat: 'listen', emoji: '🐑', time: '2 分钟', hot: 1},
    {id: 'match', href: '#sound-match', title: '听音三消', desc: '听英文认物，交换棋子凑成三个', cat: 'listen', emoji: '🍬', time: '3 分钟'},
    {id: 'arcade', href: '#arcade', title: '一分钟英语游戏', desc: '敲重音、解误会、听音拍卖', cat: 'listen', emoji: '🕹️', time: '1 分钟', hot: 1},
    {id: 'sprint', href: '#word-sprint', title: '60 秒听音拼词', desc: '听发音拼单词，刷新连对纪录', cat: 'listen', emoji: '⏱️', time: '60 秒'},
    {id: 'island', href: '#action-island', title: '英语动作岛', desc: '指挥小羊走迷宫、单词接龙、互动故事', cat: 'scene', emoji: '🏝️', time: '1 分钟/局', tag: '新玩法', hot: 1},
    {id: 'seek', href: '#seek-room', title: '英语寻物闯关', desc: '听线索，找回房间里丢失的东西', cat: 'scene', art: 'art/seek-room.webp', time: '3 分钟', hot: 1},
    {id: 'town', href: '#town', title: '声芽小镇', desc: '听居民留言跑腿送货，收集徽章', cat: 'scene', art: 'art/town-neighborhood.webp', time: '5 分钟', tag: '沉浸探索', hot: 1},
    {id: 'office', href: '#office-english', title: '职场英语闯关', desc: 'Boss 每件事都说急？用英语问清优先级', cat: 'scene', art: 'art/office-english.webp', time: '3 分钟', tag: '人气必玩', hot: 1},
    {id: 'shop', href: '#shop-orders', title: '小店接单', desc: '听顾客英语订单，配好饮品再确认', cat: 'scene', art: 'art/cafe-menu.webp', time: '3 分钟', tag: '实战点单'},
    {id: 'drama', href: '#short-drama', title: '给短剧配音', desc: '选一个角色，用你的声音把故事演完', cat: 'speak', art: 'art/drama-umbrella.webp', time: '4 分钟', tag: '开口演', hot: 1},
    {id: 'picture', href: '#picture', title: '看图换词说整句', desc: '在咖啡店换一种饮品，用同一个句型点单', cat: 'speak', art: 'art/cafe-reply.webp', time: '3 分钟'},
    {id: 'reply', href: '#listen-reply', title: '听懂对方再接一句', desc: '听店员问话，回答堂食还是外带', cat: 'speak', emoji: '☕', time: '2 分钟'},
    {id: 'club', href: '#club', title: '开口俱乐部', desc: '分支对话、口袋句库、自救句', cat: 'speak', emoji: '🗣️', time: '5 分钟'},
    {id: 'ai', href: '#ai', title: 'AI 情景陪练', desc: '接入你自己的 AI，用自己的话聊三轮', cat: 'speak', emoji: '🤖', time: '5 分钟', tag: '需联网'},
    {id: 'challenges', href: '#challenges', title: '挑战工坊', desc: '听音拨钟、走地图、写日记等 20 个小挑战', cat: 'drill', art: 'art/drama-station.webp', time: '2 分钟'},
    {id: 'lab', href: '#lab', title: '专项训练', desc: '配对、听写、语法纠错、分级故事', cat: 'drill', emoji: '📚', time: '5 分钟'},
    {id: 'play', href: '#play', title: '互动练习', desc: '听音开门、破案、双人猜图、旅行护照', cat: 'drill', emoji: '🎲', time: '3 分钟'},
    {id: 'today', href: '#play/today', title: '每日三分钟任务', desc: '三道小题，攒连续打卡天数', cat: 'drill', emoji: '🔥', time: '3 分钟'},
    {id: 'review', href: '#daily', title: '今日复练', desc: '答错的词和句子会按遗忘曲线回来找你', cat: 'drill', emoji: '🔁', time: '2 分钟'},
    {id: 'studio', href: '#studio', title: '学习工作室', desc: '用自己的照片做关卡，导入短片逐句练', cat: 'create', emoji: '🎬', time: '随意'}
  ];

  function card(it, big = false) {
    const c = cats[it.cat];
    const visual = it.art
      ? '<span class="pg-visual pg-art"><img src="' + safe(pic(it.art)) + '" alt="" loading="lazy"></span>'
      : '<span class="pg-visual pg-emoji" aria-hidden="true"><span class="pg-badge">' + it.emoji + '</span></span>';
    return '<a class="pg-card tone-' + c.tone + (big ? ' big' : '') + '" href="' + safe(it.href) + '">' + visual +
      '<span class="pg-body">' + (it.tag ? '<span class="pg-tag">' + safe(it.tag) + '</span>' : '') +
      '<strong>' + safe(it.title) + '</strong><small>' + safe(it.desc) + '</small>' +
      '<span class="pg-meta"><span>' + c.emoji + ' ' + c.name + '</span><span>⏱ ' + safe(it.time) + '</span></span></span></a>';
  }

  // 首页精选：固定 5 张全插画（1 大 + 4 小正好两行）
  function featured() {
    const pick = ['town', 'office', 'drama', 'seek', 'shop'].map(id => items.find(i => i.id === id));
    return '<div class="pg-grid pg-featured">' + pick.map((it, i) => card(it, i === 0)).join('') + '</div>';
  }

  function view(cat) {
    const active = cats[cat] ? cat : 'all';
    const list = active === 'all' ? items : items.filter(i => i.cat === active);
    const chips = '<a class="pg-chip' + (active === 'all' ? ' on' : '') + '" href="#playground">全部 <b>' + items.length + '</b></a>' +
      Object.entries(cats).map(([id, c]) => '<a class="pg-chip' + (active === id ? ' on' : '') + '" href="#playground/' + id + '">' + c.emoji + ' ' + c.name + ' <b>' + items.filter(i => i.cat === id).length + '</b></a>').join('');
    return '<section class="pg-page"><div class="pg-head"><div><span class="pg-kicker">PLAYGROUND</span><h1>英语游乐场</h1>' +
      '<p class="intro">' + items.length + ' 种玩法，每局 1～5 分钟。不想上课的时候，挑一个玩玩。</p></div>' +
      '<a class="primary" href="' + safe(items[Math.floor(Math.random() * items.length)].href) + '">🎲 随便来一个</a></div>' +
      '<nav class="pg-chips" aria-label="玩法分类">' + chips + '</nav>' +
      '<div class="pg-grid">' + list.map(it => card(it)).join('') + '</div></section>';
  }

  return {items, cats, card, featured, view};
})();
