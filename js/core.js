/* Ядро кабинета: тарифы, лимиты, вход (Google через Supabase или демо), хранилище меню. */
const PLANS = {
  /* Free: собрать и посмотреть; Pro: опубликовать (выгоднее всего); Business: всё и эффекты */
  free:     { id: 'free', name: 'Free', price: 0, year: 0, menus: 3, langs: 3, layouts: 6, fonts: 6, publish: false, custom: false, photo: false, effects: false, insights: false, proTemplates: false, mix: true, whatsapp: true, badge: true },
  pro:      { id: 'pro', name: 'Pro', price: 9, year: 79, menus: 10, langs: 7, layouts: 99, fonts: 99, publish: true, custom: true, photo: true, effects: false, insights: false, proTemplates: true, mix: true, whatsapp: true, badge: false },
  business: { id: 'business', name: 'Business', price: 29, year: 249, menus: 100, langs: 7, layouts: 99, fonts: 99, publish: true, custom: true, photo: true, effects: true, insights: true, proTemplates: true, mix: true, whatsapp: true, badge: false }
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
    return { id: u.id, email: u.email, name: u.user_metadata.full_name || u.email, avatar: u.user_metadata.avatar_url || u.user_metadata.picture || '', plan: (prof && prof.plan) || 'free', since: (prof && prof.created_at) || u.created_at, provider: (u.app_metadata && u.app_metadata.provider) || 'email' };
  }
  return LS.get('qrs-user', null);
}
async function signInGoogle() {
  if (!LIVE) throw new Error('google-off');
  const c = await client();
  await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname.replace(/[^/]*$/, '') + 'app.html' } });
}
async function signInGithub() {
  if (!LIVE) throw new Error('github-off');
  const c = await client();
  await c.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: location.origin + location.pathname.replace(/[^/]*$/, '') + 'app.html' } });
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
  if (LIVE) { const c = await client(); const { data, error } = await c.from('menus').select('id, data, published, slug, updated_at').order('updated_at', { ascending: false }); if (error) throw error; return data.map(r => ({ ...r.data, id: r.id, published: r.published, slug: r.slug || '', updated: r.updated_at })); }
  return LS.get('qrs-menus', []);
}
async function saveMenu(m) {
  m.updated = new Date().toISOString();
  if (LIVE) {
    const c = await client(); const { id, published, updated, slug, ...data } = m;
    const { data: row, error } = await c.from('menus').upsert({ id, data, published: !!published, slug: slug || null, updated_at: updated }).select('data').maybeSingle();
    if (error) throw new Error(/menus_slug_key|duplicate/i.test(error.message) ? 'This short link is taken' : /menus_slug_check/.test(error.message) ? 'Short link: use a–z, 0–9 and dashes' : error.message);
    if (row && row.data) m.plan = row.data.plan; return m;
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
async function rpc(fn, body) {
  const cfg = window.QRS_CONFIG; const r = await fetch(cfg.supabaseUrl + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: cfg.supabaseAnonKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true });
  if (!r.ok) throw new Error('rpc ' + fn); return r.status === 204 ? null : r.json();
}
/* гостевая страница: без supabase-js, один запрос */
async function publicMenu(key) {
  if (LIVE) { const r = await rpc('public_menu', { key }); return r && { ...r.data, id: r.id, plan: r.plan }; }
  const m = LS.get('qrs-menus', []).find(x => x.id === key || (x.slug && x.slug === key)); return m || null;
}
async function updateProfile(fields) {
  if (LIVE) { const c = await client(); const data = {}; if (fields.name != null) data.full_name = fields.name; if (fields.avatar != null) data.avatar_url = fields.avatar; const { error } = await c.auth.updateUser({ data }); if (error) throw error; return; }
  const u = LS.get('qrs-user', null); if (u) { if (fields.name != null) u.name = fields.name; if (fields.avatar != null) u.avatar = fields.avatar; LS.set('qrs-user', u); }
}
function track(mid, k, t, amt) { if (LIVE) rpc('track', { mid, k, t: t || null, amt: amt == null ? null : amt }).catch(() => {}); }
async function sendFeedback(mid, s, b, t) { if (LIVE) return rpc('send_feedback', { mid, s, b, t: t || null }); }
async function menuStats(mid) { if (!LIVE) return []; const c = await client(); const { data, error } = await c.rpc('menu_stats', { mid }); if (error) throw error; return data || []; }
async function listFeedback() { if (!LIVE) return []; const c = await client(); const { data, error } = await c.from('menu_feedback').select('*').order('created_at', { ascending: false }).limit(100); if (error) throw error; return data; }
async function deleteFeedback(id) { const c = await client(); await c.from('menu_feedback').delete().eq('id', id); }
const PRESETS = {
  coffee: { title: 'Кофейня', theme: 'bento', currency: '₴',
    text: '## Кофе\nЭспрессо | двойной шот | 65 | top\nАмерикано | 180 мл | 70\nКапучино | нежная молочная пенка | 95 | top\nФлэт уайт | двойной эспрессо и молоко | 105\n## Холодные напитки\nАйс-латте | со льдом и сиропом на выбор | 115 | new\nЭспрессо-тоник | с лаймом | 120\nМатча-тоник | японская матча и тоник | 130 | vegan\n## Выпечка и десерты\nКруассан классический | на сливочном масле | 85 | veg\nСиннабон | с крем-чизом и корицей | 110 | veg\nЧизкейк Сан-Себастьян | с ягодным соусом | 145 | veg' },
  shawarma: { title: 'Шаурма и фастфуд', theme: 'swipe', currency: '₴',
    text: '## Шаурма\nШаурма с курицей | филе на гриле, свежие овощи, чесночный соус | 165 | top\nШаурма с телятиной | мраморная телятина, маринованный лук, соус барбекю | 195\nШаурма сырная | курица, моцарелла, чеддер, сливочный соус | 185 | new\nШаурма фалафель | нутовый фалафель, хумус, томаты, тахини | 155 | vegan\n## Бургеры и хот-доги\nЧизбургер | говяжья котлета, чеддер, солёный огурец, соус | 190 | top\nОстрый бургер | двойная котлета, халапеньо, острый соус | 225 | hot\nХот-дог классический | баварская сосиска, горчица, кетчуп, хрустящий лук | 115\n## Закуски и напитки\nКартофель фри | хрустящий, с соусом на выбор | 85 | vegan\nНаггетсы 6 шт. | куриное филе в хрустящей панировке | 120\nАйран 0,3 л | освежающий кисломолочный напиток | 55 | veg' },
  sushi: { title: 'Суши-бар', theme: 'dock', currency: '₴',
    text: '## Роллы\nФиладельфия классик | лосось, крем-сыр, огурец, авокадо | 320 | top\nКалифорния с крабом | снежный краб, авокадо, икра тобико | 275\nДракон с угрём | угорь унаги, крем-сыр, огурец, кунжут | 345 | top\nСпайси тунец | тунец, острый соус кимчи, зелёный лук | 295 | hot\n## Суши и гунканы\nНигири с лососем | 2 шт., свежий лосось на рисе | 140\nГункан с чукой | 2 шт., водоросли чука, ореховый соус | 115 | vegan\nСет на двоих | Филадельфия, Калифорния, маки с огурцом (24 шт.) | 690 | new\n## Закуски и супы\nМисо-суп | бульон даси, тофу, водоросли вакамэ | 110 | veg\nСалат чука | маринованные водоросли с ореховым соусом | 135 | vegan\nЭдамаме | молодые соевые бобы с морской солью | 125 | vegan' },
  pizza: { title: 'Пиццерия', theme: 'classic', currency: '₴',
    text: '## Классическая пицца\nМаргарита | томатный соус, моцарелла, свежий базилик | 220 | veg\nПепперони | томатный соус, моцарелла, пикантная пепперони | 275 | top hot\nЧетыре сыра | моцарелла, горгонзола, пармезан, эмменталь | 295 | veg\nПрошутто и руккола | пармская ветчина, руккола, пармезан | 315\n## Фирменная пицца\nДьявола | острая салями, перец чили, маслины, моцарелла | 290 | hot\nТрюфельная с грибами | сливочный соус, шампиньоны, трюфельное масло | 325 | veg new\nКарбонара | бекон, сливочный соус, желток, чёрный перец | 285 | top\n## Закуски и напитки\nФокачча с розмарином | оливковое масло, морская соль | 115 | vegan\nСалат Цезарь с курицей | ромэн, куриное филе, пармезан, соус цезарь | 215\nЛимонад цитрусовый 0,4 л | домашний, с мятой и апельсином | 95 | vegan' },
  bar: { title: 'Бар', theme: 'night', currency: '₴',
    text: '## Авторские коктейли\nНегрони | джин, красный вермут, кампари, апельсин | 240 | top\nАпероль Шприц | просекко, апероль, содовая | 220 | top\nВиски Сауэр | бурбон, лимонный фреш, сахарный сироп | 250\nОстрая Маргарита | текила, лайм, трипл-сек, перец чили | 260 | hot new\n## Вино и пиво\nПино Гриджио 150 мл | белое сухое, Италия | 165\nМальбек 150 мл | красное сухое, Аргентина | 185\nКрафтовый IPA 0,4 л | локальная пивоварня, хмелевой аромат | 135\n## Закуски к бару\nСырная тарелка | бри, пармезан, дорблю, мёд и орехи | 290 | veg\nОливки каламата | с травами и цедрой лимона | 130 | vegan\nКуриные крылья BBQ | с соусом блю-чиз и сельдереем | 215' }
};
function newMenu() {
  return { id: uid(), name: 'My cafe', tagline: { en: '', uk: '' }, langs: ['en', 'uk'], primary: 'en', theme: 'espresso', currency: '€',
    texts: { en: '## Coffee\nEspresso | double shot | 2,60 | top\nCappuccino | | 3,40\n## Cakes\nCheesecake | | 4,90 | veg', uk: '## Кава\nЕспресо | подвійний | 2,60\nКапучино | | 3,40\n## Десерти\nЧізкейк | | 4,90' },
    hours: '', address: '', phone: '', whatsapp: '', published: false, scans: 0 };
}
window.QRS = { PLANS, PRESETS, LIVE, currentUser, signInGoogle, signInGithub, emailAuth, onRecovery, setPassword, signInDemo, signOut, setPlanDemo, listMenus, saveMenu, deleteMenu, publicMenu, newMenu, uid, updateProfile, track, sendFeedback, menuStats, listFeedback, deleteFeedback };
