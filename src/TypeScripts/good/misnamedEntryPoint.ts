/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
// Keep the tag block first, apart from the imports: some compilers drop a block that sits right on one.
import type { EntryPoints } from "N/types";

export function onRequest(context: EntryPoints.Suitelet.onRequestContext): void {
  context.response.write("Hello from a Suitelet");
}
