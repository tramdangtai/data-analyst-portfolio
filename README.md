# Data Analyst Portfolio - TRAM DANG TAI

A static, JSON-driven portfolio. No database, no backend, no build step. Open `index.html` and it renders from four data files.

**Analytics Engineer / Data Operations** in retail and FMCG. 17 projects, every number measured on a system I built and operated myself. Where a result was not measured, the entry says so.

---

## Selected work

| Period | Project | Measured result |
| --- | --- | --- |
| 2026-08 | [Planogram Web App (Digital Twin)](https://ubl-digital-twin.vercel.app) | 3-role web app for a 300+ store, 20 retailer footprint. Edit cycle ~5x faster than Canva. Not in production at handover; one Trade Marketing user adopted it 12 days after I left. |
| 2026-08 | Product image automation | 429 SKUs, ~1.5 person-days of manual work replaced by one formula. Coverage table for all 11,906 items handed over, not yet operational. |
| 2026-07 | Sales Analysis Report | 7 sheets in 5 working days over 10,000+ SKUs and ~300 customer accounts. Created a `customer_group` layer that did not exist: ~300 accounts into ~20 groups. |
| 2026-07 | Operations Manual | 46 markdown files and 11 canvases in 8 folders, written in 7 working days. Still being used 38 days after my last day. |
| 2026-01 | [Barcode inventory audit app](https://github.com/tramdangtai/barcode-inventory-audit-app) | Audited 44,573 SKUs across 5 stores. ~200 barcodes corrected. Board approved company-wide rollout off a single demo. |
| 2025-12 | [Four-layer data platform](https://github.com/tramdangtai/lightweight-data-platform-sharepoint) | Refresh from over 45 min to under 5 min. Nobody asked for it. |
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

Full descriptions, skills and dates are in [`data/projects.json`](data/projects.json).

---

## How this site works

Static and bilingual. No backend, no build step, no database.

```
index.html             layout only, no content
assets/js/main.js      language handling, fetches the JSON and renders
assets/css/style.css
data/profile.json      name, headline, summary, contacts   (vi)
data/profile.en.json   the same, in English
data/projects.json     the 17 projects above               (vi)
data/projects.en.json  the same, in English
data/certs.json        certificates      (not translated: course names)
data/posts.json        LinkedIn posts    (not translated: original Vietnamese)
```

**Language.** The page picks English unless the browser asks for Vietnamese, and the two buttons in the header override that. The choice is remembered in `localStorage`. Section headings and labels live in the `I18N` object at the top of `main.js`; only `profile` and `projects` have translated data files, listed in the `TRANSLATED` set.

**To add a project:** append an object to `data/projects.json` **and** `data/projects.en.json`, then commit. Entries render newest first, so keep both arrays sorted by `end` descending. The two files must stay in the same order, because they are separate lists, not a merged one.

```json
{
  "title": "",
  "start": "YYYY-MM",
  "end": "YYYY-MM",
  "description": "Dùng <br> để xuống dòng",
  "skills": { "technical": [], "soft": [] },
  "company_customer": "",
  "link": ""
}
```

`link` may be an empty string. Internal work with no public artifact renders a note instead of a dead link.

**To run it locally:** any static server, because `fetch` will not read `file://`.

```bash
npx serve .
```

---

## Related

| Repo | What is in it |
| --- | --- |
| [real-world-data-problems](https://github.com/tramdangtai/real-world-data-problems) | Excel and Power Query problems from real work, written as Overview / Problem / Constraints / Thinking / Solution / Optimization. |
| [powerbi_projects](https://github.com/tramdangtai/powerbi_projects) | Power BI dashboards: customer churn, failed order analysis. |
| [webscraping_projects](https://github.com/tramdangtai/webscraping_projects) | Python scrapers for Vietnamese financial statement sources. |

📫 tramdangtai.work@gmail.com
