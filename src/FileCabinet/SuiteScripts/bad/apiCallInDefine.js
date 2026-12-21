/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define(["N/search"], (search) => {
  // search.create runs while define runs, so NetSuite refuses the script record.
  const openOrders = search.create({
    type: "salesorder",
    filters: [["status", "anyof", "SalesOrd:B"]],
    columns: ["tranid"],
  });

  function onRequest(context) {
    const count = openOrders.runPaged().count;
    context.response.write(`Open orders: ${count}`);
  }

  return { onRequest };
});
