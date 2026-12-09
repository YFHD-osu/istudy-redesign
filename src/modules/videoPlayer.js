import { LEGACY_BYPASS, PATH } from "../core/constants.js";
import { injectStyle, onDomReady } from "../core/dom.js";
import { getCurrentSemesterCode } from "../core/semester.js";
import { applyRootPaintShield, setupChildFrameVeil } from "../core/veil.js";
import { getWatchProgress, saveWatchProgress } from "../core/videoDb.js";
import videoPlayerCss from "../styles/videoPlayer.css?raw";

const ICON_PLAY =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
const ICON_PAUSE =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/></svg>';
const ICON_VOL_HIGH =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/></svg>';
const ICON_VOL_LOW =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/></svg>';
const ICON_VOL_MUTE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>';
const ICON_SPEED =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>';
const ICON_DOWNLOAD =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>';
const ICON_CHECK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const ICON_LAYOUT =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 3v18"/></svg>';
const ICON_FULLSCREEN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
const ICON_EXIT_FULLSCREEN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>';
const ICON_CLOSE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const LAYOUT_OPTIONS = [
  { id: "split", label: "雙螢幕分割" },
  { id: "ch1", label: "單獨看教師畫面" },
  { id: "ch2", label: "單獨看電腦畫面" },
  { id: "pip", label: "子母畫面 (PiP)" },
];

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0s";
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }
  if (m > 0) {
    return `${m}:${String(r).padStart(2, "0")}`;
  }
  return `${r}s`;
}

function getVideoSrc(videoEl) {
  if (!videoEl) return "";
  const raw =
    videoEl.currentSrc ||
    videoEl.getAttribute("src") ||
    videoEl.querySelector("source")?.getAttribute("src") ||
    "";
  if (!raw) return "";
  try {
    return new URL(raw, location.href).href;
  } catch {
    return raw;
  }
}

function getVideoKey(ch1, ch2) {
  const src = getVideoSrc(ch1) || getVideoSrc(ch2);
  if (src) {
    try {
      const u = new URL(src, location.href);
      if (u.pathname && u.pathname !== "/") {
        return u.pathname;
      }
    } catch {
      /* ignore */
    }
  }
  return `${location.pathname}${location.search}`;
}

