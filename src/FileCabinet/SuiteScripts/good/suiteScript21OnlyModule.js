/**
 * @NApiVersion 2.1
 * @NScriptType ScheduledScript
 */
define(["N/llm", "N/log"], (llm, log) => {
  function execute() {
    const response = llm.generateText({ prompt: "Summarize today's open orders." });
    log.audit({ title: "Summary", details: response.text });
  }

  return { execute };
});
