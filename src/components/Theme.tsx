import {useEffect, useState} from "react";
import {useLocale} from "./Locale";

type Theme = "light" | "dark";
const STORAGE_KEY = "portfolio-theme";

function currentTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#0a0d0c" : "#f7f7f4");
  try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* storage unavailable */ }
}

/** Accessible light/dark theme switch. The initial theme is applied pre-paint by index.html. */
export function ThemeToggle() {
  const {t} = useLocale();
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => { setTheme(currentTheme()); }, []);
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={theme === "dark" ? t("Switch to light theme", "التبديل إلى الوضع الفاتح") : t("Switch to dark theme", "التبديل إلى الوضع الداكن")}
      title={theme === "dark" ? t("Switch to light theme", "الوضع الفاتح") : t("Switch to dark theme", "الوضع الداكن")}
      onClick={() => { applyTheme(next); setTheme(next); }}
    >
      <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
      </svg>
      <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
      </svg>
    </button>
  );
}
