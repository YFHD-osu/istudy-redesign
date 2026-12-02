<div align="center">

# ⚡ NTUT iStudy Redesign

![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Userscript](https://img.shields.io/badge/Userscript-Tampermonkey-00485B?style=for-the-badge&logo=tampermonkey&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/Design-shadcn%2Fui%20Zinc-18181B?style=for-the-badge&logo=shadcnui&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-lightgrey?style=for-the-badge)

**A zero-bloat userscript that modernizes NTUT iStudy with a shadcn/ui Zinc theme, native PDF viewing, and power-saving fixes.**

[![Install to Tampermonkey](https://img.shields.io/badge/Install%20to-Tampermonkey-00485B?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://github.com/YFHD-osu/istudy-redesign/releases/latest/download/script.user.js)

[Quick Start](#-quick-start) · [Features](#-features) · [Tech Stack](#️-tech-stack) · [Roadmap](#️-roadmap)

<!-- Preview screenshot placeholder: add assets/preview.png and replace this comment when available -->

</div>

---

## 💡 Concept

> Legacy campus LMS interfaces burn CPU on synchronous polling, outdated 2017 PDF.js workers, and bright unstyled framesets.

**NTUT iStudy Redesign** (`istudy-redesign`) is a single-file browser userscript targeting `https://istudy.ntut.edu.tw/*`. It injects at `document-start` to prevent white-flash frameset loads, applies a pure-CSS shadcn/ui Zinc design system (dark and light modes) with zero idle JS overhead, replaces the legacy PDF.js 1.9.426 viewer with the browser's built-in PDF engine, fixes 60-second synchronous XHR main-thread freezes, and adds quality-of-life navigation tools directly inside the sidebar.

> [!NOTE]
> Append `?ntut_legacy=1` to any iStudy URL at any time to temporarily bypass all styling and viewer overrides.

---

## ✨ Features

| Feature | Description |
| --- | --- |
| 🎨 **shadcn/ui Zinc Theme** | Pure-CSS dark (`#09090b`) and light (`#ffffff`) themes across all frames, tables, forums, and forms without touching rich-text editors (`.cke_editable`, `#tinymce`). |
| ⚡ **Paint Shield & Frame Veil** | `document-start` background shield plus cross-frame `postMessage` veils prevent white flashes during page transitions. |
| 📄 **Native PDF Viewer Takeover** | Blocks legacy 2017 PDF.js and `pdf.worker.js`, fetches PDFs with session credentials, and mounts them in the browser's native PDF viewer with optional CSS color invert. |
| 🧘 **Zen Mode Shortcuts** | Press `F` inside the PDF viewer to collapse top header and side frames (`0,*`), and `Esc` to restore. |
| 🔋 **Sync XHR & Heartbeat Fixes** | Converts 60s `setReading` calls in `pathtree.php` to `async: true` and throttles hidden-tab `touchSession` heartbeats from 30s to 120s. |
| 📂 **Collapsible Sidebar Sections** | Adds chevron collapse toggles to every sidebar section (`學習互動區`, `評量區`, `資訊區`, `個人區`, `校園廣場`) with per-section default states. |
| ⚙️ **In-Sidebar Settings Panel** | Docked **插件設定** trigger at the bottom of the sidebar opens an overlay sheet to live-toggle Dark Mode, PDF invert, section defaults, semester filter, and power-saving options across all frames. |
| 🗓️ **Current-Semester Filter** | Computes the ROC academic semester code (e.g. `1151`) from the local date and automatically hides past-semester courses on **我的作業** and **我的考試** with a one-click toggle banner. |

---

## 🚀 Quick Start

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Click the button below to install the latest release directly (auto-updates via GitHub Releases):

   [![Install to Tampermonkey](https://img.shields.io/badge/Install%20to-Tampermonkey-00485B?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://github.com/YFHD-osu/istudy-redesign/releases/latest/download/script.user.js)

3. Visit `https://istudy.ntut.edu.tw/learn/index.php` — the theme, collapsible sidebar, and settings trigger at the bottom-left load automatically.

<details>
<summary>⚙️ Available Settings & Keyboard Shortcuts</summary>

Open **插件設定** at the bottom of the left sidebar to configure preferences stored in `localStorage` (`ntut_modern_prefs_v1`):

| Setting | Default | Description |
| --- | --- | --- |
| **深色模式** (`theme`) | `dark` | Switches all same-origin frames between Zinc Dark (`#09090b`) and Light (`#ffffff`) immediately. |
| **PDF 反色護眼** (`pdfInvert`) | `false` | Applies `invert(0.9) hue-rotate(180deg)` to the native PDF iframe in dark mode. |
| **板塊預設狀態** (`collapsedSections`) | All expanded | Sets whether each sidebar section starts expanded or collapsed on load/course switch. |
| **僅顯示本學期作業與考試** (`filterCurrentSemester`) | `true` | Hides courses outside the current ROC semester on `/learn/my_homework.php` and `/learn/my_exam.php`. |
| **背景心跳節流** (`throttleHeartbeat`) | `true` | Relaxes `/online/online.php` `touchSession` polling from 30s to 120s when the tab is hidden. |
| **背景暫停閱讀紀錄** (`pauseReadingHidden`) | `false` | Skips `setReading('end', ...)` while the tab is hidden (disabled by default to preserve timed course tracking). |

**Shortcuts & URL Flags**
- `F` (in PDF viewer): Toggle Zen Mode (full-viewport reading).
- `Esc`: Exit Zen Mode or close the **插件設定** panel.
- `?ntut_legacy=1`: Bypass all userscript modifications for the current page load.

</details>

---

## 🏗️ Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Runtime** | Browser Userscript (`@run-at document-start`) | Early injection before first paint and legacy script boot |
| **Language** | Vanilla JavaScript (ES2022) | Zero external dependencies, zero build step |
| **Styling** | CSS Custom Properties (shadcn/ui Zinc) | Pure-CSS theming with instant light/dark switching |
| **Storage & IPC** | `localStorage` + `window.postMessage` | Cross-frame state persistence and live sync |

<details>
<summary>📁 File Structure</summary>

```text
istudy-redesign/
├── script.user.js   # Complete userscript (Modules 1–5 + sidebar UI & semester filter)
├── README.md        # Project documentation
├── llms.txt         # Concise LLM discovery card
├── llms-full.txt    # Detailed LLM technical reference
├── LICENSE          # MIT license
└── .gitignore       # OS, editor, cache, and temp file ignores
```

</details>

---

## 🗺️ Roadmap

- [x] Site-wide shadcn/ui Zinc Dark & Light theme with zero-flash frameset veil
- [x] Native browser PDF viewer takeover (`viewPDF.php`) with Zen Mode
- [x] Async `setReading` patch & hidden-tab heartbeat throttling
- [x] Collapsible sidebar sections & docked in-sidebar **插件設定** panel
- [x] Auto-calculated ROC semester filter for **我的作業** & **我的考試**
- [ ] Add preview screenshots for dark and light modes
- [ ] Optional course-switcher semester grouping in `#selcourse`

---

## 🤝 Contributing

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/my-improvement`).
3. Verify syntax (`node --check script.user.js`) and test on `https://istudy.ntut.edu.tw/`.
4. Commit your changes and open a Pull Request.

---

## 📄 License

Maintained by **YFHD-osu** — released under the [MIT License](LICENSE).
