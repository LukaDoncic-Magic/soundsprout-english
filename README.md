<div align="center">

<img src="build/icon.png" alt="声芽 SoundSprout" width="88">

<h1>声芽 · SoundSprout</h1>

<p><strong>免费开源、完全离线的零基础视觉语言启蒙 —— 学英语 ⇄ Learn 中文</strong></p>

<p>
  <strong>简体中文</strong> · <a href="README_EN.md">English</a>
</p>

<p>
  <a href="https://lukadoncic-magic.github.io/soundsprout-english/welcome/"><img src="https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E4%BD%93%E9%AA%8C-%E6%89%93%E5%BC%80%E5%8D%B3%E7%8E%A9-1d573b?style=flat-square&logo=googlechrome&logoColor=white" alt="在线体验"></a>
  <a href="https://lukadoncic-magic.github.io/soundsprout-english/en/"><img src="https://img.shields.io/badge/Learn_Chinese-%E5%A3%B0%E8%8A%BD%E4%B8%AD%E6%96%87-c84b26?style=flat-square" alt="Learn Chinese"></a>
  <a href="https://github.com/LukaDoncic-Magic/soundsprout-english/releases/latest"><img src="https://img.shields.io/github/v/release/LukaDoncic-Magic/soundsprout-english?style=flat-square&label=Release&color=e0701f" alt="Release"></a>
  <a href="https://github.com/LukaDoncic-Magic/soundsprout-english/stargazers"><img src="https://img.shields.io/github/stars/LukaDoncic-Magic/soundsprout-english?style=flat-square&color=f4b400" alt="Stars"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-3b6e52?style=flat-square" alt="MIT License"></a>
</p>

<br>

<a href="https://lukadoncic-magic.github.io/soundsprout-english/welcome/">
  <img src="docs/images/social-preview.png" alt="声芽 SoundSprout 封面" width="880">
</a>

</div>

---

## 🚀 在线体验（免注册 · 免安装）

| 入口 | 适合谁 | 一句话介绍 |
| :--- | :--- | :--- |
| [**🌐 交互落地页**](https://lukadoncic-magic.github.io/soundsprout-english/welcome/) | 第一次了解声芽 | 10 秒现场听辨 `sheep` vs `ship`，快速看懂全部功能 |
| [**🐑 学英语工作台**](https://lukadoncic-magic.github.io/soundsprout-english/index.html#home) | 中文零基础学习者 | 23 节音标到对话课 + 22 种英语小游戏，打开即学 |
| [**🐼 Learn 中文**](https://lukadoncic-magic.github.io/soundsprout-english/index.html#zh) | 国际友人学中文 | 四声调听辨、象形汉字田字格描红、茶馆对话与李白唐诗 |
| [**🎮 60 秒挑战**](https://lukadoncic-magic.github.io/soundsprout-english/challenge/) · [**妈麻马骂**](https://lukadoncic-magic.github.io/soundsprout-english/zh-challenge/) | 碎片时间试玩 | 1 分钟听辨 + 开口说第一句，支持发链接考朋友 |

---

## ✨ 核心特性

- **🖼️ 画面 + 嘴型记忆**：不背抽象符号表——用小羊/小船分辨 `/i/` 与 `/ɪ/`，用古画演进与声调曲线记住汉字和四声。
- **🌏 中英双向互学**：顶部一键切换「学英语」与「Learn 中文（全英文界面）」，同一款工具服务海内外零基础学习者。
- **🎮 22 种轻量化玩法**：声芽小镇、职场英语闯关、短剧配音、英语寻物、动作岛、每日三题挑战，每局 1～5 分钟。
- **✈️ 100% 离线 & 本地隐私**：内置全部示范音频（开源 Piper 中英声线）、手绘插图与间隔复习算法，进度与录音仅保存在本机。
- **🤖 可选 AI 情景陪练**：内置课程完全无需 API Key；如需自由开口对话，可接入自己的 DeepSeek / 通义 / Kimi / OpenAI / Claude / 自定义网关。

---

## 🖼️ 界面一览

<table>
  <tr>
    <td width="50%">
      <img src="docs/images/learning-home.webp" alt="学习首页">
      <p align="center">学习首页 · 新手 3 步引导与精选玩法</p>
    </td>
    <td width="50%">
      <img src="docs/images/playground.webp" alt="英语游乐场">
      <p align="center">英语游乐场 · 22 种玩法分类筛选</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/images/zh-hub.webp" alt="声芽中文">
      <p align="center">Learn 中文 · 面向国际友人的普通话与文化模块</p>
    </td>
    <td width="50%">
      <img src="docs/images/zh-hanzi.webp" alt="象形汉字描红">
      <p align="center">象形汉字 · 古画演进与田字格手写描红</p>
    </td>
  </tr>
</table>

---

## 📥 下载安装包

桌面版（Tauri 2）与手机版（Capacitor 8）内置完整离线资源，👉 [**前往 Releases 下载最新版本**](https://github.com/LukaDoncic-Magic/soundsprout-english/releases/latest)：

| 平台 | 文件后缀 | 备注 |
| :--- | :--- | :--- |
| **macOS** | `mac-arm64.dmg` / `mac-x64.dmg` | Apple 芯片 / Intel 芯片 |
| **Windows** | `win-x64.exe` / `win-arm64.exe` | 需系统自带 WebView2 |
| **Android** | `android.apk` | Android 7.0 及以上 |

---

## 🛠️ 本地运行

前端采用零构建原生 HTML / CSS / JS，克隆后直接启动静态服务即可：

```sh
git clone https://github.com/LukaDoncic-Magic/soundsprout-english.git
cd soundsprout-english
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
# 打开 http://127.0.0.1:8000（落地页 /welcome/ · 英文版 /en/）
```

<details>
<summary>开发、测试与客户端打包命令</summary>

```sh
npm ci                     # 安装 Tauri / Capacitor CLI（需 Node.js 22+）
node --test test/*.cjs     # 运行单元测试
npm run web:ai             # 本地网页启用 AI 陪练连接器 (http://127.0.0.1:8787)
npm run package:mac        # 构建 macOS DMG（需 Rust）
npm run package:win        # 构建 Windows NSIS 安装包
npm run android:sync       # 同步 Android 资源（随后在 android/ 运行 ./gradlew assembleDebug）
```

</details>

---

## 🤝 参与贡献 & 开源许可

欢迎通过 [Issues](https://github.com/LukaDoncic-Magic/soundsprout-english/issues/new) 或 Pull Request 补充新的语言情景、小游戏与文化卡片。如果这个项目对你有帮助，欢迎点一颗 **⭐ Star**！

原创代码基于 [MIT 许可证](LICENSE) 开源，音频与图标等第三方素材授权详见 [notices.txt](dist/licenses/notices.txt)。
