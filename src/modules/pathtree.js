import { LEGACY_BYPASS, uw } from "../core/constants.js";
import { onDomReady } from "../core/dom.js";
import { getPrefs, onPrefsChange } from "../core/prefs.js";
import { setupChildFrameVeil } from "../core/veil.js";
import { applyShadcnTheme } from "../styles/shadcnTheme.js";

// MODULE 3: Pathtree (/learn/path/pathtree.php) - Fix Sync XHR Freeze + UI
export function initPathtree() {
  const patchSetReading = () => {
    if (typeof uw.setReading !== "function") return false;
    if (uw.setReading.__ntutPatched) return true;
    const patched = function (type, period) {
      const objForm = document.getElementById("fetchResourceForm");
      if (!objForm) return;
      if (type !== "start" && type !== "end") return;

      const $ = uw.$ || uw.jQuery;
      if (!$) return;
      const prevNodeId = $(objForm).find("input[name='prev_node_id']").val();
      if (!prevNodeId) return;

      // 若使用者明確開啟「背景暫停閱讀紀錄」，則在分頁隱藏時跳過
      if (
        type === "end" &&
        document.hidden &&
        getPrefs().pauseReadingHidden
      ) {
        return;
      }

      const prevNodeTitle = String(
        $(objForm).find("input[name='prev_node_title']").val() || "",
      ).replace(/"/g, "");

      if (prevNodeTitle) {
        try {
          window.top.postMessage(
            { type: "NTUT_VIDEO_NODE_TITLE", nodeTitle: prevNodeTitle },
            location.origin,
          );
        } catch {
          /* ignore */
        }
      }

      $.ajax({
        url: "/mooc/controllers/course_ajax.php",
        type: "POST",
        dataType: "json",
        async: true, // 關鍵修正：改為非同步，不再每 60 秒凍結主執行緒 160~205ms！
        data: {
          action: "setReading",
          ticket: uw.pTicket,
          type: type,
          period: period,
          enCid: $(objForm).find("input[name='course_id']").val(),
          bt: $(objForm).find("input[name='begin_time']").val(),
          title: prevNodeTitle,
          enUrl: $(objForm).find("input[name='prev_href']").val(),
          actid: prevNodeId,
        },
        success: function (res) {
          if (res && res.code <= -90) {
            location.reload();
          }
        },
      });
    };
    patched.__ntutPatched = true;
    uw.setReading = patched;
    return true;
  };

  const postTopMessage = (payload) => {
    try {
      window.top.postMessage(payload, location.origin);
    } catch {
      /* ignore */
    }
  };

  const patchLaunchAndForm = () => {
    const objForm = document.getElementById("fetchResourceForm");
    if (objForm && !objForm.__ntutSubmitPatched) {
      objForm.__ntutSubmitPatched = true;
      const origSubmit = objForm.submit.bind(objForm);
      objForm.submit = function () {
        if (
          objForm.target === "s_main" &&
          objForm.href &&
          objForm.href.value &&
          objForm.href.value !== "about:blank"
        ) {
          postTopMessage({ type: "NTUT_MAIN_LOADING_START", percent: 5 });
        }
        return origSubmit();
      };
    }

    if (
      typeof uw.launchActivity === "function" &&
      !uw.launchActivity.__ntutPatched
    ) {
      const origLaunch = uw.launchActivity;
      const wrappedLaunch = function (obj, id, target) {
        let title = "";
        try {
          if (uw.xmlDoc && id && typeof uw.getTitle === "function") {
            const item = uw.xmlDoc.selectSingleNode(
              `//item[@identifier="${String(id).replace(/"/g, "")}"]`,
            );
            if (item) {
              title = String(uw.getTitle(item) || "")
                .replace(/(<[^>]*>|^ | $)/g, "")
                .replace(/^&nbsp;/, "")
                .trim();
            }
          }
        } catch {
          /* ignore */
        }
        if (!title && obj) {
          title = (
            (typeof obj.getAttribute === "function" &&
              obj.getAttribute("title")) ||
            obj.textContent ||
            ""
          ).trim();
        }
        if (title) {
          postTopMessage({ type: "NTUT_VIDEO_NODE_TITLE", nodeTitle: title });
        }
        const ret = origLaunch.apply(this, arguments);
        const form = document.getElementById("fetchResourceForm");
        const prevTitle = form?.prev_node_title?.value
          ? String(form.prev_node_title.value).replace(/"/g, "").trim()
          : "";
        if (prevTitle) {
          postTopMessage({
            type: "NTUT_VIDEO_NODE_TITLE",
            nodeTitle: prevTitle,
          });
        }
        return ret;
      };
      wrappedLaunch.__ntutPatched = true;
      uw.launchActivity = wrappedLaunch;
    }

    return Boolean(
      document.getElementById("fetchResourceForm")?.__ntutSubmitPatched &&
        uw.launchActivity?.__ntutPatched,
    );
  };

  if (!LEGACY_BYPASS) {
    applyShadcnTheme();
    setupChildFrameVeil();
  }
  onDomReady(() => {
    if (!LEGACY_BYPASS) applyShadcnTheme();
    document.addEventListener("click", (e) => {
      const a =
        e.target && e.target.closest
          ? e.target.closest('a[onclick*="launchActivity"]')
          : null;
      if (!a) return;
      const text = (a.getAttribute("title") || a.textContent || "").trim();
      if (text) {
        postTopMessage({ type: "NTUT_VIDEO_NODE_TITLE", nodeTitle: text });
      }
    });
    const tryPatchAll = () => {
      const readingOk = patchSetReading();
      const launchOk = patchLaunchAndForm();
      return readingOk && launchOk;
    };
    if (!tryPatchAll()) {
      const iv = setInterval(() => {
        if (tryPatchAll()) clearInterval(iv);
      }, 200);
      setTimeout(() => clearInterval(iv), 8000);
    }
  });
  if (!LEGACY_BYPASS) {
    window.addEventListener("load", applyShadcnTheme, { once: true });
    onPrefsChange(applyShadcnTheme);
  }
}
