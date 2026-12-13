import { getStore } from '@netlify/blobs';

const H = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: H });
const norm = v => { let p = String(v || '').replace(/[\s\-().]/g, ''); if (p.startsWith('+972')) p = '0' + p.slice(4); else if (p.startsWith('972')) p = '0' + p.slice(3); return p; };
const okPhone = v => { const p = norm(v); return /^05[0234589]\d{7}$/.test(p) || /^0(?:[23489]|7[2-9])\d{7}$/.test(p); };
const TXT = { groom: 80, gf: 80, yeshiva: 80, city: 60, bride: 80, seminary: 80, bf: 80, bcity: 60, hall: 100, band: 80, eng: 60, email: 100, by: 60 };
const isAdmin = r => { const c = process.env.ADMIN_CODE; return !!c && r.headers.get('x-admin-code') === c; };

export default async req => {
  const store = getStore('luach');
  const [, a, b] = new URL(req.url).pathname.split('/');
  const all = async () => (await store.get('all', { type: 'json' })) || [];
  try {
    if (a === 'events' && req.method === 'GET') {
      return J((await all()).map(({ by, byPhone, email, ...pub }) => pub));
    }
    if (a === 'events' && req.method === 'POST') {
      let v; try { v = await req.json(); } catch { return J({ error: 'בקשה לא תקינה' }, 400); }
      if (v.website) return J({ ok: true });
      const e = {}, o = {};
      for (const [k, m] of Object.entries(TXT)) { const s = String(v[k] ?? '').trim(); if (s.length > m) e[k] = 'ארוך מדי'; o[k] = s; }
      for (const k of ['groom', 'hall', 'by']) if (!o[k]) e[k] = 'שדה חובה';
      if (!okPhone(v.phone)) e.phone = 'מספר טלפון ישראלי לא תקין';
      if (!okPhone(v.byPhone)) e.byPhone = 'מספר טלפון ישראלי לא תקין';
      if (o.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)) e.email = 'כתובת מייל לא תקינה';
      const d = new Date(String(v.date) + 'T12:00:00');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date || '') || isNaN(d)) e.date = 'תאריך לא תקין';
      let photo = '';
      if (v.photo) { if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v.photo) && v.photo.length < 40000) photo = v.photo; else e.photo = 'תמונה לא תקינה'; }
      if (Object.keys(e).length) return J({ errors: e }, 422);
      const list = await all();
      if (list.length > 3000) return J({ error: 'הלוח מלא' }, 507);
      list.push({ ...o, id: crypto.randomUUID(), date: v.date, phone: norm(v.phone), byPhone: norm(v.byPhone), photo, created: Date.now() });
      await store.setJSON('all', list);
      return J({ ok: true });
    }
    if (a === 'admin' && req.method === 'GET') {
      if (!isAdmin(req)) return J({ error: 'קוד שגוי' }, 401);
      return J(await all());
    }
    if (a === 'events' && b && req.method === 'DELETE') {
      if (!isAdmin(req)) return J({ error: 'קוד שגוי' }, 401);
      await store.setJSON('all', (await all()).filter(i => i.id !== b));
      return J({ ok: true });
    }
  } catch (err) { return J({ error: 'שגיאת שרת' }, 500); }
  return J({ error: 'לא נמצא' }, 404);
};

export const config = { path: '/api/*' };
