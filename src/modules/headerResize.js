import { PATH } from "../core/constants.js";

export function setupHeaderResizeBridge() {
  if (!PATH.includes("mooc_header.php")) return;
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
