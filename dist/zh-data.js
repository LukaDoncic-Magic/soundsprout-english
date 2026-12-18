'use strict';
// SoundSprout Learn Chinese (声芽中文) — Curriculum & Culture Data for Global Zero-Beginners
window.ZH_DATA = {
  tones: [
    {
      id: 'ma',
      title: 'The Famous "ma" Four',
      subtitle: 'One syllable, four totally different meanings — controlled only by pitch.',
      items: [
        { tone: 1, hanzi: '妈', pinyin: 'mā', en: 'mom', audio: 'audio/zh/tone-ma1.mp3', cue: 'High & steady — like humming a musical note at the dentist: "ahhh—"', contour: 'M 8 18 L 92 18' },
        { tone: 2, hanzi: '麻', pinyin: 'má', en: 'hemp / numb', audio: 'audio/zh/tone-ma2.mp3', cue: 'Rising upward — like asking a surprised "Huh?" or "What?"', contour: 'M 8 54 Q 48 44 92 16' },
        { tone: 3, hanzi: '马', pinyin: 'mǎ', en: 'horse', audio: 'audio/zh/tone-ma3.mp3', cue: 'Low dip then lift — sink your voice down low like a thoughtful "Well…"', contour: 'M 8 42 Q 44 74 92 34' },
        { tone: 4, hanzi: '骂', pinyin: 'mà', en: 'scold', audio: 'audio/zh/tone-ma4.mp3', cue: 'Sharp drop — short and firm like saying "Stop!" or "No!"', contour: 'M 8 16 Q 50 32 92 64' }
      ]
    },
    {
      id: 'shi',
      title: 'The "shi" Quartet',
      subtitle: 'From a fierce lion to the most useful word in Chinese: 是 (to be).',
      items: [
        { tone: 1, hanzi: '狮', pinyin: 'shī', en: 'lion', audio: 'audio/zh/tone-shi1.mp3', cue: 'High & flat — curl your tongue slightly back and hold steady.', contour: 'M 8 18 L 92 18' },
        { tone: 2, hanzi: '十', pinyin: 'shí', en: 'ten', audio: 'audio/zh/tone-shi2.mp3', cue: 'Crisp rise — lift smoothly from middle to high.', contour: 'M 8 54 Q 48 44 92 16' },
        { tone: 3, hanzi: '史', pinyin: 'shǐ', en: 'history', audio: 'audio/zh/tone-shi3.mp3', cue: 'Deep dip — relax your throat and let the pitch scoop low.', contour: 'M 8 42 Q 44 74 92 34' },
        { tone: 4, hanzi: '是', pinyin: 'shì', en: 'to be / yes', audio: 'audio/zh/tone-shi4.mp3', cue: 'Confident fall — brisk and decisive, like nodding "Yes!"', contour: 'M 8 16 Q 50 32 92 64' }
      ]
    },
    {
      id: 'tang',
      title: 'Kitchen & Comfort "tang"',
      subtitle: 'Order soup instead of sugar, and warn friends when a bowl is piping hot!',
      items: [
        { tone: 1, hanzi: '汤', pinyin: 'tāng', en: 'soup', audio: 'audio/zh/tone-tang1.mp3', cue: 'Flat high stream — imagine steam rising evenly from hot soup.', contour: 'M 8 18 L 92 18' },
        { tone: 2, hanzi: '糖', pinyin: 'táng', en: 'sugar / candy', audio: 'audio/zh/tone-tang2.mp3', cue: 'Sweet rising curve — lift your eyebrows as your voice rises.', contour: 'M 8 54 Q 48 44 92 16' },
        { tone: 3, hanzi: '躺', pinyin: 'tǎng', en: 'lie down', audio: 'audio/zh/tone-tang3.mp3', cue: 'Sink into a hammock — drop gently low, then ease back up.', contour: 'M 8 42 Q 44 74 92 34' },
        { tone: 4, hanzi: '烫', pinyin: 'tàng', en: 'scalding hot', audio: 'audio/zh/tone-tang4.mp3', cue: 'Quick drop — like pulling your finger off a hot teacup: "Ouch!"', contour: 'M 8 16 Q 50 32 92 64' }
      ]
    },
    {
      id: 'ba',
      title: 'Family & Numbers "ba"',
      subtitle: 'Lucky number 8 and the word for Dad share the exact same letters.',
      items: [
        { tone: 1, hanzi: '八', pinyin: 'bā', en: 'eight (lucky!)', audio: 'audio/zh/tone-ba1.mp3', cue: 'Bright and level — 8 is China’s luckiest number because it rhymes with prosperity (发 fā).', contour: 'M 8 18 L 92 18' },
        { tone: 2, hanzi: '拔', pinyin: 'bá', en: 'pull up', audio: 'audio/zh/tone-ba2.mp3', cue: 'Pulling upward — your voice literally tugs a carrot out of the soil.', contour: 'M 8 54 Q 48 44 92 16' },
        { tone: 3, hanzi: '把', pinyin: 'bǎ', en: 'hold / handle', audio: 'audio/zh/tone-ba3.mp3', cue: 'Low scoop — cradle the sound gently like holding a teapot handle.', contour: 'M 8 42 Q 44 74 92 34' },
        { tone: 4, hanzi: '爸', pinyin: 'bà', en: 'dad', audio: 'audio/zh/tone-ba4.mp3', cue: 'Firm downward beat — short, warm, and grounded.', contour: 'M 8 16 Q 50 32 92 64' }
      ]
    }
  ],

  hanzi: [
    {
      id: 'shan', char: '山', pinyin: 'shān', en: 'mountain', strokes: 3,
      audio: 'audio/zh/hz-shan.mp3',
      story: 'Three jagged mountain peaks rising against the sky — one tall central summit flanked by two lower ridges.',
      svg: '<path d="M12 68 L28 32 L40 50 L50 18 L62 48 L74 34 L88 68 Z" fill="#d8ecd0" stroke="#1d573b" stroke-width="4" stroke-linejoin="round"/><path d="M10 68 H90" stroke="#1d573b" stroke-width="4" stroke-linecap="round"/>',
      words: [
        { hz: '火山', py: 'huǒshān', en: 'fire + mountain = volcano' },
        { hz: '山水', py: 'shānshuǐ', en: 'mountains & water = classical landscape' }
      ]
    },
    {
      id: 'shui', char: '水', pinyin: 'shuǐ', en: 'water', strokes: 4,
      audio: 'audio/zh/hz-shui.mp3',
      story: 'A winding river stream flowing down the middle, with splashing water droplets curving along both banks.',
      svg: '<path d="M50 14 C44 34 56 54 50 86" fill="none" stroke="#2f6ea8" stroke-width="5" stroke-linecap="round"/><path d="M24 30 C18 42 26 50 34 42 M20 62 C26 56 34 62 36 74 M76 28 C82 40 74 48 66 42 M80 62 C72 56 66 64 64 74" fill="none" stroke="#2f6ea8" stroke-width="4" stroke-linecap="round"/>',
      words: [
        { hz: '水果', py: 'shuǐguǒ', en: 'water + fruit = fresh fruit' },
        { hz: '喝水', py: 'hē shuǐ', en: 'drink water' }
      ]
    },
    {
      id: 'huo', char: '火', pinyin: 'huǒ', en: 'fire', strokes: 4,
      audio: 'audio/zh/hz-huo.mp3',
      story: 'A glowing bonfire with leaping central flames and tiny orange sparks popping off to the left and right.',
      svg: '<path d="M50 14 C64 34 70 50 62 72 C56 82 44 82 38 72 C30 50 36 34 50 14 Z" fill="#ffd9a8" stroke="#d95d1e" stroke-width="4" stroke-linejoin="round"/><circle cx="24" cy="40" r="4.5" fill="#d95d1e"/><circle cx="76" cy="36" r="4.5" fill="#d95d1e"/>',
      words: [
        { hz: '火锅', py: 'huǒguō', en: 'fire + pot = hotpot!' },
        { hz: '火车', py: 'huǒchē', en: 'fire + cart = train' }
      ]
    },
    {
      id: 'ri', char: '日', pinyin: 'rì', en: 'sun / day', strokes: 4,
      audio: 'audio/zh/hz-ri.mp3',
      story: 'Originally a circle with a bright dot at the center representing the blazing sun; brush strokes squared it into a neat window.',
      svg: '<circle cx="50" cy="50" r="24" fill="#ffe69e" stroke="#cc7a16" stroke-width="4"/><circle cx="50" cy="50" r="5" fill="#cc7a16"/><path d="M50 12 V20 M50 80 V88 M12 50 H20 M80 50 H88 M23 23 L29 29 M71 71 L77 77 M77 23 L71 29 M29 71 L23 77" stroke="#cc7a16" stroke-width="3.5" stroke-linecap="round"/>',
      words: [
        { hz: '生日', py: 'shēngrì', en: 'birth + day = birthday' },
        { hz: '日出', py: 'rìchū', en: 'sunrise' }
      ]
    },
    {
      id: 'yue', char: '月', pinyin: 'yuè', en: 'moon / month', strokes: 4,
      audio: 'audio/zh/hz-yue.mp3',
      story: 'A graceful crescent moon floating in the night sky, with two faint cloud lines across its glow.',
      svg: '<path d="M62 18 A32 32 0 1 0 74 74 A24 24 0 1 1 62 18 Z" fill="#fce8a6" stroke="#7d5c18" stroke-width="4" stroke-linejoin="round"/><path d="M36 46 H54 M34 58 H50" stroke="#7d5c18" stroke-width="3.5" stroke-linecap="round"/>',
      words: [
        { hz: '月饼', py: 'yuèbǐng', en: 'moon + cake = mooncake' },
        { hz: '明月', py: 'míngyuè', en: 'bright moon' }
      ]
    },
    {
      id: 'mu', char: '木', pinyin: 'mù', en: 'tree / wood', strokes: 4,
      audio: 'audio/zh/hz-mu.mp3',
      story: 'A sturdy tree trunk straight down the center, leafy branches reaching sideways, and roots anchoring into the earth.',
      svg: '<path d="M50 18 V84 M22 40 Q50 48 78 40 M50 44 L24 76 M50 44 L76 76" fill="none" stroke="#6c4a26" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="26" r="14" fill="#cde6be" opacity=".85"/>',
      words: [
        { hz: '森林', py: 'sēnlín', en: '5 trees together = vast forest' },
        { hz: '木头', py: 'mùtou', en: 'wood / timber' }
      ]
    },
    {
      id: 'ren', char: '人', pinyin: 'rén', en: 'person', strokes: 2,
      audio: 'audio/zh/hz-ren.mp3',
      story: 'Two simple strokes leaning on each other like legs mid-stride — Chinese philosophy says people stand tall by supporting one another.',
      svg: '<circle cx="50" cy="22" r="9" fill="#f3d6b6" stroke="#1d573b" stroke-width="3.5"/><path d="M50 32 L30 82 M46 46 L72 82" fill="none" stroke="#1d573b" stroke-width="5.5" stroke-linecap="round"/>',
      words: [
        { hz: '大人', py: 'dàrén', en: 'big + person = adult' },
        { hz: '朋友', py: 'péngyou', en: 'friend' }
      ]
    },
    {
      id: 'kou', char: '口', pinyin: 'kǒu', en: 'mouth / entrance', strokes: 3,
      audio: 'audio/zh/hz-kou.mp3',
      story: 'A wide-open smiling mouth! Whenever you see 口 inside another character, it hints at speaking, eating, or sound.',
      svg: '<rect x="22" y="28" width="56" height="44" rx="14" fill="#fde3dd" stroke="#b54836" stroke-width="4.5"/><path d="M35 50 Q50 62 65 50" fill="none" stroke="#b54836" stroke-width="4" stroke-linecap="round"/>',
      words: [
        { hz: '入口', py: 'rùkǒu', en: 'enter + mouth = entrance' },
        { hz: '出口', py: 'chūkǒu', en: 'exit' }
      ]
    },
    {
      id: 'xin', char: '心', pinyin: 'xīn', en: 'heart / mind', strokes: 4,
      audio: 'audio/zh/hz-xin.mp3',
      story: 'Drawn from an anatomical heart with chambers and pulse — in Chinese, emotions and thoughts both live in the heart.',
      svg: '<path d="M50 78 C24 62 18 40 30 28 C40 20 50 30 50 36 C50 30 60 20 70 28 C82 40 76 62 50 78 Z" fill="#fbd7d7" stroke="#c03e4b" stroke-width="4" stroke-linejoin="round"/>',
      words: [
        { hz: '开心', py: 'kāixīn', en: 'open + heart = happy!' },
        { hz: '小心', py: 'xiǎoxīn', en: 'small + heart = be careful' }
      ]
    },
    {
      id: 'cha', char: '茶', pinyin: 'chá', en: 'tea', strokes: 9,
      audio: 'audio/zh/hz-cha.mp3',
      story: 'Pure poetry in one character: grass/leaves (艹) on top, a person (人) in the middle, and a tree (木) below — a person resting among tea leaves!',
      svg: '<path d="M26 24 H74 M38 16 V30 M62 16 V30" stroke="#2d7a47" stroke-width="4.5" stroke-linecap="round"/><path d="M50 34 L26 56 M50 34 L74 56" stroke="#1d573b" stroke-width="4.5" stroke-linecap="round"/><path d="M32 64 H68 M50 50 V86 M50 66 L32 82 M50 66 L68 82" stroke="#6c4a26" stroke-width="4" stroke-linecap="round"/>',
      words: [
        { hz: '绿茶', py: 'lǜchá', en: 'green tea' },
        { hz: '喝茶', py: 'hē chá', en: 'drink tea' }
      ]
    },
    {
      id: 'jia', char: '家', pinyin: 'jiā', en: 'home / family', strokes: 10,
      audio: 'audio/zh/hz-jia.mp3',
      story: 'A sheltering roof (宀) protecting a plump little pig (豕) underneath — in ancient China, a roof with livestock meant warmth, abundance, and home.',
      svg: '<path d="M16 44 L50 18 L84 44" fill="none" stroke="#9e5422" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="26" y="44" width="48" height="38" rx="6" fill="#fff2dc" stroke="#9e5422" stroke-width="4"/><circle cx="50" cy="64" r="11" fill="#f7c8c2" stroke="#9e5422" stroke-width="3"/><circle cx="46" cy="62" r="2" fill="#9e5422"/><circle cx="54" cy="62" r="2" fill="#9e5422"/>',
      words: [
        { hz: '回家', py: 'huíjiā', en: 'return home' },
        { hz: '大家', py: 'dàjiā', en: 'big + family = everyone' }
      ]
    },
    {
      id: 'long', char: '龙', pinyin: 'lóng', en: 'dragon', strokes: 5,
      audio: 'audio/zh/hz-long.mp3',
      story: 'Unlike Western fire-breathing dragons, the Chinese 龙 is a benevolent water spirit bringing rain, harmony, and good luck.',
      svg: '<path d="M22 72 C22 44 42 42 52 54 C62 66 78 58 76 34 C74 20 58 18 46 28" fill="none" stroke="#c84b26" stroke-width="5.5" stroke-linecap="round"/><circle cx="44" cy="28" r="7" fill="#ffd97d" stroke="#c84b26" stroke-width="3.5"/><path d="M74 22 L84 16 M78 28 L88 26" stroke="#c84b26" stroke-width="3.5" stroke-linecap="round"/>',
      words: [
        { hz: '龙井茶', py: 'Lóngjǐng chá', en: 'Dragon Well green tea' },
        { hz: '舞龙', py: 'wǔlóng', en: 'dragon dance' }
      ]
    }
  ],

  combos: [
    { eq: '木 + 木', result: '林', py: 'lín', en: 'woods (two trees)', audio: 'audio/zh/cb-lin.mp3' },
    { eq: '木 + 木 + 木', result: '森', py: 'sēn', en: 'deep forest (three trees)', audio: 'audio/zh/cb-sen.mp3' },
    { eq: '日 + 月', result: '明', py: 'míng', en: 'bright (sun + moon)', audio: 'audio/zh/cb-ming.mp3' },
    { eq: '人 + 木', result: '休', py: 'xiū', en: 'rest (person leaning on a tree)', audio: 'audio/zh/cb-xiu.mp3' },
    { eq: '女 + 子', result: '好', py: 'hǎo', en: 'good (mother + child)', audio: 'audio/zh/cb-hao.mp3' },
    { eq: '口 + 马', result: '吗', py: 'ma', en: 'yes/no question word', audio: 'audio/zh/cb-ma.mp3' }
  ],

  scenes: [
    {
      id: 'greet',
      title: 'First Greeting',
      zhTitle: '你好，交个朋友',
      desc: 'Meet a new friend in Beijing: say hello, share your name, and reply warmly.',
      art: 'art/town-neighborhood.webp',
      turns: [
        {
          speaker: 'Lin (林)',
          hanzi: '你好！很高兴认识你。',
          pinyin: 'Nǐ hǎo! Hěn gāoxìng rènshi nǐ.',
          en: 'Hello! Very happy to meet you.',
          literal: 'You good! Very high-spirit know you.',
          audio: 'audio/zh/sc-greet-1.mp3',
          choices: [
            { hanzi: '你好！我也很高兴认识你！', pinyin: 'Nǐ hǎo! Wǒ yě hěn gāoxìng rènshi nǐ!', en: 'Hello! I’m very happy to meet you too!', audio: 'audio/zh/sc-greet-1a.mp3', ok: true, tip: 'Perfect! 也 (yě) means "also / too" — it goes right before 很 (very).' },
            { hanzi: '谢谢，多少钱？', pinyin: 'Xièxie, duōshao qián?', en: 'Thanks, how much money?', audio: 'audio/zh/sc-greet-1b.mp3', ok: false, tip: 'Haha, save 多少钱 (how much) for shopping — try greeting them back first!' }
          ]
        },
        {
          speaker: 'Lin (林)',
          hanzi: '你叫什么名字？',
          pinyin: 'Nǐ jiào shénme míngzi?',
          en: 'What is your name?',
          literal: 'You called what name?',
          audio: 'audio/zh/sc-greet-2.mp3',
          choices: [
            { hanzi: '我叫 Alex，请多关照！', pinyin: 'Wǒ jiào Alex, qǐng duō guānzhào!', en: 'My name is Alex, pleased to meet you!', audio: 'audio/zh/sc-greet-2a.mp3', ok: true, tip: 'Spot on! 请多关照 is a warm, polite phrase locals genuinely love hearing.' },
            { hanzi: '我要一杯茶。', pinyin: 'Wǒ yào yì bēi chá.', en: 'I want a cup of tea.', audio: 'audio/zh/sc-greet-2b.mp3', ok: false, tip: 'Tea sounds lovely, though Lin just asked your name (名字 míngzi)!' }
          ]
        },
        {
          speaker: 'Lin (林)',
          hanzi: '你的中文说得真好！',
          pinyin: 'Nǐ de Zhōngwén shuō de zhēn hǎo!',
          en: 'You speak Chinese really well!',
          literal: 'Your Chinese spoken really good!',
          audio: 'audio/zh/sc-greet-3.mp3',
          choices: [
            { hanzi: '谢谢！我刚开始学中文。', pinyin: 'Xièxie! Wǒ gāng kāishǐ xué Zhōngwén.', en: 'Thank you! I just started learning Chinese.', audio: 'audio/zh/sc-greet-3a.mp3', ok: true, tip: 'Humble and natural! 刚开始 (gāng kāishǐ) = "just started".' },
            { hanzi: '不要太辣。', pinyin: 'Bú yào tài là.', en: 'Not too spicy.', audio: 'audio/zh/sc-greet-3b.mp3', ok: false, tip: 'Save "not too spicy" for the night market! Try thanking Lin.' }
          ]
        }
      ]
    },
    {
      id: 'tea',
      title: 'Ordering at a Teahouse',
      zhTitle: '茶馆点茶',
      desc: 'Step into a quiet Hangzhou teahouse, order Longjing tea, and pay the bill.',
      art: 'art/cafe-menu.webp',
      turns: [
        {
          speaker: 'Tea Host (茶馆老板)',
          hanzi: '欢迎光临！请问想喝点什么？',
          pinyin: 'Huānyíng guānglín! Qǐngwèn xiǎng hē diǎn shénme?',
          en: 'Welcome! What would you like to drink?',
          literal: 'Welcome arrive! Please-ask want drink a-little what?',
          audio: 'audio/zh/sc-tea-1.mp3',
          choices: [
            { hanzi: '您好，我要一杯龙井茶。', pinyin: 'Nín hǎo, wǒ yào yì bēi Lóngjǐng chá.', en: 'Hello, I’d like a cup of Longjing tea.', audio: 'audio/zh/sc-tea-1a.mp3', ok: true, tip: 'Notice 您 (nín) is the polite form of 你 (nǐ). 一杯 (yì bēi) = one cup.' },
            { hanzi: '请问，地铁站在哪儿？', pinyin: 'Qǐngwèn, dìtiězhàn zài nǎr?', en: 'Excuse me, where is the subway station?', audio: 'audio/zh/sc-tea-1b.mp3', ok: false, tip: 'You just sat down at the teahouse — try ordering your drink with 我要…' }
          ]
        },
        {
          speaker: 'Tea Host (茶馆老板)',
          hanzi: '龙井茶来了，请慢用！',
          pinyin: 'Lóngjǐng chá lái le, qǐng màn yòng!',
          en: 'Here comes your Longjing tea — please enjoy slowly!',
          literal: 'Longjing tea arrived, please slow use!',
          audio: 'audio/zh/sc-tea-2.mp3',
          choices: [
            { hanzi: '谢谢！这茶太好喝了！', pinyin: 'Xièxie! Zhè chá tài hǎohē le!', en: 'Thank you! This tea is so delicious!', audio: 'audio/zh/sc-tea-2a.mp3', ok: true, tip: '太…了 (tài … le) means "so / super …"! 好喝 = good to drink; 好吃 = good to eat.' },
            { hanzi: '再见！', pinyin: 'Zàijiàn!', en: 'Goodbye!', audio: 'audio/zh/sc-tea-2b.mp3', ok: false, tip: 'Don’t leave before taking a sip! Try complimenting the tea.' }
          ]
        },
        {
          speaker: 'Tea Host (茶馆老板)',
          hanzi: '一共三十块。',
          pinyin: 'Yígòng sānshí kuài.',
          en: 'Thirty yuan in total.',
          literal: 'All-together three-ten kuai.',
          audio: 'audio/zh/sc-tea-3.mp3',
          choices: [
            { hanzi: '好的，谢谢您，再见！', pinyin: 'Hǎo de, xièxie nín, zàijiàn!', en: 'Sounds good, thank you, goodbye!', audio: 'audio/zh/sc-tea-3a.mp3', ok: true, tip: 'Wonderful! 块 (kuài) is the everyday spoken word for Chinese yuan.' },
            { hanzi: '我叫 Alex。', pinyin: 'Wǒ jiào Alex.', en: 'My name is Alex.', audio: 'audio/zh/sc-tea-3b.mp3', ok: false, tip: 'The host told you the total (三十块 = 30 yuan) — acknowledge with 好的!' }
          ]
        }
      ]
    },
    {
      id: 'food',
      title: 'Night Market Street Food',
      zhTitle: '夜市美食',
      desc: 'Chat with a friendly noodle vendor, control the spice level, and order seconds!',
      art: 'art/cafe-reply.webp',
      turns: [
        {
          speaker: 'Chef (摊主)',
          hanzi: '刚出锅的小笼包，要来一份吗？',
          pinyin: 'Gāng chūguō de xiǎolóngbāo, yào lái yí fèn ma?',
          en: 'Freshly steamed soup dumplings — want an order?',
          literal: 'Just out-of-pot xiaolongbao, want come one portion [question]?',
          audio: 'audio/zh/sc-food-1.mp3',
          choices: [
            { hanzi: '好呀！我要一份，不要太辣。', pinyin: 'Hǎo ya! Wǒ yào yí fèn, bú yào tài là.', en: 'Yes please! One order, not too spicy.', audio: 'audio/zh/sc-food-1a.mp3', ok: true, tip: '不要太辣 (bú yào tài là) is the #1 life-saving phrase for foodies in China!' },
            { hanzi: '不客气！', pinyin: 'Bú kèqi!', en: 'You’re welcome!', audio: 'audio/zh/sc-food-1b.mp3', ok: false, tip: '不客气 is for replying to "Thank you". Here, tell the chef what you’d like!' }
          ]
        },
        {
          speaker: 'Chef (摊主)',
          hanzi: '小心烫哦！味道怎么样？',
          pinyin: 'Xiǎoxīn tàng o! Wèidao zěnmeyàng?',
          en: 'Careful, it’s piping hot! How does it taste?',
          literal: 'Small-heart scalding! Flavor how-about?',
          audio: 'audio/zh/sc-food-2.mp3',
          choices: [
            { hanzi: '太好吃了！再来一份！', pinyin: 'Tài hǎochī le! Zài lái yí fèn!', en: 'So delicious! One more order please!', audio: 'audio/zh/sc-food-2a.mp3', ok: true, tip: 'The chef is beaming! 再来一份 (zài lái yí fèn) = "bring one more serving!"' },
            { hanzi: '很高兴认识你。', pinyin: 'Hěn gāoxìng rènshi nǐ.', en: 'Nice to meet you.', audio: 'audio/zh/sc-food-2b.mp3', ok: false, tip: 'The chef asked how it tastes (味道怎么样) — praise the food with 太好吃了!' }
          ]
        }
      ]
    },
    {
      id: 'way',
      title: 'Asking Directions',
      zhTitle: '漫步古城问路',
      desc: 'Find the subway station like a confident traveler.',
      art: 'art/drama-station.webp',
      turns: [
        {
          speaker: 'You → Local Passerby',
          hanzi: '请问，地铁站在哪儿？',
          pinyin: 'Qǐngwèn, dìtiězhàn zài nǎr?',
          en: 'Excuse me, where is the subway station?',
          literal: 'Please-ask, underground-iron-station at where?',
          audio: 'audio/zh/sc-way-1.mp3',
          choices: [
            { hanzi: '听懂了！问人前先说「请问」很有礼貌。', pinyin: 'Qǐngwèn = Excuse me / May I ask', en: 'Got it — starting with 请问 is super polite!', audio: 'audio/zh/sc-way-1a.mp3', ok: true, tip: 'Notice 地铁 literally means "underground iron" (subway)!' }
          ]
        },
        {
          speaker: 'Local Passerby (路人)',
          hanzi: '一直往前走，前面左转就到了。',
          pinyin: 'Yìzhí wǎng qián zǒu, qiánmiàn zuǒ zhuǎn jiù dào le.',
          en: 'Walk straight ahead, turn left up front and you’re there.',
          literal: 'Straight toward front walk, ahead left turn then arrive.',
          audio: 'audio/zh/sc-way-2.mp3',
          choices: [
            { hanzi: '明白了，太感谢您了！', pinyin: 'Míngbai le, tài gǎnxiè nín le!', en: 'Understood, thank you so much!', audio: 'audio/zh/sc-way-2a.mp3', ok: true, tip: '明白 (míngbai) literally combines 明 (bright) + 白 (clear) = "crystal clear / understood!"' },
            { hanzi: '太好吃了！', pinyin: 'Tài hǎochī le!', en: 'So delicious!', audio: 'audio/zh/sc-way-2b.mp3', ok: false, tip: 'Unless you’re eating directions for lunch, try 明白了，太感谢您了!' }
          ]
        }
      ]
    }
  ],

  culture: [
    {
      id: 'tea',
      emoji: '🍵',
      tag: 'Etiquette',
      title: 'Tap Two Fingers for Tea',
      phrase: '以茶会友',
      pinyin: 'yǐ chá huì yǒu',
      phraseEn: 'Make friends through tea',
      audio: 'audio/zh/cul-tea.mp3',
      body: 'When someone pours tea into your cup in China, gently tap your index and middle fingers twice on the table. Legend says Emperor Qianlong traveled in disguise and poured tea for his servant, who couldn’t bow openly — so he "knelt" with two fingers instead!'
    },
    {
      id: 'chopsticks',
      emoji: '🥢',
      tag: 'Dining',
      title: 'Shared Tables & Chopsticks',
      phrase: '慢慢吃，干杯！',
      pinyin: 'mànman chī, gānbēi!',
      phraseEn: 'Eat slowly (enjoy!) & Cheers!',
      audio: 'audio/zh/cul-dining.mp3',
      body: 'Chinese meals revolve around togetherness: dishes sit in the center of a round table for everyone to share. One golden rule: never stick chopsticks straight upright into a bowl of rice, as it resembles incense at a memorial. Rest them neatly across the rim or on a holder.'
    },
    {
      id: 'festivals',
      emoji: '🏮',
      tag: 'Festivals',
      title: 'Lunar Calendar & Food',
      phrase: '新年快乐！中秋快乐！',
      pinyin: 'Xīnnián kuàilè! Zhōngqiū kuàilè!',
      phraseEn: 'Happy New Year! Happy Mid-Autumn!',
      audio: 'audio/zh/cul-fest.mp3',
      body: 'Every major Chinese festival comes with a symbolic dish: Spring Festival dumplings (饺子) are shaped like ancient gold ingots for good fortune; Mid-Autumn mooncakes (月饼) are round like the full moon, celebrating family reunion.'
    },
    {
      id: 'gongfu',
      emoji: '🥋',
      tag: 'Philosophy',
      title: 'What "Kung Fu" Really Means',
      phrase: '功夫不负有心人',
      pinyin: 'gōngfu bú fù yǒuxīnrén',
      phraseEn: 'Patient effort never lets a dedicated heart down',
      audio: 'audio/zh/cul-gongfu.mp3',
      body: '功夫 (gōngfu) isn’t limited to martial arts! Literally meaning "skill gained through time and effort," it applies to calligraphy, cooking, music, and even 工夫茶 (gongfu tea brewing). Learning five minutes a day is real gongfu.'
    },
    {
      id: 'idioms',
      emoji: '🐉',
      tag: 'Idioms · 成语',
      title: '4-Character Wisdom',
      phrase: '马马虎虎 · 画龙点睛',
      pinyin: 'mǎmǎhūhū · huàlóng-diǎnjīng',
      phraseEn: '"Horse-horse-tiger-tiger" (so-so) · "Dot the dragon’s eyes" (the magic touch)',
      audio: 'audio/zh/cul-idiom.mp3',
      body: 'Chinese idioms (成语 chéngyǔ) pack entire ancient fables into just four syllables! "画龙点睛" comes from a painter whose mural dragons were so lifelike that the moment he painted their eyes, they leaped off the wall and flew into the clouds.'
    },
    {
      id: 'calligraphy',
      emoji: '🖌️',
      tag: 'Art · 书法',
      title: 'The Four Treasures of the Study',
      phrase: '文房四宝：笔墨纸砚',
      pinyin: 'Wénfáng sìbǎo: bǐ, mò, zhǐ, yàn',
      phraseEn: 'Brush, Ink, Xuan Paper, and Inkstone',
      audio: 'audio/zh/cul-callig.mp3',
      body: 'In China, writing calligraphy (书法 shūfǎ) is both fine art and breathing meditation. Scholars treasured four tools: brush (笔), inkstick (墨), handmade Xuan paper (纸), and stone inkwell (砚) — try tracing a character in our Hanzi Pad!'
    },
    {
      id: 'poem',
      emoji: '🌙',
      tag: 'Tang Poetry · 唐诗',
      title: 'Your First Tang Poem: Quiet Night Thought',
      phrase: '静夜思 · 李白',
      pinyin: 'Jìng Yè Sī · Lǐ Bái (701–762)',
      phraseEn: 'The most beloved poem in China — memorized by nearly every child.',
      audio: 'audio/zh/poem-full.mp3',
      body: 'Written over 1,200 years ago by the "Immortal Poet" Li Bai, these 20 characters capture a universal feeling: looking up at the bright moon far from home.',
      lines: [
        { hz: '床前明月光，', py: 'Chuáng qián míngyuè guāng,', en: 'Bright moonlight shines before my bed,', audio: 'audio/zh/poem-1.mp3' },
        { hz: '疑是地上霜。', py: 'Yí shì dìshàng shuāng.', en: 'I wonder if it is frost upon the ground.', audio: 'audio/zh/poem-2.mp3' },
        { hz: '举头望明月，', py: 'Jǔtóu wàng míngyuè,', en: 'I lift my head and gaze at the bright moon,', audio: 'audio/zh/poem-3.mp3' },
        { hz: '低头思故乡。', py: 'Dītóu sī gùxiāng.', en: 'I bow my head and think of home.', audio: 'audio/zh/poem-4.mp3' }
      ]
    }
  ],

  challenge: {
    sentence: {
      hanzi: '你好，我要一杯茶。',
      pinyin: 'Nǐ hǎo, wǒ yào yì bēi chá.',
      en: 'Hello, I would like a cup of tea.',
      literal: 'You good, I want one cup tea.',
      audio: 'audio/zh/ch-tea.mp3'
    }
  }
};
