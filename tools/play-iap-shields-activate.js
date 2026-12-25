// Activate the Snow Rush one-time product purchase options. Usage: node tools/play-iap-activate.js
const { google } = require('googleapis');
(async () => {
  const auth = new google.auth.GoogleAuth({ keyFile: 'C:/Users/96896/Downloads/adawati-challenges-2c5b9e85d41e.json', scopes: ['https://www.googleapis.com/auth/androidpublisher'] });
  const ap = google.androidpublisher({ version: 'v3', auth });
  const pkg = 'space.adawati.app';
  const requests = ['sr_shield1', 'sr_shield5', 'sr_shield10'].map(id => ({ packageName: pkg, productId: id, purchaseOptionId: 'buy', latencyTolerance: 'PRODUCT_UPDATE_LATENCY_TOLERANCE_LATENCY_SENSITIVE' }));
  try {
    const r = await ap.monetization.onetimeproducts.purchaseOptions.batchUpdateStates({ packageName: pkg, productId: '-', requestBody: { requests: requests.map(q => ({ activatePurchaseOptionRequest: q })) } });
    console.log('ok', r.status);
  } catch (e) { console.log('ERR', e.response && e.response.status, JSON.stringify(e.response && e.response.data || e.message).slice(0, 500)); }
})();
