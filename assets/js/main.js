/* Entry point: routing, header, and which screen state is on the page.
   State precedence: error, loading, not found, empty, data. */

import { cachedData, loadData } from "./data.js";
import { detailView } from "./detail.js";
import { el } from "./dom.js";
import { HOME_URL, I18N } from "./i18n.js";
import { listView } from "./list.js";
import { chosenTheme, effectiveTheme, initialLang, onSystemThemeChange, saveLang, toggleTheme } from "./prefs.js";

const SKELETON_ROWS = 6;

const main = document.getElementById("noi-dung");
const byId = (id) => document.getElementById(id);

const state = {
  lang: initialLang(),
  failed: false,
  view: "",
  listScroll: 0,
  lastProjectId: "",
  followedLink: false,
};

const strings = () => I18N[state.lang];

function parseRoute() {
  const found = /^#(du-an|case)\/(.*)$/.exec(location.hash);
  if (!found) return { name: "list", id: "" };
  return { name: found[1] === "case" ? "case" : "project", id: found[2] };
}

function readFilters() {
  const params = new URLSearchParams(location.search);
  const known = (table, value) => (Object.hasOwn(table, value || "") ? value : "");
  return {
    company: known(strings().company, params.get("cty")),
    area: known(strings().area, params.get("loai")),
  };
}

