/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
import type { EntryPoints } from "N/types";

// A Suitelet's entry point is onRequest. This file exports handleRequest instead, so once it is
// compiled, NetSuite refuses the script record.
export function handleRequest(context: EntryPoints.Suitelet.onRequestContext): void {
  context.response.write("Hello from a Suitelet");
}
