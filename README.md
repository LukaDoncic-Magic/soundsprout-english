<p align="center">
  <img src="build/icon.png" alt="" width="76" height="76">
</p>

<h1 align="center">声芽英语</h1>

<p align="center"><strong>SoundSprout English · 从认识音标到开口对话</strong></p>

<p align="center">给中文零基础学习者的美式英语应用。用小羊和小船记读音，<br>再把学过的声音、单词和句子用到点单、问路、配音和职场对话里。</p>

<p align="center">
  <a href="https://lukadoncic-magic.github.io/soundsprout-english/daily/"><strong>玩今日英语挑战</strong></a> ·
  <a href="https://lukadoncic-magic.github.io/soundsprout-english/index.html#arcade">英语小游戏</a> ·
  <a href="https://lukadoncic-magic.github.io/soundsprout-english/challenge/">小羊坐错船</a> ·
  <a href="https://lukadoncic-magic.github.io/soundsprout-english/index.html#sound-match/puzzles">两步救小羊</a> ·
  <a href="https://github.com/LukaDoncic-Magic/soundsprout-english/releases/latest">下载安装包</a> ·
  <a href="#体验主分支">体验主分支</a> ·
  <a href="#学习路线">学习路线</a> ·
  <a href="https://github.com/LukaDoncic-Magic/soundsprout-english/issues">问题反馈</a>
</p>

<p align="center">
  <img src="docs/images/learning-home.webp" alt="声芽英语学习首页，展示羊和渡船的首课插画以及职场闯关、短剧配音等练习入口" width="1040">
</p>

## 快速上手