function sanitizeFilenamePart(str) {
  return String(str || "")
    .replace(/[\\/:*?"<>|\r\n]+/g, "_")
    .replace(/\s+/g, " ")
    .trim();
}

function stripNativeControls(videoEl) {
  if (!videoEl) return;
  const enforce = () => {
    if (videoEl.hasAttribute("controls")) {
      videoEl.removeAttribute("controls");
    }
    if (videoEl.controls) {
      videoEl.controls = false;
    }
  };
  enforce();
  new MutationObserver(enforce).observe(videoEl, {
    attributes: true,
    attributeFilter: ["controls"],
  });
}

function fallbackDownload(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function triggerVideoDownload(url, filename) {
  if (!url) return;
  if (typeof GM_download === "function") {
    try {
      GM_download({
        url,
        name: filename,
        saveAs: true,
        onerror: () => fallbackDownload(url, filename),
      });
      return;
    } catch {
      /* fallback below */
    }
  }
  fallbackDownload(url, filename);
}

export function initVideoPlayer() {
  if (LEGACY_BYPASS) return;
  const isIstream = location.hostname === "istream.ntut.edu.tw";

  if (isIstream) {
    applyRootPaintShield();
    setupChildFrameVeil();
    injectStyle("ntut-video-player-css", videoPlayerCss);
  }

  let mounted = false;

  const tryMount = () => {
    if (mounted) return true;
    let player = document.getElementById("videoplayer");
    let ch1 = document.getElementById("channel1");
    let ch2 = document.getElementById("channel2");

    if (!player || (!ch1 && !ch2)) {
      const videos = Array.from(document.querySelectorAll("video"));
      if (videos.length === 0) return false;
      if (!isIstream && videos.length === 1 && videos[0].closest(".cke_editable, #tinymce")) {
        return false;
      }
      ch1 = ch1 || videos[0] || null;
      ch2 = ch2 || videos[1] || null;
      if (!player) {
        player = document.createElement("div");
        player.id = "videoplayer";
        const parent = ch1.parentElement || document.body;
        if (!parent) return false;
        parent.insertBefore(player, ch1);
      }
    }

    mounted = true;
    injectStyle("ntut-video-player-css", videoPlayerCss);
    if (isIstream && window.top && window.top !== window) {
      try {
        window.top.postMessage(
          { type: "NTUT_MAIN_LOADING_DONE" },
          "https://istudy.ntut.edu.tw",
        );
      } catch {
        /* ignore */
      }
    }

    const legacyCtrl = document.getElementById("video_controller");
    if (legacyCtrl) legacyCtrl.remove();

    stripNativeControls(ch1);
    stripNativeControls(ch2);

    const stage = document.createElement("div");
    stage.className = "ntut-vp-stage";
    stage.dataset.layout = "split";
    stage.style.setProperty("--vp-split-left", "50%");

    const divider = document.createElement("div");
    divider.className = "ntut-vp-divider";
    divider.id = "ntut-vp-divider";
    divider.title = "拖曳調整左右畫面比例";

    if (ch1) {
      ch1.classList.add("ntut-vp-video");
      stage.appendChild(ch1);
    }
    if (ch1 && ch2) {
      stage.appendChild(divider);
    }
    if (ch2) {
      ch2.classList.add("ntut-vp-video");
      stage.appendChild(ch2);
    }

    const pipChrome = document.createElement("div");
    pipChrome.className = "ntut-vp-pip-chrome";
    pipChrome.id = "ntut-vp-pip-chrome";
    pipChrome.innerHTML = `
      <div class="ntut-vp-pip-handle" data-corner="nw" title="拖曳調整大小"></div>
      <div class="ntut-vp-pip-handle" data-corner="ne" title="拖曳調整大小"></div>
      <div class="ntut-vp-pip-handle" data-corner="sw" title="拖曳調整大小"></div>
      <div class="ntut-vp-pip-handle" data-corner="se" title="拖曳調整大小"></div>
    `;
    stage.appendChild(pipChrome);

    player.prepend(stage);

    // 載入中轉圈動畫覆蓋層
    const spinnerOverlay = document.createElement("div");
    spinnerOverlay.className = "ntut-vp-spinner-overlay";
    spinnerOverlay.id = "ntut-vp-spinner";
    spinnerOverlay.innerHTML = '<div class="ntut-vp-spinner" aria-label="影片載入中"></div>';
    player.appendChild(spinnerOverlay);

    let v1Alive = Boolean(ch1);
    let v2Alive = Boolean(ch2);

    const getPrimary = () => {
      if (v1Alive && ch1) return ch1;
      if (v2Alive && ch2) return ch2;
      return ch1 || ch2;
    };

    const getActiveVideos = () => {
      const list = [];
      if (v1Alive && ch1) list.push(ch1);
      if (v2Alive && ch2) list.push(ch2);
      return list;
    };

    const syncMuteState = () => {
      if (v1Alive && ch1 && v2Alive && ch2) {
        ch2.muted = true; // 防止雙軌回音
      }
    };
    syncMuteState();

    // 控制列從左至右：暫停/繼續 -> 播放進度條 (Expanded) -> 時間 -> 聲音 -> 速度 -> 下載
    const ctrl = document.createElement("div");
    ctrl.id = "ntut-vc";
    ctrl.innerHTML = `
      <button type="button" class="ntut-vp-btn" id="ntut-vp-play" title="播放 / 暫停 (Space)" aria-label="播放 / 暫停">${ICON_PLAY}</button>
      <div class="ntut-vp-progress-wrap" id="ntut-vp-progress" role="slider" aria-label="播放進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="ntut-vp-track">
          <div class="ntut-vp-buffered" id="ntut-vp-buf"></div>
          <div class="ntut-vp-played" id="ntut-vp-played"></div>
        </div>
        <div class="ntut-vp-thumb" id="ntut-vp-thumb"></div>
        <div class="ntut-vp-tooltip" id="ntut-vp-tip">0s</div>
      </div>
      <button type="button" class="ntut-vp-time-btn" id="ntut-vp-time-btn" title="點擊切換目前時間 / 剩餘時間">
        <strong id="ntut-vp-cur">0s</strong><span>/</span><span id="ntut-vp-dur">0s</span>
      </button>
      <div class="ntut-vp-vol-wrap" id="ntut-vp-vol-wrap">
        <button type="button" class="ntut-vp-btn" id="ntut-vp-vol-btn" title="音量（滾輪調整 / 點擊展開）" aria-label="音量">${ICON_VOL_HIGH}</button>
        <div class="ntut-vp-vol-panel">
          <input type="range" class="ntut-vp-vol-slider" id="ntut-vp-vol" min="0" max="1" step="0.02" value="1" aria-label="音量大小" />
        </div>
      </div>
      <div class="ntut-vp-menu-anchor" id="ntut-vp-speed-wrap">
        <button type="button" class="ntut-vp-btn ntut-vp-speed-btn" id="ntut-vp-speed-btn" aria-haspopup="menu" aria-expanded="false" title="播放速度">${ICON_SPEED}</button>
        <div class="ntut-vp-popover" id="ntut-vp-speed-menu" role="menu" aria-label="播放速度"></div>
      </div>
      <div class="ntut-vp-menu-anchor" id="ntut-vp-layout-wrap">
        <button type="button" class="ntut-vp-btn" id="ntut-vp-layout-btn" aria-haspopup="menu" aria-expanded="false" title="畫面模式切換" aria-label="畫面模式切換">${ICON_LAYOUT}</button>
        <div class="ntut-vp-popover" id="ntut-vp-layout-menu" role="menu" aria-label="畫面模式"></div>
      </div>
      <div class="ntut-vp-menu-anchor" id="ntut-vp-dl-wrap">
        <button type="button" class="ntut-vp-btn" id="ntut-vp-dl-btn" aria-haspopup="dialog" aria-expanded="false" title="下載影片" aria-label="下載影片">${ICON_DOWNLOAD}</button>
        <div class="ntut-vp-popover ntut-vp-dl-popover" id="ntut-vp-dl-menu" role="dialog" aria-label="下載影片"></div>
      </div>
      <button type="button" class="ntut-vp-btn" id="ntut-vp-fs-btn" title="全螢幕 (F)" aria-label="全螢幕">${ICON_FULLSCREEN}</button>
    `;
    player.appendChild(ctrl);

    const playBtn = document.getElementById("ntut-vp-play");
    const progressEl = document.getElementById("ntut-vp-progress");
    const bufEl = document.getElementById("ntut-vp-buf");
    const playedEl = document.getElementById("ntut-vp-played");
    const thumbEl = document.getElementById("ntut-vp-thumb");
    const tipEl = document.getElementById("ntut-vp-tip");
    const timeBtn = document.getElementById("ntut-vp-time-btn");
    const curEl = document.getElementById("ntut-vp-cur");
    const durEl = document.getElementById("ntut-vp-dur");
    const volWrap = document.getElementById("ntut-vp-vol-wrap");
    const volBtn = document.getElementById("ntut-vp-vol-btn");
    const volSlider = document.getElementById("ntut-vp-vol");
    const speedWrap = document.getElementById("ntut-vp-speed-wrap");
    const speedBtn = document.getElementById("ntut-vp-speed-btn");
    const speedMenu = document.getElementById("ntut-vp-speed-menu");
    const layoutWrap = document.getElementById("ntut-vp-layout-wrap");
    const layoutBtn = document.getElementById("ntut-vp-layout-btn");
    const layoutMenu = document.getElementById("ntut-vp-layout-menu");
    const dlWrap = document.getElementById("ntut-vp-dl-wrap");
    const dlBtn = document.getElementById("ntut-vp-dl-btn");
    const dlMenu = document.getElementById("ntut-vp-dl-menu");
    const fsBtn = document.getElementById("ntut-vp-fs-btn");

    let lastVolume = 1;
    let showRemaining = false;
    let currentRate = 1;
    let currentLayout = v1Alive && v2Alive ? "split" : v1Alive ? "ch1" : "ch2";
    let pipMain = "ch1";
    let pipState = { x: null, y: null, w: 260 };
    let suppressNextStageClick = false;
    let idleTimer = null;
    let lastSavedAt = 0;
    let resumeChecked = false;
    let resumeToastEl = null;

    const getPipVideo = () => {
      if (currentLayout !== "pip") return null;
      return pipMain === "ch1" ? ch2 : ch1;
    };

    const getPipAspect = () => {
      const v = getPipVideo();
      if (v && v.videoWidth > 0 && v.videoHeight > 0) {
        return v.videoWidth / v.videoHeight;
      }
      return 16 / 9;
    };

    const syncPipGeometry = () => {
      if (currentLayout !== "pip") return;
      const stageRect = stage.getBoundingClientRect();
      const sw = Math.max(stageRect.width, 320);
      const sh = Math.max(stageRect.height, 200);
      const aspect = getPipAspect();

      const minW = 140;
      const maxW = Math.max(minW, Math.min(sw * 0.75, sh * 0.75 * aspect));
      const w = Math.max(minW, Math.min(maxW, pipState.w || Math.min(340, Math.max(180, sw * 0.24))));
      const h = w / aspect;

      let x = pipState.x;
      let y = pipState.y;
      if (x === null || y === null) {
        x = sw - w - 16;
        y = sh - h - 72;
      }
      x = Math.max(0, Math.min(sw - w, x));
      y = Math.max(0, Math.min(sh - h, y));

      pipState = { x, y, w };
      stage.style.setProperty("--vp-pip-x", `${Math.round(x)}px`);
      stage.style.setProperty("--vp-pip-y", `${Math.round(y)}px`);
      stage.style.setProperty("--vp-pip-w", `${Math.round(w)}px`);
      stage.style.setProperty("--vp-pip-h", `${Math.round(h)}px`);
    };

    const applyPipClasses = () => {
      if (ch1) {
        ch1.classList.toggle("ntut-vp-main", currentLayout === "pip" && pipMain === "ch1");
        ch1.classList.toggle("ntut-vp-pip", currentLayout === "pip" && pipMain !== "ch1");
      }
      if (ch2) {
        ch2.classList.toggle("ntut-vp-main", currentLayout === "pip" && pipMain === "ch2");
        ch2.classList.toggle("ntut-vp-pip", currentLayout === "pip" && pipMain !== "ch2");
      }
      syncPipGeometry();
    };

    const setLayout = (layout) => {
      if ((layout === "split" || layout === "pip") && !(v1Alive && v2Alive)) {
        layout = v1Alive ? "ch1" : "ch2";
      }
      if (layout === "ch1" && !v1Alive && v2Alive) layout = "ch2";
      if (layout === "ch2" && !v2Alive && v1Alive) layout = "ch1";
      currentLayout = layout;
      stage.dataset.layout = layout;
      applyPipClasses();
    };

    setLayout(currentLayout);

    const videoMeta = {
      semester: getCurrentSemesterCode(),
      courseName: "",
      nodeTitle: "",
    };

    const queryParentMetadata = () => {
      try {
        if (window.top && window.top !== window) {
          window.top.postMessage({ type: "NTUT_VIDEO_META_QUERY" }, "*");
        }
      } catch {
        /* ignore */
      }
    };

    window.addEventListener("message", (ev) => {
      if (!ev.data || typeof ev.data !== "object") return;
      if (ev.data.type === "NTUT_VIDEO_META") {
        if (typeof ev.data.semester === "string" && ev.data.semester.trim()) {
          videoMeta.semester = ev.data.semester.trim();
        }
        if (typeof ev.data.courseName === "string") {
          videoMeta.courseName = ev.data.courseName.trim();
        }
        if (typeof ev.data.nodeTitle === "string") {
          videoMeta.nodeTitle = ev.data.nodeTitle.trim();
        }
        if (dlMenu.classList.contains("open")) {
          renderDownloadMenu();
        }
      }
    });

    queryParentMetadata();

    const buildFilename = (roleLabel) => {
      const sem = sanitizeFilenamePart(videoMeta.semester) || getCurrentSemesterCode();
      const course = sanitizeFilenamePart(videoMeta.courseName) || "課程";
      const node =
        sanitizeFilenamePart(videoMeta.nodeTitle) ||
        sanitizeFilenamePart(document.title) ||
        "錄影";
      return `${sem}_${course}_${node}_${roleLabel}.mp4`;
    };

    const closeAllPopovers = () => {
      speedMenu.classList.remove("open");
      speedBtn.setAttribute("aria-expanded", "false");
      layoutMenu.classList.remove("open");
      layoutBtn.setAttribute("aria-expanded", "false");
      dlMenu.classList.remove("open");
      dlBtn.setAttribute("aria-expanded", "false");
    };

    const hasOpenOverlay = () =>
      speedMenu.classList.contains("open") ||
      layoutMenu.classList.contains("open") ||
      dlMenu.classList.contains("open");

    const resetIdleTimer = () => {
      player.classList.remove("ntut-vp-idle");
      if (idleTimer) clearTimeout(idleTimer);
      const primary = getPrimary();
      if (primary && !primary.paused && !hasOpenOverlay()) {
        idleTimer = setTimeout(() => {
          if (
            !ctrl.matches(":hover") &&
            !progressEl.classList.contains("dragging") &&
            !hasOpenOverlay()
          ) {
            player.classList.add("ntut-vp-idle");
          }
        }, 2500);
      }
    };

    const updateChannelAvailability = () => {
      if (!v1Alive && v2Alive) setLayout("ch2");
      else if (v1Alive && !v2Alive) setLayout("ch1");
      syncMuteState();
    };

    ch1?.querySelector("source:last-child")?.addEventListener("error", () => {
      v1Alive = false;
      updateChannelAvailability();
    });
    ch2?.querySelector("source:last-child")?.addEventListener("error", () => {
      v2Alive = false;
      updateChannelAvailability();
    });

    const togglePlay = () => {
      const primary = getPrimary();
      if (!primary) return;
      const shouldPlay = primary.paused;
      for (const v of getActiveVideos()) {
        if (shouldPlay) v.play().catch(() => {});
        else v.pause();
      }
    };

    const seekTo = (targetSec) => {
      const primary = getPrimary();
      if (!primary || !Number.isFinite(primary.duration)) return;
      const clamped = Math.max(0, Math.min(primary.duration, targetSec));
      for (const v of getActiveVideos()) {
        v.currentTime = clamped;
      }
      updateTimeUi();
    };

    const getVolumeIcon = (vol, muted) => {
      if (muted || vol === 0) return ICON_VOL_MUTE;
      if (vol < 0.5) return ICON_VOL_LOW;
      return ICON_VOL_HIGH;
    };

    const setVolume = (val) => {
      const vol = Math.max(0, Math.min(1, Number(val)));
      const primary = getPrimary();
      if (primary) {
        primary.volume = vol;
        primary.muted = vol === 0;
      }
      if (vol > 0) lastVolume = vol;
      volSlider.value = String(vol);
      volBtn.innerHTML = getVolumeIcon(vol, vol === 0);
    };

    const updateTimeUi = () => {
      const primary = getPrimary();
      if (!primary) return;
      const cur = primary.currentTime || 0;
      const dur = primary.duration || 0;
      const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
      playedEl.style.width = `${pct}%`;
      thumbEl.style.left = `${pct}%`;
      progressEl.setAttribute("aria-valuenow", String(Math.round(pct)));

      if (showRemaining && dur > 0) {
        curEl.textContent = `-${formatTime(Math.max(0, dur - cur))}`;
      } else {
        curEl.textContent = formatTime(cur);
      }
      durEl.textContent = formatTime(dur);

      if (dur > 0 && primary.buffered && primary.buffered.length > 0) {
        const end = primary.buffered.end(primary.buffered.length - 1);
        bufEl.style.width = `${Math.min(100, (end / dur) * 100)}%`;
      }
      playBtn.innerHTML = primary.paused ? ICON_PLAY : ICON_PAUSE;
    };

    const dismissResumeToast = () => {
      if (resumeToastEl) {
        resumeToastEl.remove();
        resumeToastEl = null;
      }
    };

    const showResumeToast = (savedTime) => {
      dismissResumeToast();
      const toast = document.createElement("div");
      toast.className = "ntut-vp-resume-toast";
      toast.id = "ntut-vp-resume-toast";
      toast.setAttribute("role", "status");

      const text = document.createElement("div");
      text.className = "ntut-vp-resume-text";
      text.innerHTML = `上次觀看到 <strong>${formatTime(savedTime)}</strong>，是否跳到上次進度？`;

      const actions = document.createElement("div");
      actions.className = "ntut-vp-resume-actions";

      const jumpBtn = document.createElement("button");
      jumpBtn.type = "button";
      jumpBtn.className = "ntut-vp-ui-btn ntut-vp-ui-btn-primary";
      jumpBtn.textContent = "跳到上次進度";
      jumpBtn.addEventListener("click", () => {
        seekTo(savedTime);
        dismissResumeToast();
      });

      const dismissBtn = document.createElement("button");
      dismissBtn.type = "button";
      dismissBtn.className = "ntut-vp-ui-btn ntut-vp-ui-btn-ghost";
      dismissBtn.textContent = "從頭觀看";
      dismissBtn.addEventListener("click", dismissResumeToast);

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "ntut-vp-toast-close";
      closeBtn.title = "關閉提示";
      closeBtn.setAttribute("aria-label", "關閉提示");
      closeBtn.innerHTML = ICON_CLOSE;
      closeBtn.addEventListener("click", dismissResumeToast);

      actions.append(jumpBtn, dismissBtn, closeBtn);
      toast.append(text, actions);
      player.appendChild(toast);
      resumeToastEl = toast;

      setTimeout(() => {
        if (toast.isConnected) dismissResumeToast();
      }, 15000);
    };

    const persistProgress = (force = false) => {
      const primary = getPrimary();
      if (!primary) return;
      const now = Date.now();
      if (!force && now - lastSavedAt < 3000) return;
      lastSavedAt = now;
      const key = getVideoKey(ch1, ch2);
      saveWatchProgress(key, primary.currentTime, primary.duration);
    };

    const checkSavedProgress = async () => {
      if (resumeChecked) return;
      resumeChecked = true;
      const primary = getPrimary();
      if (!primary) return;
      const key = getVideoKey(ch1, ch2);
      const saved = await getWatchProgress(key);
      if (
        saved &&
        Number.isFinite(saved.currentTime) &&
        saved.currentTime >= 3 &&
        (!Number.isFinite(primary.duration) ||
          primary.duration <= 0 ||
          saved.currentTime < primary.duration - 5)
      ) {
        showResumeToast(saved.currentTime);
      }
    };

    const setSpinnerVisible = (visible) => {
      spinnerOverlay.classList.toggle("visible", Boolean(visible));
    };

    const bindPrimaryEvents = (primary) => {
      if (primary.readyState < 3 && (primary.currentSrc || primary.querySelector("source"))) {
        setSpinnerVisible(true);
      }
      primary.addEventListener("loadstart", () => setSpinnerVisible(true));
      primary.addEventListener("waiting", () => setSpinnerVisible(true));
      primary.addEventListener("seeking", () => {
        if (primary.readyState < 3) setSpinnerVisible(true);
      });
      primary.addEventListener("canplay", () => setSpinnerVisible(false));
      primary.addEventListener("canplaythrough", () => setSpinnerVisible(false));
      primary.addEventListener("playing", () => setSpinnerVisible(false));
      primary.addEventListener("error", () => setSpinnerVisible(false));

      primary.addEventListener("play", () => {
        updateTimeUi();
        resetIdleTimer();
      });
      primary.addEventListener("pause", () => {
        updateTimeUi();
        persistProgress(true);
        player.classList.remove("ntut-vp-idle");
      });
      primary.addEventListener("seeked", () => {
        setSpinnerVisible(false);
        persistProgress(true);
      });
      primary.addEventListener("loadedmetadata", () => {
        updateTimeUi();
        checkSavedProgress();
      });
      primary.addEventListener("progress", updateTimeUi);
      primary.addEventListener("timeupdate", () => {
        if (!primary.paused && primary.readyState >= 3) {
          setSpinnerVisible(false);
        }
        updateTimeUi();
        persistProgress(false);
        if (v1Alive && v2Alive && ch1 && ch2) {
          if (Math.abs(ch2.currentTime - ch1.currentTime) > 0.35) {
            ch2.currentTime = ch1.currentTime;
          }
        }
      });
      if (primary.readyState >= 1) {
        checkSavedProgress();
      }
    };

    if (ch1) bindPrimaryEvents(ch1);
    else if (ch2) bindPrimaryEvents(ch2);

    window.addEventListener("pagehide", () => persistProgress(true));
    window.addEventListener("beforeunload", () => persistProgress(true));

    // 雙螢幕垂直分隔線拖曳調整左右寬度
    let dividerDragging = false;
    divider.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dividerDragging = true;
      divider.classList.add("dragging");
      divider.setPointerCapture(e.pointerId);
    });
    divider.addEventListener("pointermove", (e) => {
      if (!dividerDragging) return;
      const rect = stage.getBoundingClientRect();
      const pct = Math.max(
        15,
        Math.min(85, ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100),
      );
      stage.style.setProperty("--vp-split-left", `${pct.toFixed(2)}%`);
    });
    const stopDividerDrag = (e) => {
      if (!dividerDragging) return;
      e.stopPropagation();
      dividerDragging = false;
      divider.classList.remove("dragging");
    };
    divider.addEventListener("pointerup", stopDividerDrag);
    divider.addEventListener("pointercancel", stopDividerDrag);
    divider.addEventListener("click", (e) => e.stopPropagation());

    // PiP 小視窗拖曳移動與四角等比例縮放
    let pipDragState = null;
    let pipResizeState = null;

    const onPipVideoPointerDown = (e) => {
      if (currentLayout !== "pip" || e.button !== 0) return;
      const target = e.currentTarget;
      if (!target.classList.contains("ntut-vp-pip")) return;
      e.preventDefault();
      e.stopPropagation();
      suppressNextStageClick = true;
      pipDragState = {
        el: target,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startX: pipState.x ?? 0,
        startY: pipState.y ?? 0,
        moved: false,
      };
      target.setPointerCapture(e.pointerId);
    };

    const onPipVideoPointerMove = (e) => {
      if (!pipDragState || e.pointerId !== pipDragState.pointerId) return;
      const dx = e.clientX - pipDragState.startClientX;
      const dy = e.clientY - pipDragState.startClientY;
      if (!pipDragState.moved && Math.hypot(dx, dy) > 4) {
        pipDragState.moved = true;
        pipDragState.el.classList.add("dragging");
      }
      if (!pipDragState.moved) return;
      pipState.x = pipDragState.startX + dx;
      pipState.y = pipDragState.startY + dy;
      syncPipGeometry();
    };

    const onPipVideoPointerUp = (e) => {
      if (!pipDragState || e.pointerId !== pipDragState.pointerId) return;
      e.stopPropagation();
      const { el, moved } = pipDragState;
      el.classList.remove("dragging");
      pipDragState = null;
      if (!moved) {
        pipMain = pipMain === "ch1" ? "ch2" : "ch1";
        applyPipClasses();
      }
      setTimeout(() => {
        suppressNextStageClick = false;
      }, 0);
    };

    for (const v of [ch1, ch2]) {
      if (!v) continue;
      v.addEventListener("pointerdown", onPipVideoPointerDown);
      v.addEventListener("pointermove", onPipVideoPointerMove);
      v.addEventListener("pointerup", onPipVideoPointerUp);
      v.addEventListener("pointercancel", onPipVideoPointerUp);
      v.addEventListener("loadedmetadata", syncPipGeometry);
    }

    pipChrome.querySelectorAll(".ntut-vp-pip-handle").forEach((handle) => {
      handle.addEventListener("pointerdown", (e) => {
        if (currentLayout !== "pip" || e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        suppressNextStageClick = true;
        const aspect = getPipAspect();
        const curW = pipState.w;
        const curH = curW / aspect;
        pipResizeState = {
          corner: handle.dataset.corner,
          pointerId: e.pointerId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startX: pipState.x,
          startY: pipState.y,
          startW: curW,
          startH: curH,
          aspect,
        };
        pipChrome.classList.add("resizing");
        handle.setPointerCapture(e.pointerId);
      });

      handle.addEventListener("pointermove", (e) => {
        if (!pipResizeState || e.pointerId !== pipResizeState.pointerId) return;
        const {
          corner,
          startClientX,
          startClientY,
          startX,
          startY,
          startW,
          startH,
          aspect,
        } = pipResizeState;
        const stageRect = stage.getBoundingClientRect();
        const sw = Math.max(stageRect.width, 320);
        const sh = Math.max(stageRect.height, 200);

        const dx = e.clientX - startClientX;
        const dy = e.clientY - startClientY;
        const deltaFromX = corner.includes("e") ? dx : -dx;
        const deltaFromY = corner.includes("s") ? dy * aspect : -dy * aspect;
        const deltaW =
          Math.abs(deltaFromX) >= Math.abs(deltaFromY) ? deltaFromX : deltaFromY;

        const minW = 140;
        let maxW = Math.min(sw * 0.75, sh * 0.75 * aspect);
        if (corner.includes("w")) {
          maxW = Math.min(maxW, startX + startW);
        } else {
          maxW = Math.min(maxW, sw - startX);
        }
        if (corner.includes("n")) {
          maxW = Math.min(maxW, (startY + startH) * aspect);
        } else {
          maxW = Math.min(maxW, (sh - startY) * aspect);
        }
        maxW = Math.max(minW, maxW);

        const newW = Math.max(minW, Math.min(maxW, startW + deltaW));
        const newH = newW / aspect;
        const newX = corner.includes("w") ? startX + startW - newW : startX;
        const newY = corner.includes("n") ? startY + startH - newH : startY;

        pipState = { x: newX, y: newY, w: newW };
        syncPipGeometry();
      });

      const stopResize = (e) => {
        if (!pipResizeState || e.pointerId !== pipResizeState.pointerId) return;
        e.stopPropagation();
        pipResizeState = null;
        pipChrome.classList.remove("resizing");
        setTimeout(() => {
          suppressNextStageClick = false;
        }, 0);
      };
      handle.addEventListener("pointerup", stopResize);
      handle.addEventListener("pointercancel", stopResize);
      handle.addEventListener("click", (e) => e.stopPropagation());
    });

    window.addEventListener("resize", syncPipGeometry);

    // 點擊 PiP 小視窗互換主副畫面；其餘時間點擊大螢幕任意處暫停/繼續
    stage.addEventListener("click", (e) => {
      if (suppressNextStageClick) {
        suppressNextStageClick = false;
        return;
      }
      if (
        currentLayout === "pip" &&
        e.target &&
        e.target.classList &&
        e.target.classList.contains("ntut-vp-pip")
      ) {
        e.stopPropagation();
        pipMain = pipMain === "ch1" ? "ch2" : "ch1";
        applyPipClasses();
        return;
      }
      if (hasOpenOverlay() || volWrap.classList.contains("expanded")) {
        closeAllPopovers();
        volWrap.classList.remove("expanded");
      }
      togglePlay();
    });
    stage.addEventListener("dblclick", () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else {
        player.requestFullscreen?.().catch(() => {});
      }
    });

    playBtn.addEventListener("click", togglePlay);

    timeBtn.addEventListener("click", () => {
      showRemaining = !showRemaining;
      updateTimeUi();
    });

    // 聲音調整：滾輪直接調整，點擊展開 YouTube 風格音量條（展開後再點切換靜音）
    volBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeAllPopovers();
      if (!volWrap.classList.contains("expanded")) {
        volWrap.classList.add("expanded");
        return;
      }
      const p = getPrimary();
      if (!p) return;
      setVolume(p.volume === 0 || p.muted ? lastVolume || 1 : 0);
    });

    volWrap.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        const p = getPrimary();
        if (!p) return;
        const cur = p.muted ? 0 : p.volume;
        const delta = e.deltaY < 0 ? 0.05 : -0.05;
        setVolume(cur + delta);
      },
      { passive: false },
    );

    volSlider.addEventListener("input", (e) => setVolume(e.target.value));

    // 速度調整 Popup Menu
    const renderSpeedMenu = () => {
      speedMenu.innerHTML = '<div class="ntut-vp-popover-label">播放速度</div>';
      for (const rate of SPEED_OPTIONS) {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "ntut-vp-menu-item";
        item.setAttribute("role", "menuitemradio");
        const active = Math.abs(currentRate - rate) < 0.001;
        item.setAttribute("aria-checked", String(active));
        item.innerHTML = `<span>${rate}x</span>${active ? ICON_CHECK : ""}`;
        item.addEventListener("click", () => {
          currentRate = rate;
          for (const v of getActiveVideos()) v.playbackRate = rate;
          speedBtn.innerHTML =
            rate === 1 ? ICON_SPEED : `${ICON_SPEED}<span>${rate}x</span>`;
          closeAllPopovers();
        });
        speedMenu.appendChild(item);
      }
    };
    renderSpeedMenu();

    speedBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !speedMenu.classList.contains("open");
      closeAllPopovers();
      volWrap.classList.remove("expanded");
      if (willOpen) {
        renderSpeedMenu();
        speedMenu.classList.add("open");
        speedBtn.setAttribute("aria-expanded", "true");
        resetIdleTimer();
      }
    });

    // 模式切換 Dropdown Menu
    const renderLayoutMenu = () => {
      layoutMenu.innerHTML = '<div class="ntut-vp-popover-label">畫面模式</div>';
      for (const opt of LAYOUT_OPTIONS) {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "ntut-vp-menu-item";
        item.setAttribute("role", "menuitemradio");
        const active = currentLayout === opt.id;
        item.setAttribute("aria-checked", String(active));
        const disabled =
          ((opt.id === "split" || opt.id === "pip") && !(v1Alive && v2Alive)) ||
          (opt.id === "ch1" && !v1Alive) ||
          (opt.id === "ch2" && !v2Alive);
        item.disabled = disabled;
        item.innerHTML = `<span>${opt.label}</span>${active ? ICON_CHECK : ""}`;
        item.addEventListener("click", () => {
          setLayout(opt.id);
          closeAllPopovers();
        });
        layoutMenu.appendChild(item);
      }
    };
    renderLayoutMenu();

    layoutBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !layoutMenu.classList.contains("open");
      closeAllPopovers();
      volWrap.classList.remove("expanded");
      if (willOpen) {
        renderLayoutMenu();
        layoutMenu.classList.add("open");
        layoutBtn.setAttribute("aria-expanded", "true");
        resetIdleTimer();
      }
    });

    // 下載 Pop-Up
    const renderDownloadMenu = () => {
      dlMenu.innerHTML = "";
      const label = document.createElement("div");
      label.className = "ntut-vp-popover-label";
      label.textContent = "下載影片";
      dlMenu.appendChild(label);

      const sep = document.createElement("div");
      sep.className = "ntut-vp-popover-sep";
      dlMenu.appendChild(sep);

      const sources = [
        {
          title: "教師影片",
          roleLabel: "老師",
          url: v1Alive ? getVideoSrc(ch1) : "",
        },
        {
          title: "電腦錄影",
          roleLabel: "課堂",
          url: v2Alive ? getVideoSrc(ch2) : "",
        },
      ];

      for (const srcItem of sources) {
        const filename = buildFilename(srcItem.roleLabel);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ntut-vp-menu-item ntut-vp-dl-item";
        btn.disabled = !srcItem.url;

        const titleRow = document.createElement("div");
        titleRow.className = "ntut-vp-dl-title";
        titleRow.innerHTML = `${ICON_DOWNLOAD}<span>${srcItem.title}</span>`;

        const fileRow = document.createElement("div");
        fileRow.className = "ntut-vp-dl-filename";
        fileRow.textContent = srcItem.url ? filename : "此頻道無可用影片";

        btn.append(titleRow, fileRow);
        btn.addEventListener("click", () => {
          if (!srcItem.url) return;
          triggerVideoDownload(srcItem.url, filename);
          closeAllPopovers();
        });
        dlMenu.appendChild(btn);
      }
    };

    dlBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !dlMenu.classList.contains("open");
      closeAllPopovers();
      volWrap.classList.remove("expanded");
      if (willOpen) {
        queryParentMetadata();
        renderDownloadMenu();
        dlMenu.classList.add("open");
        dlBtn.setAttribute("aria-expanded", "true");
        resetIdleTimer();
      }
    });

    const toggleFullscreen = () => {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else {
        player.requestFullscreen?.().catch(() => {});
      }
    };

    fsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeAllPopovers();
      toggleFullscreen();
    });

    document.addEventListener("fullscreenchange", () => {
      const isFs = Boolean(document.fullscreenElement);
      fsBtn.innerHTML = isFs ? ICON_EXIT_FULLSCREEN : ICON_FULLSCREEN;
      fsBtn.title = isFs ? "退出全螢幕 (F)" : "全螢幕 (F)";
      fsBtn.setAttribute("aria-label", fsBtn.title);
    });

    document.addEventListener("click", (e) => {
      if (
        !speedWrap.contains(e.target) &&
        !layoutWrap.contains(e.target) &&
        !dlWrap.contains(e.target)
      ) {
        closeAllPopovers();
      }
      if (!volWrap.contains(e.target)) {
        volWrap.classList.remove("expanded");
      }
    });

    // 進度條拖曳與時間預覽
    const seekFromPointer = (clientX) => {
      const rect = progressEl.getBoundingClientRect();
      const ratio = Math.max(
        0,
        Math.min(1, (clientX - rect.left) / Math.max(rect.width, 1)),
      );
      const p = getPrimary();
      if (p && Number.isFinite(p.duration)) {
        seekTo(ratio * p.duration);
      }
    };

    progressEl.addEventListener("pointerdown", (e) => {
      progressEl.classList.add("dragging");
      progressEl.setPointerCapture(e.pointerId);
      seekFromPointer(e.clientX);
    });
    progressEl.addEventListener("pointermove", (e) => {
      const rect = progressEl.getBoundingClientRect();
      const ratio = Math.max(
        0,
        Math.min(1, (e.clientX - rect.left) / Math.max(rect.width, 1)),
      );
      const p = getPrimary();
      if (p && Number.isFinite(p.duration)) {
        tipEl.textContent = formatTime(ratio * p.duration);
        tipEl.style.left = `${ratio * 100}%`;
      }
      if (progressEl.classList.contains("dragging")) {
        seekFromPointer(e.clientX);
      }
    });
    progressEl.addEventListener("pointerup", () => {
      progressEl.classList.remove("dragging");
    });

    player.addEventListener("mousemove", resetIdleTimer);
    player.addEventListener("mouseleave", () => {
      const p = getPrimary();
      if (p && !p.paused && !hasOpenOverlay()) {
        player.classList.add("ntut-vp-idle");
      }
    });

    window.addEventListener("keydown", (e) => {
      const target = e.target;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "SELECT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const p = getPrimary();
      if (!p) return;

      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        togglePlay();
        resetIdleTimer();
        return;
      }

      switch (e.key) {
        case "k":
        case "K":
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowLeft":
        case "j":
        case "J":
          e.preventDefault();
          seekTo(p.currentTime - 10);
          break;
        case "ArrowRight":
        case "l":
        case "L":
          e.preventDefault();
          seekTo(p.currentTime + 10);
          break;
        case "ArrowUp":
          e.preventDefault();
          setVolume((p.muted ? 0 : p.volume) + 0.05);
          break;
        case "ArrowDown":
          e.preventDefault();
          setVolume((p.muted ? 0 : p.volume) - 0.05);
          break;
        case "m":
        case "M":
          e.preventDefault();
          setVolume(p.volume === 0 || p.muted ? lastVolume || 1 : 0);
          break;
        case "f":
        case "F":
          e.preventDefault();
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          } else {
            player.requestFullscreen?.().catch(() => {});
          }
          break;
        case "z":
        case "Z":
          e.preventDefault();
          try {
            window.top.postMessage({ type: "NTUT_MODERN_ZEN" }, "*");
          } catch {
            /* ignore */
          }
          break;
        case "Escape":
          closeAllPopovers();
          volWrap.classList.remove("expanded");
          break;
        case "1":
          if (v1Alive && v2Alive) setLayout("split");
          break;
        case "2":
          if (v1Alive) setLayout("ch1");
          break;
        case "3":
          if (v2Alive) setLayout("ch2");
          break;
        case "4":
          if (v1Alive && v2Alive) setLayout("pip");
          break;
      }
      resetIdleTimer();
    });

    updateTimeUi();
    return true;
  };

  onDomReady(() => {
    if (tryMount()) return;
    const obs = new MutationObserver(() => {
      if (tryMount()) obs.disconnect();
    });
    if (document.documentElement) {
      obs.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(() => obs.disconnect(), 10000);
    }
    window.addEventListener("load", tryMount, { once: true });
  });
}
