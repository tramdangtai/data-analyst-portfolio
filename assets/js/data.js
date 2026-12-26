/* Loading the JSON files and the pure rules applied to them. No DOM here. */

import { fill } from "./i18n.js";

const TIMEOUT_MS = 10000;
const TOOL_ORDER = ["Excel", "Power Query"];
const cache = new Map();

async function getList(url) {
  const response = await fetch(url, { cache: "no-cache", signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  const list = await response.json();
  if (!Array.isArray(list)) throw new Error(`Expected a list in ${url}`);
  return list;
}

export function cachedData(lang) {
  return cache.get(lang);
}

export async function loadData(lang) {
  if (!cache.has(lang)) {
    const suffix = lang === "en" ? ".en" : "";
    const [projects, cases] = await Promise.all([
      getList(`data/projects${suffix}.json`),
      getList(`data/cases${suffix}.json`),
    ]);
    cache.set(lang, { projects, cases });
  }
  return cache.get(lang);
}

/** Deep dives first in `highlight` order, then the rest in file order. */
export function displayOrder(projects) {
  const deep = projects.filter((p) => p.highlight).sort((a, b) => a.highlight - b.highlight);
  return { deep, other: projects.filter((p) => !p.highlight) };
}

export function matches(project, filters) {
  return (!filters.company || project.company === filters.company)
    && (!filters.area || project.area === filters.area);
}

export function casesByTool(cases) {
  const tools = [...new Set([...TOOL_ORDER, ...cases.map((c) => c.tool)])];
  return tools
    .map((tool) => ({ tool, items: cases.filter((c) => c.tool === tool) }))
    .filter((group) => group.items.length > 0);
}

function formatMonth(value, t) {
  const found = /^(\d{4})-(\d{2})$/.exec(value || "");
  const month = found && t.months[Number(found[2]) - 1];
  return month ? fill(t.month, { month, year: found[1] }) : "";
}

export function formatPeriod(project, t) {
  const from = formatMonth(project.start, t);
  const to = formatMonth(project.end, t);
  if (!from || !to) return from || to || t.missing;
  return from === to ? from : fill(t.range, { from, to });
}

/** "a<br>b<br><br>c" becomes [["a", "b"], ["c"]]. The markup is never injected. */
export function toParagraphs(text) {
  return String(text || "")
    .split(/(?:<br\s*\/?>\s*){2,}/i)
    .map((block) => block.split(/<br\s*\/?>/i).map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0);
}

export function isWebLink(link) {
  return /^https?:\/\//i.test(link || "");
}
