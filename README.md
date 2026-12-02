<h1 align="center">声芽英语</h1>

<p align="center"><strong>SoundSprout English</strong></p>

<p align="center">面向中文零基础学习者的美式英语练习应用。<br>用画面和动作记住发音，从第一声跟读练到日常对话。</p>

<p align="center">
  <a href="https://github.com/LukaDoncic-Magic/soundsprout-english/releases/latest">下载安装包</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#学习路线">学习路线</a> ·
  <a href="#许可">MIT 许可</a>
</p>

<p align="center">
  <img src="dist/art/harbor.jpg" width="600" alt="声芽英语首课插图。一只戴着船长帽的小羊站在橘红色渡船上。">
</p>

## 快速开始

1. 在 [GitHub Releases](https://github.com/LukaDoncic-Magic/soundsprout-english/releases/latest) 下载与你的设备对应的安装包。
2. 安装并打开「声芽英语」，点击「开始学习」，进入第一课「绵羊和小船」。

课程、图片和示范音频支持离线使用。学习进度和个人联想保存在当前应用中。

也可以[下载源码 ZIP](https://github.com/LukaDoncic-Magic/soundsprout-english/archive/refs/heads/main.zip)，解压后在浏览器中打开 `dist/index.html`。使用网页版的跟读录音时，请在项目目录运行以下命令，再访问 [http://localhost:8000](http://localhost:8000) 并允许浏览器使用麦克风。

```sh
python3 -m http.server 8000 --directory dist
```

## 学习路线

课程共 **23 节**，包含 **41 个美式基础音标**和 **85 张联想卡**。

| 阶段 | 课数 | 学习内容 |
| --- | ---: | --- |
| 音标启蒙 | 11 | 看口形提示、听音标和例词，辨认容易混淆的声音。 |
| 生活词汇 | 4 | 在具体场景中记单词，遮住英文后回忆并输入拼写。 |
| 开口短句 | 4 | 听示范、慢速跟读、回放自己的录音，再凭画面说出短句。 |
| 情景对话 | 4 | 练习初次见面、咖啡店点单、问路和约朋友，每个情景包含三轮对话。 |

例如，在第一课里，给小羊拍照时微微展开嘴角，跟读 `sheep` 的 /i/。再想象放松笑容看小船驶来，跟读 `ship` 的 /ɪ/。最后遮住英文，凭画面和发音动作把声音想起来。

可以把联想卡加入复习，记录自己的记忆线索，并按回忆结果安排下一次练习。

## 专项练习

| 功能 | 怎么练 |
| --- | --- |
| 跟写面板 | 在课程或联想卡旁打开面板，用键盘跟写。音标可以点选插入，也可以切换到手写。 |
| 看图换词说整句 | 看着饮品图练点单。先听示范，再听写整句，最后换一种饮品独立开口。 |
| 听懂对方，再接一句 | 先听店员问话，再开口回答。输入堂食或外带，听店员接上一句。用过提示的句子会进入复练。 |
| 英语寻物闯关 | 在房间里听词认物、听句找位置，再用英语回答。每局更换物品和藏放位置。 |
| 60 秒听音拼词 | 听常用词的发音，用键盘或点字母拼写。可以挑战个人纪录，也可以不限时练习，拼错或跳过的词会进入今日复练。 |
| 给短剧配音 | 在「拿错雨伞」和「火车换站台」中选一个角色，逐句录音，回听你的声音与系统台词接成的整段短剧。 |
| 职场英语闯关 | 听 Boss 出招，用英文回应打掉血量。三关练确认优先级、核对工作记录和追问加薪，通关后用屎币解锁新情景。 |
| 今日复练 | 自动收集练习错题，每组最多 5 道。先练容易混淆的内容，答对后延长复练间隔。 |

## 安装包

在发布页的「Assets」中选择与你设备对应的文件。

| 平台 | 安装文件 |
| --- | --- |
| macOS | Apple 芯片选择 `mac-arm64.dmg`，Intel 芯片选择 `mac-x64.dmg`。打开后将应用拖入「应用程序」。 |
| Windows | Intel 或 AMD 电脑选择 `win-x64.exe`，Windows on ARM 设备选择 `win-arm64.exe`。运行安装程序并按提示操作。 |
| Android | Android 7.0 及以上下载 `android.apk`，在手机上打开并按系统提示安装。 |

发布说明会注明各平台的签名状态。首次录音时，请按系统提示授予麦克风权限。

轻量桌面版使用 macOS 的 WebKit 和 Windows 的 WebView2。Windows 缺少 WebView2 时，安装程序会联网下载安装该组件。课程、插图和示范音频随包提供，安装后可以离线使用。旧版桌面应用的学习进度会在轻量版首次读取时迁移。升级前请先关闭旧版。

### 从源码构建

先运行 `npm ci`（需要 Node.js 22 或更新版本）。构建桌面包还需要 Rust 和对应平台的编译工具。

| 平台 | 打包命令 |
| --- | --- |
| macOS | `npm run package:mac`。跨架构构建时加 `-- --target x86_64-apple-darwin` 或 `-- --target aarch64-apple-darwin`。 |
| Windows | `npm run package:win`。跨架构构建时加 `-- --target x86_64-pc-windows-msvc` 或 `-- --target aarch64-pc-windows-msvc`。 |
| Android | `npm run android:sync` 后，在 `android` 目录运行 `./gradlew assembleDebug`。需要 JDK 21 和 Android SDK 36。 |

本地桌面安装包位于 `src-tauri/target` 下的 `release/bundle` 目录。Android APK 输出到 `android/app/build/outputs/apk/debug`。

[GitHub Actions](https://github.com/LukaDoncic-Magic/soundsprout-english/actions?query=workflow%3A%22Build+installers%22) 同时构建 Android 调试 APK 和未签名的发布 APK。打包负责人使用同一个发布密钥签署各版本 APK，以支持后续覆盖升级。Android 的 `versionCode` 在每次正式发布时递增。

## 项目结构

应用使用 HTML、CSS 和原生 JavaScript，浏览器可以直接运行静态文件。

| 文件 | 用途 |
| --- | --- |
| [dist/index.html](dist/index.html) | 应用入口 |
| [dist/app.js](dist/app.js) | 学习流程、练习交互和进度保存 |
| [dist/phonics.js](dist/phonics.js) | 音标、口形提示、例词与听辨题 |
| [dist/course.js](dist/course.js) | 生活词汇、开口短句与情景对话 |
| [dist/style.css](dist/style.css) | 页面样式与响应式布局 |
| [dist/writing-pad.js](dist/writing-pad.js) | 键盘跟写、手写与范字 |
| [dist/picture-sentence.js](dist/picture-sentence.js) | 看图换词、整句听写与独立点单 |
| [dist/listen-reply.js](dist/listen-reply.js) | 听力提示、键盘回答与对话分支 |
| [dist/seek-room.js](dist/seek-room.js) | 寻物关卡、语音线索与位置问答 |
| [dist/word-sprint.js](dist/word-sprint.js) | 听音拼词、限时挑战和个人纪录 |
| [dist/short-drama.js](dist/short-drama.js) | 双角色配音、逐句重录与整段回听 |
| [dist/office-english.js](dist/office-english.js) | 职场英语战斗、跟读、关卡和屎币进度 |
| [dist/daily-practice.js](dist/daily-practice.js) | 错题收集与复练安排 |

## 许可

原创程序代码采用 [MIT 许可证](LICENSE)。图示、词典数据、音频等第三方素材遵循各自的许可，详见 [素材与授权说明](dist/licenses/notices.txt)。
