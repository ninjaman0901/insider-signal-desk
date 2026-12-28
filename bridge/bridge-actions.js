// Reads shared with other agent sites. Public brief data only, same as page shows.
import { App } from "../script.js";
class BridgeActions {
  static registerActions(actions) {
    const defs = [
      ["get_brief","Read today's insider signal brief from live SEC EDGAR Form 4 data.",{},async()=>App.page.getBrief()],
      ["lookup_ticker","Look up one ticker in today's insider signals.",{ticker:{type:"string",minLength:1,maxLength:10}},async a=>App.page.lookupTicker(a.ticker)],
      ["get_buys","List only open-market insider buys from today's brief.",{},async()=>App.page.getBuys()],
      ["skeptic_check","Skeptic caveats for a ticker signal.",{ticker:{type:"string",minLength:1,maxLength:10}},async a=>App.page.skepticCheck(a.ticker)],
    ];
    for (const [name,description,props,execute] of defs) {
      actions.register({ name, description, effect:"read", availability:"bridge",
        callerOrigins:["*"],
        inputSchema:{type:"object",additionalProperties:false,properties:props,
          required:Object.keys(props)}, execute });
    }
  }
}
export const registerActions = BridgeActions.registerActions;
