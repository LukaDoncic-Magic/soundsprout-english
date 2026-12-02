<h1 align="center">声芽英语</h1>

<p align="center"><strong>SoundSprout English</strong></p>

<p align="center">面向中文零基础学习者的美式英语练习应用。<br>用画面和动作记住发音，从第一声跟读练到日常对话。</p>

<p align="center">
  <a href="https://github.com/LukaDoncic-Magic/soundsprout-english/archive/refs/heads/main.zip">下载 ZIP</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#学习路线">学习路线</a> ·
  <a href="#许可">MIT 许可</a>
</p>

<p align="center">
  <img src="dist/art/harbor.jpg" width="600" alt="声芽英语首课插图。一只戴着船长帽的小羊站在橘红色渡船上。">
</p>

## 快速开始

1. 点击上方「下载 ZIP」，解压项目。
2. 用浏览器打开解压目录里的 `dist/index.html`。
3. 在学习首页点击「开始学习」，进入第一课「绵羊和小船」。

课程、图片和示范音频都随项目提供。学习进度和个人联想保存在当前浏览器。

要使用跟读录音，在已安装 Python 3 的电脑上进入项目目录运行下方命令。然后访问 [http://localhost:8000](http://localhost:8000)，在录音时允许浏览器使用麦克风。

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
| 今日复练 | 自动收集练习错题，每组最多 5 道。先练容易混淆的内容，答对后延长复练间隔。 |

## 安装包

安装包内置课程、图片和示范音频。macOS 使用 `.dmg`，Windows 使用 `.exe`，Android 使用 `.apk`。选择与你电脑芯片对应的版本。

在 [GitHub Actions](https://github.com/LukaDoncic-Magic/soundsprout-english/actions?query=workflow%3A%22Build+installers%22) 打开成功的构建，下载对应平台的产物。当前构建用于测试安装。macOS 使用本地签名，Windows 安装包未做发行签名，Android 使用调试签名。

本地打包先运行 `npm ci`（需要 Node.js 22 或更新版本），再按平台运行：

| 平台 | 打包命令 |
| --- | --- |
| macOS | `npm run package:mac -- --arm64`，Intel 芯片改为 `--x64` |
| Windows | `npm run package:win -- --x64`，ARM 设备改为 `--arm64` |
| Android | `npm run android:sync` 后，在 `android` 目录运行 `./gradlew assembleDebug`。需要 JDK 21 和 Android SDK 36。 |

桌面安装包输出到 `packages`。Android APK 输出到 `android/app/build/outputs/apk/debug`。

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
| [dist/daily-practice.js](dist/daily-practice.js) | 错题收集与复练安排 |

## 许可

原创程序代码采用 [MIT 许可证](LICENSE)。图示、词典数据、音频等第三方素材遵循各自的许可，详见 [素材与授权说明](dist/licenses/notices.txt)。
