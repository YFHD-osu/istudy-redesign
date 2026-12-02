import { LEGACY_BYPASS } from "./constants.js";
import { injectStyle, isRichTextEditorDoc, onDomReady } from "./dom.js";
import { getPrefs } from "./prefs.js";

const ALLOWED_ORIGINS = new Set([
  location.origin,
  "https://istudy.ntut.edu.tw",
  "https://istream.ntut.edu.tw",
]);

// 防止頁面與未載入框架在首幀繪製前閃白（@run-at document-start 即時生效）
export function applyRootPaintShield({ hideLegacyPdf = false } = {}) {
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
      html, body:not(.cke_editable):not(#tinymce), frameset, frame, iframe {
        background-color: ${bg} !important;
        color-scheme: ${isDark ? "dark" : "light"};
      }
      frameset { border-color: ${border} !important; }
      ${hideLegacyPdf ? "#outerContainer { visibility: hidden !important; }" : ""}
    `,
  );
}

// 父層框架過場遮罩：在子 frame / iframe 換頁卸載至新頁繪製底色之間避免露出白底
export function setupParentFrameVeil() {
  if (LEGACY_BYPASS) return;
  const timers = new WeakMap();

  const syncFrameBg = (el) => {
    if (!el) return;
    const isDark = getPrefs().theme === "dark";
    el.style.backgroundColor = isDark ? "#09090b" : "#ffffff";
  };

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
    if (!el || LEGACY_BYPASS) return;
    syncFrameBg(el);
    if (getPrefs().theme !== "dark") return;
    el.style.visibility = "hidden";
    const old = timers.get(el);
    if (old) clearTimeout(old);
    timers.set(
      el,
      setTimeout(() => revealFrame(el), 1200),
    );
  };

  const bindChildUnload = (el) => {
    syncFrameBg(el);
    try {
      const cw = el.contentWindow;
      if (cw && cw.location && cw.location.origin === location.origin) {
        if (!cw.__ntutVeilBound) {
          cw.__ntutVeilBound = true;
          cw.addEventListener("pagehide", () => veilFrame(el), { once: true });
        }
      }
    } catch {
      /* ignore cross-origin */
    }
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
        bindChildUnload(target);
      }
    },
    true,
  );

  window.addEventListener("message", (ev) => {
    if (
      !ALLOWED_ORIGINS.has(ev.origin) ||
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
    if (!frameEl && ev.data.type === "NTUT_FRAME_REVEAL") {
      // 跨網域子框架無法讀取 ev.source.frameElement 時，解除所有隱藏中的 frame
      document.querySelectorAll("frame, iframe").forEach(revealFrame);
      return;
    }
    if (!frameEl) return;
    if (ev.data.type === "NTUT_FRAME_VEIL") veilFrame(frameEl);
    else if (ev.data.type === "NTUT_FRAME_REVEAL") revealFrame(frameEl);
  });

  onDomReady(() => {
    document.querySelectorAll("frame, iframe").forEach(bindChildUnload);
  });
}

// 子框架換頁時通知父層暫隱，待 DOMContentLoaded 套用底色後再顯示
export function setupChildFrameVeil() {
  if (LEGACY_BYPASS) return;
  let frameEl = null;
  let isCrossOriginParent = false;
  try {
    frameEl = window.frameElement;
  } catch {
    isCrossOriginParent = window.parent !== window;
  }
  if (!frameEl && !isCrossOriginParent) return;

  const targetOrigin =
    location.origin === "https://istream.ntut.edu.tw"
      ? "https://istudy.ntut.edu.tw"
      : location.origin;

  const revealSelf = () => {
    requestAnimationFrame(() => {
      if (frameEl) {
        try {
          if (frameEl.style.visibility === "hidden")
            frameEl.style.visibility = "";
        } catch {
          /* ignore */
        }
      }
      try {
        window.parent.postMessage({ type: "NTUT_FRAME_REVEAL" }, targetOrigin);
      } catch {
        /* ignore */
      }
    });
  };

  window.addEventListener("pagehide", () => {
    if (getPrefs().theme !== "dark" || LEGACY_BYPASS) return;
    if (frameEl) {
      try {
        frameEl.style.visibility = "hidden";
      } catch {
        /* ignore */
      }
    }
    try {
      window.parent.postMessage({ type: "NTUT_FRAME_VEIL" }, targetOrigin);
    } catch {
      /* ignore */
    }
  });

  onDomReady(revealSelf);
}
