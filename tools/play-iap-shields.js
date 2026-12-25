// Create/update Snow Rush consumable one-time products on Play (new monetization API). Usage: node tools/play-iap-create.js
const { google } = require('googleapis');
const KEY = 'C:/Users/96896/Downloads/adawati-challenges-2c5b9e85d41e.json';
const pkg = 'space.adawati.app';
const P = [
  ['sr_shield1', 'Snow Rush Spare Shield', '1 spare shield that saves you from one crash', '1', 0, 'درع احتياطي — انزلاق الثلج', 'درع واحد ينقذك من سقطة واحدة'],
  ['sr_shield5', 'Snow Rush Spare Shields (5)', '5 spare shields that save you from crashes', '3', 0, '5 دروع احتياطية — انزلاق الثلج', '5 دروع تنقذك من خمس سقطات'],
  ['sr_shield10', 'Snow Rush Spare Shields (10)', '10 spare shields that save you from crashes', '5', 0, '10 دروع احتياطية — انزلاق الثلج', '10 دروع تنقذك من عشر سقطات'],
];
(async () => {
  const auth = new google.auth.GoogleAuth({ keyFile: KEY, scopes: ['https://www.googleapis.com/auth/androidpublisher'] });
  const ap = google.androidpublisher({ version: 'v3', auth });
  for (const [id, title, description, units, nanos, arT, arD] of P) {
    const body = { packageName: pkg, productId: id,
      listings: [{ languageCode: 'ar', title: arT, description: arD }, { languageCode: 'en-US', title, description }],
      purchaseOptions: [{ purchaseOptionId: 'buy', buyOption: { legacyCompatible: true, multiQuantityEnabled: false },
        regionalPricingAndAvailabilityConfigs: [{ regionCode: 'US', availability: 'AVAILABLE', price: { currencyCode: 'USD', units, nanos } }],
        newRegionsConfig: { usdPrice: { currencyCode: 'USD', units, nanos }, eurPrice: { currencyCode: 'EUR', units, nanos }, availability: 'AVAILABLE' } }] };
    try {
      const r = await ap.monetization.onetimeproducts.patch({ packageName: pkg, productId: id, updateMask: 'listings,purchaseOptions', allowMissing: true, 'regionsVersion.version': '2022/02', requestBody: body });
      console.log(id, 'ok', r.status);
    } catch (e) { console.log(id, 'ERR', e.response && e.response.status, JSON.stringify(e.response && e.response.data || e.message).slice(0, 400)); }
  }
})();
