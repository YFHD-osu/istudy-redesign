import { LEGACY_BYPASS, PATH, uw } from "../core/constants.js";

const ICON_PANEL_CLOSE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/></svg>';
const ICON_PANEL_OPEN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/></svg>';
const ICON_NOTEBOOK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/></svg>';
const ICON_EXPAND_ALL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>';
const ICON_COLLAPSE_ALL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/></svg>';
const ICON_DOWNLOAD =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>';

function initManifestToolbarBridge() {
  const getClassRoomFrameset = () => {
    try {
      return (
        uw.pathtree?.myFrame ||
        window.parent?.document?.getElementById("envClassRoom") ||
        window.top?.document?.getElementById("envClassRoom") ||
        null
      );
    } catch {
      return null;
    }
  };

  const isCatalogMinimized = () => {
    const minBtn = document.getElementById("minBtn");
    return Boolean(minBtn && minBtn.classList.contains("icon-open-hr"));
  };

  const syncMinimizedLayout = () => {
    const minimized = isCatalogMinimized();
    document.documentElement.classList.toggle(
      "ntut-catalog-minimized",
      minimized,
    );
    const box1 = document.querySelector(".box1");
    if (box1) {
      box1.style.display = minimized ? "none" : "";
    }
    const abreast = document.querySelector(".abreast");
    if (abreast) {
      abreast.style.display = minimized ? "none" : "";
    }
    const fs = getClassRoomFrameset();
    if (minimized) {
      if (fs && fs.cols !== "0,*") {
        fs.cols = "0,*";
        fs.setAttribute("cols", "0,*");
      }
      try {
        window.top.postMessage(
          { type: "NTUT_CATALOG_SET_COLS", cols: "0,*" },
          location.origin,
        );
      } catch {
        /* ignore */
      }
    } else if (typeof uw.adjustFrameHeight === "function") {
      requestAnimationFrame(() => {
        try {
          uw.adjustFrameHeight();
        } catch {
          /* ignore */
        }
      });
    }
  };

  const getState = () => {
    const isMinimized = isCatalogMinimized();
    const isCollapsedAll = uw.expandingFlag === "";
    return {
      type: "NTUT_CATALOG_TOOLBAR_STATE",
      available: Boolean(document.getElementById("toolbar")),
      minimized: isMinimized,
      collapsedAll: isCollapsedAll,
    };
  };

  const postState = (override) => {
    try {
      window.top.postMessage(
        override ? { type: "NTUT_CATALOG_TOOLBAR_STATE", ...override } : getState(),
        location.origin,
      );
    } catch {
      /* ignore */
    }
  };

  syncMinimizedLayout();
  postState();
  window.addEventListener(
    "load",
    () => {
      syncMinimizedLayout();
      postState();
    },
    { once: true },
  );
  window.addEventListener("pagehide", () => postState({ available: false }));

  const minBtnEl = document.getElementById("minBtn");
  if (minBtnEl) {
    new MutationObserver(() => {
      syncMinimizedLayout();
      postState();
    }).observe(minBtnEl, { attributes: true, attributeFilter: ["class"] });
  }

  window.addEventListener("message", (ev) => {
    if (ev.origin !== location.origin || !ev.data || typeof ev.data !== "object")
      return;
    if (ev.data.type !== "NTUT_CATALOG_ACTION") return;

    const action = ev.data.action;
    if (action === "sync") {
      syncMinimizedLayout();
      postState();
    } else if (action === "minimize") {
      const wasMinimized = isCatalogMinimized();
      const fs = getClassRoomFrameset();
      // 若使用者曾手動拉動目錄欄寬度，先正規化為 312,* 確保 pathtree.minimize() 執行收合分支
      if (
        !wasMinimized &&
        fs &&
        fs.cols !== "312,*" &&
        fs.cols !== "0,*" &&
        fs.cols !== "44,*"
      ) {
        fs.cols = "312,*";
      }
      if (uw.pathtree && typeof uw.pathtree.minimize === "function") {
        uw.pathtree.minimize();
      } else {
        document.getElementById("minBtn")?.click();
      }
      // #toolbar 已移至 header，收合時直接將目錄欄設為 0,* 並隱藏 .abreast，完全釋放橫向空間
      syncMinimizedLayout();
      postState();
    } else if (action === "notebook") {
      const nb = document.querySelector('#toolbar a[name="course_notebook"]');
      if (nb) nb.click();
    } else if (action === "expandAll") {
      if (uw.pathtree && typeof uw.pathtree.expandingAll === "function") {
        uw.pathtree.expandingAll();
      } else {
        document
          .querySelector('#toolbar [title="全部展開/全部收攏"]')
          ?.click();
      }
      postState();
    }
  });
}