[声芽每日挑战](https://lukadoncic-magic.github.io/soundsprout-english/daily/)每天轮换三道听力题，打开网页就能玩。通关后可保存成绩卡、把当天的同题链接发给朋友，或查看本机的连续挑战天数。

打开[一分钟英语游戏](https://lukadoncic-magic.github.io/soundsprout-english/index.html#arcade)即可试玩。用节奏机敲出英文重音，在误会剧场选句子改变剧情，或在声音拍卖会听音选物。每关结束后都可以把这局的链接发给朋友。

打开[小羊坐错船](https://lukadoncic-magic.github.io/soundsprout-english/challenge/)就能试玩。约一分钟内先看图认识 sheep 和 ship，再做两道听辨题，最后跟说一句英语。通关后可以分享试玩链接，或继续学第一课。

到 [GitHub Releases](https://github.com/LukaDoncic-Magic/soundsprout-english/releases/latest) 下载适合设备的安装包。打开声芽英语后，点击「开始学习」进入第一课《绵羊和小船》。课程、插图和示范音频随应用提供，学完可以在「今日复练」回顾练习中答错的内容。

| 设备 | 在发布页选择 |
| --- | --- |
| Windows · Intel 或 AMD | `win-x64.exe` |
| Windows · ARM | `win-arm64.exe` |
| macOS · Apple 芯片 | `mac-arm64.dmg` |
| macOS · Intel 芯片 | `mac-x64.dmg` |
| Android 7.0 及以上 | `android.apk` |

本文截图来自主分支。各版本包含的功能、系统要求和签名状态见 [发布说明](https://github.com/LukaDoncic-Magic/soundsprout-english/releases/latest)。想体验主分支上的最新改动，可以按下一节从源码启动。

### 体验主分支

[下载主分支源码 ZIP](https://github.com/LukaDoncic-Magic/soundsprout-english/archive/refs/heads/main.zip) 并解压，在浏览器中打开 `dist/index.html` 即可浏览和练习。需要跟读录音时，先在解压后的项目目录启动本地服务。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

然后打开 [http://127.0.0.1:8000](http://127.0.0.1:8000)，按浏览器提示授予麦克风权限。Windows 上可以将 `python3` 换成 Python 安装提供的 `py` 或 `python`。网页版使用静态文件，运行这些练习无需安装 Node.js。

## 学习路线

主分支包含 **23 节课程、41 个美式基础音标和 85 张联想卡**。可以按顺序从音标学起，也可以先打开想练的情景。

| 阶段 | 课数 | 学完可以练什么 |
| --- | ---: | --- |
| 音标启蒙 | 11 | 用例词、口形和动作分辨相近的音 |
| 生活词汇 | 4 | 从看到的事物想起单词，再遮住英文拼一遍 |
| 开口短句 | 4 | 从慢速跟读练到凭画面说出整句 |
| 情景对话 | 4 | 完成初次见面、咖啡店点单、问路和约朋友的对话 |

第一课用 **sheep（绵羊）** 和 **ship（船）** 区分 `/i/` 和 `/ɪ/`。先看小羊坐在船头的图，再听两个词、对照口形跟读。回顾时遮住英文，用画面想起单词和声音。你也可以给联想卡写下自己的记忆线索。

## 专项练习

### AI 情景陪练

在「开口俱乐部 → AI 情景陪练 → AI 设置」选择 OpenAI、DeepSeek、Google Gemini、Anthropic Claude、通义千问、Kimi 或豆包，填入自己的 API Key。模型名可按服务商账户权限修改。通义千问预设使用中国内地接口。

公司网关可选「自定义网关」。填 OpenAI 兼容的 HTTPS Base URL，例如 `https://ai.example.com/v1`，或填完整的 `/chat/completions` 地址。按公司配置输入模型标识和 Key，选择 Bearer、X-API-Key 或 api-key。Key 按实际请求地址和发送方式分别使用。

选择点咖啡、处理拿错的外卖或问路，用自己的话接三轮。可以打字，或在设备提供语音识别时使用语音输入。OpenAI 还支持录完一小段再转写。复盘建议的英文句可以收藏到口袋句库和到期复习。

AI 通过安装版或本机网页连接器访问。网页在项目目录运行 `npm run web:ai`，再打开 [http://127.0.0.1:8787](http://127.0.0.1:8787)。Key 只保留在本次打开的应用中。调用计入所选服务商的配额。发送对话时会向该服务商提交练习文字，选择 OpenAI 转写时会发送那一段录音。

### 声芽小镇

在地图上走访集市、咖啡店和车站，听懂居民的英文留言，选对东西装进背包，再交付取印章。也可以在听词分拣站给 12 张词卡找到柜台。同一天的题目相同，和朋友可以用日期约着玩。

### 学习工作室

导入照片做听词寻物关卡，或用自己的短片和 SRT / VTT 字幕逐句听、录、收藏。也能和上次的听写进度赛跑，把小镇练错的表达放进新对话里，或在英文故事中点词找证据。照片关卡和收藏台词存放在当前设备。

### 给短剧配音

在《拿错雨伞》或《火车换站台》中选一个角色。听对方说话，录下自己的台词，最后回听两个人的整段对话。可以对照示范，单独挑一句重录。

<img src="docs/images/short-drama.webp" alt="短剧配音的录音轮次，左边是雨伞插图，右边是英文台词、联想提示和录音按钮" width="840">

### 职场英语闯关

老板说 “They’re all urgent.”，你用 “Which one should I do first?” 问清优先级。选对英文就能反击 Boss，通关后用赢来的屎币解锁下一关。后续还会练读英文工作记录，以及问清加薪的时间和金额。

<img src="docs/images/office-english.webp" alt="职场英语闯关的反击成功页面，显示双方血量、英文回应和慢速跟读控件" width="840">

| 还想练什么 | 在应用里打开 |
| --- | --- |
| 当店员听顾客点单，配好饮品，再用英文确认 | **小店接单** |
| 看图换词，用同一个句型点不同饮品 | **看图换词说整句** |
| 听店员提问，用英语回答堂食或外带 | **听懂对方，再接一句** |
| 听单词认物，听句子找位置 | **英语寻物闯关** |
| 听发音拼单词，可挑战 60 秒纪录或不限时练习 | **60 秒听音拼词** |
| 听相近音开机关、听证词找物，或在同一设备上轮流用英语描述图片 | **互动练习** |
| 听英文认物，交换相邻棋子，三连消除并收集目标物品 | **听音三消** |
| 听清英语目标，在两步内解开固定残局，再把同一关发给朋友 | **两步救小羊** |
| 敲重音、化解日常误会，或听音出价拍齐采购清单 | **一分钟英语游戏** |
| 在机场、酒店和公交站练回应，通关后收集印章 | **旅行英语护照**（互动练习） |
| 每天听音、找线索和练旅行回应，记录连续练习天数 | **每日三分钟任务** |
| 看图配词、拼句、听写或找出语法错误 | **专项训练** |
| 读分级故事、听迷你播客、录音跟读或写下情景回应 | **专项训练** |
| 收藏和导出生词，查看最近七天的训练与目标 | **我的生词本**、**每周学习目标**（专项训练） |
| 听相似音、数音节、找重音、辨同音词和记编号 | **挑战工坊 · 听辨** |
| 用英语拨钟、找零、排日程、走地图和记电话留言 | **挑战工坊 · 生活任务** |
| 排对话、选礼貌说法、读菜单、补消息和拼词缀 | **挑战工坊 · 表达与词汇** |
| 换句型、练词语搭配、复现字幕、写三行日记和随机挑战 | **挑战工坊 · 创作与挑战** |
| 键盘跟写、点选音标或用鼠标和手指手写 | **跟写面板** |
| 按到期时间回顾易错的词和句子 | **今日复练** |
| 做九题起点测，单人或同屏双人练换座、找失物、看房等六个分支对话 | **开口俱乐部** |
| 搜索、收藏、连续听和到期复习 42 句生活表达 | **口袋句库**与**间隔复习**（开口俱乐部） |
| 玩翻牌、练听不懂时的自救句、回练接错的对话 | **翻牌记语块**、**口语自救卡**、**失手回练**（开口俱乐部） |
| 看最近五周的练习日历，完成跨类型周挑战 | **练习日历与周挑战**（开口俱乐部） |

## 离线使用与学习进度

内置课程、图示、音频和练习可离线使用。AI 陪练需要网络。学习进度、个人联想和错题保存在当前浏览器或安装的应用中。跟读和配音录音用于当次回听。清除浏览器站点数据也会清除该浏览器里的学习记录。

从旧桌面版升级到 Tauri 版时，先关闭旧版。Tauri 版首次启动会尝试迁移旧版学习进度。

## 开发与构建

网页端使用 HTML、CSS 和原生 JavaScript。桌面源码采用 Tauri，Android 源码采用 Capacitor。

<details>
<summary>从源码构建安装包</summary>

在项目根目录用 Node.js 22 或更新版本运行 `npm ci`。桌面构建需要 Rust 和对应平台的编译工具。Android 构建需要 JDK 21 和 Android SDK 36。

| 平台 | 命令 |
| --- | --- |
| macOS | `npm run package:mac` |
| Windows | `npm run package:win` |
| Android | `npm run android:sync`，在 `android` 目录运行 `./gradlew assembleDebug`（Windows 为 `gradlew.bat assembleDebug`） |

如需指定桌面架构，可在打包命令后追加 `-- --target <Rust target>`。桌面包位于 `src-tauri/target` 下的 `release/bundle`，Android 调试包位于 `android/app/build/outputs/apk/debug`。从源码构建的 Windows 安装包在设备缺少 WebView2 时会联网下载该组件。

[构建工作流](.github/workflows/installers.yml) 包含平台工具链与产物校验。正式发布 Android APK 时使用同一个发布密钥签名，并递增 `versionCode`，以便用户覆盖升级。

</details>

<details>
<summary>项目目录</summary>

| 路径 | 内容 |
| --- | --- |
| [`dist/index.html`](dist/index.html) · [`dist/app.js`](dist/app.js) | 应用入口、导航和学习流程 |
| [`dist/phonics.js`](dist/phonics.js) · [`dist/course.js`](dist/course.js) | 音标课程、词汇、短句与对话 |
| [`dist/`](dist/) | 专项练习、插图、示范音频与样式 |
| [`src-tauri/`](src-tauri/) · [`android/`](android/) | 桌面端和 Android 的打包工程 |

</details>

欢迎通过 [Issues](https://github.com/LukaDoncic-Magic/soundsprout-english/issues) 反馈课程内容或使用问题。提交时附上平台、应用版本和遇到问题的课名，会更容易定位。

## 许可

原创代码采用 [MIT 许可证](LICENSE)。课程音频、词典和图示的授权信息见 [素材与授权说明](dist/licenses/notices.txt)。
