import { LEGACY_BYPASS, PATH } from "./core/constants.js";
import { onDomReady } from "./core/dom.js";
import { onPrefsChange } from "./core/prefs.js";
import { setupChildFrameVeil, setupParentFrameVeil } from "./core/veil.js";
import { setupCatalogToolbar } from "./features/catalogToolbar.js";
import { setupSemesterCourseFilter } from "./features/semesterFilter.js";
import { setupSidebarEnhancements } from "./features/sidebarEnhancements.js";
import { initFramesetShell } from "./modules/framesetShell.js";
import { setupHeaderResizeBridge } from "./modules/headerResize.js";
import { initOnlineHeartbeat } from "./modules/onlineHeartbeat.js";
import { initPathtree } from "./modules/pathtree.js";
import { initPdfViewer } from "./modules/pdfViewer.js";
import { initVideoPlayer } from "./modules/videoPlayer.js";
import { applyShadcnTheme } from "./styles/shadcnTheme.js";

function main() {
  if (location.hostname === "istream.ntut.edu.tw") {
    initVideoPlayer();
    return;
  }

  if (PATH === "/learn/index.php" || PATH === "/teach/index.php") {
    initFramesetShell();
    return;
  }

  if (PATH.startsWith("/online/online.php")) {
    initOnlineHeartbeat();
    return;
  }

  if (PATH.startsWith("/learn/path/pathtree.php")) {
    initPathtree();
    return;
  }

  if (!PATH.startsWith("/learn/path/viewPDF.php")) {
    if (!LEGACY_BYPASS) {
      applyShadcnTheme();
      setupParentFrameVeil();
      setupChildFrameVeil();
      onDomReady(() => {
        applyShadcnTheme();
        setupSidebarEnhancements();
        setupSemesterCourseFilter();
        setupHeaderResizeBridge();
        setupCatalogToolbar();
        initVideoPlayer();
      });
      window.addEventListener("load", applyShadcnTheme, { once: true });
      onPrefsChange(applyShadcnTheme);
    }
    return;
  }

  initPdfViewer();
}

main();
