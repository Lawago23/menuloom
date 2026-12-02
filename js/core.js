/* Ядро кабинета: тарифы, лимиты, вход (Google через Supabase или демо), хранилище меню. */
const PLANS = {
  free:     { id: 'free', name: 'Free', price: 0, year: 0, menus: 1, langs: 3, proTemplates: false, mix: false, whatsapp: true, badge: true },
  pro:      { id: 'pro', name: 'Pro', price: 9, year: 79, menus: 3, langs: 7, proTemplates: true, mix: true, whatsapp: true, badge: false },
  business: { id: 'business', name: 'Business', price: 29, year: 249, menus: 15, langs: 7, proTemplates: true, mix: true, whatsapp: true, badge: false }
};
const cfg = window.QRS_CONFIG || {};
const LIVE = !!(cfg.supabaseUrl && cfg.supabaseAnonKey) && localStorage.getItem('qrs-mode') !== 'demo';
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const LS = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set: (k, v) => localStorage.setItem(k, JSON.stringify(v)) };

let sb = null;
async function client() {
  if (!LIVE) return null;
  if (!sb) { const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2'); sb = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey); }
  return sb;
}

/* ---------- вход ---------- */
async function currentUser() {
  if (LIVE) {
    const c = await client(); const { data } = await c.auth.getSession(); const u = data.session && data.session.user;
    if (!u) return null;
    const { data: prof } = await c.from('profiles').select('plan, created_at').eq('id', u.id).maybeSingle();
    return { id: u.id, email: u.email, name: u.user_metadata.full_name || u.email, avatar: u.user_metadata.avatar_url || '', plan: (prof && prof.plan) || 'free', since: (prof && prof.created_at) || u.created_at, provider: 'google' };
  }
  return LS.get('qrs-user', null);
}
async function signInGoogle() {
  if (!LIVE) throw new Error('google-off');
  const c = await client();
  await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname.replace(/[^/]*$/, '') + 'app.html' } });
}
async function emailAuth(mode, email, password) {
  const c = await client(); const redirect = location.origin + location.pathname;
  if (mode === 'magic') { const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } }); if (error) throw error; return 'sent'; }
  if (mode === 'signup') { const { data, error } = await c.auth.signUp({ email, password, options: { emailRedirectTo: redirect } }); if (error) throw error; return data.session ? 'in' : 'confirm'; }
  if (mode === 'reset') { const { error } = await c.auth.resetPasswordForEmail(email, { redirectTo: redirect }); if (error) throw error; return 'sent'; }
  const { error } = await c.auth.signInWithPassword({ email, password }); if (error) throw error; return 'in';
}
async function onRecovery(cb) { const c = await client(); c.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') cb(); }); }
async function setPassword(password) { const c = await client(); const { error } = await c.auth.updateUser({ password }); if (error) throw error; }
function signInDemo(name, email) {
  const u = { id: 'local', email: email || 'demo@local', name: name || 'Demo', avatar: '', plan: 'free', since: new Date().toISOString(), provider: 'demo' };
  LS.set('qrs-user', u); return u;
}
async function signOut() { if (LIVE) { const c = await client(); await c.auth.signOut(); } localStorage.removeItem('qrs-user'); }
async function setPlanDemo(plan) { const u = LS.get('qrs-user', null); if (u) { u.plan = plan; LS.set('qrs-user', u); } }

/* ---------- меню ---------- */
async function listMenus() {
  if (LIVE) { const c = await client(); const { data, error } = await c.from('menus').select('id, data, published, updated_at').order('updated_at', { ascending: false }); if (error) throw error; return data.map(r => ({ id: r.id, published: r.published, updated: r.updated_at, ...r.data })); }
  return LS.get('qrs-menus', []);
}
async function saveMenu(m) {
  m.updated = new Date().toISOString();
  if (LIVE) {
    const c = await client(); const { id, published, updated, ...data } = m;
    const { error } = await c.from('menus').upsert({ id, data, published: !!published, updated_at: updated }); if (error) throw error; return m;
  }
  const all = LS.get('qrs-menus', []); const i = all.findIndex(x => x.id === m.id);
  if (i < 0) all.unshift(m); else all[i] = m;
  try { LS.set('qrs-menus', all); } catch (e) { throw new Error('quota'); }
  return m;
}
async function deleteMenu(id) {
  if (LIVE) { const c = await client(); const { error } = await c.from('menus').delete().eq('id', id); if (error) throw error; return; }
  LS.set('qrs-menus', LS.get('qrs-menus', []).filter(x => x.id !== id));
}
async function publicMenu(id) {
  if (LIVE) { const c = await client(); const { data } = await c.from('menus').select('data').eq('id', id).eq('published', true).maybeSingle(); return data && data.data; }
  const m = LS.get('qrs-menus', []).find(x => x.id === id); return m || null;
}
function newMenu() {
  return { id: uid(), name: 'My cafe', tagline: { en: '', uk: '' }, langs: ['en', 'uk'], primary: 'en', theme: 'espresso', currency: '€',
    texts: { en: '## Coffee\nEspresso | double shot | 2,60 | top\nCappuccino | | 3,40\n## Cakes\nCheesecake | | 4,90 | veg', uk: '## Кава\nЕспресо | подвійний | 2,60\nКапучино | | 3,40\n## Десерти\nЧізкейк | | 4,90' },
    hours: '', address: '', phone: '', whatsapp: '', published: false, scans: 0 };
}
window.QRS = { PLANS, LIVE, currentUser, signInGoogle, emailAuth, onRecovery, setPassword, signInDemo, signOut, setPlanDemo, listMenus, saveMenu, deleteMenu, publicMenu, newMenu, uid };