function initHeaderCourseinfoButtons() {
  const leftWrap = document.querySelector(".courseinfo > .left");
  const courseNameEl = leftWrap?.querySelector(".coursename");
  if (!leftWrap || !courseNameEl) return;
  if (document.getElementById("ntut-hdr-min-btn")) return;

  const sendAction = (action) => {
    try {
      window.top.postMessage(
        { type: "NTUT_CATALOG_ACTION", action },
        location.origin,
      );
    } catch {
      /* ignore */
    }
  };

  const makeIconBtn = (id, title, svg, onClick) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = id;
    btn.className = "ntut-hdr-icon-btn ntut-raw-btn";
    btn.title = title;
    btn.setAttribute("aria-label", title);
    btn.hidden = true;
    btn.innerHTML = svg;
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return btn;
  };

  const minBtn = makeIconBtn("ntut-hdr-min-btn", "縮小/展開目錄", ICON_PANEL_CLOSE, () =>
    sendAction("minimize"),
  );
  const notebookBtn = makeIconBtn(
    "ntut-hdr-notebook-btn",
    "撰寫筆記",
    ICON_NOTEBOOK,
    () => sendAction("notebook"),
  );
  const expandBtn = makeIconBtn(
    "ntut-hdr-expand-btn",
    "全部展開/全部收攏",
    ICON_EXPAND_ALL,
    () => sendAction("expandAll"),
  );
  let currentPdfState = { available: false, filename: "", blobUrl: "" };
  const pdfDlBtn = document.createElement("button");
  pdfDlBtn.type = "button";
  pdfDlBtn.id = "ntut-hdr-pdf-dl-btn";
  pdfDlBtn.className = "ntut-hdr-pill-btn ntut-raw-btn";
  pdfDlBtn.title = "下載 PDF";
  pdfDlBtn.setAttribute("aria-label", "下載 PDF");
  pdfDlBtn.hidden = true;
  pdfDlBtn.innerHTML = `${ICON_DOWNLOAD}<span>下載 PDF</span>`;
  pdfDlBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (currentPdfState.blobUrl) {
      const a = document.createElement("a");
      a.href = currentPdfState.blobUrl;
      a.download = currentPdfState.filename || "PDF 文件.pdf";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }
    try {
      window.top.postMessage({ type: "NTUT_PDF_DOWNLOAD" }, location.origin);
    } catch {
      /* ignore */
    }
  });

  // id="minBtn" 放置在 .coursename 左邊，其他按鈕放在 .coursename 右邊
  leftWrap.insertBefore(minBtn, courseNameEl);
  courseNameEl.insertAdjacentElement("afterend", pdfDlBtn);
  courseNameEl.insertAdjacentElement("afterend", expandBtn);
  courseNameEl.insertAdjacentElement("afterend", notebookBtn);

  const applyToolbarState = (state) => {
    const show = Boolean(state && state.available);
    minBtn.hidden = !show;
    notebookBtn.hidden = !show;
    expandBtn.hidden = !show;
    if (!show) return;

    const isMinimized = Boolean(state.minimized);
    minBtn.innerHTML = isMinimized ? ICON_PANEL_OPEN : ICON_PANEL_CLOSE;
    minBtn.title = isMinimized ? "展開目錄" : "縮小目錄";
    minBtn.setAttribute("aria-label", minBtn.title);

    const isCollapsedAll = Boolean(state.collapsedAll);
    expandBtn.innerHTML = isCollapsedAll ? ICON_EXPAND_ALL : ICON_COLLAPSE_ALL;
  };

  const applyPdfDownloadState = (state) => {
    const show = Boolean(state && state.available);
    currentPdfState = show
      ? {
          available: true,
          filename: typeof state.filename === "string" ? state.filename : "",
          blobUrl: typeof state.blobUrl === "string" ? state.blobUrl : "",
        }
      : { available: false, filename: "", blobUrl: "" };
    pdfDlBtn.hidden = !show;
    if (!show) return;
    const label = currentPdfState.filename
      ? `下載 PDF：${currentPdfState.filename}`
      : "下載 PDF";
    pdfDlBtn.title = label;
    pdfDlBtn.setAttribute("aria-label", label);
  };

  window.addEventListener("message", (ev) => {
    if (ev.origin !== location.origin || !ev.data || typeof ev.data !== "object")
      return;
    if (ev.data.type === "NTUT_CATALOG_TOOLBAR_STATE") {
      applyToolbarState(ev.data);
    } else if (ev.data.type === "NTUT_PDF_DOWNLOAD_STATE") {
      applyPdfDownloadState(ev.data);
    }
  });

  sendAction("sync");
  try {
    window.top.postMessage({ type: "NTUT_PDF_DOWNLOAD_SYNC" }, location.origin);
  } catch {
    /* ignore */
  }
}

export function setupCatalogToolbar() {
  if (LEGACY_BYPASS) return;
  if (PATH.includes("manifest.php")) {
    initManifestToolbarBridge();
  } else if (PATH.includes("mooc_header.php")) {
    initHeaderCourseinfoButtons();
  }
}
