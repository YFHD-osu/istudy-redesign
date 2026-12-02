import { LEGACY_BYPASS, uw } from "../core/constants.js";
import { escapeHtml, injectStyle } from "../core/dom.js";
import { getPrefs, onPrefsChange } from "../core/prefs.js";
import { applyRootPaintShield, setupChildFrameVeil } from "../core/veil.js";
import pdfViewerCss from "../styles/pdfViewer.css?raw";

// MODULE 5: Browser Native PDF Viewer Takeover (/learn/path/viewPDF.php)
export function initPdfViewer() {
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
    injectStyle("ntut-modern-pdf-css", pdfViewerCss);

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
}
