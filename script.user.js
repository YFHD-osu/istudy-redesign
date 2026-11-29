// ==UserScript==
// @name         iStudy redesign
// @namespace    https://github.com/YFHD-osu/istudy-redesign
// @version      1.0.0
// @description        Applies pure-CSS shadcn/ui Zinc styling, replaces legacy 2017 PDF.js with the native PDF viewer, and fixes 60s sync XHR freezes with background heartbeat throttling.
// @description:zh-TW  全站套用 shadcn/ui Zinc 純 CSS 設計（零 JS 耗電），以瀏覽器原生檢視器取代 2017 舊版 PDF.js，並修正 60 秒同步 XHR 卡頓與背景心跳節流。
// @author       Antigravity, YFHD-osu
// @match        https://istudy.ntut.edu.tw/*
// @updateURL    https://raw.githubusercontent.com/YFHD-osu/istudy-redesign/main/script.user.js
// @downloadURL  https://raw.githubusercontent.com/YFHD-osu/istudy-redesign/main/script.user.js
// @run-at       document-start
// @icon64       data:image/png;base64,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
// ==/UserScript==

(function () {
  "use strict";

  const uw = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
  const PATH = location.pathname;
  const PREFS_KEY = "ntut_modern_prefs_v1";
  const LEGACY_BYPASS = location.search.includes("ntut_legacy=1");

  const DEFAULT_PREFS = {
    theme: "dark", // 'dark' | 'light'
    pdfInvert: false, // PDF 頁面反色護眼模式（純 CSS）
    throttleHeartbeat: true, // 分頁在背景時 online.php 心跳 30s -> 120s
    pauseReadingHidden: false, // 分頁在背景時暫停 setReading（預設關閉，避免影響計時課程）
    filterCurrentSemester: true, // 自動隱藏「我的作業」與「我的考試」中非本學期的課程
    collapsedSections: {}, // { [sectionKey]: boolean } 各側邊欄板塊預設是否收起
    knownSections: {}, // { [sectionKey]: string } 曾出現過的側邊欄板塊名稱
  };

  function getCurrentSemesterCode(now = new Date()) {
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    if (month >= 8) {
      return `${year - 1911}1`;
    }
    if (month === 1) {
      return `${year - 1912}1`;
    }
    return `${year - 1912}2`;
  }

  function getPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) {
        return { ...DEFAULT_PREFS, collapsedSections: {}, knownSections: {} };
      }
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PREFS,
        ...parsed,
        collapsedSections: {
          ...(parsed &&
          typeof parsed.collapsedSections === "object" &&
          parsed.collapsedSections
            ? parsed.collapsedSections
            : {}),
        },
        knownSections: {
          ...(parsed &&
          typeof parsed.knownSections === "object" &&
          parsed.knownSections
            ? parsed.knownSections
            : {}),
        },
      };
    } catch {
      return { ...DEFAULT_PREFS, collapsedSections: {}, knownSections: {} };
    }
  }

  function setPrefs(patch) {
    const next = { ...getPrefs(), ...patch };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota errors */
    }
    return next;
  }

  function broadcastPrefsUpdated() {
    try {
      if (window.top) {
        window.top.postMessage({ type: "NTUT_PREFS_UPDATED" }, location.origin);
      }
    } catch {
      /* ignore */
    }
  }

  function onPrefsChange(callback) {
    window.addEventListener("storage", (e) => {
      if (e.key === PREFS_KEY) callback();
    });
    window.addEventListener("message", (ev) => {
      if (
        ev.origin !== location.origin ||
        !ev.data ||
        typeof ev.data !== "object"
      )
        return;
      if (ev.data.type === "NTUT_PREFS_UPDATED") callback();
    });
  }

  function injectStyle(id, cssText) {
    const apply = () => {
      // iStudy 部分頁面（如 mooc_sysbar.php）會在 <body> 內載入 stylesheet，
      // 優先掛載於 document.body 尾端可確保 CSS 層疊順序高於站內樣式表
      const targetParent =
        document.body || document.head || document.documentElement;
      if (!targetParent) return;
      let el = document.getElementById(id);
      if (!el) {
        el = document.createElement("style");
        el.id = id;
        targetParent.appendChild(el);
      } else if (
        el.parentNode !== targetParent ||
        targetParent.lastElementChild !== el
      ) {
        targetParent.appendChild(el);
      }
      if (el.textContent !== cssText) {
        el.textContent = cssText;
      }
    };
    if (document.body || document.head || document.documentElement) {
      apply();
    } else {
      document.addEventListener("DOMContentLoaded", apply, { once: true });
    }
  }

  function onDomReady(fn) {
    if (
      document.readyState === "interactive" ||
      document.readyState === "complete"
    ) {
      fn();
    } else {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    }
  }

  function isRichTextEditorDoc() {
    return Boolean(
      document.body &&
      (document.body.classList.contains("cke_editable") ||
        document.body.id === "tinymce"),
    );
  }

  // 防止頁面與未載入框架在首幀繪製前閃白（@run-at document-start 即時生效）
  function applyRootPaintShield({ hideLegacyPdf = false } = {}) {
    if (LEGACY_BYPASS || isRichTextEditorDoc()) return;
    const isDark = getPrefs().theme === "dark";
    const bg = isDark ? "#09090b" : "#ffffff";
    const border = isDark ? "#27272a" : "#e4e4e7";

    if (document.documentElement) {
      document.documentElement.style.backgroundColor = bg;
      document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    }
    injectStyle(
      "ntut-shadcn-preload",
      `
      html, body:not(.cke_editable):not(#tinymce), frameset, frame, iframe#pathtree {
        background-color: ${bg} !important;
        color-scheme: ${isDark ? "dark" : "light"};
      }
      iframe {
        background-color: ${bg};
      }
      frameset { border-color: ${border} !important; }
      ${hideLegacyPdf ? "#outerContainer { visibility: hidden !important; }" : ""}
    `,
    );
  }

  // 父層框架過場遮罩：在子 frame / iframe 換頁卸載至新頁繪製深色之間避免露出白底
  function setupParentFrameVeil() {
    if (LEGACY_BYPASS) return;
    const timers = new WeakMap();
    const revealFrame = (el) => {
      if (!el) return;
      const t = timers.get(el);
      if (t) {
        clearTimeout(t);
        timers.delete(el);
      }
      if (el.style.visibility === "hidden") el.style.visibility = "";
    };
    const veilFrame = (el) => {
      if (!el || getPrefs().theme !== "dark" || LEGACY_BYPASS) return;
      el.style.visibility = "hidden";
      const old = timers.get(el);
      if (old) clearTimeout(old);
      timers.set(
        el,
        setTimeout(() => revealFrame(el), 1200),
      );
    };

    document.addEventListener(
      "load",
      (e) => {
        const target = e.target;
        if (
          target &&
          (target.tagName === "FRAME" || target.tagName === "IFRAME")
        ) {
          revealFrame(target);
        }
      },
      true,
    );

    window.addEventListener("message", (ev) => {
      if (
        ev.origin !== location.origin ||
        !ev.data ||
        typeof ev.data !== "object"
      )
        return;
      let frameEl = null;
      try {
        frameEl =
          ev.source && ev.source.frameElement ? ev.source.frameElement : null;
      } catch {
        /* ignore */
      }
      if (!frameEl) return;
      if (ev.data.type === "NTUT_FRAME_VEIL") veilFrame(frameEl);
      else if (ev.data.type === "NTUT_FRAME_REVEAL") revealFrame(frameEl);
    });

    onDomReady(() => {
      document.querySelectorAll("frame, iframe").forEach((el) => {
        try {
          const cw = el.contentWindow;
          if (cw && cw.location && cw.location.href === "about:blank") {
            cw.addEventListener("pagehide", () => veilFrame(el), {
              once: true,
            });
          }
        } catch {
          /* ignore cross-origin */
        }
      });
    });
  }

  // 子框架換頁時通知父層暫隱，待 DOMContentLoaded 套用深色後再顯示
  function setupChildFrameVeil() {
    let frameEl = null;
    try {
      frameEl = window.frameElement;
    } catch {
      return;
    }
    if (LEGACY_BYPASS || !frameEl) return;

    const revealSelf = () => {
      requestAnimationFrame(() => {
        try {
          if (frameEl.style.visibility === "hidden")
            frameEl.style.visibility = "";
        } catch {
          /* ignore */
        }
        try {
          window.parent.postMessage(
            { type: "NTUT_FRAME_REVEAL" },
            location.origin,
          );
        } catch {
          /* ignore */
        }
      });
    };

    window.addEventListener("pagehide", () => {
      if (getPrefs().theme !== "dark" || LEGACY_BYPASS) return;
      try {
        frameEl.style.visibility = "hidden";
      } catch {
        /* ignore */
      }
      try {
        window.parent.postMessage({ type: "NTUT_FRAME_VEIL" }, location.origin);
      } catch {
        /* ignore */
      }
    });

    onDomReady(revealSelf);
  }

  // =========================================================================
  // MODULE 1: Top Frameset Shell (/learn/index.php) - Zen Mode & Layout Bridge
  // =========================================================================
  if (PATH === "/learn/index.php" || PATH === "/teach/index.php") {
    const syncFramesetTheme = () => {
      if (LEGACY_BYPASS) return;
      applyRootPaintShield();
      const fsClassRoom = document.getElementById("envClassRoom");
      if (fsClassRoom) {
        const isDark = getPrefs().theme === "dark";
        fsClassRoom.setAttribute("bordercolor", isDark ? "#27272a" : "#e4e4e7");
      }
    };
    const relayPrefsToFrames = (win, sourceWin, depth = 0) => {
      if (!win || depth > 3) return;
      for (let i = 0; i < win.frames.length; i += 1) {
        try {
          const child = win.frames[i];
          if (
            child &&
            child.location &&
            child.location.origin === location.origin
          ) {
            if (child !== sourceWin) {
              child.postMessage(
                { type: "NTUT_PREFS_UPDATED" },
                location.origin,
              );
            }
            relayPrefsToFrames(child, sourceWin, depth + 1);
          }
        } catch {
          /* ignore cross-origin frames */
        }
      }
    };

    syncFramesetTheme();
    onDomReady(syncFramesetTheme);
    setupParentFrameVeil();
    window.addEventListener("storage", (e) => {
      if (e.key === PREFS_KEY) syncFramesetTheme();
    });

    let zenActive = false;
    let savedFrameset = null;

    const fitSysbarHeight = (explicitHeight) => {
      if (LEGACY_BYPASS) return;
      const fsStudent = document.getElementById("envStudent");
      if (!fsStudent) return;

      let h = Number(explicitHeight) || 0;
      if (!h) {
        try {
          const sSysbar = document.getElementById("s_sysbar");
          const doc = sSysbar && sSysbar.contentDocument;
          const wrap = doc && (doc.querySelector(".wm-content") || doc.body);
          if (wrap) h = Math.ceil(wrap.getBoundingClientRect().height);
        } catch {
          /* ignore */
        }
      }
      if (h < 40 || h > 160) return;

      const targetRows = `${Math.ceil(h) + 1},*`;
      if (zenActive) {
        if (savedFrameset) savedFrameset.studentRows = targetRows;
        return;
      }
      if (fsStudent.getAttribute("rows") !== targetRows) {
        fsStudent.setAttribute("rows", targetRows);
      }
    };

    const patchRefresh = () => {
      if (LEGACY_BYPASS) return true;
      if (typeof uw.refresh === "function" && uw.refresh.__ntutPatched)
        return true;
      const patched = function () {
        fitSysbarHeight();
      };
      patched.__ntutPatched = true;
      uw.refresh = patched;
      return true;
    };

    onDomReady(() => {
      patchRefresh();
      fitSysbarHeight();
      const sSysbar = document.getElementById("s_sysbar");
      if (sSysbar) {
        sSysbar.addEventListener("load", () => fitSysbarHeight());
      }
    });
    window.addEventListener(
      "load",
      () => {
        patchRefresh();
        fitSysbarHeight();
      },
      { once: true },
    );

    window.addEventListener("message", (ev) => {
      if (ev.origin !== location.origin) return;
      const data = ev.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "NTUT_PREFS_UPDATED") {
        syncFramesetTheme();
        relayPrefsToFrames(window, ev.source);
        return;
      }

      if (data.type === "NTUT_FIT_HEADER") {
        fitSysbarHeight(data.height);
        return;
      }

      if (data.type === "NTUT_MODERN_ZEN") {
        const fsStudent = document.getElementById("envStudent");
        const fsMooc = document.getElementById("envMooc");
        const fsClassRoom = document.getElementById("envClassRoom");

        const nextState =
          typeof data.active === "boolean" ? data.active : !zenActive;
        if (nextState && !zenActive) {
          savedFrameset = {
            studentRows: fsStudent ? fsStudent.getAttribute("rows") : null,
            moocCols: fsMooc ? fsMooc.getAttribute("cols") : null,
            classCols: fsClassRoom ? fsClassRoom.getAttribute("cols") : null,
          };
          if (fsStudent) fsStudent.setAttribute("rows", "0,*");
          if (fsMooc) fsMooc.setAttribute("cols", "0,*");
          if (fsClassRoom) fsClassRoom.setAttribute("cols", "0,*");
          zenActive = true;
        } else if (!nextState && zenActive && savedFrameset) {
          if (fsStudent && savedFrameset.studentRows !== null) {
            fsStudent.setAttribute("rows", savedFrameset.studentRows);
          }
          if (fsMooc && savedFrameset.moocCols !== null) {
            fsMooc.setAttribute("cols", savedFrameset.moocCols);
          }
          if (fsClassRoom && savedFrameset.classCols !== null) {
            fsClassRoom.setAttribute("cols", savedFrameset.classCols);
          }
          zenActive = false;
        }

        if (ev.source && typeof ev.source.postMessage === "function") {
          ev.source.postMessage(
            { type: "NTUT_MODERN_ZEN_STATE", active: zenActive },
            location.origin,
          );
        }
      } else if (data.type === "NTUT_MODERN_ZEN_QUERY") {
        if (ev.source && typeof ev.source.postMessage === "function") {
          ev.source.postMessage(
            { type: "NTUT_MODERN_ZEN_STATE", active: zenActive },
            location.origin,
          );
        }
      }
    });
    return;
  }

  // =========================================================================
  // MODULE 2: Online Heartbeat (/online/online.php) - Background Throttling
  // =========================================================================
  if (PATH.startsWith("/online/online.php")) {
    let lastTouchAt = Date.now();
    const HIDDEN_INTERVAL_MS = 120000; // 背景時放寬至 120 秒（遠低於 session timeout）

    const patchHeartbeat = () => {
      if (
        typeof uw.touchSession !== "function" ||
        uw.touchSession.__ntutPatched
      )
        return false;
      const origTouch = uw.touchSession;
      const wrapped = function () {
        const prefs = getPrefs();
        const now = Date.now();
        if (
          document.hidden &&
          prefs.throttleHeartbeat &&
          now - lastTouchAt < HIDDEN_INTERVAL_MS
        ) {
          return; // 跳過本次背景喚醒
        }
        lastTouchAt = now;
        return origTouch.apply(this, arguments);
      };
      wrapped.__ntutPatched = true;
      uw.touchSession = wrapped;

      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && Date.now() - lastTouchAt >= 30000) {
          lastTouchAt = Date.now();
          origTouch();
        }
      });
      return true;
    };

    onDomReady(() => {
      if (!patchHeartbeat()) {
        const iv = setInterval(() => {
          if (patchHeartbeat()) clearInterval(iv);
        }, 200);
        setTimeout(() => clearInterval(iv), 8000);
      }
    });
    return;
  }

  // =========================================================================
  // MODULE 3: Pathtree (/learn/path/pathtree.php) - Fix Sync XHR Freeze + UI
  // =========================================================================
  if (PATH.startsWith("/learn/path/pathtree.php")) {
    const patchSetReading = () => {
      if (typeof uw.setReading !== "function" || uw.setReading.__ntutPatched)
        return false;
      const patched = function (type, period) {
        const objForm = document.getElementById("fetchResourceForm");
        if (!objForm) return;
        if (type !== "start" && type !== "end") return;

        const $ = uw.$ || uw.jQuery;
        if (!$) return;
        const prevNodeId = $(objForm).find("input[name='prev_node_id']").val();
        if (!prevNodeId) return;

        // 若使用者明確開啟「背景暫停閱讀紀錄」，則在分頁隱藏時跳過
        if (
          type === "end" &&
          document.hidden &&
          getPrefs().pauseReadingHidden
        ) {
          return;
        }

        $.ajax({
          url: "/mooc/controllers/course_ajax.php",
          type: "POST",
          dataType: "json",
          async: true, // 關鍵修正：改為非同步，不再每 60 秒凍結主執行緒 160~205ms！
          data: {
            action: "setReading",
            ticket: uw.pTicket,
            type: type,
            period: period,
            enCid: $(objForm).find("input[name='course_id']").val(),
            bt: $(objForm).find("input[name='begin_time']").val(),
            title: String(
              $(objForm).find("input[name='prev_node_title']").val() || "",
            ).replace(/"/g, ""),
            enUrl: $(objForm).find("input[name='prev_href']").val(),
            actid: prevNodeId,
          },
          success: function (res) {
            if (res && res.code <= -90) {
              location.reload();
            }
          },
        });
      };
      patched.__ntutPatched = true;
      uw.setReading = patched;
      return true;
    };

    if (!LEGACY_BYPASS) {
      applyShadcnTheme();
      setupChildFrameVeil();
    }
    onDomReady(() => {
      if (!LEGACY_BYPASS) applyShadcnTheme();
      if (!patchSetReading()) {
        const iv = setInterval(() => {
          if (patchSetReading()) clearInterval(iv);
        }, 200);
        setTimeout(() => clearInterval(iv), 8000);
      }
    });
    if (!LEGACY_BYPASS) {
      window.addEventListener("load", applyShadcnTheme, { once: true });
      onPrefsChange(applyShadcnTheme);
    }
    return;
  }

  // =========================================================================
  // MODULE 4: Site-Wide shadcn/ui Zinc Design System (Pure CSS, Zero JS Cost)
  // =========================================================================
  function applyShadcnTheme() {
    if (isRichTextEditorDoc()) {
      for (const id of ["ntut-shadcn-css", "ntut-shadcn-preload"]) {
        const existing = document.getElementById(id);
        if (existing) existing.remove();
      }
      if (document.documentElement) {
        document.documentElement.style.backgroundColor = "";
        document.documentElement.style.colorScheme = "";
      }
      return;
    }

    applyRootPaintShield();

    const { theme } = getPrefs();
    const isDark = theme === "dark";

    const tokens = isDark
      ? `
      --background: #09090b;
      --foreground: #fafafa;
      --card: #111114;
      --card-foreground: #fafafa;
      --popover: #111114;
      --popover-foreground: #fafafa;
      --primary: #fafafa;
      --primary-foreground: #18181b;
      --secondary: #27272a;
      --secondary-foreground: #fafafa;
      --muted: #18181b;
      --muted-foreground: #a1a1aa;
      --accent: #27272a;
      --accent-foreground: #fafafa;
      --destructive: #7f1d1d;
      --destructive-foreground: #fafafa;
      --border: #27272a;
      --input: #27272a;
      --ring: #d4d4d8;
      --link: #93c5fd;
    `
      : `
      --background: #ffffff;
      --foreground: #09090b;
      --card: #ffffff;
      --card-foreground: #09090b;
      --popover: #ffffff;
      --popover-foreground: #09090b;
      --primary: #18181b;
      --primary-foreground: #fafafa;
      --secondary: #f4f4f5;
      --secondary-foreground: #18181b;
      --muted: #f4f4f5;
      --muted-foreground: #71717a;
      --accent: #f4f4f5;
      --accent-foreground: #18181b;
      --destructive: #ef4444;
      --destructive-foreground: #fafafa;
      --border: #e4e4e7;
      --input: #e4e4e7;
      --ring: #18181b;
      --link: #2563eb;
    `;

    const isNavFrame =
      PATH.includes("mooc_sysbar.php") || PATH.includes("mooc_header.php");
    const isTreeFrame =
      PATH.includes("manifest.php") || PATH.includes("pathtree.php");

    const css = `
      :root {
        ${tokens}
        --radius: 0.5rem;
        color-scheme: ${isDark ? "dark" : "light"};
      }

      html,
      body:not(.cke_editable):not(#tinymce) {
        background-color: var(--background) !important;
        background-image: none !important;
        color: var(--foreground) !important;
        font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif !important;
        -webkit-font-smoothing: antialiased;
        line-height: 1.5;
      }

      /* 清除舊版 HTML bgcolor 行內背景污染 */
      body[bgcolor] { background-color: var(--background) !important; }
      table[bgcolor], tr[bgcolor], td[bgcolor], th[bgcolor] {
        background-color: transparent !important;
        color: inherit !important;
      }

      /* 極簡捲軸 */
      ::-webkit-scrollbar { width: 8px; height: 8px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb {
        background: var(--border);
        border-radius: 9999px;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: var(--muted-foreground);
      }

      hr {
        border: 0 !important;
        border-top: 1px solid var(--border) !important;
      }

      a {
        color: var(--link);
        text-underline-offset: 3px;
      }
      a:hover {
        opacity: 0.9;
      }

      /* 修正站內低對比文字類別（common.css / wm.css） */
      .lcms-title-text,
      .lcms-title-text-no-padding,
      .lcms-title-text-top-padding,
      .lcms-table-th-text_dark,
      .font-dark,
      .cssMyHead {
        color: var(--foreground) !important;
      }
      .font-gray,
      .font-gray-dark,
      .lcms-table-td-text_gray,
      .lcms-checkbox-text,
      .lcms-radio-text,
      .muted {
        color: var(--muted-foreground) !important;
      }

      /* shadcn 風格卡片與區塊（單層底色，避免雙層色塊） */
      .box1 {
        background-color: transparent !important;
        color: var(--foreground) !important;
        border-color: var(--border) !important;
      }
      .box1.navbar-fixed-top {
        background-color: var(--background) !important;
        border-bottom: 1px solid var(--border) !important;
        color: var(--foreground) !important;
      }
      .box1 > .title,
      .box1 > .title > .bread-navi,
      .box1 .bread-crumb,
      .box1 .bread-crumb span {
        color: var(--foreground) !important;
      }

      .box1 > .content,
      .esn-box-main,
      .esn-box-append,
      .lcms-tab-content,
      .lcms-box-iframe,
      .lcms-item,
      .well,
      .panel,
      .card,
      .box2,
      .data1,
      .data2,
      .data3 .main,
      .data3 .reply,
      .data3 .note,
      .data4,
      .data7,
      .data8,
      .mooc-nav-list,
      .slt-active,
      .dropdown-menu {
        background-color: var(--card) !important;
        background-image: none !important;
        color: var(--card-foreground) !important;
        border-color: var(--border) !important;
        border-radius: var(--radius) !important;
        box-shadow: none !important;
      }

      /* 卡片內層子區塊統一透明，消除巢狀雙層色塊 */
      .box1 > .content .box2,
      .box1 > .content .data2,
      .box2 > .content,
      .box2 .data2,
      .esn-box-main .table,
      .esn-box-append .table,
      .lcms-item .author,
      .lcms-item .share,
      .lcms-item .info,
      .data1 > .file,
      .data3 .bottom-tmp > .file,
      .paginate-toolbar,
      .paginate-toolbar tr,
      .paginate-toolbar td,
      .paginate-btn {
        background-color: transparent !important;
        background-image: none !important;
        color: var(--foreground) !important;
        border-color: var(--border) !important;
      }

      .lcms-main-gray,
      .lcms-title-table,
      .lcms-title-box,
      .box2 .func-title > .element,
      .box1 > .operate > .message,
      .data8 .calendar-list .datebar,
      .photo-3l, .photo-2l, .photo-xl, .photo-l, .photo-s {
        background-color: var(--muted) !important;
        background-image: none !important;
        color: var(--foreground) !important;
        border-color: var(--border) !important;
      }

      /* 討論區／公告列表（forum.css）：移除橘條、白底白邊與暗色數據字 */
      .box2 > .title-bar > .data2 > .subject > tbody > tr {
        background-color: var(--muted) !important;
        color: var(--muted-foreground) !important;
        border-bottom: 1px solid var(--border) !important;
      }
      .box2 > .title-bar > .data2 > .subject > tbody > tr > td > div {
        color: var(--muted-foreground) !important;
        font-size: 12.5px !important;
        font-weight: 600 !important;
      }
      .data2 .subject tr,
      .data2 .subject tr:last-child {
        background-color: transparent !important;
        color: var(--foreground) !important;
        border-bottom: 1px solid var(--border) !important;
      }
      .data2 .subject tr:hover,
      .content > .data2 > .subject tr:hover {
        background-color: ${isDark ? "rgba(39, 39, 42, 0.55)" : "rgba(244, 244, 245, 0.75)"} !important;
      }
      .data2 #news-tpc.no-data tr:hover {
        background-color: transparent !important;
        color: var(--foreground) !important;
      }
      .data2 .special th,
      .data2 .special td {
        border-color: var(--border) !important;
      }
      .data2 .special th > .title,
      .data2 .special td > .title,
      .data2 #news-tpc tr:hover {
        color: var(--foreground) !important;
      }
      .data2 .subject th > .amount,
      .data2 .subject th > .like,
      .data2 .subject th > .date,
      .data2 .subject th > .reply,
      .data2 .subject td > .amount,
      .data2 .subject td > .like,
      .data2 .subject td > .date,
      .data2 .subject td > .reply,
      .data2 .special td > .summary,
      .data2 .special td > .author,
      .data2 .special td > .date,
      .data2 .special td > .hits,
      .data2 .special td > .readed,
      .data2 .special td > .like,
      .floor {
        color: var(--muted-foreground) !important;
      }

      /* 討論區頁籤與側欄選單 */
      .nav-tabs,
      .nav-orange,
      .nav-forum-orange {
        background-color: transparent !important;
        border-color: var(--border) !important;
      }
      .nav-tabs > li > a,
      .nav-forum-orange > li > a,
      .mooc-nav-list > li > a {
        background-color: transparent !important;
        color: var(--muted-foreground) !important;
        border-color: var(--border) !important;
      }
      .nav-tabs > .active > a,
      .nav-tabs > .active > a:hover,
      .nav-orange > .active > a,
      .nav-forum-orange > .active > a,
      .mooc-nav-list > .active > a,
      .mooc-nav-list > .active > a:hover {
        background-color: var(--secondary) !important;
        color: var(--foreground) !important;
        border-color: var(--border) !important;
      }
      .search-form .search-btn {
        background: transparent !important;
        border: 0 !important;
      }
      ${
        isDark
          ? `
        .search-form .icon-search,
        .btn .icon-search {
          filter: invert(0.85);
        }
      `
          : ""
      }

      /* shadcn 資料表格 */
      .cssTable,
      table.table:not(.subject) {
        background-color: var(--card) !important;
        color: var(--card-foreground) !important;
        border: 1px solid var(--border) !important;
        border-radius: var(--radius) !important;
        box-shadow: none !important;
      }
      table.table.subject {
        background-color: transparent !important;
        border: 0 !important;
        box-shadow: none !important;
      }

      .cssTrHead,
      .cssTable th,
      table.table thead th,
      .esn-box .table thead th,
      .esn-box-main .table thead th,
      .esn-box-append .table thead th {
        background-color: var(--muted) !important;
        background-image: none !important;
        color: var(--muted-foreground) !important;
        border-color: var(--border) !important;
        font-size: 12.5px !important;
        font-weight: 600 !important;
        text-shadow: none !important;
      }

      .cssTrEvn,
      .cssTrOdd,
      .cssTable td,
      table.table td {
        background-color: transparent !important;
        color: var(--foreground) !important;
        border-color: var(--border) !important;
      }

      .cssTable tr:hover > td,
      table.table:not(.subject) tbody tr:hover > td {
        background-color: ${isDark ? "rgba(39, 39, 42, 0.55)" : "rgba(244, 244, 245, 0.75)"} !important;
      }

      /* shadcn 按鈕規範 */
      button:not(.cke_button):not(.ntut-raw-btn),
      input[type="button"],
      input[type="submit"],
      input[type="reset"],
      .btn,
      .cssBtn,
      .button {
        background-color: var(--secondary) !important;
        background-image: none !important;
        color: var(--secondary-foreground) !important;
        border: 1px solid var(--border) !important;
        border-radius: calc(var(--radius) - 2px) !important;
        font-size: 13px !important;
        font-weight: 500 !important;
        padding: 5px 12px !important;
        box-shadow: none !important;
        text-shadow: none !important;
        cursor: pointer;
      }
      button:not(.cke_button):not(.ntut-raw-btn):hover,
      input[type="button"]:hover,
      input[type="submit"]:hover,
      input[type="reset"]:hover,
      .btn:hover,
      .cssBtn:hover,
      .button:hover {
        background-color: var(--accent) !important;
        opacity: 0.92;
      }
      input[type="submit"],
      .btn-primary {
        background-color: var(--primary) !important;
        color: var(--primary-foreground) !important;
        border-color: var(--primary) !important;
      }

      /* shadcn 表單輸入框與選單 */
      input[type="text"],
      input[type="password"],
      input[type="email"],
      input[type="search"],
      input[type="number"],
      input[type="url"],
      input:not([type]),
      select,
      textarea {
        background-color: var(--background) !important;
        color: var(--foreground) !important;
        border: 1px solid var(--input) !important;
        border-radius: calc(var(--radius) - 2px) !important;
        padding: 5px 9px !important;
        font-size: 13px !important;
        box-shadow: none !important;
      }

      input[type="checkbox"],
      input[type="radio"] {
        accent-color: var(--primary);
      }

      :is(a, button, input, select, textarea):focus-visible {
        outline: 2px solid var(--ring) !important;
        outline-offset: 2px !important;
      }

      ${
        isNavFrame
          ? `
        a { color: var(--foreground) !important; text-decoration: none !important; }
      `
          : ""
      }

      /* 最左側側邊欄（mooc_sysbar.php）：清除漸層、青色雙層底色與箭頭圖示 */
      ${
        PATH.includes("mooc_sysbar.php")
          ? `
        html, body, #moocSidebar, .mooc-sidebar, #CourseDrop {
          background-color: var(--background) !important;
          background-image: none !important;
          color: var(--foreground) !important;
        }
        #moocSidebar, .mooc-sidebar {
          border-right: 1px solid var(--border) !important;
          left: 0 !important;
          display: flex !important;
          flex-direction: column !important;
          min-height: 100% !important;
          box-sizing: border-box !important;
        }
        #CourseDrop {
          padding: 10px 8px 10px 10px !important;
          border-bottom: 1px solid var(--border) !important;
          box-sizing: border-box !important;
          flex-shrink: 0 !important;
        }
        #selcourse {
          width: 100% !important;
          font-size: 13px !important;
        }
        #moocSidebar > .section {
          flex-shrink: 0 !important;
        }
        #moocSidebar > .section:empty {
          display: none !important;
        }
        #moocSidebar .section h2,
        .mooc-sidebar h2 {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 6px !important;
          color: var(--muted-foreground) !important;
          font-size: 11px !important;
          font-weight: 600 !important;
          letter-spacing: 0.05em !important;
          text-transform: uppercase;
          border-bottom: 1px solid var(--border) !important;
          background: transparent !important;
          margin: 0 !important;
          padding: 6px 8px 6px 14px !important;
          height: auto !important;
          min-height: 30px !important;
          line-height: 1.5 !important;
          box-sizing: border-box !important;
          cursor: pointer !important;
          user-select: none !important;
        }
        #moocSidebar .section h2:hover,
        .mooc-sidebar h2:hover {
          background-color: ${isDark ? "rgba(39, 39, 42, 0.4)" : "rgba(244, 244, 245, 0.85)"} !important;
          color: var(--foreground) !important;
        }
        .ntut-sec-title {
          flex: 1 1 auto;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .ntut-sec-toggle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          padding: 0;
          border: 0;
          border-radius: 4px;
          background: transparent;
          color: var(--muted-foreground);
          cursor: pointer;
          flex-shrink: 0;
        }
        #moocSidebar .section h2:hover .ntut-sec-toggle {
          color: var(--foreground);
        }
        .ntut-sec-chevron {
          width: 14px;
          height: 14px;
          display: block;
        }
        #moocSidebar .section.ntut-collapsed > ul {
          display: none !important;
        }
        #moocSidebar .section.ntut-collapsed > h2 .ntut-sec-chevron {
          transform: rotate(-90deg);
        }
        #moocSidebar ul,
        .mooc-sidebar ul {
          margin: 4px 0 !important;
          padding: 0 !important;
        }
        #moocSidebar ul li,
        #moocSidebar ul li:hover,
        #moocSidebar ul li.active,
        #moocSidebar ul li:active,
        .mooc-sidebar li,
        .mooc-sidebar li:hover,
        .mooc-sidebar li.active,
        .mooc-sidebar li:active {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
          margin: 0 !important;
          padding: 0 !important;
          line-height: normal !important;
        }
        #moocSidebar ul li a,
        .mooc-sidebar li a {
          display: block !important;
          color: var(--muted-foreground) !important;
          background-color: transparent !important;
          border-radius: calc(var(--radius) - 2px) !important;
          margin: 2px 8px !important;
          padding: 7px 10px !important;
          font-size: 13px !important;
          font-weight: 500 !important;
          line-height: 1.4 !important;
        }
        #moocSidebar ul li a:hover,
        .mooc-sidebar li a:hover {
          background-color: var(--accent) !important;
          color: var(--accent-foreground) !important;
        }
        #moocSidebar ul li.active a,
        #moocSidebar ul li.active a:hover,
        .mooc-sidebar li.active a,
        .mooc-sidebar li.active a:hover {
          background-color: var(--secondary) !important;
          color: var(--foreground) !important;
          font-weight: 600 !important;
        }
        #moocSidebar ul li a .cnt,
        .mooc-sidebar li a .cnt {
          color: var(--muted-foreground) !important;
        }
        #moocSidebar ul li.active a .cnt,
        .mooc-sidebar li.active a .cnt {
          color: var(--foreground) !important;
        }

        /* 側邊欄底部「插件設定」入口 */
        #ntut-sidebar-footer {
          margin-top: auto !important;
          position: sticky !important;
          bottom: 0 !important;
          z-index: 20 !important;
          flex-shrink: 0 !important;
          padding: 8px !important;
          background-color: var(--background) !important;
          border-top: 1px solid var(--border) !important;
        }
        #ntut-open-settings {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 7px 10px;
          border: 1px solid transparent;
          border-radius: calc(var(--radius) - 2px);
          background: transparent;
          color: var(--muted-foreground);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.4;
          text-align: left;
          cursor: pointer;
          box-sizing: border-box;
        }
        #ntut-open-settings:hover {
          background-color: var(--accent);
          color: var(--accent-foreground);
        }
        #ntut-open-settings svg {
          width: 15px;
          height: 15px;
          flex-shrink: 0;
        }

        /* 插件設定面板（覆蓋側邊欄區域，不打斷右側課程內容） */
        #ntut-settings-panel {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: none;
          flex-direction: column;
          background-color: var(--background);
          color: var(--foreground);
          border-right: 1px solid var(--border);
          box-sizing: border-box;
        }
        #ntut-settings-panel.open {
          display: flex;
        }
        .ntut-sp-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 11px 12px;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .ntut-sp-title {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 13px;
          font-weight: 600;
          color: var(--foreground);
        }
        .ntut-sp-title svg {
          width: 15px;
          height: 15px;
          color: var(--muted-foreground);
        }
        .ntut-sp-close {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          padding: 0;
          border: 1px solid transparent;
          border-radius: calc(var(--radius) - 2px);
          background: transparent;
          color: var(--muted-foreground);
          cursor: pointer;
        }
        .ntut-sp-close:hover {
          background-color: var(--accent);
          color: var(--foreground);
        }
        .ntut-sp-body {
          flex: 1 1 auto;
          min-height: 0;
          overflow-y: auto;
          padding: 12px 10px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .ntut-sp-group {
          border: 1px solid var(--border);
          border-radius: var(--radius);
          background-color: var(--card);
          overflow: hidden;
          flex-shrink: 0;
        }
        .ntut-sp-group-title {
          padding: 7px 10px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.04em;
          color: var(--muted-foreground);
          background-color: var(--muted);
          border-bottom: 1px solid var(--border);
        }
        .ntut-sp-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 9px 10px;
          border-bottom: 1px solid var(--border);
        }
        .ntut-sp-row:last-child {
          border-bottom: 0;
        }
        .ntut-sp-text {
          min-width: 0;
          flex: 1 1 auto;
        }
        .ntut-sp-label {
          font-size: 12.5px;
          font-weight: 500;
          color: var(--foreground);
          line-height: 1.35;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .ntut-sp-desc {
          font-size: 11px;
          color: var(--muted-foreground);
          line-height: 1.35;
          margin-top: 2px;
        }
        .ntut-sp-empty {
          padding: 10px;
          font-size: 12px;
          color: var(--muted-foreground);
          text-align: center;
        }
        .ntut-switch {
          position: relative;
          width: 34px;
          height: 19px;
          padding: 0;
          border: 1px solid var(--border);
          border-radius: 9999px;
          background-color: var(--input);
          cursor: pointer;
          flex-shrink: 0;
          box-sizing: border-box;
        }
        .ntut-switch[aria-checked="true"] {
          background-color: var(--primary);
          border-color: var(--primary);
        }
        .ntut-switch-thumb {
          position: absolute;
          top: 2px;
          left: 2px;
          width: 13px;
          height: 13px;
          border-radius: 9999px;
          background-color: ${isDark ? "#a1a1aa" : "#ffffff"};
          pointer-events: none;
        }
        .ntut-switch[aria-checked="true"] .ntut-switch-thumb {
          transform: translateX(15px);
          background-color: var(--primary-foreground);
        }
        .ntut-seg {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          padding: 2px;
          border-radius: calc(var(--radius) - 2px);
          background-color: var(--muted);
          border: 1px solid var(--border);
          flex-shrink: 0;
        }
        .ntut-seg-btn {
          padding: 2px 7px;
          font-size: 11px;
          font-weight: 500;
          line-height: 1.4;
          border: 0;
          border-radius: calc(var(--radius) - 4px);
          background: transparent;
          color: var(--muted-foreground);
          cursor: pointer;
        }
        .ntut-seg-btn[aria-pressed="true"] {
          background-color: var(--background);
          color: var(--foreground);
          font-weight: 600;
        }
        .ntut-sp-footer {
          padding: 8px 10px;
          border-top: 1px solid var(--border);
          background-color: var(--background);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-shrink: 0;
        }
        .ntut-sp-btn-ghost {
          padding: 5px 9px;
          font-size: 12px;
          font-weight: 500;
          border: 1px solid var(--border);
          border-radius: calc(var(--radius) - 2px);
          background: transparent;
          color: var(--muted-foreground);
          cursor: pointer;
        }
        .ntut-sp-btn-ghost:hover {
          background-color: var(--accent);
          color: var(--foreground);
        }
        .ntut-sp-btn-primary {
          padding: 5px 12px;
          font-size: 12px;
          font-weight: 500;
          border: 1px solid var(--primary);
          border-radius: calc(var(--radius) - 2px);
          background-color: var(--primary);
          color: var(--primary-foreground);
          cursor: pointer;
        }
        .ntut-sp-btn-primary:hover {
          opacity: 0.9;
        }
      `
          : ""
      }

      /* 頂部導覽列（mooc_header.php）：覆蓋 .lcms-header .title 白底、防止窄視窗重疊並貼齊實際高度 */
      ${
        PATH.includes("mooc_header.php")
          ? `
        html, body, .header, .navbar, .navbar-inner,
        .wm-content, .wm-content .container,
        .lcms-header, .lcms-header .title, .lcms-header .title .narrow,
        .wm-content .lcms-header .title, .wm-content .lcms-header .title .narrow {
          background-color: var(--background) !important;
          background-image: none !important;
          color: var(--foreground) !important;
          border-color: var(--border) !important;
          box-shadow: none !important;
          min-width: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        .wm-content .lcms-header .title .narrow {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 6px !important;
          padding-right: 8px !important;
        }
        .wm-content .toggle-arrow {
          border-color: transparent transparent transparent var(--border) !important;
          flex-shrink: 0;
        }
        .wm-content .sidebar-toggle {
          flex: 0 0 42px !important;
          width: 42px !important;
          float: none !important;
        }
        .wm-content .lcms-header .logo {
          float: none !important;
          flex: 0 1 220px !important;
          min-width: 110px !important;
          width: auto !important;
          background-size: contain !important;
          background-position: left center !important;
        }
        .wm-content .lcms-header .tools {
          position: static !important;
          margin-left: auto !important;
          flex: 0 0 auto !important;
        }
        .wm-content .lcms-header .tools .profile .nav {
          display: flex !important;
          flex-direction: row-reverse !important;
          align-items: center !important;
          height: 49px !important;
          margin: 0 !important;
        }
        .wm-content .lcms-header .tools .profile .nav > li {
          float: none !important;
          line-height: 49px !important;
          padding-left: 10px !important;
          white-space: nowrap !important;
        }
        .wm-content .lcms-header .tools .profile .nav > li > select#language {
          top: 0 !important;
        }
        .lcms-header .tools .profile,
        .lcms-header .tools .profile .nav > li > a,
        .lcms-header .tools .profile .nav > li > span,
        .wm-content .lcms-header .tools .profile .nav > li > a,
        .wm-content .lcms-header .tools .profile .nav .user-info,
        .wm-content .lcms-header .tools .profile .nav > .user > .user-inner > .name {
          color: var(--foreground) !important;
          text-shadow: none !important;
        }
        .lcms-header .tools .profile .nav > li > a:hover,
        .lcms-header .tools .profile .nav > li > a:focus,
        .wm-content .lcms-header .tools .profile .nav > li > a:hover {
          background-color: var(--accent) !important;
          color: var(--foreground) !important;
          text-decoration: none !important;
          border-radius: calc(var(--radius) - 2px) !important;
        }
        .lcms-header .tools .profile .nav > .divider,
        .wm-content .lcms-header .tools .profile .nav > .divider,
        .wm-content .lcms-header .tools .profile .nav > .user > .divider {
          border-right-color: var(--border) !important;
        }
        .nav-bottom-line,
        .courseinfo-bottom-line > div:first-child,
        .courseinfo-bottom-line > div:first-child + div {
          border-top-color: var(--border) !important;
        }
        .courseinfo {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 12px !important;
          padding: 0 12px !important;
          height: 40px !important;
          margin-top: 0 !important;
          color: var(--foreground) !important;
        }
        .courseinfo > .left {
          float: none !important;
          max-width: none !important;
          min-width: 0 !important;
          flex: 1 1 auto !important;
          line-height: 40px !important;
          margin-top: 0 !important;
        }
        .courseinfo .coursename {
          color: var(--foreground) !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        .courseinfo > .right {
          float: none !important;
          min-width: 0 !important;
          max-width: none !important;
          flex: 0 1 auto !important;
          top: 0 !important;
          margin: 0 !important;
          line-height: 40px !important;
          height: 40px !important;
          display: flex !important;
          align-items: center !important;
          gap: 10px !important;
          white-space: nowrap !important;
        }
        .courseinfo .coursenum {
          width: auto !important;
          float: none !important;
        }
        .courseinfo .coursenum .coursecount,
        .courseinfo .courseteacher {
          color: var(--muted-foreground) !important;
        }
        .courseinfo .courseteacher {
          float: none !important;
          max-width: 240px !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
        }
        ${
          isDark
            ? `
          .lcms-header .logo {
            filter: invert(0.92) hue-rotate(180deg);
          }
          .wm-content .sidebar-toggle .icon-toggle,
          .personal-setup {
            filter: invert(0.85);
          }
        `
            : ""
        }
      `
          : ""
      }

      /* 教材目錄（manifest.php / pathtree.php）：消除白條、雙層底與白底白字 */
      ${
        isTreeFrame
          ? `
        .box1, .box1 > .content, .box1 .abreast, .box1 .abreast .abreast-cell,
        #treePanel, #CGroup, table, td {
          background-color: var(--background) !important;
          background-image: none !important;
          color: var(--foreground) !important;
          border-color: var(--border) !important;
          box-shadow: none !important;
        }
        ${
          isDark
            ? `
          #toolbar .icon-close-hr {
            filter: invert(0.88);
            border-radius: 4px;
          }
        `
            : ""
        }
        #learn-progress .progress {
          background-color: var(--secondary) !important;
          background-image: none !important;
          border: 1px solid var(--border) !important;
          border-radius: 9999px !important;
        }
        #progressBar-text {
          color: var(--foreground) !important;
          font-weight: 600 !important;
        }
        .step-process2 > li {
          background-color: transparent !important;
          color: var(--muted-foreground) !important;
          border-radius: calc(var(--radius) - 2px) !important;
          margin: 2px 4px !important;
        }
        .step-process2 > li:hover {
          background-color: var(--accent) !important;
        }
        .step-process2 > li.selected,
        .step-process2 > li.selected:hover {
          background-color: var(--secondary) !important;
        }
        .step-process2 > li.title,
        .step-process2 > li.title:hover {
          background-color: var(--muted) !important;
          color: var(--foreground) !important;
        }
        .step-process2 > li > span a,
        .step-process2 > li > span a div {
          color: var(--muted-foreground) !important;
          background: transparent !important;
          text-decoration: none !important;
        }
        .step-process2 > li:hover > span a,
        .step-process2 > li:hover > span a div,
        .step-process2 > li.selected > span a,
        .step-process2 > li.selected > span a div,
        .step-process2 > li.title > span a {
          color: var(--foreground) !important;
          background: transparent !important;
        }
        .step-process li {
          border-left-color: var(--border) !important;
          color: var(--muted-foreground) !important;
        }
        .step-process li .data .section {
          color: var(--muted-foreground) !important;
        }
        .step-process li .data .title {
          color: var(--foreground) !important;
        }
        .step-process .selected .data .title,
        .step-process li:hover .data .title {
          color: var(--link) !important;
        }
      `
          : ""
      }

      /* 我的作業 / 我的考試：非本學期課程過濾與提示列 */
      ${
        PATH.startsWith("/learn/my_homework.php") ||
        PATH.startsWith("/learn/my_exam.php")
          ? `
        .ntut-sem-hidden {
          display: none !important;
        }
        .ntut-sem-empty-row td {
          text-align: center !important;
          padding: 20px 12px !important;
          color: var(--muted-foreground) !important;
          font-size: 13px !important;
        }
        #ntut-sem-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin: 10px 8px 4px;
          padding: 8px 12px;
          border: 1px solid var(--border);
          border-radius: calc(var(--radius) - 2px);
          background-color: var(--muted);
          color: var(--muted-foreground);
          font-size: 12.5px;
        }
        #ntut-sem-banner .ntut-sem-toggle-btn {
          padding: 3px 10px;
          font-size: 12px;
          font-weight: 500;
          border: 1px solid var(--border);
          border-radius: calc(var(--radius) - 4px);
          background-color: var(--background);
          color: var(--foreground);
          cursor: pointer;
          flex-shrink: 0;
        }
        #ntut-sem-banner .ntut-sem-toggle-btn:hover {
          background-color: var(--accent);
        }
      `
          : ""
      }
    `;

    injectStyle("ntut-shadcn-css", css);
  }

  function setupSidebarEnhancements() {
    if (LEGACY_BYPASS || !PATH.includes("mooc_sysbar.php")) return;

    const CHEVRON_SVG =
      '<svg class="ntut-sec-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    const GEAR_SVG =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
    const CLOSE_SVG =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

    let isSyncing = false;
    let panelEl = null;
    let panelBodyEl = null;

    const getSidebar = () =>
      document.getElementById("moocSidebar") ||
      document.querySelector(".mooc-sidebar");

    const getDirectSections = (sidebar) => {
      if (!sidebar) return [];
      const result = [];
      for (const child of sidebar.children) {
        if (!child.classList || !child.classList.contains("section")) continue;
        const h2 = child.querySelector(":scope > h2");
        const ul = child.querySelector(":scope > ul");
        if (h2 && ul) result.push({ section: child, h2, ul });
      }
      return result;
    };

    const setSectionCollapsedState = (section, collapsed) => {
      section.classList.toggle("ntut-collapsed", Boolean(collapsed));
      const toggleBtn = section.querySelector(".ntut-sec-toggle");
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-expanded", String(!collapsed));
      }
    };

    const createSwitchRow = ({ label, desc, checked, onChange }) => {
      const row = document.createElement("div");
      row.className = "ntut-sp-row";

      const textWrap = document.createElement("div");
      textWrap.className = "ntut-sp-text";
      const labelEl = document.createElement("div");
      labelEl.className = "ntut-sp-label";
      labelEl.textContent = label;
      textWrap.appendChild(labelEl);
      if (desc) {
        const descEl = document.createElement("div");
        descEl.className = "ntut-sp-desc";
        descEl.textContent = desc;
        textWrap.appendChild(descEl);
      }

      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "ntut-switch ntut-raw-btn";
      sw.setAttribute("role", "switch");
      sw.setAttribute("aria-checked", String(Boolean(checked)));
      sw.setAttribute("aria-label", label);
      const thumb = document.createElement("span");
      thumb.className = "ntut-switch-thumb";
      sw.appendChild(thumb);

      sw.addEventListener("click", () => {
        const next = sw.getAttribute("aria-checked") !== "true";
        sw.setAttribute("aria-checked", String(next));
        onChange(next);
      });

      row.appendChild(textWrap);
      row.appendChild(sw);
      return row;
    };

    const createGroup = (titleText) => {
      const group = document.createElement("div");
      group.className = "ntut-sp-group";
      const head = document.createElement("div");
      head.className = "ntut-sp-group-title";
      head.textContent = titleText;
      group.appendChild(head);
      return group;
    };

    const collectOrderedSections = (prefs) => {
      const seen = new Set();
      const items = [];
      for (const { section, h2 } of getDirectSections(getSidebar())) {
        const key =
          section.dataset.ntutSectionKey ||
          (h2.id && h2.id.trim()) ||
          (h2.dataset.ntutTitle || h2.textContent || "").trim();
        const title = (h2.dataset.ntutTitle || h2.textContent || "").trim();
        if (!key || !title || seen.has(key)) continue;
        seen.add(key);
        items.push({ key, title });
      }
      for (const [key, title] of Object.entries(prefs.knownSections || {})) {
        if (!key || !title || seen.has(key)) continue;
        seen.add(key);
        items.push({ key, title });
      }
      return items;
    };

    const renderSettingsPanel = () => {
      if (!panelBodyEl) return;
      const prefs = getPrefs();
      panelBodyEl.textContent = "";

      const applySettingAndNotify = (patch) => {
        setPrefs(patch);
        applyShadcnTheme();
        broadcastPrefsUpdated();
      };

      // Group 1: 顯示與外觀
      const appearanceGroup = createGroup("顯示與外觀");
      appearanceGroup.appendChild(
        createSwitchRow({
          label: "深色模式",
          desc: "即時切換全站深色 / 淺色介面",
          checked: prefs.theme === "dark",
          onChange: (checked) =>
            applySettingAndNotify({ theme: checked ? "dark" : "light" }),
        }),
      );
      appearanceGroup.appendChild(
        createSwitchRow({
          label: "PDF 反色護眼",
          desc: "深色模式下反轉 PDF 教材色彩",
          checked: Boolean(prefs.pdfInvert),
          onChange: (checked) => applySettingAndNotify({ pdfInvert: checked }),
        }),
      );
      panelBodyEl.appendChild(appearanceGroup);

      // Group 2: 板塊預設狀態
      const sectionsGroup = createGroup("板塊預設狀態");
      const sectionItems = collectOrderedSections(prefs);
      if (sectionItems.length === 0) {
        const emptyEl = document.createElement("div");
        emptyEl.className = "ntut-sp-empty";
        emptyEl.textContent = "目前沒有偵測到側邊欄板塊";
        sectionsGroup.appendChild(emptyEl);
      } else {
        for (const item of sectionItems) {
          const row = document.createElement("div");
          row.className = "ntut-sp-row";

          const textWrap = document.createElement("div");
          textWrap.className = "ntut-sp-text";
          const labelEl = document.createElement("div");
          labelEl.className = "ntut-sp-label";
          labelEl.textContent = item.title;
          textWrap.appendChild(labelEl);

          const seg = document.createElement("div");
          seg.className = "ntut-seg";
          seg.setAttribute("role", "group");
          seg.setAttribute("aria-label", `${item.title} 預設狀態`);

          const isDefaultCollapsed = Boolean(prefs.collapsedSections[item.key]);
          const expandBtn = document.createElement("button");
          expandBtn.type = "button";
          expandBtn.className = "ntut-seg-btn ntut-raw-btn";
          expandBtn.textContent = "展開";
          expandBtn.setAttribute("aria-pressed", String(!isDefaultCollapsed));

          const collapseBtn = document.createElement("button");
          collapseBtn.type = "button";
          collapseBtn.className = "ntut-seg-btn ntut-raw-btn";
          collapseBtn.textContent = "收起";
          collapseBtn.setAttribute("aria-pressed", String(isDefaultCollapsed));

          const updateDefaultCollapse = (collapsed) => {
            const current = getPrefs();
            const nextMap = {
              ...current.collapsedSections,
              [item.key]: collapsed,
            };
            setPrefs({ collapsedSections: nextMap });
            expandBtn.setAttribute("aria-pressed", String(!collapsed));
            collapseBtn.setAttribute("aria-pressed", String(collapsed));
            for (const { section } of getDirectSections(getSidebar())) {
              if (section.dataset.ntutSectionKey === item.key) {
                setSectionCollapsedState(section, collapsed);
              }
            }
          };

          expandBtn.addEventListener("click", () =>
            updateDefaultCollapse(false),
          );
          collapseBtn.addEventListener("click", () =>
            updateDefaultCollapse(true),
          );

          seg.appendChild(expandBtn);
          seg.appendChild(collapseBtn);
          row.appendChild(textWrap);
          row.appendChild(seg);
          sectionsGroup.appendChild(row);
        }
      }
      panelBodyEl.appendChild(sectionsGroup);

      // Group 3: 頁面過濾
      const filterGroup = createGroup("頁面過濾");
      const currentSem = getCurrentSemesterCode();
      filterGroup.appendChild(
        createSwitchRow({
          label: "僅顯示本學期作業與考試",
          desc: `自動隱藏非目前學期（${currentSem}）課程`,
          checked: Boolean(prefs.filterCurrentSemester),
          onChange: (checked) => {
            setPrefs({ filterCurrentSemester: checked });
            broadcastPrefsUpdated();
          },
        }),
      );
      panelBodyEl.appendChild(filterGroup);

      // Group 4: 省電最佳化
      const powerGroup = createGroup("省電最佳化");
      powerGroup.appendChild(
        createSwitchRow({
          label: "背景心跳節流",
          desc: "分頁隱藏時放寬連線心跳頻率",
          checked: Boolean(prefs.throttleHeartbeat),
          onChange: (checked) => setPrefs({ throttleHeartbeat: checked }),
        }),
      );
      powerGroup.appendChild(
        createSwitchRow({
          label: "背景暫停閱讀紀錄",
          desc: "分頁隱藏時暫停送出閱讀時數",
          checked: Boolean(prefs.pauseReadingHidden),
          onChange: (checked) => setPrefs({ pauseReadingHidden: checked }),
        }),
      );
      panelBodyEl.appendChild(powerGroup);
    };

    const ensureSettingsPanel = () => {
      if (panelEl && panelEl.isConnected) return panelEl;

      panelEl = document.createElement("div");
      panelEl.id = "ntut-settings-panel";
      panelEl.setAttribute("role", "dialog");
      panelEl.setAttribute("aria-modal", "true");
      panelEl.setAttribute("aria-label", "插件設定");

      const header = document.createElement("div");
      header.className = "ntut-sp-header";
      const title = document.createElement("div");
      title.className = "ntut-sp-title";
      title.innerHTML = `${GEAR_SVG}<span>插件設定</span>`;
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "ntut-sp-close ntut-raw-btn";
      closeBtn.setAttribute("aria-label", "關閉插件設定");
      closeBtn.innerHTML = CLOSE_SVG;
      closeBtn.addEventListener("click", () => closeSettingsPanel());
      header.appendChild(title);
      header.appendChild(closeBtn);

      panelBodyEl = document.createElement("div");
      panelBodyEl.className = "ntut-sp-body";

      const footer = document.createElement("div");
      footer.className = "ntut-sp-footer";

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "ntut-sp-btn-ghost ntut-raw-btn";
      resetBtn.textContent = "重設預設值";
      resetBtn.addEventListener("click", () => {
        const current = getPrefs();
        setPrefs({
          theme: DEFAULT_PREFS.theme,
          pdfInvert: DEFAULT_PREFS.pdfInvert,
          throttleHeartbeat: DEFAULT_PREFS.throttleHeartbeat,
          pauseReadingHidden: DEFAULT_PREFS.pauseReadingHidden,
          filterCurrentSemester: DEFAULT_PREFS.filterCurrentSemester,
          collapsedSections: {},
          knownSections: current.knownSections,
        });
        applyShadcnTheme();
        broadcastPrefsUpdated();
        for (const { section } of getDirectSections(getSidebar())) {
          setSectionCollapsedState(section, false);
        }
        renderSettingsPanel();
      });

      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "ntut-sp-btn-primary ntut-raw-btn";
      doneBtn.textContent = "完成";
      doneBtn.addEventListener("click", () => closeSettingsPanel());

      footer.appendChild(resetBtn);
      footer.appendChild(doneBtn);

      panelEl.appendChild(header);
      panelEl.appendChild(panelBodyEl);
      panelEl.appendChild(footer);
      document.body.appendChild(panelEl);
      return panelEl;
    };

    const openSettingsPanel = () => {
      const panel = ensureSettingsPanel();
      renderSettingsPanel();
      panel.classList.add("open");
    };

    const closeSettingsPanel = () => {
      if (panelEl) panelEl.classList.remove("open");
    };

    const ensureSidebarFooter = (sidebar) => {
      let footer = document.getElementById("ntut-sidebar-footer");
      if (!footer) {
        footer = document.createElement("div");
        footer.id = "ntut-sidebar-footer";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = "ntut-open-settings";
        btn.className = "ntut-raw-btn";
        btn.innerHTML = `${GEAR_SVG}<span>插件設定</span>`;
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          openSettingsPanel();
        });
        footer.appendChild(btn);
      }
      if (sidebar.lastElementChild !== footer) {
        sidebar.appendChild(footer);
      }
    };

    const syncSidebarSections = () => {
      const sidebar = getSidebar();
      if (!sidebar || isSyncing) return;
      isSyncing = true;
      try {
        const prefs = getPrefs();
        const nextKnown = { ...prefs.knownSections };
        let knownChanged = false;

        for (const { section, h2 } of getDirectSections(sidebar)) {
          const title = (h2.dataset.ntutTitle || h2.textContent || "").trim();
          const key = (h2.id && h2.id.trim()) || title;
          if (!key || !title) continue;

          if (nextKnown[key] !== title) {
            nextKnown[key] = title;
            knownChanged = true;
          }

          if (section.dataset.ntutEnhanced !== "1") {
            section.dataset.ntutEnhanced = "1";
            section.dataset.ntutSectionKey = key;
            h2.dataset.ntutTitle = title;

            const isCollapsed = Boolean(prefs.collapsedSections[key]);
            h2.textContent = "";

            const titleSpan = document.createElement("span");
            titleSpan.className = "ntut-sec-title";
            titleSpan.textContent = title;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "ntut-sec-toggle ntut-raw-btn";
            btn.setAttribute("aria-label", `折疊或展開 ${title}`);
            btn.setAttribute("aria-expanded", String(!isCollapsed));
            btn.innerHTML = CHEVRON_SVG;

            h2.appendChild(titleSpan);
            h2.appendChild(btn);
            setSectionCollapsedState(section, isCollapsed);

            h2.addEventListener("click", (e) => {
              e.preventDefault();
              e.stopPropagation();
              const nextCollapsed =
                !section.classList.contains("ntut-collapsed");
              setSectionCollapsedState(section, nextCollapsed);
            });
          }
        }

        if (knownChanged) {
          setPrefs({ knownSections: nextKnown });
        }

        ensureSidebarFooter(sidebar);

        if (panelEl && panelEl.classList.contains("open")) {
          renderSettingsPanel();
        }
      } finally {
        isSyncing = false;
      }
    };

    const sidebar = getSidebar();
    if (sidebar) {
      syncSidebarSections();
      new MutationObserver(() => syncSidebarSections()).observe(sidebar, {
        childList: true,
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && panelEl && panelEl.classList.contains("open")) {
        closeSettingsPanel();
      }
    });

    onPrefsChange(() => {
      if (panelEl && panelEl.classList.contains("open")) {
        renderSettingsPanel();
      }
    });
  }

  function setupSemesterCourseFilter() {
    if (LEGACY_BYPASS) return;
    if (
      !PATH.startsWith("/learn/my_homework.php") &&
      !PATH.startsWith("/learn/my_exam.php")
    )
      return;

    let tempShowAll = false;

    const applyFilter = () => {
      const container = document.querySelector(".box2 > .content .data2");
      const table = container ? container.querySelector("table.subject") : null;
      const tbody = table ? table.tBodies[0] || table : null;
      if (!container || !tbody) return;

      const prefs = getPrefs();
      const currentSem = getCurrentSemesterCode();
      const rows = Array.from(
        tbody.querySelectorAll(":scope > tr:not(.ntut-sem-empty-row)"),
      );

      let nonCurrentCount = 0;
      let visibleCount = 0;

      for (const row of rows) {
        const courseCell = row.cells && row.cells[1];
        const courseName = courseCell ? courseCell.textContent.trim() : "";
        const match = courseName.match(/^(\d{2,3}[12])(?:_|\b)/);
        const isOtherSemester = Boolean(match && match[1] !== currentSem);

        if (isOtherSemester) nonCurrentCount += 1;

        const shouldHide = Boolean(
          prefs.filterCurrentSemester && !tempShowAll && isOtherSemester,
        );
        row.classList.toggle("ntut-sem-hidden", shouldHide);
        if (!shouldHide) visibleCount += 1;
      }

      // 若過濾後沒有可見列，補上清楚的空狀態列
      let emptyRow = tbody.querySelector(":scope > tr.ntut-sem-empty-row");
      if (
        prefs.filterCurrentSemester &&
        !tempShowAll &&
        rows.length > 0 &&
        visibleCount === 0
      ) {
        if (!emptyRow) {
          emptyRow = document.createElement("tr");
          emptyRow.className = "ntut-sem-empty-row";
          const td = document.createElement("td");
          td.colSpan = Math.max(rows[0].cells.length, 1);
          emptyRow.appendChild(td);
          tbody.appendChild(emptyRow);
        }
        emptyRow.firstElementChild.textContent = `本學期（${currentSem}）目前沒有項目`;
      } else if (emptyRow) {
        emptyRow.remove();
      }

      let banner = document.getElementById("ntut-sem-banner");
      if (prefs.filterCurrentSemester && nonCurrentCount > 0) {
        if (!banner) {
          banner = document.createElement("div");
          banner.id = "ntut-sem-banner";
          const msgSpan = document.createElement("span");
          msgSpan.className = "ntut-sem-msg";
          const toggleBtn = document.createElement("button");
          toggleBtn.type = "button";
          toggleBtn.className = "ntut-sem-toggle-btn ntut-raw-btn";
          toggleBtn.addEventListener("click", () => {
            tempShowAll = !tempShowAll;
            applyFilter();
          });
          banner.appendChild(msgSpan);
          banner.appendChild(toggleBtn);
          container.appendChild(banner);
        }
        const msgSpan = banner.querySelector(".ntut-sem-msg");
        const toggleBtn = banner.querySelector(".ntut-sem-toggle-btn");
        if (tempShowAll) {
          msgSpan.textContent = `已暫時顯示全部學期課程（含 ${nonCurrentCount} 門非 ${currentSem} 學期課程）`;
          toggleBtn.textContent = `僅顯示 ${currentSem}`;
        } else {
          msgSpan.textContent = `已依目前時間（${currentSem} 學期）隱藏 ${nonCurrentCount} 門非本學期課程`;
          toggleBtn.textContent = "顯示全部";
        }
      } else if (banner) {
        banner.remove();
      }
    };

    applyFilter();
    onPrefsChange(() => {
      if (!getPrefs().filterCurrentSemester) {
        tempShowAll = false;
      }
      applyFilter();
    });
  }

  if (!PATH.startsWith("/learn/path/viewPDF.php")) {
    if (!LEGACY_BYPASS) {
      applyShadcnTheme();
      setupParentFrameVeil();
      setupChildFrameVeil();
      onDomReady(() => {
        applyShadcnTheme();
        setupSidebarEnhancements();
        setupSemesterCourseFilter();
        if (PATH.includes("mooc_header.php")) {
          const wrap = document.querySelector(".wm-content") || document.body;
          const reportHeight = () => {
            if (!wrap) return;
            const h = Math.ceil(wrap.getBoundingClientRect().height);
            if (h >= 40 && h <= 160) {
              try {
                window.parent.postMessage(
                  { type: "NTUT_FIT_HEADER", height: h },
                  location.origin,
                );
              } catch {
                /* ignore */
              }
            }
          };
          reportHeight();
          if (wrap && typeof ResizeObserver === "function") {
            new ResizeObserver(reportHeight).observe(wrap);
          }
        }
      });
      window.addEventListener("load", applyShadcnTheme, { once: true });
      onPrefsChange(applyShadcnTheme);
    }
    return;
  }

  // =========================================================================
  // MODULE 5: Browser Native PDF Viewer Takeover (/learn/path/viewPDF.php)
  // =========================================================================
  if (LEGACY_BYPASS) {
    return;
  }

  applyRootPaintShield({ hideLegacyPdf: true });
  setupChildFrameVeil();

  // ---- Step 5.1 (document-start): Prevent legacy 2017 PDF.js 1.9.426 from booting ----
  const origDocAdd = uw.Document.prototype.addEventListener;
  try {
    uw.Document.prototype.addEventListener = function (
      type,
      listener,
      options,
    ) {
      if (
        type === "DOMContentLoaded" &&
        typeof listener === "function" &&
        !listener.__ntutInternal &&
        listener.name === "webViewerLoad"
      ) {
        return; // 阻擋舊版 viewer.js 啟動，避免下載舊引擎與雙重渲染
      }
      return origDocAdd.call(this, type, listener, options);
    };
  } catch {
    /* ignore */
  }

  // 阻擋舊版 1.42MB /mooc/public/js/pdf.worker.js 下載與啟動
  try {
    const OrigWorker = uw.Worker;
    if (typeof OrigWorker === "function") {
      uw.Worker = function (scriptURL, opts) {
        if (
          typeof scriptURL === "string" &&
          /\/mooc\/public\/js\/pdf\.worker\.js/i.test(scriptURL)
        ) {
          return {
            postMessage() {},
            terminate() {},
            addEventListener() {},
            removeEventListener() {},
            onmessage: null,
            onerror: null,
          };
        }
        return new OrigWorker(scriptURL, opts);
      };
      uw.Worker.prototype = OrigWorker.prototype;
    }
  } catch {
    /* ignore */
  }

  // ---- Step 5.2 (DOMContentLoaded): Boot Browser Native Low-Power PDF Viewer ----
  const bootNativePdfViewer = async () => {
    // 確保舊版沒有意外啟動
    try {
      if (
        uw.PDFViewerApplication &&
        typeof uw.PDFViewerApplication.close === "function"
      ) {
        uw.PDFViewerApplication.close();
      }
    } catch {
      /* ignore */
    }

    // 擷取頁面原生的 DEFAULT_URL 與 Download 設定
    let defaultUrl = uw.DEFAULT_URL;
    const allowDownload = Boolean(Number(uw.Download));
    if (!defaultUrl) {
      for (const s of document.querySelectorAll("script:not([src])")) {
        const m = s.textContent.match(/DEFAULT_URL\s*=\s*["']([^"']+)["']/);
        if (m) {
          defaultUrl = m[1];
          break;
        }
      }
    }

    if (!defaultUrl) {
      return; // 找不到 PDF 位址時不破壞頁面
    }

    // 移除舊版 viewer.css，避免樣式干擾與載入 loading-icon.gif / shadow.png
    document.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
      if (/viewer\.css/i.test(link.href || "")) link.remove();
    });

    const pdfUrl = new URL(defaultUrl, location.href).href;
    const rawFileName = (() => {
      try {
        const u = new URL(pdfUrl);
        return decodeURIComponent(u.searchParams.get("id") || "PDF 文件");
      } catch {
        return "PDF 文件";
      }
    })();

    // 建立極簡滿版、零動畫耗電外框（實際 PDF 由瀏覽器原生引擎接管）
    let prefs = getPrefs();
    let zenActive = false;

    document.body.innerHTML = "";
    document.body.className = "";
    injectPdfViewerStyles();

    const appEl = document.createElement("div");
    appEl.id = "ntut-pdf-app";
    appEl.dataset.theme = prefs.theme;
    appEl.dataset.invert = prefs.pdfInvert ? "1" : "0";
    appEl.innerHTML = `
      <main id="np-workspace" class="np-workspace">
        <div id="np-status" class="np-status">正在以瀏覽器原生檢視器載入 PDF...</div>
      </main>
    `;
    document.body.appendChild(appEl);

    // 尊重平台原本的下載設定（Download == 0 時維持禁止外框右鍵）
    if (!allowDownload) {
      appEl.addEventListener("contextmenu", (e) => {
        if (e.target.tagName !== "INPUT") e.preventDefault();
      });
    }

    const els = {
      workspace: document.getElementById("np-workspace"),
      status: document.getElementById("np-status"),
    };

    const syncPrefsUi = () => {
      prefs = getPrefs();
      applyRootPaintShield({ hideLegacyPdf: true });
      appEl.dataset.theme = prefs.theme;
      appEl.dataset.invert = prefs.pdfInvert ? "1" : "0";
    };
    syncPrefsUi();

    // 查詢目前 Zen 狀態（供快捷鍵 F / Esc 使用）
    try {
      window.top.postMessage(
        { type: "NTUT_MODERN_ZEN_QUERY" },
        location.origin,
      );
    } catch {
      /* ignore */
    }
    window.addEventListener("message", (ev) => {
      if (ev.origin !== location.origin || !ev.data) return;
      if (ev.data.type === "NTUT_MODERN_ZEN_STATE") {
        zenActive = Boolean(ev.data.active);
      }
    });

    onPrefsChange(syncPrefsUi);

    window.addEventListener("keydown", (e) => {
      if (
        e.target &&
        (e.target.tagName === "INPUT" ||
          e.target.tagName === "SELECT" ||
          e.target.tagName === "TEXTAREA")
      ) {
        return;
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        try {
          window.top.postMessage({ type: "NTUT_MODERN_ZEN" }, location.origin);
        } catch {
          /* ignore */
        }
      } else if (e.key === "Escape" && zenActive) {
        try {
          window.top.postMessage(
            { type: "NTUT_MODERN_ZEN", active: false },
            location.origin,
          );
        } catch {
          /* ignore */
        }
      }
    });

    // ---- Step 5.3: Load PDF into Browser Native Viewer ----
    // 透過 credentials 抓取並以 application/pdf Blob 載入，避免伺服器回傳 attachment 觸發直接下載
    const controller = new AbortController();
    let blobUrl = null;

    const cleanup = () => {
      controller.abort();
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        blobUrl = null;
      }
    };
    window.addEventListener("pagehide", cleanup);
    window.addEventListener("beforeunload", cleanup);

    const mountNativeFrame = (srcUrl) => {
      const frame = document.createElement("iframe");
      frame.className = "np-native-frame";
      frame.title = rawFileName;

      const revealFrame = () => {
        if (els.status.parentNode) els.status.remove();
        frame.style.opacity = "";
      };

      if (getPrefs().theme === "dark") {
        frame.style.opacity = "0";
        frame.addEventListener("load", revealFrame, { once: true });
        setTimeout(revealFrame, 600);
      } else if (els.status.parentNode) {
        els.status.remove();
      }

      frame.src = srcUrl.includes("#") ? srcUrl : `${srcUrl}#view=FitH`;
      els.workspace.appendChild(frame);
    };

    try {
      const res = await fetch(pdfUrl, {
        credentials: "include",
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }
      const buf = await res.arrayBuffer();
      if (controller.signal.aborted) return;

      const head = new TextDecoder("ascii").decode(
        new Uint8Array(buf, 0, Math.min(buf.byteLength, 1024)),
      );
      if (!head.includes("%PDF-")) {
        throw new Error("伺服器未回傳有效的 PDF 檔案（可能登入已逾時）");
      }

      const pdfBlob = new Blob([buf], { type: "application/pdf" });
      blobUrl = URL.createObjectURL(pdfBlob);
      mountNativeFrame(blobUrl);
    } catch (err) {
      if (err && err.name === "AbortError") return;
      // 若為跨網域來源受限於 CORS，退回直接交由原生 iframe 嘗試開啟
      try {
        if (new URL(pdfUrl).origin !== location.origin) {
          mountNativeFrame(pdfUrl);
          return;
        }
      } catch {
        /* ignore */
      }
      renderFallbackError(
        "PDF 載入失敗：" + (err && err.message ? err.message : String(err)),
      );
    }

    function renderFallbackError(msg) {
      const isDark = getPrefs().theme === "dark";
      document.body.innerHTML = `
        <div style="font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans TC',sans-serif;padding:32px;background:${isDark ? "#09090b" : "#ffffff"};color:${isDark ? "#fafafa" : "#09090b"};min-height:100vh;box-sizing:border-box;">
          <h3 style="margin-top:0;color:#ef4444;font-weight:600;">NTUT 原生 PDF 檢視器載入失敗</h3>
          <p style="color:${isDark ? "#a1a1aa" : "#71717a"};font-size:14px;">${escapeHtml(msg)}</p>
          <button id="np-err-legacy" style="padding:8px 14px;border-radius:6px;border:1px solid ${isDark ? "#27272a" : "#e4e4e7"};background:${isDark ? "#fafafa" : "#18181b"};color:${isDark ? "#18181b" : "#fafafa"};font-size:13px;font-weight:500;cursor:pointer;">
            改用 i學園原版檢視器開啟
          </button>
        </div>
      `;
      const btn = document.getElementById("np-err-legacy");
      if (btn) {
        btn.addEventListener("click", () => {
          const u = new URL(location.href);
          u.searchParams.set("ntut_legacy", "1");
          location.replace(u.href);
        });
      }
    }
  };

  bootNativePdfViewer.__ntutInternal = true;
  if (
    document.readyState === "interactive" ||
    document.readyState === "complete"
  ) {
    bootNativePdfViewer();
  } else {
    origDocAdd.call(document, "DOMContentLoaded", bootNativePdfViewer, {
      once: true,
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function injectPdfViewerStyles() {
    injectStyle(
      "ntut-modern-pdf-css",
      `
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif;
      }
      #ntut-pdf-app {
        --bg: #09090b;
        --muted: #a1a1aa;
        display: flex;
        width: 100%;
        height: 100vh;
        background: var(--bg);
      }
      #ntut-pdf-app[data-theme="light"] {
        --bg: #ffffff;
        --muted: #71717a;
      }
      .np-workspace {
        flex: 1;
        min-width: 0;
        min-height: 0;
        display: flex;
        position: relative;
      }
      .np-status {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 32px 16px;
        color: var(--muted);
        font-size: 14px;
        text-align: center;
        pointer-events: none;
      }
      .np-native-frame {
        flex: 1;
        width: 100%;
        height: 100%;
        border: none;
        display: block;
        background: var(--bg);
      }
      #ntut-pdf-app[data-invert="1"] .np-native-frame {
        filter: invert(0.9) hue-rotate(180deg);
      }
    `,
    );
  }
})();
