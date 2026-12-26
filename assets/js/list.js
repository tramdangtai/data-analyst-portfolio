/* The list screen: intro, filters, project rows and technical cases. */

import { casesByTool, displayOrder, formatPeriod, isWebLink, matches } from "./data.js";
import { el, externalLink, plainMetric, tag } from "./dom.js";
import { fill } from "./i18n.js";

const FILTERS = [
  { key: "company", label: "filterCompany", id: "loc-cty" },
  { key: "area", label: "filterArea", id: "loc-loai" },
];

function projectRow(project, t) {
  const company = t.company[project.company] || t.missing;
  return el(
    "li",
    { class: project.highlight ? "dong dong--sau" : "dong" },
    el(
      "p",
      { class: "dong__meta" },
      el("span", {}, company),
      el("span", { class: "dong__luc" }, formatPeriod(project, t)),
    ),
    el(
      "div",
      { class: "dong__than" },
      el(
        "h3",
        { class: "dong__ten" },
        el("a", { href: `#du-an/${project.id}`, "data-project": project.id }, project.title || t.missing),
      ),
      el("p", {}, project.summary || t.missing),
    ),
    project.metric && el(
      "div",
      { class: "dong__so" },
      project.highlight ? tag(project.metric) : plainMetric(project.metric),
    ),
  );
}

function projectSection(title, projects, t) {
  if (projects.length === 0) return null;
  return el(
    "section",
    { class: "muc" },
    el("h2", {}, title),
    el("ul", { class: "ds" }, projects.map((p) => projectRow(p, t))),
  );
}

function caseRow(item, t, openId) {
  const open = item.id === openId;
  const title = item.title || t.missing;
  return el(
    "li",
    { class: open ? "dong dong--case dong--mo" : "dong dong--case", id: `case-${item.id}`, tabindex: "-1" },
    open && el("p", { class: "dong__dau" }, t.caseOpen),
    isWebLink(item.link)
      ? externalLink(item.link, t, { class: "dong__case in-url" }, title)
      : el("span", { class: "dong__case" }, title),
    el("p", {}, item.summary || t.missing),
  );
}

function caseSection(cases, t, openId) {
  if (cases.length === 0) return null;
  return el(
    "section",
    { class: "muc" },
    el("h2", {}, t.sectionCases),
    casesByTool(cases).map((group) => [
      el("h3", { class: "nhom" }, group.tool),
      el("ul", { class: "ds" }, group.items.map((item) => caseRow(item, t, openId))),
    ]),
  );
}

/** Each option counts what it would show while the other filter stays as is. */
function fillOptions(select, key, projects, filters, t) {
  const count = (value) => projects.filter((p) => matches(p, { ...filters, [key]: value })).length;
  const options = [el("option", { value: "" }, fill(t.filterAll, { n: count("") }))];
  for (const [value, label] of Object.entries(t[key])) {
    const n = count(value);
    options.push(el(
      "option",
      { value, disabled: n === 0 && filters[key] !== value },
      fill(t.filterOption, { label, n }),
    ));
  }
  select.replaceChildren(...options);
  select.value = filters[key];
}

export function listView({ t, data, filters, openCaseId, onFilter }) {
  const { projects, cases } = data;
  const { deep, other } = displayOrder(projects);
  let current = { ...filters };

  const selects = FILTERS.map(({ key, label, id }) => {
    const select = el("select", { class: "chon", id, onchange: () => apply({ [key]: select.value }) });
    return { key, select, field: el("div", {}, el("label", { for: id }, t[label]), select) };
  });
  const status = el("p", { role: "status" });
  const clear = el("button", { type: "button", class: "nut khong-in", onclick: () => reset() }, t.clearFilters);
  const results = el("div", {});

  function update() {
    for (const { key, select } of selects) fillOptions(select, key, projects, current, t);
    const shown = projects.filter((p) => matches(p, current));
    status.textContent = fill(t.showing, { shown: shown.length, total: projects.length });
    clear.hidden = !current.company && !current.area;

    if (projects.length === 0) {
      results.replaceChildren(el("p", { class: "bao" }, t.noProjects));
    } else if (shown.length === 0) {
      const message = current.company && current.area
        ? fill(t.emptyBoth, { company: t.company[current.company], area: t.area[current.area] })
        : t.emptyOne;
      results.replaceChildren(el(
        "div",
        { class: "bao" },
        el("p", {}, message),
        el("button", { type: "button", class: "nut nut--chinh", onclick: () => reset() }, t.clearFilters),
      ));
    } else {
      results.replaceChildren(...[
        projectSection(t.sectionDeep, deep.filter((p) => matches(p, current)), t),
        projectSection(t.sectionOther, other.filter((p) => matches(p, current)), t),
      ].filter(Boolean));
    }
  }

  function apply(change) {
    current = { ...current, ...change };
    onFilter(current);
    update();
  }

  function reset() {
    apply({ company: "", area: "" });
    selects[0].select.focus();
  }

  update();
  return el(
    "div",
    {},
    el("p", { class: "gioi-thieu" }, t.introLead, " ", el("a", { "data-home": "" }, t.introLink)),
    el("h1", { tabindex: "-1" }, t.heading),
    el("p", { class: "dem" }, fill(t.summaryLine, {
      projects: projects.length, deep: deep.length, cases: cases.length,
    })),
    el("div", { class: "loc khong-in" }, selects.map((s) => s.field)),
    el("div", { class: "trang-thai" }, status, clear),
    results,
    caseSection(cases, t, openCaseId),
  );
}
