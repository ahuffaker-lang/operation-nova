// Fire-and-forget POST to GAS logging endpoint.
// Set window.GAS_ENDPOINT in index.html after deploying your GAS web app with doPost().
// If not configured, falls back to console.log only.

function logToSheet(data) {
  const payload = Object.assign({
    timestamp: new Date().toISOString(),
    game: 'operation-nova'
  }, data);

  if (window.console) {
    console.log('[Logger]', payload);
  }

  const endpoint = window.GAS_ENDPOINT;
  if (!endpoint) return;

  fetch(endpoint, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).catch(function () {});
}
