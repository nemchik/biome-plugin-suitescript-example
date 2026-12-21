/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
import type { EntryPoints } from "N/types";

export function onRequest(context: EntryPoints.Suitelet.onRequestContext): void {
  context.response.write("Hello from a Suitelet");
}
