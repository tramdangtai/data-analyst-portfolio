# Data Analyst Portfolio - TRAM DANG TAI

A static, JSON-driven project index. No database, no backend, no build step. Profile and contacts live on the [main site](https://tramdangtai.damhoanhien.workers.dev/en/); this repo is the projects only.

**Analytics Engineer / Data Operations** in retail and FMCG. 19 projects, every number measured on a system I built and operated myself. Where a result was not measured, the entry says so.

---

## Selected work

| Period | Project | Measured result |
| --- | --- | --- |
| 2026-11 | [Store Data Mart untangling](https://github.com/tramdangtai/real-world-data-problems/tree/main/02-power-query/split-formula-table-into-input-and-query) | Over 168,000 Excel formulas in the main file down to 0, refresh steps from 5 to 3, all 157 output column names unchanged. |
| 2026-08 | [Planogram Web App (Digital Twin)](https://planogram-demo.damhoanhien.workers.dev/?lang=en) | 3-role web app for a 300+ store, 20 retailer footprint. Edit cycle ~5x faster than Canva. Not in production at handover; one Trade Marketing user adopted it 12 days after I left. The link opens a rebuilt demo with made-up data. |
| 2026-08 | Product image automation | 429 SKUs, ~1.5 person-days of manual work replaced by one formula. Coverage table for all 11,906 items handed over, not yet operational. |
| 2026-07 | Sales Analysis Report | 7 sheets in 5 working days over 10,000+ SKUs and ~300 customer accounts. Created a `customer_group` layer that did not exist: ~300 accounts into ~20 groups. |
| 2026-07 | Operations Manual | 46 markdown files and 11 canvases in 8 folders, written in 7 working days. Still being used 38 days after my last day. |
| 2026-04 | [Four-layer data platform](https://github.com/tramdangtai/lightweight-data-platform-sharepoint) | Refresh from over 45 min to under 5 min. Nobody asked for it. |
| 2026-03 | [Team move from OneDrive to SharePoint](https://github.com/tramdangtai/onedrive-to-sharepoint-migration) | Moved a department off personal accounts after one hit the 1 TB limit. No before and after measurement. |
| 2026-01 | [Barcode inventory audit app](https://github.com/tramdangtai/barcode-inventory-audit-app) | Audited 44,573 SKUs across 5 stores. ~200 barcodes corrected. Board approved company-wide rollout off a single demo. |
| 2025-09 | [Local Replenishment System](https://github.com/tramdangtai/local-replenishment-system) | 6 stores, 40+ vendors, ran 14 months across 3 different Buyers. |
| 2025-09 | [Local Data Repository](https://github.com/tramdangtai/local-data-repository) | Moved vendor status, item status and commission out of one person's memory. Both Buyers self-serve. |
| 2025-07 | [3PL inventory optimization](https://github.com/tramdangtai/3pl-inventory-optimization) | 14,441 imported SKUs, 6 stores, 4 named actions per SKU. Cost saving never measured. |
| 2025-07 | [Dead Stock indicator](https://github.com/tramdangtai/real-world-data-problems) | ~1,200 SKUs flagged, ~3.1 billion VND of inventory value. First time the number existed. |
| 2025-07 | [Collaborative import workflow](https://github.com/tramdangtai/collaborative-import-workflow) | ~3x throughput on shared import data, errors near zero. |
| 2025-06 | [Import data repository](https://github.com/tramdangtai/import-data-repository) | Customs turnaround for a repeat SKU: hours to minutes. |
| 2025-05 | [Stock Value automation](https://github.com/tramdangtai/stock-value-automation) | Company's first stock value report. 40 MB to under 16 MB, load over 15 min to under 2 min. |
| 2025-03 | [Internal web data automation](https://github.com/tramdangtai/internal-web-data-automation) | ~1,000 SKUs collected with Python and Selenium. Manual equivalent: 50 to 83 hours. |
| 2024-12 | [Sales report optimization](https://github.com/tramdangtai/sales-report-optimization) | Over 150 MB to under 26 MB (-83%). Still running 20 months later. |
| 2024-11 | [Data entry automation](https://github.com/tramdangtai/data-entry-automation) | Over 20 min to under 2 min per batch. Used across 2,900+ new SKUs over 18 months. |

Full descriptions, skills and dates of all projects are in [`data/projects.json`](data/projects.json).

---

## How this site works

Static and bilingual. No backend, no build step, no database, no libraries. Everything uses relative paths, so it runs under the GitHub Pages sub-path.

```
index.html               page shell, header, early theme read
assets/css/tokens.css    colors, type, header and price tags, shared byte for byte with the main site
assets/css/fonts/        self-hosted fonts and their licenses
assets/css/style.css     layout of the projects page only
assets/js/main.js        routing, header, loading and error states
assets/js/list.js        list screen and filters
assets/js/detail.js      single project screen
assets/js/data.js        fetching, ordering, filtering, formatting
assets/js/i18n.js        every interface string (vi / en), main site address, email
assets/js/prefs.js       language and theme choices
assets/js/dom.js         DOM helpers
data/projects.json       the 19 projects       (vi)
data/projects.en.json    the same, in English
data/cases.json          small technical cases (vi)
data/cases.en.json       the same, in English
```

`data/profile.json`, `data/profile.en.json` and `data/certs.json` are not read by this site. They stay here because an external PDF export script fetches them over the network.

**Addresses.** `#du-an/<id>` opens one project and `#case/<id>` marks one technical case. `?cty=` filters by company, `?loai=` by type of work, `?lang=vi|en` picks the language.

**Language and theme.** Language comes from `?lang=`, then `localStorage`, then the browser. Theme comes from `?theme=`, then `localStorage`, then the system: `light` and `dark` are saved, `system` drops the saved choice. Links to the main site always carry it.

**To add a project:** append an object to `data/projects.json` **and** `data/projects.en.json` with the same `id`, at the same position. The page lists projects in file order, so keep both sorted by `end`, newest first. Counts on the page are computed.

```json
{
  "id": "short-slug",
  "title": "",
  "company": "gg | ubl | ace",
  "area": "foundation | report | automation | app | process",
  "start": "YYYY-MM",
  "end": "YYYY-MM",
  "summary": "one sentence for the list",
  "metric": { "value": "", "label": "" },
  "description": "<br> breaks a line, <br><br> starts a paragraph",
  "skills": { "technical": [], "soft": [] },
  "company_customer": "",
  "link": ""
}
```

A deep dive also has `"highlight": 1` to `6` (its position in the top section), `"basis"` inside `metric` (what the number was measured on), and:

```json
"deep_dive": { "situation": "", "approach": "", "results": [["measure", "value"]], "outcome": "", "limit": "" }
```

The detail screen of a deep dive shows these sections instead of `description`. `link` may be empty; the page then says the work is internal. A new company or type of work also needs a label in `assets/js/i18n.js`.

**A technical case** is `{ "id", "tool": "Excel | Power Query", "title", "summary", "link" }`.

**To run it locally:** any static server, because `fetch` will not read `file://`.

```bash
python -m http.server 5202
```

---

## Related

| Repo | What is in it |
| --- | --- |
| [real-world-data-problems](https://github.com/tramdangtai/real-world-data-problems) | Excel and Power Query problems from real work, written as Overview / Problem / Constraints / Thinking / Solution / Optimization. |
| [powerbi_projects](https://github.com/tramdangtai/powerbi_projects) | Power BI dashboards: customer churn, failed order analysis. |
| [webscraping_projects](https://github.com/tramdangtai/webscraping_projects) | Python scrapers for Vietnamese financial statement sources. |

📫 tramdangtai.work@gmail.com
