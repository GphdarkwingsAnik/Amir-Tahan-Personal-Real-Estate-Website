/**
 * Sample Divar's public search feed for Mashhad apartment listings.
 * Aggregated medians only; no personal data and no ad republication.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cache = path.join(here, ".cache");
fs.mkdirSync(cache, { recursive: true });

const API = "https://api.divar.ir/v8/postlist/w/search";
const CITY = "3";
const PAGES = Number(process.env.PAGES || 32);
const DELAY = Number(process.env.DELAY || 700);

async function search(category) {
  const records = [];
  const seen = new Set();
  let pagination = null;
  for (let page = 1; page <= PAGES; page += 1) {
    const body = {
      city_ids: [CITY],
      search_data: { form_data: { data: { category: { str: { value: category } } } } },
    };
    if (pagination) body.pagination_data = { ...pagination, page };
    const res = await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) {
      console.log(category, "page", page, "HTTP", res.status);
      break;
    }
    const json = await res.json();
    const rows = (json.list_widgets || []).filter((w) => w.widget_type === "POST_ROW");
    let added = 0;
    for (const row of rows) {
      const d = row.data;
      const token = d.action?.payload?.token;
      if (!token || seen.has(token)) continue;
      seen.add(token);
      added += 1;
      records.push({
        token,
        title: d.title || "",
        district: d.action?.payload?.web_info?.district_persian || "",
        top: d.top_description_text || "",
        middle: d.middle_description_text || "",
        bottom: d.bottom_description_text || "",
      });
    }
    console.log(category, "page", page, "rows", rows.length, "new", added, "total", records.length);
    if (!json.pagination?.has_next_page) break;
    pagination = json.pagination.data;
    if (!pagination) break;
    await new Promise((r) => setTimeout(r, DELAY));
  }
  return records;
}

const sale = await search("apartment-sell");
fs.writeFileSync(path.join(cache, "listings-sale.json"), JSON.stringify(sale), "utf8");
console.log("sale total", sale.length);

const rent = await search("apartment-rent");
fs.writeFileSync(path.join(cache, "listings-rent.json"), JSON.stringify(rent), "utf8");
console.log("rent total", rent.length);
