/* Language and theme choices. The early theme read happens inline in index.html. */

const LANG_KEY = "portfolio-lang";
const THEME_KEY = "portfolio-theme";
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

const isLang = (value) => value === "vi" || value === "en";

function stored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage blocked: the choice lasts for this visit only
  }
}

function store(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
}

export function initialLang() {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (isLang(fromUrl)) {
    store(LANG_KEY, fromUrl);
    return fromUrl;
  }
  const saved = stored(LANG_KEY);
  if (isLang(saved)) return saved;
  return (navigator.language || "en").toLowerCase().startsWith("vi") ? "vi" : "en";
}

export function saveLang(lang) {
  store(LANG_KEY, lang);
}

export function chosenTheme() {
  return document.documentElement.dataset.theme || "";
}

export function effectiveTheme() {
  return chosenTheme() || (darkQuery.matches ? "dark" : "light");
}

/** Choosing what the system already shows drops the override. */
export function toggleTheme() {
  const next = effectiveTheme() === "dark" ? "light" : "dark";
  if (next === (darkQuery.matches ? "dark" : "light")) {
    delete document.documentElement.dataset.theme;
    store(THEME_KEY, null);
  } else {
    document.documentElement.dataset.theme = next;
    store(THEME_KEY, next);
  }
}

export function onSystemThemeChange(listener) {
  darkQuery.addEventListener("change", listener);
}
