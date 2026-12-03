'use strict';

window.SoundSproutDay = (() => {
  const start = '2026-01-01';
  const dayMs = 86_400_000;
  const calendar = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const rooms = Object.fromEntries(window.PRACTICE_GAMES.rooms.map(room => [room.id, room]));
  const word = (en, zh, art, audio, tip) => ({en, zh, art, audio, tip});
  const tapes = (en, zh, audio, target) => ({en, zh, audio, target});
  const tea = [
    word('hot tea', '热茶', 'art/objects/teacup-without-handle.svg', 'phrases/town/item-hottea.mp3', '看杯口的热气，想起 hot 是热的。'),
    word('iced tea', '冰茶', 'art/objects/cup-with-straw.svg', 'phrases/town/item-icedtea.mp3', '看到杯里的冰块，想起 iced 是冰的。')
  ];
  const room = (id, name, translation, artFor) => ({
    name,
    words: rooms[id].words.map((item, i) => word(item.en, item.zh, artFor[i], item.audio, item.tip)),
    sentence: tapes(rooms[id].line, translation, 'phrases/games/' + id + '-clue.mp3', rooms[id].target)
  });
  const harbor = room('harbor', '码头广播', '请选那艘船。', ['art/objects/ewe.svg', 'art/objects/ship.svg']);
  // Keep the order and wording of this rotation so previously shared dates remain playable.
  const packs = [
    harbor,
    room('kitchen', '厨房找物', '把平底锅拿起来。', ['art/objects/pen.svg', '🍳']),
    {name:'咖啡店取餐', words:tea, sentence:tapes("Here's your hot tea.", '这是您的热茶。', 'phrases/arcade/drink-hot.mp3', 0)},
    room('farm', '农场口令', '你看到山羊了吗？', ['🧥', 'art/objects/goat.svg']),
    {...harbor, name:'小羊在码头', sentence:tapes('I can see a sheep.', '我能看到一只绵羊。', 'phrases/studio/photo-line-sheep.mp3', 0)},
    {
      name:'书桌寻物',
      words:[
        word('book', '书', 'art/objects/open-book.svg', 'phrases/studio/photo-book.mp3', '想象翻动书页，看到 book 就想起这本书。'),
        word('phone', '手机', '📱', 'phrases/studio/photo-phone.mp3', '想象手机屏幕亮起来，看到 phone 就想起它。')
      ],
      sentence:tapes('My phone is on the table.', '我的手机在桌上。', 'phrases/studio/photo-line-phone.mp3', 1)
    },
    {name:'给冰茶补单', words:tea, sentence:tapes('I ordered iced tea.', '我点的是冰茶。', 'phrases/arcade/drink-iced.mp3', 1)},
    {...harbor, name:'海湾看船', sentence:tapes('A ship is on the water.', '水面上有一艘船。', 'phrases/studio/photo-line-ship.mp3', 1)}
  ];

  function today(now = new Date()) {
    const parts = Object.fromEntries(calendar.formatToParts(now).map(part => [part.type, part.value]));
    return parts.year + '-' + parts.month + '-' + parts.day;
  }

  function validDate(date) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(date + 'T00:00:00Z');
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  }

  function challengeDate(requested, current) {
    return validDate(requested) && requested >= start && requested <= current ? requested : current;
  }

  function plan(date) {
    const day = (Date.parse(date) - Date.parse(start)) / dayMs;
    const pack = packs[day % packs.length];
    const swap = Math.floor(day / packs.length) % 2;
    const prompts = [swap, 1 - swap].map(target => ({...pack.words[target], target, sentence:false}));
    prompts.push({...pack.sentence, sentence:true});
    return {
      name:pack.name,
      questions:prompts.map((prompt, index) => ({
        ...prompt,
        answer:pack.words[prompt.target],
        options:(day + index) % 2 ? pack.words.slice().reverse() : pack.words.slice()
      }))
    };
  }

  function streak(history, date) {
    let previous = new Date(date);
    if (!history[date]) previous.setUTCDate(previous.getUTCDate() - 1);
    let consecutive = 0;
    while (history[previous.toISOString().slice(0, 10)]) {
      consecutive++;
      previous.setUTCDate(previous.getUTCDate() - 1);
    }
    return consecutive;
  }

  return {start, today, validDate, challengeDate, plan, streak};
})();
