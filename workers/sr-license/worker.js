const PRODUCTS = { std: 'hdlZ6SJZzrGnHJlej_VCjA==', royal: 'bF5b-LgrfZdqgWgr8l-bJw==', lives: 'SmxixMJvojNwyLh8LmA1mQ==', sh1: '', sh5: '', sh10: '' };
const SH = { sh1: 1, sh5: 5, sh10: 10 };
const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default {
  async fetch(req) {
    if (req.method !== 'POST') return J({ ok: false, err: 'method' }, 405);
    let b; try { b = await req.json(); } catch (e) { return J({ ok: false, err: 'bad' }, 400); }
    const key = String(b.key || '').trim();
    if (!/^[A-Za-z0-9-]{8,64}$/.test(key)) return J({ ok: false, err: 'format' }, 400);
    const tier = b.tier === 'royal' ? 'royal' : b.tier === 'lives' ? 'lives' : SH[b.tier] ? b.tier : 'std';
    const pid = PRODUCTS[tier];
    if (!pid) return J({ ok: false, err: 'invalid' }, 404);
    const body = new URLSearchParams({ product_id: pid, license_key: key, increment_uses_count: 'true' });
    let d;
    try {
      const r = await fetch('https://api.gumroad.com/v2/licenses/verify', { method: 'POST', body });
      d = await r.json();
    } catch (e) { return J({ ok: false, err: 'net' }, 502); }
    if (!d || !d.success) return J({ ok: false, err: 'invalid' }, 404);
    const p = d.purchase || {};
    if (p.refunded || p.chargebacked || p.disputed) return J({ ok: false, err: 'refunded' }, 403);
    if ((d.uses || 0) > 1) return J({ ok: false, err: 'used' }, 409);
    return tier === 'lives' ? J({ ok: true, lives: 10 }) : SH[tier] ? J({ ok: true, shields: SH[tier] }) : J({ ok: true });
  }
};
