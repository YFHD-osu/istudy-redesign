import { uw } from "../core/constants.js";
import { onDomReady } from "../core/dom.js";
import { getPrefs } from "../core/prefs.js";

// MODULE 2: Online Heartbeat (/online/online.php) - Background Throttling
export function initOnlineHeartbeat() {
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
}
