import { LEGACY_BYPASS, PREFS_KEY, uw } from "../core/constants.js";
import { onDomReady } from "../core/dom.js";
import { getPrefs } from "../core/prefs.js";
import { getCurrentSemesterCode } from "../core/semester.js";
import { applyRootPaintShield, setupParentFrameVeil } from "../core/veil.js";

// MODULE 1: Top Frameset Shell (/learn/index.php, /teach/index.php) - Zen Mode & Layout Bridge
export function initFramesetShell() {
  const ALLOWED_ORIGINS = new Set([
    location.origin,
    "https://istream.ntut.edu.tw",
  ]);

  const reorganizeFramesetLayout = () => {
    if (LEGACY_BYPASS) return;
    const fsMooc = document.getElementById("envMooc");
    const fsStudent = document.getElementById("envStudent");
    const fsClassRoom = document.getElementById("envClassRoom");
    const sSysbar = document.getElementById("s_sysbar");
    const moocSysbar = document.getElementById("moocSysbar");
    if (!fsMooc || !fsStudent || !fsClassRoom || !sSysbar || !moocSysbar) return;
    if (
      fsStudent.parentElement === document.documentElement ||
      fsStudent.contains(fsMooc)
    ) {
      return;
    }

    // 讓 #envStudent（含頂部 #s_sysbar）佔滿全寬，#envMooc（含側邊欄與課程內容）置於其下方
    fsMooc.parentNode.insertBefore(fsStudent, fsMooc);
    fsStudent.appendChild(fsMooc);
    fsMooc.appendChild(fsClassRoom);
  };

  const syncFramesetTheme = () => {
    if (LEGACY_BYPASS) return;
    applyRootPaintShield();
    const isDark = getPrefs().theme === "dark";
    const bg = isDark ? "#09090b" : "#ffffff";
    const border = isDark ? "#27272a" : "#e4e4e7";
    document.querySelectorAll("frame, iframe").forEach((el) => {
      el.style.backgroundColor = bg;
    });
    const fsClassRoom = document.getElementById("envClassRoom");
    if (fsClassRoom) {
      fsClassRoom.setAttribute("bordercolor", border);
    }
    if (mainLoaderReady) {
      mainLoader.syncTheme();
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

  let mainLoaderReady = false;
  syncFramesetTheme();

  let zenActive = false;
  let savedFrameset = null;
  let lastNodeTitle = "";
  let pdfDownloadState = { available: false, filename: "", blobUrl: "" };

  // ---- s_main 切換載入進度遮罩（掛載於頂層 html，跨換頁 / 重導向 / PDF 下載不中斷） ----
  const mainLoader = (() => {
    let overlayEl = null;
    let textEl = null;
    let active = false;
    let pct = 0;
    let pdfHold = false;
    let trickleTimer = null;
    let hideTimer = null;
    let safetyTimer = null;
    let ro = null;

    const getThemeColors = () => {
      const isDark = getPrefs().theme === "dark";
      return isDark
        ? { bg: "#09090b", fg: "#a1a1aa" }
        : { bg: "#ffffff", fg: "#71717a" };
    };

    const syncRect = () => {
      if (!overlayEl || !active) return;
      const sMain = document.getElementById("s_main");
      if (!sMain) return;
      const r = sMain.getBoundingClientRect();
      overlayEl.style.left = `${Math.round(r.left)}px`;
      overlayEl.style.top = `${Math.round(r.top)}px`;
      overlayEl.style.width = `${Math.max(0, Math.round(r.width))}px`;
      overlayEl.style.height = `${Math.max(0, Math.round(r.height))}px`;
    };

    const syncTheme = () => {
      if (!overlayEl) return;
      const { bg, fg } = getThemeColors();
      overlayEl.style.backgroundColor = bg;
      if (textEl) textEl.style.color = fg;
    };

    const ensureOverlay = () => {
      if (overlayEl && overlayEl.isConnected) return overlayEl;
      overlayEl = document.createElement("div");
      overlayEl.id = "ntut-main-loading";
      overlayEl.setAttribute("role", "status");
      overlayEl.setAttribute("aria-live", "polite");
      overlayEl.style.cssText = [
        "position:fixed",
        "z-index:2147483646",
        "display:none",
        "align-items:center",
        "justify-content:center",
        "pointer-events:none",
        "box-sizing:border-box",
        "transition:opacity 120ms ease",
        "font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif",
      ].join(";");

      textEl = document.createElement("div");
      textEl.id = "ntut-main-loading-text";
      textEl.style.cssText =
        "font-size:14px;font-weight:500;letter-spacing:0.02em;user-select:none;";
      overlayEl.appendChild(textEl);
      syncTheme();

      if (document.documentElement) {
        document.documentElement.appendChild(overlayEl);
      }

      if (!ro && typeof ResizeObserver === "function") {
        const sMain = document.getElementById("s_main");
        if (sMain) {
          ro = new ResizeObserver(syncRect);
          ro.observe(sMain);
        }
      }
      return overlayEl;
    };

    const renderText = () => {
      if (!textEl) return;
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      textEl.textContent = `載入中 (${clamped}%) ...`;
    };

    const clearTimers = () => {
      if (trickleTimer) {
        clearInterval(trickleTimer);
        trickleTimer = null;
      }
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
    };

    const armSafety = (ms) => {
      if (safetyTimer) clearTimeout(safetyTimer);
      safetyTimer = setTimeout(() => {
        hideImmediate();
      }, ms);
    };

    const hideImmediate = () => {
      clearTimers();
      active = false;
      pdfHold = false;
      pct = 0;
      if (overlayEl) {
        overlayEl.style.display = "none";
        overlayEl.style.opacity = "0";
      }
    };

    const start = (initialPct = 5) => {
      if (LEGACY_BYPASS) return;
      const el = ensureOverlay();
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      active = true;
      pdfHold = false;
      pct = Math.max(0, Math.min(95, Math.round(initialPct)));
      syncTheme();
      syncRect();
      renderText();
      el.style.display = "flex";
      el.style.opacity = "1";

      if (trickleTimer) clearInterval(trickleTimer);
      trickleTimer = setInterval(() => {
        if (!active) return;
        const cap = pdfHold ? 35 : 85;
        if (pct < cap) {
          const step = Math.max(1, Math.ceil((cap - pct) * 0.14));
          pct = Math.min(cap, pct + step);
          renderText();
        }
      }, 180);

      armSafety(15000);
    };

    const update = (nextPct, { hold } = {}) => {
      if (LEGACY_BYPASS) return;
      if (typeof hold === "boolean") pdfHold = hold;
      if (!active) {
        start(nextPct);
        if (typeof hold === "boolean") pdfHold = hold;
        return;
      }
      if (Number.isFinite(nextPct)) {
        const clamped = Math.max(0, Math.min(99, Math.round(nextPct)));
        if (clamped > pct) {
          pct = clamped;
          renderText();
        }
      }
      syncRect();
      armSafety(pdfHold ? 60000 : 15000);
    };

    const done = () => {
      if (!active) return;
      if (trickleTimer) {
        clearInterval(trickleTimer);
        trickleTimer = null;
      }
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      pdfHold = false;
      pct = 100;
      renderText();
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (overlayEl) overlayEl.style.opacity = "0";
        hideTimer = setTimeout(() => {
          hideImmediate();
        }, 120);
      }, 80);
    };

      const syncRectDeferred = () => {
        syncRect();
        requestAnimationFrame(syncRect);
      };

      return {
        start,
        update,
        done,
        syncRect: syncRectDeferred,
        syncTheme,
        armSafety,
        isActive: () => active,
        isPdfHeld: () => pdfHold,
      };
  })();

  mainLoaderReady = true;
  window.addEventListener("resize", () => mainLoader.syncRect());

  const collectSameOriginDocs = (win, depth = 0, out = []) => {
    if (!win || depth > 4) return out;
    try {
      if (win.location && win.location.origin === location.origin && win.document) {
        out.push(win.document);
      }
    } catch {
      return out;
    }
    for (let i = 0; i < win.frames.length; i += 1) {
      collectSameOriginDocs(win.frames[i], depth + 1, out);
    }
    return out;
  };

  const collectVideoMetadata = () => {
    let rawCourse = "";
    let nodeTitle = "";
    const docs = collectSameOriginDocs(window);
    for (const doc of docs) {
      if (!rawCourse) {
        const el =
          doc.querySelector(".courseinfo .coursename") ||
          doc.querySelector(".coursename");
        if (el && el.textContent) {
          rawCourse = el.textContent.trim();
        }
      }
      if (!nodeTitle && doc.location?.pathname?.includes("pathtree.php")) {
        try {
          const ptWin = doc.defaultView;
          const curId =
            ptWin?.currIdentifier ||
            ptWin?.globalCurrentActivity ||
            uw.globalState?.CurrentActivity;
          if (curId && ptWin?.xmlDoc && typeof ptWin.getTitle === "function") {
            const safeId = String(curId).replace(/"/g, "");
            const item =
              typeof ptWin.xmlDoc.selectSingleNode === "function"
                ? ptWin.xmlDoc.selectSingleNode(`//item[@identifier="${safeId}"]`)
                : ptWin.xmlDoc.querySelector(`item[identifier="${safeId}"]`);
            if (item) {
              const title = String(ptWin.getTitle(item) || "")
                .replace(/(<[^>]*>|^ | $)/g, "")
                .replace(/^&nbsp;/i, "")
                .trim();
              if (title) nodeTitle = title;
            }
          }
        } catch {
          /* ignore */
        }
      }
      if (!nodeTitle) {
        const input = doc.querySelector(
          "#fetchResourceForm input[name='prev_node_title']",
        );
        if (input && input.value) {
          nodeTitle = String(input.value).replace(/"/g, "").trim();
        }
      }
      if (!nodeTitle && doc.location?.pathname?.includes("pathtree.php")) {
        const active =
          doc.querySelector('li.selected > span > a[onclick*="launchActivity"]') ||
          doc.querySelector("li.selected > span > a.cssAnchor1") ||
          doc.querySelector("a.selected, .selected > a, .active > a, [aria-selected='true'], a.on");
        if (active) {
          const t = (active.getAttribute("title") || active.textContent || "").trim();
          if (t) nodeTitle = t;
        }
      }
    }

    let semester = getCurrentSemesterCode();
    let courseName = rawCourse;
    const match = rawCourse.match(/^\[?(\d{2,3}[-_]?[12])\]?[\s_-]+(.+)$/);
    if (match) {
      semester = match[1].replace(/[-_]/g, "");
      courseName = match[2].trim();
    }

    return {
      semester,
      courseName,
      nodeTitle: nodeTitle || lastNodeTitle,
    };
  };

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

  const postPdfStateToHeader = () => {
    const sSysbar = document.getElementById("s_sysbar");
    if (sSysbar && sSysbar.contentWindow) {
      try {
        sSysbar.contentWindow.postMessage(
          { type: "NTUT_PDF_DOWNLOAD_STATE", ...pdfDownloadState },
          location.origin,
        );
      } catch {
        /* ignore */
      }
    }
  };

  const bindMainFrameLifecycle = () => {
    const sMain = document.getElementById("s_main");
    if (!sMain) return;

    const bindUnload = () => {
      try {
        const cw = sMain.contentWindow;
        if (cw && cw.location && cw.location.origin === location.origin) {
          if (!cw.__ntutMainLoadingBound) {
            cw.__ntutMainLoadingBound = true;
            cw.addEventListener(
              "pagehide",
              () => {
                if (!mainLoader.isActive()) {
                  mainLoader.start(10);
                }
              },
              { once: true },
            );
          }
        }
      } catch {
        /* ignore cross-origin */
      }
    };

    sMain.addEventListener("load", () => {
      bindUnload();
      let pathname = "";
      let href = "";
      let sameOrigin = false;
      try {
        const cw = sMain.contentWindow;
        if (cw && cw.location && cw.location.origin === location.origin) {
          sameOrigin = true;
          pathname = cw.location.pathname || "";
          href = cw.location.href || "";
        }
      } catch {
        /* cross-origin frame (e.g. istream.ntut.edu.tw) */
      }

      if (
        sameOrigin &&
        (href === "about:blank" ||
          pathname.endsWith("/SCORM_fetchResource.php") ||
          pathname.endsWith("/launch.htm") ||
          pathname.endsWith("/launch.php"))
      ) {
        if (mainLoader.isActive()) {
          mainLoader.update(pathname.endsWith("/SCORM_fetchResource.php") ? 25 : 20);
          if (href === "about:blank" || pathname.endsWith("/launch.php")) {
            mainLoader.armSafety(8000);
          }
        }
        return;
      }

      if (sameOrigin && pathname.startsWith("/learn/path/viewPDF.php")) {
        mainLoader.update(30, { hold: true });
        return;
      }

      // 非 PDF 頁面載入完成時，清除頂部 PDF 下載按鈕狀態
      if (pdfDownloadState.available) {
        pdfDownloadState = { available: false, filename: "", blobUrl: "" };
        postPdfStateToHeader();
      }

      if (!mainLoader.isPdfHeld()) {
        mainLoader.done();
      }
    });

    bindUnload();
  };

  onDomReady(() => {
    reorganizeFramesetLayout();
    syncFramesetTheme();
    patchRefresh();
    fitSysbarHeight();
    bindMainFrameLifecycle();
    const sSysbar = document.getElementById("s_sysbar");
    if (sSysbar) {
      sSysbar.addEventListener("load", () => {
        fitSysbarHeight();
        postPdfStateToHeader();
      });
    }
    const fsStudent = document.getElementById("envStudent");
    if (fsStudent) {
      // 永久保留頂部 header，避免站內腳本將 envStudent rows 設為 "0,*" 後無法展開側欄
      new MutationObserver(() => {
        if (fsStudent.getAttribute("rows") === "0,*") {
          fitSysbarHeight();
        }
        mainLoader.syncRect();
      }).observe(fsStudent, { attributes: true, attributeFilter: ["rows"] });
    }
    const fsMooc = document.getElementById("envMooc");
    if (fsMooc) {
      new MutationObserver(() => {
        mainLoader.syncRect();
      }).observe(fsMooc, { attributes: true, attributeFilter: ["cols"] });
    }
    const fsClassRoom = document.getElementById("envClassRoom");
    if (fsClassRoom) {
      const collapseNarrowCatalog = () => {
        const cols = fsClassRoom.getAttribute("cols") || "";
        if (/^\s*(44|36)\s*,\s*\*\s*$/.test(cols)) {
          fsClassRoom.cols = "0,*";
          fsClassRoom.setAttribute("cols", "0,*");
        }
      };
      // #toolbar 已移至 header，若目錄收合時被站內腳本設為 44,* 則強制改為 0,* 完全釋放橫向空間
      collapseNarrowCatalog();
      new MutationObserver(() => {
        collapseNarrowCatalog();
        mainLoader.syncRect();
      }).observe(fsClassRoom, { attributes: true, attributeFilter: ["cols"] });
    }
  });
  setupParentFrameVeil();
  window.addEventListener("storage", (e) => {
    if (e.key === PREFS_KEY) syncFramesetTheme();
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
    if (!ALLOWED_ORIGINS.has(ev.origin)) return;
    const data = ev.data;
    if (!data || typeof data !== "object") return;

    if (data.type === "NTUT_MAIN_LOADING_START") {
      mainLoader.start(typeof data.percent === "number" ? data.percent : 5);
      return;
    }

    if (data.type === "NTUT_MAIN_LOADING_PROGRESS") {
      mainLoader.update(data.percent, {
        hold: typeof data.hold === "boolean" ? data.hold : undefined,
      });
      return;
    }

    if (data.type === "NTUT_MAIN_LOADING_DONE") {
      mainLoader.done();
      return;
    }

    if (data.type === "NTUT_FRAME_VEIL") {
      if (ev.origin === "https://istream.ntut.edu.tw") {
        if (!mainLoader.isActive()) mainLoader.start(10);
        return;
      }
      try {
        const fe = ev.source && ev.source.frameElement;
        if (fe && (fe.id === "s_main" || fe.name === "s_main")) {
          if (!mainLoader.isActive()) mainLoader.start(10);
        }
      } catch {
        /* ignore */
      }
      return;
    }

    if (data.type === "NTUT_CATALOG_SET_COLS" && ev.origin === location.origin) {
      const fsClassRoom = document.getElementById("envClassRoom");
      if (fsClassRoom && typeof data.cols === "string" && data.cols.trim()) {
        fsClassRoom.cols = data.cols.trim();
        fsClassRoom.setAttribute("cols", data.cols.trim());
        mainLoader.syncRect();
      }
      return;
    }

    if (data.type === "NTUT_PDF_DOWNLOAD_STATE" && ev.origin === location.origin) {
      pdfDownloadState = {
        available: Boolean(data.available),
        filename: typeof data.filename === "string" ? data.filename : "",
        blobUrl: typeof data.blobUrl === "string" ? data.blobUrl : "",
      };
      postPdfStateToHeader();
      return;
    }

    if (data.type === "NTUT_PDF_DOWNLOAD_SYNC" && ev.origin === location.origin) {
      postPdfStateToHeader();
      return;
    }

    if (data.type === "NTUT_PDF_DOWNLOAD" && ev.origin === location.origin) {
      const sMain = document.getElementById("s_main");
      if (sMain && sMain.contentWindow) {
        sMain.contentWindow.postMessage(
          { type: "NTUT_PDF_DOWNLOAD" },
          location.origin,
        );
      }
      return;
    }

    if (data.type === "NTUT_VIDEO_NODE_TITLE" && ev.origin === location.origin) {
      if (typeof data.nodeTitle === "string" && data.nodeTitle.trim()) {
        lastNodeTitle = data.nodeTitle.trim();
      }
      return;
    }

    if (data.type === "NTUT_VIDEO_META_QUERY") {
      if (ev.source && typeof ev.source.postMessage === "function") {
        ev.source.postMessage(
          { type: "NTUT_VIDEO_META", ...collectVideoMetadata() },
          ev.origin,
        );
      }
      return;
    }

    if (data.type === "NTUT_PREFS_UPDATED") {
      syncFramesetTheme();
      relayPrefsToFrames(window, ev.source);
      return;
    }

    if (data.type === "NTUT_FIT_HEADER") {
      fitSysbarHeight(data.height);
      return;
    }

    if (data.type === "NTUT_CATALOG_TOOLBAR_STATE") {
      const sSysbar = document.getElementById("s_sysbar");
      if (sSysbar && sSysbar.contentWindow) {
        sSysbar.contentWindow.postMessage(data, location.origin);
      }
      return;
    }

    if (data.type === "NTUT_CATALOG_ACTION") {
      const sCatalog = document.getElementById("s_catalog");
      if (sCatalog && sCatalog.contentWindow) {
        sCatalog.contentWindow.postMessage(data, location.origin);
      }
      return;
    }

    if (data.type === "NTUT_MODERN_ZEN") {
      const fsMooc = document.getElementById("envMooc");
      const fsClassRoom = document.getElementById("envClassRoom");

      const nextState =
        typeof data.active === "boolean" ? data.active : !zenActive;
      if (nextState && !zenActive) {
        savedFrameset = {
          moocCols: fsMooc ? fsMooc.getAttribute("cols") : null,
          classCols: fsClassRoom ? fsClassRoom.getAttribute("cols") : null,
        };
        // Header (#envStudent / #s_sysbar) 永久顯示，僅收合左右側邊欄
        if (fsMooc) fsMooc.setAttribute("cols", "0,*");
        if (fsClassRoom) fsClassRoom.setAttribute("cols", "0,*");
        zenActive = true;
      } else if (!nextState && zenActive && savedFrameset) {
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
}
