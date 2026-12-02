const DB_NAME = "ntut_istudy_video_db";
const DB_VERSION = 1;
const STORE_NAME = "watch_progress";
const FALLBACK_PREFIX = "ntut_vp_prog_";

let dbPromise = null;

function openVideoDb() {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "videoKey" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function readFallback(videoKey) {
  try {
    const raw = localStorage.getItem(FALLBACK_PREFIX + videoKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeFallback(record) {
  try {
    if (!record) return;
    localStorage.setItem(FALLBACK_PREFIX + record.videoKey, JSON.stringify(record));
  } catch {
    /* ignore quota errors */
  }
}

function removeFallback(videoKey) {
  try {
    localStorage.removeItem(FALLBACK_PREFIX + videoKey);
  } catch {
    /* ignore */
  }
}

export async function getWatchProgress(videoKey) {
  if (!videoKey) return null;
  const db = await openVideoDb();
  if (!db) return readFallback(videoKey);

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(videoKey);
      req.onsuccess = () => resolve(req.result || readFallback(videoKey));
      req.onerror = () => resolve(readFallback(videoKey));
    } catch {
      resolve(readFallback(videoKey));
    }
  });
}

export async function saveWatchProgress(videoKey, currentTime, duration) {
  if (!videoKey || !Number.isFinite(currentTime)) return;

  // 若影片已接近結尾（最後 5 秒內），清除進度以免下次載入仍詢問跳轉
  if (Number.isFinite(duration) && duration > 0 && currentTime >= duration - 5) {
    await clearWatchProgress(videoKey);
    return;
  }

  if (currentTime < 3) return;

  const record = {
    videoKey,
    currentTime: Math.floor(currentTime),
    duration: Number.isFinite(duration) ? Math.floor(duration) : 0,
    updatedAt: Date.now(),
  };

  writeFallback(record);

  const db = await openVideoDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function clearWatchProgress(videoKey) {
  if (!videoKey) return;
  removeFallback(videoKey);

  const db = await openVideoDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(videoKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
