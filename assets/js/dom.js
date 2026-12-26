/* Small DOM builders. Text always goes in as text nodes. */

export function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
    else node.setAttribute(name, value === true ? "" : value);
  }
  node.append(...children.flat(Infinity).filter((c) => c !== undefined && c !== null && c !== false && c !== ""));
  return node;
}

export function externalLink(href, t, attributes, ...children) {
  return el(
    "a",
    { ...attributes, href, target: "_blank", rel: "noopener" },
    ...children,
    el("span", { class: "an" }, ` ${t.newTab}`),
  );
}

/** The yellow price tag for a measured number, hanging under its rail. */
export function tag(metric) {
  return el(
    "div",
    { class: "ray" },
    el(
      "div",
      { class: "tem" },
      el("span", { class: "tem__so" }, metric.value),
      el(
        "span",
        { class: "tem__chu" },
        el("span", { class: "tem__nghia" }, metric.label),
        metric.basis && el("span", { class: "tem__do" }, metric.basis),
      ),
    ),
  );
}

export function plainMetric(metric) {
  return el(
    "p",
    { class: "so" },
    el("strong", { class: "so__gia" }, metric.value),
    " ",
    el("span", { class: "so__nhan" }, metric.label),
  );
}
