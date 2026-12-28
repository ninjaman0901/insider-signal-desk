// Insider Signal Desk page logic. Shared by manual UI and agent actions.
export const BRIEF_URL = "https://insider-signal-daily.onrender.com/api/brief.json";
let cache = null, cacheAt = 0, filter = "all";
export async function fetchBrief() {
  if (cache && Date.now() - cacheAt < 900000) return cache;
  const r = await fetch(BRIEF_URL);
  if (!r.ok) throw new Error("brief fetch " + r.status);
  cache = await r.json(); cacheAt = Date.now(); return cache;
}
export function summarize(b) {
  const buys = b.signals.filter(s => s.action === "buy");
  const sells = b.signals.filter(s => s.action === "sell");
  return { date: b.date, generated_at: b.generated_at, source: b.source, data_source: b.data_source,
    scanned_count: b.scanned_count, signal_count: b.signals.length,
    zero_result: b.signals.length === 0,
    zero_result_note_en: b.zero_result_note_en || null, zero_result_note_zh: b.zero_result_note_zh || null,
    top_buys: buys.slice(0, 5), notable_sells: sells.slice(0, 3),
    honesty: b.data_source === "snapshot" ? "Snapshot data, not live. State the data date." :
      `Live EDGAR scan of latest ${b.scanned_count} Form 4 filings, not all filings that day.` };
}
export class App {
  static page = {
    async getBrief() { return summarize(await fetchBrief()); },
    async lookupTicker(ticker) {
      const b = await fetchBrief(); const t = String(ticker || "").toUpperCase().trim();
      const hits = (b.by_ticker && b.by_ticker[t]) || b.signals.filter(s => s.ticker === t);
      return { ticker: t, found: hits.length > 0, signals: hits,
        note: hits.length ? "" : `No ${t} signal in the latest ${b.scanned_count} Form 4 filings scanned (${b.date}). Absence is not evidence of no trading.` };
    },
    async getBuys() { const b = await fetchBrief();
      return { date: b.date, buys: b.signals.filter(s => s.action === "buy"),
        zero_result_note_en: b.signals.length ? null : (b.zero_result_note_en || "No signals today.") }; },
    async skepticCheck(ticker) {
      const r = await App.page.lookupTicker(ticker);
      const caveats = ["Signal score is a heuristic, not investment advice.",
        "Open-market buys are stronger than sells; sells are capped weak signals.",
        "10b5-1 planned trades and option exercises are filtered out.",
        "Scan covers latest filings only; absence proves nothing."];
      return { ...r, caveats }; },
    setFilter(f) { if (!["all","buy","sell"].includes(f)) return { ok:false, reason:"filter must be all, buy or sell" };
      filter = f; if (typeof document !== "undefined") renderSignals(); return { ok:true, filter }; },
    getFilter() { return filter; }
  };
}
export async function renderSignals() {
  const el = document.querySelector("#signals"); if (!el) return;
  try {
    const b = await fetchBrief(); const s = summarize(b);
    document.querySelector("#meta").textContent =
      `${s.date} · ${s.source} · scanned ${s.scanned_count} filings · ${s.data_source} · generated ${s.generated_at}`;
    if (s.zero_result) { el.innerHTML = `<p class="zero">${s.zero_result_note_en || "No open-market insider buys or sales passed the noise filters today."}</p>`; return; }
    const rows = b.signals.filter(x => filter === "all" || x.action === filter).map(x =>
      `<article class="card ${x.action}"><h3>${x.ticker} <span>${x.action.toUpperCase()}</span></h3>
       <p>${x.company}</p><p>${x.insider_name} — ${x.role}</p>
       <p>${x.shares.toLocaleString()} shares · $${x.value_usd.toLocaleString()} · score ${x.score}/100</p>
       <p class="zh">${x.one_line_zh || ""}</p></article>`).join("");
    el.innerHTML = rows || `<p class="zero">No ${filter} signals in this scan.</p>`;
  } catch (e) { el.innerHTML = `<p class="zero">Could not load live brief: ${e.message}. Try again shortly.</p>`; }
}
if (typeof document !== "undefined") {
  document.querySelectorAll("[data-filter]").forEach(btn =>
    btn.addEventListener("click", () => App.page.setFilter(btn.dataset.filter)));
  renderSignals();
}
