import { DEFAULT_PREFS, PREFS_KEY } from "./constants.js";

export function getPrefs() {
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

export function setPrefs(patch) {
  const next = { ...getPrefs(), ...patch };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota errors */
  }
  return next;
}

export function broadcastPrefsUpdated() {
  try {
    if (window.top) {
      window.top.postMessage({ type: "NTUT_PREFS_UPDATED" }, location.origin);
    }
  } catch {
    /* ignore */
  }
}

export function onPrefsChange(callback) {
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
