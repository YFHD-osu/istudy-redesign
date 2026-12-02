import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import monkey from "vite-plugin-monkey";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const userscriptVersion = (process.env.USERSCRIPT_VERSION || pkg.version || "1.0.0").replace(/^v/i, "");

const ICON_64 =
  "data:image/png;base64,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";

export default defineConfig({
  plugins: [
    monkey({
      entry: "src/main.js",
      userscript: {
        name: "iStudy redesign",
        namespace: "https://github.com/YFHD-osu/istudy-redesign",
        version: userscriptVersion,
        description: {
          "": "Applies pure-CSS shadcn/ui Zinc styling, replaces legacy 2017 PDF.js with the native PDF viewer, and fixes 60s sync XHR freezes with background heartbeat throttling.",
          "zh-TW":
            "全站套用 shadcn/ui Zinc 純 CSS 設計（零 JS 耗電），以瀏覽器原生檢視器取代 2017 舊版 PDF.js，並修正 60 秒同步 XHR 卡頓與背景心跳節流。",
        },
        author: "Antigravity, YFHD-osu",
        match: [
          "https://istudy.ntut.edu.tw/*",
          "https://istream.ntut.edu.tw/*",
        ],
        updateURL:
          "https://github.com/YFHD-osu/istudy-redesign/releases/latest/download/script.user.js",
        downloadURL:
          "https://github.com/YFHD-osu/istudy-redesign/releases/latest/download/script.user.js",
        "run-at": "document-start",
        icon64: ICON_64,
      },
      build: {
        fileName: "script.user.js",
      },
    }),
  ],
});
