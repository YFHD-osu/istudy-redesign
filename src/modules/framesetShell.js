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
    if (fsStudent.parentElement === document.documentElement) return;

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
  onDomReady(() => {
    reorganizeFramesetLayout();
    syncFramesetTheme();
    patchRefresh();
    fitSysbarHeight();
    const sSysbar = document.getElementById("s_sysbar");
    if (sSysbar) {
      sSysbar.addEventListener("load", () => fitSysbarHeight());
    }
    const fsStudent = document.getElementById("envStudent");
    if (fsStudent) {
      // 永久保留頂部 header，避免站內腳本將 envStudent rows 設為 "0,*" 後無法展開側欄
      new MutationObserver(() => {
        if (fsStudent.getAttribute("rows") === "0,*") {
          fitSysbarHeight();
        }
      }).observe(fsStudent, { attributes: true, attributeFilter: ["rows"] });
    }
  });
  setupParentFrameVeil();
  window.addEventListener("storage", (e) => {
    if (e.key === PREFS_KEY) syncFramesetTheme();
  });

  let zenActive = false;
  let savedFrameset = null;
  let lastNodeTitle = "";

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
      if (!nodeTitle) {
        const input = doc.querySelector(
          "#fetchResourceForm input[name='prev_node_title']",
        );
        if (input && input.value) {
          nodeTitle = String(input.value).replace(/"/g, "").trim();
        }
      }
      if (!nodeTitle && doc.location?.pathname?.includes("pathtree.php")) {
        const active = doc.querySelector(
          "a.selected, .selected > a, .active > a, [aria-selected='true'], a.on",
        );
        if (active && active.textContent) {
          nodeTitle = active.textContent.trim();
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