function replaceQuery(changes) {
  const url = new URL(location.href);
  for (const [name, value] of Object.entries(changes)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  history.replaceState(history.state, "", url);
}

/** English stays visible in the address; Vietnamese only replaces an existing parameter. */
function syncLangParam() {
  if (state.lang === "en" || new URLSearchParams(location.search).has("lang")) {
    replaceQuery({ lang: state.lang });
  }
}

function homeHref(hash = "") {
  const url = new URL(state.lang === "en" ? "en/" : "", HOME_URL);
  url.searchParams.set("theme", chosenTheme() || "system");
  url.hash = hash;
  return url.href;
}

/** Every link to the main site carries the current language and theme. */
function syncHomeLinks() {
  for (const link of document.querySelectorAll("a[data-home]")) link.href = homeHref(link.dataset.home);
}

function shareUrl(id) {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set("lang", state.lang);
  url.hash = `du-an/${id}`;
  return url.href;
}

function renderHeader() {
  const t = strings();
  document.documentElement.lang = state.lang;
  document.querySelector('meta[name="description"]').content = t.description;
  byId("bo-qua").textContent = t.skip;
  byId("dieu-huong").setAttribute("aria-label", t.navLabel);
  const labels = { ten: t.ownerName, "ho-so": t.navProfile, "du-an": t.navProjects, "lien-lac": t.navContact };
  for (const [id, text] of Object.entries(labels)) byId(`nav-${id}`).textContent = text;
  syncHomeLinks();
  const lang = byId("doi-ngon-ngu");
  lang.textContent = t.langShort;
  lang.lang = state.lang === "vi" ? "en" : "vi";
  lang.setAttribute("aria-label", t.langLabel);
  renderThemeButton();
}

function renderThemeButton() {
  const dark = effectiveTheme() === "dark";
  byId("doi-nen").setAttribute("aria-label", dark ? strings().toLight : strings().toDark);
  byId("icon-sang").toggleAttribute("hidden", !dark);
  byId("icon-toi").toggleAttribute("hidden", dark);
  const surface = getComputedStyle(document.documentElement).getPropertyValue("--surface").trim();
  document.querySelector('meta[name="theme-color"]').content = surface;
}

function loadingView(t) {
  return el(
    "div",
    { class: "xuong" },
    el("p", { class: "an", role: "status" }, t.loading),
    Array.from({ length: SKELETON_ROWS }, () => el(
      "div",
      { class: "dong", "aria-hidden": "true" },
      el("span", { class: "khung khung--ngan" }),
      el("span", { class: "khung khung--dai" }),
      el("span", { class: "khung khung--ngan" }),
    )),
  );
}

function messageView(message, action) {
  return el("div", { class: "bao bao--trang" }, el("h1", { tabindex: "-1" }, message), action);
}

function buildView(route, data, animate) {
  const t = strings();
  if (state.failed) {
    const retry = el("button", { type: "button", class: "nut nut--chinh", onclick: retryLoad }, t.retry);
    return { name: "error", title: t.listTitle, node: messageView(t.loadError, retry) };
  }
  if (!data) return { name: "loading", title: t.listTitle, node: loadingView(t) };

  const project = route.name === "project" && data.projects.find((p) => p.id === route.id);
  const missingCase = route.name === "case" && !data.cases.some((c) => c.id === route.id);
  if ((route.name === "project" && !project) || missingCase) {
    const seeAll = el("a", { href: "./", class: "nut nut--chinh", onclick: goToList }, t.seeAll);
    return { name: "missing", title: t.listTitle, node: messageView(t.notFound, seeAll) };
  }
  if (project) {
    return {
      name: "detail",
      title: `${project.title} | ${t.ownerName}`,
      node: detailView({ t, data, project, shareUrl: shareUrl(project.id), onBack: goToList, animate }),
    };
  }
  return {
    name: "list",
    title: t.listTitle,
    node: listView({
      t,
      data,
      filters: readFilters(),
      openCaseId: route.name === "case" ? route.id : "",
      onFilter: ({ company, area }) => replaceQuery({ cty: company, loai: area }),
    }),
  };
}

/** Draws the current route. `moveFocus` is off when only the wording changes. */
function render({ moveFocus = true, animate = false } = {}) {
  const route = parseRoute();
  const previous = state.view;
  const view = buildView(route, cachedData(state.lang), animate);
  state.view = view.name;
  main.replaceChildren(view.node);
  syncHomeLinks();
  main.setAttribute("aria-busy", String(view.name === "loading"));
  document.title = view.title;
  if (view.name === "detail") state.lastProjectId = route.id;
  if (moveFocus && view.name !== "loading") settle(route, view.name, previous);
}

/** Puts scroll position and focus where the reader expects them after a change. */
function settle(route, view, previous) {
  const focus = (node) => node?.focus({ preventScroll: true });
  if (view === "detail" || view === "missing") {
    window.scrollTo(0, 0);
    focus(main.querySelector("h1"));
  } else if (view === "list" && route.name === "case") {
    const row = byId(`case-${route.id}`);
    row.scrollIntoView({ block: "start" });
    focus(row);
  } else if (view === "list" && (previous === "detail" || previous === "missing")) {
    window.scrollTo(0, state.listScroll);
    focus(main.querySelector(`[data-project="${CSS.escape(state.lastProjectId)}"]`) || main.querySelector("h1"));
  }
}

function rememberListPosition() {
  if (state.view === "list") state.listScroll = window.scrollY;
}

function goToList(event) {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  rememberListPosition();
  history.pushState(null, "", `${location.pathname}${location.search}`);
  render();
}

async function load() {
  const lang = state.lang;
  state.failed = false;
  if (!cachedData(lang)) {
    main.setAttribute("aria-busy", "true");
    if (state.view === "" || state.view === "error") render();
  }
  try {
    await loadData(lang);
  } catch (error) {
    console.error(error);
    if (lang !== state.lang) return;
    state.failed = true;
  }
  if (lang !== state.lang) return; // a newer language choice owns the screen
  render({ moveFocus: ["", "loading", "error"].includes(state.view) });
}

/* The retry button leaves the page, so focus has to land somewhere. */
async function retryLoad() {
  await load();
  main.querySelector("h1")?.focus({ preventScroll: true });
}

function switchLang() {
  rememberListPosition();
  state.lang = state.lang === "vi" ? "en" : "vi";
  saveLang(state.lang);
  replaceQuery({ lang: state.lang });
  renderHeader();
  load();
}

history.scrollRestoration = "manual";

byId("doi-ngon-ngu").addEventListener("click", switchLang);
byId("doi-nen").addEventListener("click", () => {
  toggleTheme();
  renderHeader();
});
onSystemThemeChange(renderThemeButton);
byId("bo-qua").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
});
byId("nav-du-an").addEventListener("click", goToList);
document.addEventListener("click", (event) => {
  if (!event.target.closest('a[href^="#du-an/"]')) return;
  rememberListPosition();
  state.followedLink = true;
});
window.addEventListener("popstate", () => {
  rememberListPosition();
  const animate = state.followedLink;
  state.followedLink = false;
  syncLangParam();
  render({ animate });
});

syncLangParam();
renderHeader();
load();
