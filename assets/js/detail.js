/* The screen for one project. */

import { displayOrder, formatPeriod, isWebLink, toParagraphs } from "./data.js";
import { el, externalLink, plainMetric, tag } from "./dom.js";
import { EMAIL, fill } from "./i18n.js";

function paragraphs(text) {
  return toParagraphs(text).map((lines) => el(
    "p",
    {},
    lines.map((line, index) => (index === 0 ? line : [el("br"), line])),
  ));
}

function textSection(title, text, className) {
  if (!text) return null;
  return el("section", { class: className }, el("h2", {}, title), paragraphs(text));
}

function resultsSection(rows, t) {
  if (!rows || rows.length === 0) return null;
  return el(
    "section",
    {},
    el("h2", {}, t.results),
    el(
      "table",
      { class: "bang" },
      el("caption", { class: "an" }, t.resultsCaption),
      el("thead", {}, el("tr", {}, el("th", { scope: "col" }, t.measure), el("th", { scope: "col" }, t.value))),
      el("tbody", {}, rows.map(([name, value]) => el(
        "tr",
        {},
        el("th", { scope: "row" }, name),
        el("td", {}, value),
      ))),
    ),
  );
}

function body(project, t) {
  const deep = project.deep_dive;
  if (!deep) {
    const text = paragraphs(project.description);
    return text.length > 0 ? text : el("p", {}, t.missing);
  }
  return [
    textSection(t.situation, deep.situation),
    textSection(t.approach, deep.approach),
    resultsSection(deep.results, t),
    textSection(t.outcome, deep.outcome),
    textSection(t.limit, deep.limit, "gioi-han"),
  ];
}

/** Reports success only after the browser confirms the clipboard write. */
function copyControl(url, t) {
  const status = el("p", { role: "status", class: "chep__bao" });
  const fallback = el("input", {
    class: "chon", type: "text", readonly: true, value: url, "aria-label": t.copyField, hidden: true,
  });
  const button = el("button", {
    type: "button",
    class: "nut",
    onclick: async () => {
      try {
        await navigator.clipboard.writeText(url);
        status.textContent = t.copied;
        fallback.hidden = true;
      } catch {
        status.textContent = t.copyFailed;
        fallback.hidden = false;
        fallback.select();
      }
    },
  }, t.copyLink);
  return el("div", { class: "chep khong-in" }, button, status, fallback);
}

function fact(name, value) {
  return [el("dt", {}, name), el("dd", {}, value)];
}

/** The number appears once per layout: under the title when narrow, in the right column when wide. */
function metricBlock(project, className) {
  if (!project.metric) return null;
  return el("div", { class: className }, project.highlight ? tag(project.metric) : plainMetric(project.metric));
}

function facts(project, t, shareUrl) {
  const skills = project.skills || {};
  const list = (values) => (values && values.length > 0 ? values.join(", ") : t.missing);
  return el(
    "aside",
    { class: "ct__tin", "aria-label": t.factsLabel },
    el(
      "dl",
      {},
      // below the two-column width these two only repeat the line under the title
      el("div", { class: "ct__lap" }, fact(t.customer, project.company_customer || t.company[project.company] || t.missing)),
      el("div", { class: "ct__lap" }, fact(t.period, formatPeriod(project, t))),
      fact(t.technical, list(skills.technical)),
      fact(t.soft, list(skills.soft)),
    ),
    isWebLink(project.link)
      ? externalLink(project.link, t, { class: "nut nut--chinh in-url" }, t.viewProject)
      : el("p", { class: "noi-bo" }, t.noLink),
    copyControl(shareUrl, t),
    metricBlock(project, "ct__so-phai"),
  );
}

export function detailView({ t, data, project, shareUrl, onBack, animate }) {
  const { deep, other } = displayOrder(data.projects);
  const order = [...deep, ...other];
  const next = order.length > 1 ? order[(order.indexOf(project) + 1) % order.length] : null;
  const title = project.title || t.missing;
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(fill(t.askSubject, { title }))}`;

  return el(
    "article",
    { class: animate ? "ct vao" : "ct" },
    el("p", { class: "ct__ve khong-in" }, el("a", { href: "./", class: "nut", onclick: onBack }, t.back)),
    el(
      "header",
      { class: "ct__dau" },
      el("h1", { tabindex: "-1" }, title),
      el("p", { class: "dem" }, `${t.company[project.company] || t.missing} · ${formatPeriod(project, t)}`),
    ),
    metricBlock(project, "ct__so-tren"),
    el("div", { class: "ct__than" }, body(project, t)),
    facts(project, t, shareUrl),
    el(
      "footer",
      { class: "ct__cuoi khong-in" },
      el("a", { href: mail, class: "nut" }, t.ask),
      el("p", { class: "ct__thu" }, EMAIL),
      next && el(
        "p",
        {},
        el("span", { class: "ct__nhan" }, t.next),
        el("a", { href: `#du-an/${next.id}`, class: "ct__tiep" }, next.title || t.missing),
      ),
    ),
  );
}
