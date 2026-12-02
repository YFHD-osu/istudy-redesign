export function injectStyle(id, cssText) {
  const apply = () => {
    // iStudy 部分頁面（如 mooc_sysbar.php）會在 <body> 內載入 stylesheet，
    // 優先掛載於 document.body 尾端可確保 CSS 層疊順序高於站內樣式表
    const targetParent =
      document.body || document.head || document.documentElement;
    if (!targetParent) return;
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("style");
      el.id = id;
      targetParent.appendChild(el);
    } else if (
      el.parentNode !== targetParent ||
      targetParent.lastElementChild !== el
    ) {
      targetParent.appendChild(el);
    }
    if (el.textContent !== cssText) {
      el.textContent = cssText;
    }
  };
  if (document.body || document.head || document.documentElement) {
    apply();
  } else {
    document.addEventListener("DOMContentLoaded", apply, { once: true });
  }
}

export function onDomReady(fn) {
  if (
    document.readyState === "interactive" ||
    document.readyState === "complete"
  ) {
    fn();
  } else {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  }
}

export function isRichTextEditorDoc() {
  return Boolean(
    document.body &&
    (document.body.classList.contains("cke_editable") ||
      document.body.id === "tinymce"),
  );
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
