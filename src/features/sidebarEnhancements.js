import { DEFAULT_PREFS, LEGACY_BYPASS, PATH } from "../core/constants.js";
import {
  broadcastPrefsUpdated,
  getPrefs,
  onPrefsChange,
  setPrefs,
} from "../core/prefs.js";
import { getCurrentSemesterCode } from "../core/semester.js";
import { applyShadcnTheme } from "../styles/shadcnTheme.js";

const CHEVRON_SVG =
  '<svg class="ntut-sec-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const GEAR_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
const CLOSE_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

export function setupSidebarEnhancements() {
  if (LEGACY_BYPASS || !PATH.includes("mooc_sysbar.php")) return;

  let isSyncing = false;
  let panelEl = null;
  let panelBodyEl = null;

  const getSidebar = () =>
    document.getElementById("moocSidebar") ||
    document.querySelector(".mooc-sidebar");

  const getDirectSections = (sidebar) => {
    if (!sidebar) return [];
    const result = [];
    for (const child of sidebar.children) {
      if (!child.classList || !child.classList.contains("section")) continue;
      const h2 = child.querySelector(":scope > h2");
      const ul = child.querySelector(":scope > ul");
      if (h2 && ul) result.push({ section: child, h2, ul });
    }
    return result;
  };

  const setSectionCollapsedState = (section, collapsed) => {
    section.classList.toggle("ntut-collapsed", Boolean(collapsed));
    const toggleBtn = section.querySelector(".ntut-sec-toggle");
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-expanded", String(!collapsed));
    }
  };

  const createSwitchRow = ({ label, desc, checked, onChange }) => {
    const row = document.createElement("div");
    row.className = "ntut-sp-row";

    const textWrap = document.createElement("div");
    textWrap.className = "ntut-sp-text";
    const labelEl = document.createElement("div");
    labelEl.className = "ntut-sp-label";
    labelEl.textContent = label;
    textWrap.appendChild(labelEl);
    if (desc) {
      const descEl = document.createElement("div");
      descEl.className = "ntut-sp-desc";
      descEl.textContent = desc;
      textWrap.appendChild(descEl);
    }

    const sw = document.createElement("button");
    sw.type = "button";
    sw.className = "ntut-switch ntut-raw-btn";
    sw.setAttribute("role", "switch");
    sw.setAttribute("aria-checked", String(Boolean(checked)));
    sw.setAttribute("aria-label", label);
    const thumb = document.createElement("span");
    thumb.className = "ntut-switch-thumb";
    sw.appendChild(thumb);

    sw.addEventListener("click", () => {
      const next = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", String(next));
      onChange(next);
    });

    row.appendChild(textWrap);
    row.appendChild(sw);
    return row;
  };

  const createGroup = (titleText) => {
    const group = document.createElement("div");
    group.className = "ntut-sp-group";
    const head = document.createElement("div");
    head.className = "ntut-sp-group-title";
    head.textContent = titleText;
    group.appendChild(head);
    return group;
  };

  const collectOrderedSections = (prefs) => {
    const seen = new Set();
    const items = [];
    for (const { section, h2 } of getDirectSections(getSidebar())) {
      const key =
        section.dataset.ntutSectionKey ||
        (h2.id && h2.id.trim()) ||
        (h2.dataset.ntutTitle || h2.textContent || "").trim();
      const title = (h2.dataset.ntutTitle || h2.textContent || "").trim();
      if (!key || !title || seen.has(key)) continue;
      seen.add(key);
      items.push({ key, title });
    }
    for (const [key, title] of Object.entries(prefs.knownSections || {})) {
      if (!key || !title || seen.has(key)) continue;
      seen.add(key);
      items.push({ key, title });
    }
    return items;
  };

  const renderSettingsPanel = () => {
    if (!panelBodyEl) return;
    const prefs = getPrefs();
    panelBodyEl.textContent = "";

    const applySettingAndNotify = (patch) => {
      setPrefs(patch);
      applyShadcnTheme();
      broadcastPrefsUpdated();
    };

    // Group 1: 顯示與外觀
    const appearanceGroup = createGroup("顯示與外觀");
    appearanceGroup.appendChild(
      createSwitchRow({
        label: "深色模式",
        desc: "即時切換全站深色 / 淺色介面",
        checked: prefs.theme === "dark",
        onChange: (checked) =>
          applySettingAndNotify({ theme: checked ? "dark" : "light" }),
      }),
    );
    appearanceGroup.appendChild(
      createSwitchRow({
        label: "PDF 反色護眼",
        desc: "深色模式下反轉 PDF 教材色彩",
        checked: Boolean(prefs.pdfInvert),
        onChange: (checked) => applySettingAndNotify({ pdfInvert: checked }),
      }),
    );
    panelBodyEl.appendChild(appearanceGroup);

    // Group 2: 板塊預設狀態
    const sectionsGroup = createGroup("板塊預設狀態");
    const sectionItems = collectOrderedSections(prefs);
    if (sectionItems.length === 0) {
      const emptyEl = document.createElement("div");
      emptyEl.className = "ntut-sp-empty";
      emptyEl.textContent = "目前沒有偵測到側邊欄板塊";
      sectionsGroup.appendChild(emptyEl);
    } else {
      for (const item of sectionItems) {
        const row = document.createElement("div");
        row.className = "ntut-sp-row";

        const textWrap = document.createElement("div");
        textWrap.className = "ntut-sp-text";
        const labelEl = document.createElement("div");
        labelEl.className = "ntut-sp-label";
        labelEl.textContent = item.title;
        textWrap.appendChild(labelEl);

        const seg = document.createElement("div");
        seg.className = "ntut-seg";
        seg.setAttribute("role", "group");
        seg.setAttribute("aria-label", `${item.title} 預設狀態`);

        const isDefaultCollapsed = Boolean(prefs.collapsedSections[item.key]);
        const expandBtn = document.createElement("button");
        expandBtn.type = "button";
        expandBtn.className = "ntut-seg-btn ntut-raw-btn";
        expandBtn.textContent = "展開";
        expandBtn.setAttribute("aria-pressed", String(!isDefaultCollapsed));

        const collapseBtn = document.createElement("button");
        collapseBtn.type = "button";
        collapseBtn.className = "ntut-seg-btn ntut-raw-btn";
        collapseBtn.textContent = "收起";
        collapseBtn.setAttribute("aria-pressed", String(isDefaultCollapsed));

        const updateDefaultCollapse = (collapsed) => {
          const current = getPrefs();
          const nextMap = {
            ...current.collapsedSections,
            [item.key]: collapsed,
          };
          setPrefs({ collapsedSections: nextMap });
          expandBtn.setAttribute("aria-pressed", String(!collapsed));
          collapseBtn.setAttribute("aria-pressed", String(collapsed));
          for (const { section } of getDirectSections(getSidebar())) {
            if (section.dataset.ntutSectionKey === item.key) {
              setSectionCollapsedState(section, collapsed);
            }
          }
        };

        expandBtn.addEventListener("click", () =>
          updateDefaultCollapse(false),
        );
        collapseBtn.addEventListener("click", () =>
          updateDefaultCollapse(true),
        );

        seg.appendChild(expandBtn);
        seg.appendChild(collapseBtn);
        row.appendChild(textWrap);
        row.appendChild(seg);
        sectionsGroup.appendChild(row);
      }
    }
    panelBodyEl.appendChild(sectionsGroup);

    // Group 3: 頁面過濾
    const filterGroup = createGroup("頁面過濾");
    const currentSem = getCurrentSemesterCode();
    filterGroup.appendChild(
      createSwitchRow({
        label: "僅顯示本學期作業與考試",
        desc: `自動隱藏非目前學期（${currentSem}）課程`,
        checked: Boolean(prefs.filterCurrentSemester),
        onChange: (checked) => {
          setPrefs({ filterCurrentSemester: checked });
          broadcastPrefsUpdated();
        },
      }),
    );
    panelBodyEl.appendChild(filterGroup);

    // Group 4: 省電最佳化
    const powerGroup = createGroup("省電最佳化");
    powerGroup.appendChild(
      createSwitchRow({
        label: "背景心跳節流",
        desc: "分頁隱藏時放寬連線心跳頻率",
        checked: Boolean(prefs.throttleHeartbeat),
        onChange: (checked) => setPrefs({ throttleHeartbeat: checked }),
      }),
    );
    powerGroup.appendChild(
      createSwitchRow({
        label: "背景暫停閱讀紀錄",
        desc: "分頁隱藏時暫停送出閱讀時數",
        checked: Boolean(prefs.pauseReadingHidden),
        onChange: (checked) => setPrefs({ pauseReadingHidden: checked }),
      }),
    );
    panelBodyEl.appendChild(powerGroup);
  };

  const ensureSettingsPanel = () => {
    if (panelEl && panelEl.isConnected) return panelEl;

    panelEl = document.createElement("div");
    panelEl.id = "ntut-settings-panel";
    panelEl.setAttribute("role", "dialog");
    panelEl.setAttribute("aria-modal", "true");
    panelEl.setAttribute("aria-label", "插件設定");

    const header = document.createElement("div");
    header.className = "ntut-sp-header";
    const title = document.createElement("div");
    title.className = "ntut-sp-title";
    title.innerHTML = `${GEAR_SVG}<span>插件設定</span>`;
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "ntut-sp-close ntut-raw-btn";
    closeBtn.setAttribute("aria-label", "關閉插件設定");
    closeBtn.innerHTML = CLOSE_SVG;
    closeBtn.addEventListener("click", () => closeSettingsPanel());
    header.appendChild(title);
    header.appendChild(closeBtn);

    panelBodyEl = document.createElement("div");
    panelBodyEl.className = "ntut-sp-body";

    const footer = document.createElement("div");
    footer.className = "ntut-sp-footer";

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ntut-sp-btn-ghost ntut-raw-btn";
    resetBtn.textContent = "重設預設值";
    resetBtn.addEventListener("click", () => {
      const current = getPrefs();
      setPrefs({
        theme: DEFAULT_PREFS.theme,
        pdfInvert: DEFAULT_PREFS.pdfInvert,
        throttleHeartbeat: DEFAULT_PREFS.throttleHeartbeat,
        pauseReadingHidden: DEFAULT_PREFS.pauseReadingHidden,
        filterCurrentSemester: DEFAULT_PREFS.filterCurrentSemester,
        collapsedSections: {},
        knownSections: current.knownSections,
      });
      applyShadcnTheme();
      broadcastPrefsUpdated();
      for (const { section } of getDirectSections(getSidebar())) {
        setSectionCollapsedState(section, false);
      }
      renderSettingsPanel();
    });

    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "ntut-sp-btn-primary ntut-raw-btn";
    doneBtn.textContent = "完成";
    doneBtn.addEventListener("click", () => closeSettingsPanel());

    footer.appendChild(resetBtn);
    footer.appendChild(doneBtn);

    panelEl.appendChild(header);
    panelEl.appendChild(panelBodyEl);
    panelEl.appendChild(footer);
    document.body.appendChild(panelEl);
    return panelEl;
  };

  const openSettingsPanel = () => {
    const panel = ensureSettingsPanel();
    renderSettingsPanel();
    panel.classList.add("open");
  };

  const closeSettingsPanel = () => {
    if (panelEl) panelEl.classList.remove("open");
  };

  const ensureSidebarFooter = (sidebar) => {
    let footer = document.getElementById("ntut-sidebar-footer");
    if (!footer) {
      footer = document.createElement("div");
      footer.id = "ntut-sidebar-footer";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "ntut-open-settings";
      btn.className = "ntut-raw-btn";
      btn.innerHTML = `${GEAR_SVG}<span>插件設定</span>`;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openSettingsPanel();
      });
      footer.appendChild(btn);
    }
    if (sidebar.lastElementChild !== footer) {
      sidebar.appendChild(footer);
    }
  };

  const syncSidebarSections = () => {
    const sidebar = getSidebar();
    if (!sidebar || isSyncing) return;
    isSyncing = true;
    try {
      const prefs = getPrefs();
      const nextKnown = { ...prefs.knownSections };
      let knownChanged = false;

      for (const { section, h2 } of getDirectSections(sidebar)) {
        const title = (h2.dataset.ntutTitle || h2.textContent || "").trim();
        const key = (h2.id && h2.id.trim()) || title;
        if (!key || !title) continue;

        if (nextKnown[key] !== title) {
          nextKnown[key] = title;
          knownChanged = true;
        }

        if (section.dataset.ntutEnhanced !== "1") {
          section.dataset.ntutEnhanced = "1";
          section.dataset.ntutSectionKey = key;
          h2.dataset.ntutTitle = title;

          const isCollapsed = Boolean(prefs.collapsedSections[key]);
          h2.textContent = "";

          const titleSpan = document.createElement("span");
          titleSpan.className = "ntut-sec-title";
          titleSpan.textContent = title;

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "ntut-sec-toggle ntut-raw-btn";
          btn.setAttribute("aria-label", `折疊或展開 ${title}`);
          btn.setAttribute("aria-expanded", String(!isCollapsed));
          btn.innerHTML = CHEVRON_SVG;

          h2.appendChild(titleSpan);
          h2.appendChild(btn);
          setSectionCollapsedState(section, isCollapsed);

          h2.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const nextCollapsed =
              !section.classList.contains("ntut-collapsed");
            setSectionCollapsedState(section, nextCollapsed);
          });
        }
      }

      if (knownChanged) {
        setPrefs({ knownSections: nextKnown });
      }

      ensureSidebarFooter(sidebar);

      if (panelEl && panelEl.classList.contains("open")) {
        renderSettingsPanel();
      }
    } finally {
      isSyncing = false;
    }
  };

  const sidebar = getSidebar();
  if (sidebar) {
    syncSidebarSections();
    new MutationObserver(() => syncSidebarSections()).observe(sidebar, {
      childList: true,
    });
    sidebar.addEventListener("click", (e) => {
      const a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      const target = (a.getAttribute("target") || "").trim();
      const href = (a.getAttribute("href") || "").trim();
      if (target === "s_main" || /^javascript:\s*goBoard\(/i.test(href)) {
        try {
          window.top.postMessage(
            { type: "NTUT_MAIN_LOADING_START", percent: 5 },
            location.origin,
          );
        } catch {
          /* ignore */
        }
      }
    });
    sidebar.addEventListener("change", (e) => {
      if (e.target && e.target.id === "selcourse") {
        try {
          window.top.postMessage(
            { type: "NTUT_MAIN_LOADING_START", percent: 5 },
            location.origin,
          );
        } catch {
          /* ignore */
        }
      }
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panelEl && panelEl.classList.contains("open")) {
      closeSettingsPanel();
    }
  });

  onPrefsChange(() => {
    if (panelEl && panelEl.classList.contains("open")) {
      renderSettingsPanel();
    }
  });
}
