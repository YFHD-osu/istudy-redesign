import { LEGACY_BYPASS, uw } from "../core/constants.js";
import { escapeHtml, injectStyle } from "../core/dom.js";
import { getPrefs, onPrefsChange } from "../core/prefs.js";
import { applyRootPaintShield, setupChildFrameVeil } from "../core/veil.js";
import pdfViewerCss from "../styles/pdfViewer.css?raw";

const ICON_DOWNLOAD =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>';

function decodeHtmlEntities(str) {
  const s = String(str || "");
  if (!s.includes("&")) return s;
  try {
    const ta = document.createElement("textarea");
    ta.innerHTML = s;
    return ta.value;
  } catch {
    return s.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&");
  }
}

function sanitizePdfFileName(rawName) {
  const cleaned = decodeHtmlEntities(
    String(rawName || "")
      .replace(/(<[^>]*>)/g, "")
      .replace(/^&nbsp;/i, ""),
  )
    .replace(/\u00a0/g, " ")
    .replace(/[\\/:*?"<>|\r\n]+/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+|\.+$/g, "")
    .trim();
  const base = cleaned || "PDF 文件";
  return /\.pdf$/i.test(base) ? base : `${base}.pdf`;
}

function readCurrentNodeTitleFromFrames() {
  try {
    const topWin = uw.top || window.top;
    if (!topWin || topWin === uw || topWin === window) return "";
    const catFrame = topWin.document.getElementById("s_catalog");
    const catWin = catFrame && catFrame.contentWindow;
    const ptWin = catWin && catWin.frames && catWin.frames.pathtree;
    if (!ptWin) return "";

    // 優先從 SCORM xmlDoc 讀取目前節點的正式名稱
    try {
      const curId =
        ptWin.currIdentifier ||
        ptWin.globalCurrentActivity ||
        topWin.globalState?.CurrentActivity;
      if (curId && ptWin.xmlDoc && typeof ptWin.getTitle === "function") {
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
          if (title) return title;
        }
      }
    } catch {
      /* ignore */
    }

    const input = ptWin.document.querySelector(
      "#fetchResourceForm input[name='prev_node_title']",
    );
    if (input && input.value && input.value.trim()) {
      return String(input.value).replace(/"/g, "").trim();
    }

    const active =
      ptWin.document.querySelector(
        'li.selected > span > a[onclick*="launchActivity"]',
      ) ||
      ptWin.document.querySelector("li.selected > span > a.cssAnchor1") ||
      ptWin.document.querySelector("a.selected, .selected > a");
    if (active) {
      const t = (
        active.getAttribute("title") ||
        active.textContent ||
        ""
      ).trim();
      if (t) return t;
    }
  } catch {
    /* ignore cross-origin or detached frames */
  }
  return "";
}

function postTop(payload) {
  try {
    if (window.top && window.top !== window) {
      window.top.postMessage(payload, location.origin);
    }
  } catch {
    /* ignore */
  }
}

// MODULE 5: Browser Native PDF Viewer Takeover (/learn/path/viewPDF.php)
export function initPdfViewer() {
  if (LEGACY_BYPASS) {
    return;
  }

  applyRootPaintShield({ hideLegacyPdf: true });
  setupChildFrameVeil();
  postTop({ type: "NTUT_MAIN_LOADING_PROGRESS", percent: 25, hold: true });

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
    let rawDownload = uw.Download;
    if (!defaultUrl || rawDownload === undefined) {
      for (const s of document.querySelectorAll("script:not([src])")) {
        if (!defaultUrl) {
          const m = s.textContent.match(/DEFAULT_URL\s*=\s*["']([^"']+)["']/);
          if (m) defaultUrl = m[1];
        }
        if (rawDownload === undefined) {
          const dm = s.textContent.match(/\bDownload\s*=\s*["']?(\d+)["']?/);
          if (dm) rawDownload = dm[1];
        }
      }
    }
    const allowDownload = Boolean(Number(rawDownload));

    if (!defaultUrl) {
      postTop({ type: "NTUT_MAIN_LOADING_DONE" });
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
        const idParam = decodeURIComponent(u.searchParams.get("id") || "");
        return idParam.split("/").pop() || "PDF 文件";
      } catch {
        return "PDF 文件";
      }
    })();

    let resolvedNodeTitle = readCurrentNodeTitleFromFrames();
    let downloadFileName = sanitizePdfFileName(resolvedNodeTitle || rawFileName);
    document.title = downloadFileName;

    // 建立極簡滿版、零動畫耗電外框（實際 PDF 由瀏覽器原生引擎接管）
    let prefs = getPrefs();
    let zenActive = false;
    let mountedFrame = null;
    let standaloneDlBtn = null;

    document.body.innerHTML = "";
    document.body.className = "";
    injectStyle("ntut-modern-pdf-css", pdfViewerCss);

    const appEl = document.createElement("div");
    appEl.id = "ntut-pdf-app";
    appEl.dataset.theme = prefs.theme;
    appEl.dataset.invert = prefs.pdfInvert ? "1" : "0";
    appEl.innerHTML = `
      <main id="np-workspace" class="np-workspace">
        <div id="np-status" class="np-status">載入中 (25%) ...</div>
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

    const setLoadingProgress = (pct) => {
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      if (els.status && els.status.isConnected) {
        els.status.textContent = `載入中 (${clamped}%) ...`;
      }
      postTop({
        type: "NTUT_MAIN_LOADING_PROGRESS",
        percent: clamped,
        hold: true,
      });
    };

    const syncPrefsUi = () => {
      prefs = getPrefs();
      applyRootPaintShield({ hideLegacyPdf: true });
      appEl.dataset.theme = prefs.theme;
      appEl.dataset.invert = prefs.pdfInvert ? "1" : "0";
    };
    syncPrefsUi();

    let blobUrl = null;

    const refreshResolvedFileName = (candidateTitle) => {
      const nextTitle =
        (typeof candidateTitle === "string" && candidateTitle.trim()) ||
        readCurrentNodeTitleFromFrames();
      if (nextTitle) {
        resolvedNodeTitle = nextTitle;
      }
      const nextFileName = sanitizePdfFileName(
        resolvedNodeTitle || rawFileName,
      );
      downloadFileName = nextFileName;
      document.title = downloadFileName;
      if (mountedFrame) {
        mountedFrame.title = downloadFileName;
      }
      if (standaloneDlBtn) {
        standaloneDlBtn.title = `下載 PDF：${downloadFileName}`;
      }
      if (allowDownload && blobUrl) {
        postTop({
          type: "NTUT_PDF_DOWNLOAD_STATE",
          available: true,
          filename: downloadFileName,
          blobUrl,
        });
      }
    };

    const triggerPdfDownload = () => {
      if (!allowDownload) return;
      refreshResolvedFileName();
      const targetUrl = blobUrl || pdfUrl;
      if (!targetUrl) return;
      const a = document.createElement("a");
      a.href = targetUrl;
      a.download = downloadFileName;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    };

    // 查詢目前 Zen 狀態與節點名稱
    postTop({ type: "NTUT_MODERN_ZEN_QUERY" });
    postTop({ type: "NTUT_VIDEO_META_QUERY" });

    window.addEventListener("message", (ev) => {
      if (ev.origin !== location.origin || !ev.data) return;
      if (ev.data.type === "NTUT_MODERN_ZEN_STATE") {
        zenActive = Boolean(ev.data.active);
      } else if (ev.data.type === "NTUT_VIDEO_META") {
        if (typeof ev.data.nodeTitle === "string" && ev.data.nodeTitle.trim()) {
          refreshResolvedFileName(ev.data.nodeTitle);
        }
      } else if (ev.data.type === "NTUT_PDF_DOWNLOAD") {
        triggerPdfDownload();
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
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        if (allowDownload) {
          e.preventDefault();
          triggerPdfDownload();
        }
        return;
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        postTop({ type: "NTUT_MODERN_ZEN" });
      } else if (e.key === "Escape" && zenActive) {
        postTop({ type: "NTUT_MODERN_ZEN", active: false });
      }
    });

    // ---- Step 5.3: Load PDF into Browser Native Viewer ----
    // 透過 credentials 抓取並以 application/pdf Blob 載入，避免伺服器回傳 attachment 觸發直接下載
    const controller = new AbortController();

    const cleanup = () => {
      controller.abort();
      postTop({
        type: "NTUT_PDF_DOWNLOAD_STATE",
        available: false,
        filename: "",
        blobUrl: "",
      });
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        blobUrl = null;
      }
    };
    window.addEventListener("pagehide", cleanup);
    window.addEventListener("beforeunload", cleanup);

    const mountStandaloneDownloadBtn = () => {
      if (!allowDownload || window.top !== window || standaloneDlBtn) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "np-standalone-dl-btn";
      btn.className = "np-standalone-dl-btn";
      btn.title = `下載 PDF：${downloadFileName}`;
      btn.setAttribute("aria-label", `下載 PDF：${downloadFileName}`);
      btn.innerHTML = `${ICON_DOWNLOAD}<span>下載 PDF</span>`;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        triggerPdfDownload();
      });
      els.workspace.appendChild(btn);
      standaloneDlBtn = btn;
    };

    const mountNativeFrame = (srcUrl) => {
      const frame = document.createElement("iframe");
      frame.className = "np-native-frame";
      frame.title = downloadFileName;
      mountedFrame = frame;

      let revealed = false;
      const revealFrame = () => {
        if (revealed) return;
        revealed = true;
        if (els.status.parentNode) els.status.remove();
        frame.style.opacity = "";
        postTop({ type: "NTUT_MAIN_LOADING_DONE" });
      };

      if (getPrefs().theme === "dark") {
        frame.style.opacity = "0";
        frame.addEventListener("load", revealFrame, { once: true });
        setTimeout(revealFrame, 600);
      } else {
        frame.addEventListener("load", revealFrame, { once: true });
        setTimeout(revealFrame, 300);
      }

      frame.src = srcUrl.includes("#") ? srcUrl : `${srcUrl}#view=FitH`;
      els.workspace.appendChild(frame);
      mountStandaloneDownloadBtn();
    };

    try {
      setLoadingProgress(30);
      const res = await fetch(pdfUrl, {
        credentials: "include",
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }

      let bytes;
      if (res.body && typeof res.body.getReader === "function") {
        const contentLength = Number(res.headers.get("content-length")) || 0;
        const reader = res.body.getReader();
        const chunks = [];
        let received = 0;
        let lastPct = 30;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (controller.signal.aborted) return;
          if (value && value.byteLength) {
            chunks.push(value);
            received += value.byteLength;
            let nextPct;
            if (contentLength > 0) {
              nextPct = 30 + Math.round((received / contentLength) * 65);
            } else {
              // getPDF.php 使用 chunked transfer 無 Content-Length，依累計位元組平滑推估進度
              nextPct = Math.round(
                30 + 65 * (1 - Math.exp(-received / (2.5 * 1024 * 1024))),
              );
            }
            nextPct = Math.min(95, Math.max(lastPct, nextPct));
            if (nextPct > lastPct) {
              lastPct = nextPct;
              setLoadingProgress(nextPct);
            }
          }
        }

        if (chunks.length === 1) {
          bytes = chunks[0];
        } else {
          bytes = new Uint8Array(received);
          let offset = 0;
          for (const chunk of chunks) {
            bytes.set(chunk, offset);
            offset += chunk.byteLength;
          }
        }
      } else {
        const buf = await res.arrayBuffer();
        bytes = new Uint8Array(buf);
      }

      if (controller.signal.aborted) return;
      setLoadingProgress(98);

      const head = new TextDecoder("ascii").decode(
        bytes.subarray(0, Math.min(bytes.byteLength, 1024)),
      );
      if (!head.includes("%PDF-")) {
        throw new Error("伺服器未回傳有效的 PDF 檔案（可能登入已逾時）");
      }

      const pdfBlob = new Blob([bytes], { type: "application/pdf" });
      blobUrl = URL.createObjectURL(pdfBlob);

      refreshResolvedFileName();
      if (allowDownload) {
        postTop({
          type: "NTUT_PDF_DOWNLOAD_STATE",
          available: true,
          filename: downloadFileName,
          blobUrl,
        });
      }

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
      postTop({ type: "NTUT_MAIN_LOADING_DONE" });
      postTop({
        type: "NTUT_PDF_DOWNLOAD_STATE",
        available: false,
        filename: "",
        blobUrl: "",
      });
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
}
