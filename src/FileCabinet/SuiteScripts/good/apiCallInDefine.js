/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define(["N/search"], (search) => {
  function onRequest(context) {
    // Build the search inside the entry point, once NetSuite runs the script.
    const openOrders = search.create({
      type: "salesorder",
      filters: [["status", "anyof", "SalesOrd:B"]],
      columns: ["tranid"],
    });
    const count = openOrders.runPaged().count;
    context.response.write(`Open orders: ${count}`);
  }

  return { onRequest };
});
