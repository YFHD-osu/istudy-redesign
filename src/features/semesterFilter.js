import { LEGACY_BYPASS, PATH } from "../core/constants.js";
import { getPrefs, onPrefsChange } from "../core/prefs.js";
import { getCurrentSemesterCode } from "../core/semester.js";

export function setupSemesterCourseFilter() {
  if (LEGACY_BYPASS) return;
  if (
    !PATH.startsWith("/learn/my_homework.php") &&
    !PATH.startsWith("/learn/my_exam.php")
  )
    return;

  let tempShowAll = false;

  const applyFilter = () => {
    const container = document.querySelector(".box2 > .content .data2");
    const table = container ? container.querySelector("table.subject") : null;
    const tbody = table ? table.tBodies[0] || table : null;
    if (!container || !tbody) return;

    const prefs = getPrefs();
    const currentSem = getCurrentSemesterCode();
    const rows = Array.from(
      tbody.querySelectorAll(":scope > tr:not(.ntut-sem-empty-row)"),
    );

    let nonCurrentCount = 0;
    let visibleCount = 0;

    for (const row of rows) {
      const courseCell = row.cells && row.cells[1];
      const courseName = courseCell ? courseCell.textContent.trim() : "";
      const match = courseName.match(/^(\d{2,3}[12])(?:_|\b)/);
      const isOtherSemester = Boolean(match && match[1] !== currentSem);

      if (isOtherSemester) nonCurrentCount += 1;

      const shouldHide = Boolean(
        prefs.filterCurrentSemester && !tempShowAll && isOtherSemester,
      );
      row.classList.toggle("ntut-sem-hidden", shouldHide);
      if (!shouldHide) visibleCount += 1;
    }

    // 若過濾後沒有可見列，補上清楚的空狀態列
    let emptyRow = tbody.querySelector(":scope > tr.ntut-sem-empty-row");
    if (
      prefs.filterCurrentSemester &&
      !tempShowAll &&
      rows.length > 0 &&
      visibleCount === 0
    ) {
      if (!emptyRow) {
        emptyRow = document.createElement("tr");
        emptyRow.className = "ntut-sem-empty-row";
        const td = document.createElement("td");
        td.colSpan = Math.max(rows[0].cells.length, 1);
        emptyRow.appendChild(td);
        tbody.appendChild(emptyRow);
      }
      emptyRow.firstElementChild.textContent = `本學期（${currentSem}）目前沒有項目`;
    } else if (emptyRow) {
      emptyRow.remove();
    }

    let banner = document.getElementById("ntut-sem-banner");
    if (prefs.filterCurrentSemester && nonCurrentCount > 0) {
      if (!banner) {
        banner = document.createElement("div");
        banner.id = "ntut-sem-banner";
        const msgSpan = document.createElement("span");
        msgSpan.className = "ntut-sem-msg";
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "ntut-sem-toggle-btn ntut-raw-btn";
        toggleBtn.addEventListener("click", () => {
          tempShowAll = !tempShowAll;
          applyFilter();
        });
        banner.appendChild(msgSpan);
        banner.appendChild(toggleBtn);
        container.appendChild(banner);
      }
      const msgSpan = banner.querySelector(".ntut-sem-msg");
      const toggleBtn = banner.querySelector(".ntut-sem-toggle-btn");
      if (tempShowAll) {
        msgSpan.textContent = `已暫時顯示全部學期課程（含 ${nonCurrentCount} 門非 ${currentSem} 學期課程）`;
        toggleBtn.textContent = `僅顯示 ${currentSem}`;
      } else {
        msgSpan.textContent = `已依目前時間（${currentSem} 學期）隱藏 ${nonCurrentCount} 門非本學期課程`;
        toggleBtn.textContent = "顯示全部";
      }
    } else if (banner) {
      banner.remove();
    }
  };

  applyFilter();
  onPrefsChange(() => {
    if (!getPrefs().filterCurrentSemester) {
      tempShowAll = false;
    }
    applyFilter();
  });
}
