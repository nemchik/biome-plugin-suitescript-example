/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define(["N/https"], (https) => {
  // noHardcodedSecrets is opt-in, in no preset: configs/strict.json adds it.
  const apiKey = "example-key-not-a-real-secret";

  function onRequest(context) {
    const response = https.get({
      url: "https://api.example.com/rates",
      headers: { "X-Api-Key": apiKey },
    });
    context.response.write(response.body);
  }

  return { onRequest };
});
