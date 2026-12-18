<div align="center">

<img src="build/icon.png" alt="SoundSprout" width="88">

<h1>SoundSprout · 声芽</h1>

<p><strong>Free, offline-first, open-source visual language learning — Learn Mandarin Chinese ⇄ Learn English</strong></p>

<p>
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

<p>
  <a href="https://lukadoncic-magic.github.io/soundsprout-english/en/"><img src="https://img.shields.io/badge/Live_Demo-Learn_Chinese-c84b26?style=flat-square&logo=googlechrome&logoColor=white" alt="Learn Chinese"></a>
  <a href="https://lukadoncic-magic.github.io/soundsprout-english/zh-challenge/"><img src="https://img.shields.io/badge/60s_Challenge-m%C4%81_vs_m%C7%8E-1d573b?style=flat-square" alt="60s Tone Challenge"></a>
  <a href="https://github.com/LukaDoncic-Magic/soundsprout-english/releases/latest"><img src="https://img.shields.io/github/v/release/LukaDoncic-Magic/soundsprout-english?style=flat-square&label=Release&color=e0701f" alt="Release"></a>
  <a href="https://github.com/LukaDoncic-Magic/soundsprout-english/stargazers"><img src="https://img.shields.io/github/stars/LukaDoncic-Magic/soundsprout-english?style=flat-square&color=f4b400" alt="Stars"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-3b6e52?style=flat-square" alt="MIT License"></a>
</p>

<br>

<a href="https://lukadoncic-magic.github.io/soundsprout-english/en/">
  <img src="docs/images/social-preview-en.png" alt="SoundSprout Banner" width="880">
</a>

</div>

---

## 🚀 Try Live (No Sign-Up, Zero Install)

| Link | Who It’s For | Highlights |
| :--- | :--- | :--- |
| [**🌐 English Landing Page**](https://lukadoncic-magic.github.io/soundsprout-english/en/) | First-time visitors | Try the 10-second `mā / má / mǎ / mà` audio quiz right in the hero |
| [**🐼 Learn Chinese Hub**](https://lukadoncic-magic.github.io/soundsprout-english/index.html#zh) | Mandarin zero-beginners | 4 Tones Lab, pictograph Hanzi tracing pad, tea dialogues &amp; Tang poetry |
| [**🎵 60s Tone Challenge**](https://lukadoncic-magic.github.io/soundsprout-english/zh-challenge/) | Quick ear test | Tell mom (`妈`) from horse (`马`) and speak your first Chinese sentence |
| [**🐑 Learn English (中文版)**](https://lukadoncic-magic.github.io/soundsprout-english/index.html#home) | Chinese beginners | 23 American English lessons + 22 storybook mini-games |

---

## ✨ Features

- **🎵 Visual Tones &amp; Phonetics**: Animated pitch contours (`55 / 35 / 214 / 51`) with blind ear quizzes — plus visual IPA mnemonics for English.
- **🖌️ Pictograph Hanzi &amp; 田字格 Tracing**: Watch `山`, `水`, `火`, `茶`, `家`, `龙` evolve from ancient sketches, trace them with mouse/touch, and combine characters like LEGO.
- **🍵 Real-Life Dialogues &amp; Culture**: Order Longjing tea, request "not too spicy" (`不要太辣`), explore tea &amp; chopstick etiquette, and recite Li Bai’s *Quiet Night Thought* (`静夜思`).
- **✈️ 100% Offline &amp; Local-First**: Ships with bundled open-source Piper neural voices (75 Mandarin MP3s + full English audio); zero accounts, zero tracking, zero ads.
- **🌏 Two Languages, One App**: Switch seamlessly between **Learn Chinese** and **Learn English** (23 lessons + 22 mini-games + optional BYOK AI coach) from the top bar.

---

## 🖼️ Screenshots

<table>
  <tr>
    <td width="50%">
      <img src="docs/images/zh-hub.webp" alt="Learn Chinese Hub">
      <p align="center">Learn Chinese Hub · 4 interactive modules</p>
    </td>
    <td width="50%">
      <img src="docs/images/zh-hanzi.webp" alt="Pictograph Hanzi & Tracing">
      <p align="center">Pictograph Hanzi · Ancient sketch to 田字格 tracing</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/images/zh-challenge.webp" alt="60s Mandarin Challenge">
      <p align="center">60s Tone Challenge · Hear tones &amp; order tea</p>
    </td>
    <td width="50%">
      <img src="docs/images/learning-home.webp" alt="Learn English Home">
      <p align="center">Bidirectional Mode · 23 English lessons &amp; 22 games</p>
    </td>
  </tr>
</table>

---

## 📥 Offline Installers

Native offline apps built automatically via GitHub Actions (Tauri 2 + Capacitor 8) 👉 [**Download Latest Release**](https://github.com/LukaDoncic-Magic/soundsprout-english/releases/latest):

| Platform | File Suffix | Notes |
| :--- | :--- | :--- |
| **macOS** | `mac-arm64.dmg` / `mac-x64.dmg` | Apple Silicon &amp; Intel |
| **Windows** | `win-x64.exe` / `win-arm64.exe` | Requires WebView2 |
| **Android** | `android.apk` | Android 7.0+ |

---

## 🛠️ Run Locally

Pure zero-build HTML, CSS, and Vanilla JS — up and running in 5 seconds:

```sh
git clone https://github.com/LukaDoncic-Magic/soundsprout-english.git
cd soundsprout-english
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
# Visit http://127.0.0.1:8000/#zh (Landing pages: /en/ and /welcome/)
```

<details>
<summary>Tests &amp; Native Packaging Commands</summary>

```sh
npm ci                     # Install Tauri / Capacitor CLI (Node.js 22+)
node --test test/*.cjs     # Run unit tests
npm run package:mac        # Build macOS DMG (requires Rust)
npm run package:win        # Build Windows NSIS installer
npm run android:sync       # Sync Android assets (then ./gradlew assembleDebug in android/)
```

</details>

---

## 🤝 Contributing &amp; License

Issues and PRs are warmly welcome — new Hanzi stories, cultural cards, dialogues, or UI translations! If SoundSprout helped you, please leave a **⭐ Star**.

Licensed under the [MIT License](LICENSE). Third-party audio and icon credits are listed in [notices.txt](dist/licenses/notices.txt).
