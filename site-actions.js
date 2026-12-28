import { App } from "./script.js";
class SiteActions {
  static registerActions(actions) {
    actions.register({ name:"get_brief", effect:"read",
      description:"Read today's insider signal brief from live SEC EDGAR Form 4 data: date, scanned count, top buys, notable sells, zero-result note. Call before answering about today's signals.",
      inputSchema:{type:"object",properties:{},additionalProperties:false},
      execute: async () => App.page.getBrief() });
    actions.register({ name:"lookup_ticker", effect:"read",
      description:"Look up one ticker in today's insider signals. Returns found signals or an honest absence note.",
      inputSchema:{type:"object",additionalProperties:false,required:["ticker"],
        properties:{ticker:{type:"string",minLength:1,maxLength:10,description:"Ticker symbol, e.g. JUSH"}}},
      execute: async a => App.page.lookupTicker(a.ticker) });
    actions.register({ name:"get_buys", effect:"read",
      description:"List only open-market insider buys from today's brief, insiders spending their own money.",
      inputSchema:{type:"object",properties:{},additionalProperties:false},
      execute: async () => App.page.getBuys() });
    actions.register({ name:"skeptic_check", effect:"read",
      description:"Skeptic review of a ticker signal: caveats, weak-signal warnings, what the data does not prove.",
      inputSchema:{type:"object",additionalProperties:false,required:["ticker"],
        properties:{ticker:{type:"string",minLength:1,maxLength:10}}},
      execute: async a => App.page.skepticCheck(a.ticker) });
    actions.register({ name:"set_filter", effect:"write",
      description:"Set the page signal filter to all, buy or sell. Reversible page view change only.",
      inputSchema:{type:"object",additionalProperties:false,required:["filter"],
        properties:{filter:{type:"string",enum:["all","buy","sell"]}}},
      execute: a => App.page.setFilter(a.filter) });
  }
}
export const registerActions = SiteActions.registerActions;
