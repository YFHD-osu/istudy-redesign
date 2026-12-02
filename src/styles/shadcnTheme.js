import { PATH } from "../core/constants.js";
import { injectStyle, isRichTextEditorDoc } from "../core/dom.js";
import { getPrefs } from "../core/prefs.js";
import { applyRootPaintShield } from "../core/veil.js";
import baseCss from "./base.css?raw";
import headerCss from "./header.css?raw";
import semesterBannerCss from "./semesterBanner.css?raw";
import sidebarCss from "./sidebar.css?raw";
import treeFrameCss from "./treeFrame.css?raw";

const DARK_TOKENS = `
  --background: #09090b;
  --foreground: #fafafa;
  --card: #111114;
  --card-foreground: #fafafa;
  --popover: #111114;
  --popover-foreground: #fafafa;
  --primary: #fafafa;
  --primary-foreground: #18181b;
  --secondary: #27272a;
  --secondary-foreground: #fafafa;
  --muted: #18181b;
  --muted-foreground: #a1a1aa;
  --accent: #27272a;
  --accent-foreground: #fafafa;
  --destructive: #7f1d1d;
  --destructive-foreground: #fafafa;
  --border: #27272a;
  --input: #27272a;
  --ring: #d4d4d8;
  --link: #93c5fd;
  --ntut-surface-hover: rgba(39, 39, 42, 0.55);
  --ntut-nav-hover: rgba(39, 39, 42, 0.4);
  --ntut-switch-thumb: #a1a1aa;
  --ntut-icon-filter-85: invert(0.85);
  --ntut-icon-filter-88: invert(0.88);
  --ntut-logo-filter: invert(0.92) hue-rotate(180deg);
`;

const LIGHT_TOKENS = `
  --background: #ffffff;
  --foreground: #09090b;
  --card: #ffffff;
  --card-foreground: #09090b;
  --popover: #ffffff;
  --popover-foreground: #09090b;
  --primary: #18181b;
  --primary-foreground: #fafafa;
  --secondary: #f4f4f5;
  --secondary-foreground: #18181b;
  --muted: #f4f4f5;
  --muted-foreground: #71717a;
  --accent: #f4f4f5;
  --accent-foreground: #18181b;
  --destructive: #ef4444;
  --destructive-foreground: #fafafa;
  --border: #e4e4e7;
  --input: #e4e4e7;
  --ring: #18181b;
  --link: #2563eb;
  --ntut-surface-hover: rgba(244, 244, 245, 0.75);
  --ntut-nav-hover: rgba(244, 244, 245, 0.85);
  --ntut-switch-thumb: #ffffff;
  --ntut-icon-filter-85: none;
  --ntut-icon-filter-88: none;
  --ntut-logo-filter: none;
`;

export function applyShadcnTheme() {
  if (isRichTextEditorDoc()) {
    for (const id of ["ntut-shadcn-css", "ntut-shadcn-preload"]) {
      const existing = document.getElementById(id);
      if (existing) existing.remove();
    }
    if (document.documentElement) {
      document.documentElement.style.backgroundColor = "";
      document.documentElement.style.colorScheme = "";
    }
    return;
  }

  applyRootPaintShield();

  const { theme } = getPrefs();
  const isDark = theme === "dark";
  const tokens = isDark ? DARK_TOKENS : LIGHT_TOKENS;

  const isNavFrame =
    PATH.includes("mooc_sysbar.php") || PATH.includes("mooc_header.php");
  const isTreeFrame =
    PATH.includes("manifest.php") || PATH.includes("pathtree.php");
  const isSemesterPage =
    PATH.startsWith("/learn/my_homework.php") ||
    PATH.startsWith("/learn/my_exam.php");

  const parts = [
    `
      :root {
        ${tokens}
        --radius: 0.5rem;
        color-scheme: ${isDark ? "dark" : "light"};
      }
    `,
    baseCss,
  ];

  if (isNavFrame) {
    parts.push(
      `a { color: var(--foreground) !important; text-decoration: none !important; }`,
    );
  }
  if (PATH.includes("mooc_sysbar.php")) {
    parts.push(sidebarCss);
  }
  if (PATH.includes("mooc_header.php")) {
    parts.push(headerCss);
  }
  if (isTreeFrame) {
    parts.push(treeFrameCss);
  }
  if (isSemesterPage) {
    parts.push(semesterBannerCss);
  }

  injectStyle("ntut-shadcn-css", parts.join("\n"));
}
