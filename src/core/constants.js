export const uw = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
export const PATH = location.pathname;
export const PREFS_KEY = "ntut_modern_prefs_v1";
export const LEGACY_BYPASS = location.search.includes("ntut_legacy=1");

export const DEFAULT_PREFS = {
  theme: "dark", // 'dark' | 'light'
  pdfInvert: false, // PDF 頁面反色護眼模式（純 CSS）
  throttleHeartbeat: true, // 分頁在背景時 online.php 心跳 30s -> 120s
  pauseReadingHidden: false, // 分頁在背景時暫停 setReading（預設關閉，避免影響計時課程）
  filterCurrentSemester: true, // 自動隱藏「我的作業」與「我的考試」中非本學期的課程
  collapsedSections: {}, // { [sectionKey]: boolean } 各側邊欄板塊預設是否收起
  knownSections: {}, // { [sectionKey]: string } 曾出現過的側邊欄板塊名稱
};
