/**
 * @NApiVersion 2.0
 * @NScriptType ScheduledScript
 */
// N/llm is SuiteScript 2.1 only, so NetSuite refuses the record of this 2.0 script.
define(["N/llm", "N/log"], function (llm, log) {
  function execute() {
    var response = llm.generateText({ prompt: "Summarize today's open orders." });
    log.audit({ title: "Summary", details: response.text });
  }

  return { execute: execute };
});
