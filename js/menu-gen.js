/* Генератор сайта-меню: buildMenu(project) -> один HTML-файл (без внешних запросов).
   Язык меняется без JS (radio + :has), фильтр «вегетарианское» без JS, поиск и подсветка разделов на JS. */
(function (root) {
  const LANGS = {
    de: { name: 'Deutsch', short: 'DE', search: 'Gericht suchen', veg: 'Nur vegetarisch', none: 'Nichts gefunden', call: 'Anrufen',
      allergens: 'Fragen Sie unser Personal nach Allergenen und Zusatzstoffen.', hours: 'Öffnungszeiten', menu: 'Speisekarte',
      scan: 'Speisekarte scannen', f: { veg: 'vegetarisch', vegan: 'vegan', hot: 'scharf', new: 'neu', top: 'Empfehlung', out: 'ausverkauft' } },
    en: { name: 'English', short: 'EN', search: 'Search dishes', veg: 'Vegetarian only', none: 'Nothing found', call: 'Call',
      allergens: 'Please ask our staff about allergens and additives.', hours: 'Opening hours', menu: 'Menu',
      scan: 'Scan for the menu', f: { veg: 'vegetarian', vegan: 'vegan', hot: 'spicy', new: 'new', top: 'recommended', out: 'sold out' } },
    uk: { name: 'Українська', short: 'UA', search: 'Пошук страви', veg: 'Лише вегетаріанські', none: 'Нічого не знайдено', call: 'Подзвонити',
      allergens: 'Про алергени та добавки запитайте персонал.', hours: 'Години роботи', menu: 'Меню',
      scan: 'Скануйте меню', f: { veg: 'вегетаріанське', vegan: 'веганське', hot: 'гостре', new: 'новинка', top: 'радимо', out: 'закінчилось' } },
    ru: { name: 'Русский', short: 'RU', search: 'Поиск блюда', veg: 'Только вегетарианские', none: 'Ничего не найдено', call: 'Позвонить',
      allergens: 'Об аллергенах и добавках спросите персонал.', hours: 'Часы работы', menu: 'Меню',
      scan: 'Сканируйте меню', f: { veg: 'вегетарианское', vegan: 'веганское', hot: 'острое', new: 'новинка', top: 'советуем', out: 'закончилось' } },
    tr: { name: 'Türkçe', short: 'TR', search: 'Yemek ara', veg: 'Sadece vejetaryen', none: 'Sonuç yok', call: 'Ara',
      allergens: 'Alerjenler ve katkı maddeleri için personelimize sorun.', hours: 'Çalışma saatleri', menu: 'Menü',
      scan: 'Menü için tarayın', f: { veg: 'vejetaryen', vegan: 'vegan', hot: 'acı', new: 'yeni', top: 'tavsiye', out: 'tükendi' } },
    vi: { name: 'Tiếng Việt', short: 'VI', search: 'Tìm món', veg: 'Chỉ món chay', none: 'Không tìm thấy', call: 'Gọi',
      allergens: 'Vui lòng hỏi nhân viên về chất gây dị ứng và phụ gia.', hours: 'Giờ mở cửa', menu: 'Thực đơn',
      scan: 'Quét để xem thực đơn', f: { veg: 'chay', vegan: 'thuần chay', hot: 'cay', new: 'mới', top: 'gợi ý', out: 'hết món' } },
    pl: { name: 'Polski', short: 'PL', search: 'Szukaj dania', veg: 'Tylko wegetariańskie', none: 'Nic nie znaleziono', call: 'Zadzwoń',
      allergens: 'O alergeny i dodatki zapytaj obsługę.', hours: 'Godziny otwarcia', menu: 'Menu',
      scan: 'Zeskanuj menu', f: { veg: 'wegetariańskie', vegan: 'wegańskie', hot: 'ostre', new: 'nowość', top: 'polecamy', out: 'wyprzedane' } }
  };
  const ORD = {
    de: { add: 'Hinzufügen', cart: 'Bestellung', total: 'Summe', send: 'Per WhatsApp bestellen', note: 'Hinweis: Adresse, Uhrzeit, Wünsche', empty: 'Noch nichts ausgewählt', close: 'Schließen', hello: 'Hallo! Ich möchte bestellen:' },
    en: { add: 'Add', cart: 'Your order', total: 'Total', send: 'Order via WhatsApp', note: 'Note: address, time, wishes', empty: 'Nothing selected yet', close: 'Close', hello: 'Hello! I would like to order:' },
    uk: { add: 'Додати', cart: 'Замовлення', total: 'Разом', send: 'Замовити у WhatsApp', note: 'Примітка: адреса, час, побажання', empty: 'Ще нічого не вибрано', close: 'Закрити', hello: 'Вітаю! Хочу замовити:' },
    ru: { add: 'Добавить', cart: 'Заказ', total: 'Итого', send: 'Заказать в WhatsApp', note: 'Примечание: адрес, время, пожелания', empty: 'Пока ничего не выбрано', close: 'Закрыть', hello: 'Здравствуйте! Хочу заказать:' },
    tr: { add: 'Ekle', cart: 'Sipariş', total: 'Toplam', send: 'WhatsApp ile sipariş ver', note: 'Not: adres, saat, istekler', empty: 'Henüz bir şey seçilmedi', close: 'Kapat', hello: 'Merhaba! Sipariş vermek istiyorum:' },
    vi: { add: 'Thêm', cart: 'Đơn hàng', total: 'Tổng', send: 'Đặt qua WhatsApp', note: 'Ghi chú: địa chỉ, giờ, yêu cầu', empty: 'Chưa chọn món nào', close: 'Đóng', hello: 'Xin chào! Tôi muốn đặt:' },
    pl: { add: 'Dodaj', cart: 'Zamówienie', total: 'Razem', send: 'Zamów przez WhatsApp', note: 'Uwaga: adres, godzina, życzenia', empty: 'Nic jeszcze nie wybrano', close: 'Zamknij', hello: 'Dzień dobry! Chcę zamówić:' }
  };
  const THEMES = {
    classic: { label: 'Classic paper', bg: '#f6f1e7', card: '#fffdf8', ink: '#1f1b16', muted: '#6b6257', line: '#e4dccd', accent: '#a3241c', onAccent: '#fff', head: 'Georgia, "Times New Roman", serif' },
    night: { label: 'Night', bg: '#111111', card: '#1b1b1b', ink: '#f3efe8', muted: '#a39c92', line: '#2b2b2b', accent: '#e0483e', onAccent: '#fff', head: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
    garden: { label: 'Fresh green', bg: '#f3f6f0', card: '#ffffff', ink: '#1c271e', muted: '#5b695d', line: '#d9e3d4', accent: '#2d6a39', onAccent: '#fff', head: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
    sea: { label: 'Sea and sand', bg: '#f4efe6', card: '#fffaf2', ink: '#14253a', muted: '#5d6878', line: '#e2d8c6', accent: '#1d4f86', onAccent: '#fff', head: 'Georgia, "Times New Roman", serif' },
    espresso: { label: 'Espresso · cafe', pro: 1, layout: 'cards', bg: '#f3ece2', card: '#fbf7f1', ink: '#2b1d14', muted: '#7a6455', line: '#e3d6c6', accent: '#8a4b2a', onAccent: '#fff',
      head: '"Fraunces", Georgia, serif', body: '"Inter", system-ui, sans-serif', font: 'family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Inter:wght@400;600' },
    sumi: { label: 'Sumi · ramen and sushi', pro: 1, layout: 'grid', dark: 1, bg: '#0f0f0e', card: '#1a1918', ink: '#f2ede4', muted: '#a49d92', line: '#2c2a27', accent: '#d6402f', onAccent: '#fff',
      head: '"Shippori Mincho", Georgia, serif', body: '"Inter", system-ui, sans-serif', font: 'family=Shippori+Mincho:wght@600;800&family=Inter:wght@400;600' },
    smash: { label: 'Smash · burgers', pro: 1, layout: 'cards', bg: '#ffd23f', card: '#fff7d6', ink: '#141414', muted: '#4a4430', line: '#141414', accent: '#141414', onAccent: '#ffd23f',
      head: '"Archivo Black", Impact, sans-serif', body: '"Archivo", system-ui, sans-serif', font: 'family=Archivo+Black&family=Archivo:wght@400;600;700' },
    maison: { label: 'Maison · fine dining', pro: 1, layout: 'list', dark: 1, bg: '#10241d', card: '#163029', ink: '#efe6d2', muted: '#b3a98f', line: '#2a4a3f', accent: '#c9a45c', onAccent: '#10241d',
      head: '"Cormorant Garamond", Georgia, serif', body: '"Jost", system-ui, sans-serif', font: 'family=Cormorant+Garamond:wght@500;700&family=Jost:wght@400;500' },
    tonic: { label: 'Tonic · cocktail bar', pro: 1, layout: 'cards', dark: 1, bg: '#12161a', card: '#1b2127', ink: '#eef2f4', muted: '#9aa6ae', line: '#2a333b', accent: '#c6f24e', onAccent: '#12161a',
      head: '"Space Grotesk", system-ui, sans-serif', body: '"Space Grotesk", system-ui, sans-serif', font: 'family=Space+Grotesk:wght@400;600;700' },
    chalk: { label: 'Chalkboard · cafe', pro: 1, layout: 'chalk', dark: 1, bg: '#1f2522', card: '#262d29', ink: '#f1efe6', muted: '#b9b8ab', line: '#3a433d', accent: '#f2d27a', onAccent: '#1f2522',
      head: '"Caveat", cursive', body: '"Nunito", system-ui, sans-serif', font: 'family=Caveat:wght@600;700&family=Nunito:wght@400;600' },
    crumb: { label: 'Crumb · bakery', pro: 1, layout: 'grid', bg: '#fbf4ee', card: '#ffffff', ink: '#3a2a25', muted: '#8a7068', line: '#efdfd5', accent: '#c4553b', onAccent: '#fff',
      head: '"DM Serif Display", Georgia, serif', body: '"DM Sans", system-ui, sans-serif', font: 'family=DM+Serif+Display&family=DM+Sans:wght@400;600' }
  };
  Object.assign(THEMES, {
    folio: { ...THEMES.maison, pro: 0, label: 'Folio · magazine', layout: 'magazine' },
    swipe: { ...THEMES.smash, pro: 0, label: 'Swipe · street food', layout: 'swipe' },
    dock: { ...THEMES.sumi, pro: 0, label: 'Dock · app tabs', layout: 'tabs' },
    swiss: { ...THEMES.classic, label: 'Swiss · poster', layout: 'poster', pro: 1, head: '"Unbounded", system-ui, sans-serif', body: '"Onest", system-ui, sans-serif', font: 'family=Unbounded:wght@500;700&family=Onest:wght@400;600' },
    bento: { ...THEMES.crumb, pro: 0, label: 'Bento · bakery grid', layout: 'bento' }
  });
  /* пары шрифтов (все с кириллицей) — любую можно поставить на любой шаблон */
  const FONTS = {
    serif: { label: 'Cormorant + Jost', head: '"Cormorant Garamond", Georgia, serif', body: '"Jost", system-ui, sans-serif', font: 'family=Cormorant+Garamond:wght@500;700&family=Jost:wght@400;500' },
    playfair: { label: 'Playfair + Manrope', head: '"Playfair Display", Georgia, serif', body: '"Manrope", system-ui, sans-serif', font: 'family=Playfair+Display:wght@600;800&family=Manrope:wght@400;600' },
    grotesk: { label: 'Unbounded + Onest', head: '"Unbounded", system-ui, sans-serif', body: '"Onest", system-ui, sans-serif', font: 'family=Unbounded:wght@500;700&family=Onest:wght@400;600' },
    lora: { label: 'Lora + Inter', head: '"Lora", Georgia, serif', body: '"Inter", system-ui, sans-serif', font: 'family=Lora:wght@600;700&family=Inter:wght@400;600' },
    condensed: { label: 'Oswald + Roboto', head: '"Oswald", Impact, sans-serif', body: '"Roboto", system-ui, sans-serif', font: 'family=Oswald:wght@500;700&family=Roboto:wght@400;500' },
    soft: { label: 'Comfortaa + Nunito', head: '"Comfortaa", system-ui, sans-serif', body: '"Nunito", system-ui, sans-serif', font: 'family=Comfortaa:wght@600;700&family=Nunito:wght@400;600' },
    hand: { label: 'Caveat + Nunito', head: '"Caveat", cursive', body: '"Nunito", system-ui, sans-serif', font: 'family=Caveat:wght@600;700&family=Nunito:wght@400;600' },
    mono: { label: 'JetBrains Mono', head: '"JetBrains Mono", ui-monospace, monospace', body: '"JetBrains Mono", ui-monospace, monospace', font: 'family=JetBrains+Mono:wght@400;700' },
    rubik: { label: 'Rubik', head: '"Rubik", system-ui, sans-serif', body: '"Rubik", system-ui, sans-serif', font: 'family=Rubik:wght@400;600;800' }
  };
  const FLAG_ALIASES = { veg: 'veg', vegetarisch: 'veg', v: 'veg', вег: 'veg', vegan: 'vegan', hot: 'hot', scharf: 'hot', spicy: 'hot', острое: 'hot', гостре: 'hot',
    new: 'new', neu: 'new', out: 'out', soldout: 'out', стоп: 'out', новинка: 'new', top: 'top', tipp: 'top', empfehlung: 'top', хит: 'top' };

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/đ/g, 'd').replace(/ё/g, 'е');

  /* Формат текста меню:
     ## Раздел
     12. Название | описание | 8,50 | veg hot
     (номер, описание, цена и метки необязательны; цена и метки берутся из основного языка) */
  function parseMenu(text) {
    const sections = []; let cur = null;
    for (const raw of String(text || '').split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith('//')) continue;
      const h = line.match(/^#{1,3}\s*(.+)$/);
      if (h) { cur = { title: h[1].trim(), dishes: [] }; sections.push(cur); continue; }
      if (!cur) { cur = { title: '', dishes: [] }; sections.push(cur); }
      const parts = line.split('|').map(s => s.trim());
      let name = parts[0] || '', nr = '';
      const m = name.match(/^([A-Za-zА-Яа-я]{0,3}\d{1,3}[a-z]?)[.)]\s+(.+)$/);
      if (m) { nr = m[1]; name = m[2]; }
      const flags = (parts[3] || '').toLowerCase().split(/[\s,]+/).map(f => FLAG_ALIASES[f]).filter(Boolean);
      cur.dishes.push({ nr, name, desc: parts[1] || '', price: parts[2] || '', flags: [...new Set(flags)] });
    }
    return sections;
  }

  function formatPrice(p, cur) {
    if (!p) return '';
    if (/[^\d.,\s\-–/]/.test(p)) return p; // уже с валютой или «от …»
    return p.replace('.', ',') + '\u00a0' + (cur || '€');
  }

  /* Сверка переводов с основным языком: что пропущено */
  function checkTranslations(project) {
    const base = parseMenu(project.texts[project.primary]); const out = {};
    for (const l of project.langs) {
      if (l === project.primary) continue;
      const tr = parseMenu(project.texts[l] || ''); let miss = 0, total = 0;
      base.forEach((s, i) => { total++; if (!(tr[i] && tr[i].title)) miss++; s.dishes.forEach((d, j) => { total++; if (!(tr[i] && tr[i].dishes[j] && tr[i].dishes[j].name)) miss++; }); });
      out[l] = { miss, total, sectionsBase: base.length, sectionsTr: tr.length };
    }
    return out;
  }

  function buildMenu(p) {
    const langs = p.langs.filter(l => LANGS[l]);
    const primary = langs.includes(p.primary) ? p.primary : langs[0];
    const th0 = THEMES[p.theme] || THEMES.classic, fp = FONTS[p.fonts];
    const th = { ...th0, ...(p.layout ? { layout: p.layout } : {}), ...(fp ? { head: fp.head, body: fp.body, font: fp.font } : {}) };
    const LAY = ((root.MenuLayouts || {})[th.layout]) || {};
    const base = parseMenu(p.texts[primary]);
    const tr = Object.fromEntries(langs.map(l => [l, l === primary ? base : parseMenu(p.texts[l] || '')]));
    // t(): все языки одной строки; пустой перевод -> основной язык
    const pick = (l, fn) => { try { const v = fn(tr[l]); return v || fn(base); } catch (e) { return fn(base); } };
    const t = fn => langs.map(l => `<span class="t ${l}">${esc(pick(l, fn))}</span>`).join('');
    const tUi = key => langs.map(l => `<span class="t ${l}">${esc(LANGS[l][key])}</span>`).join('');
    const tag = l => (p.tagline && (p.tagline[l] || p.tagline[primary])) || '';
    const hasVeg = base.some(s => s.dishes.some(d => d.flags.includes('veg') || d.flags.includes('vegan')));
    const tel = (p.phone || '').replace(/[^\d+]/g, '');
    const wa = (p.whatsapp || '').replace(/\D/g, '');
    const tOrd = key => langs.map(l => `<span class="t ${l}">${esc(ORD[l][key])}</span>`).join('');
    const num = pr => { const m = String(pr || '').replace(/\s/g, '').match(/\d+(?:[.,]\d{1,2})?/); return m ? parseFloat(m[0].replace(',', '.')) : 0; };

    const sectionsHtml = base.map((s, i) => {
      const photo = p.photos && p.photos[i] ? `<img class="sec__img" src="${p.photos[i]}" alt="" loading="lazy" decoding="async">` : '';
      const dishes = s.dishes.map((d, j) => {
        const search = norm([d.nr, ...langs.map(l => { const x = (tr[l][i] || {}).dishes; const y = x && x[j]; return y ? y.name + ' ' + y.desc : ''; })].join(' '));
        const veg = d.flags.includes('veg') || d.flags.includes('vegan');
        const badges = d.flags.map(f => `<span class="badge badge--${f}">${langs.map(l => `<span class="t ${l}">${esc(LANGS[l].f[f])}</span>`).join('')}</span>`).join('');
        const desc = d.desc || langs.some(l => ((tr[l][i] || {}).dishes || [])[j] && tr[l][i].dishes[j].desc);
        return `<li class="dish${veg ? ' is-veg' : ''}${d.flags.includes('out') ? ' is-out' : ''}" data-s="${esc(search)}">
          <div class="dish__top">${d.nr ? `<span class="dish__nr">${esc(d.nr)}</span>` : ''}<h3 class="dish__name">${t(x => x[i].dishes[j].name)}</h3><span class="dish__dots" aria-hidden="true"></span><span class="dish__price">${esc(formatPrice(d.price, p.currency))}</span>${wa && num(d.price) && !d.flags.includes('out') ? `<button class="add" type="button" data-id="${i}-${j}" data-nr="${esc(d.nr)}" data-price="${num(d.price)}" aria-label="+">+</button>` : ''}</div>
          ${desc ? `<p class="dish__desc">${t(x => x[i].dishes[j].desc)}</p>` : ''}${badges ? `<div class="dish__badges">${badges}</div>` : ''}</li>`;
      }).join('');
      return `<section class="sec" style="--i:${Math.min(i,8)}" id="s${i}" aria-label="${esc(s.title)}">${photo}<h2 class="sec__title">${t(x => x[i].title)}</h2><ul class="dishes">${dishes}</ul></section>`;
    }).join('');

    const chips = base.map((s, i) => `<a class="chip" href="#s${i}">${t(x => x[i].title)}</a>`).join('');
    const radios = langs.map(l => `<input type="radio" name="lg" id="lg-${l}" value="${l}"${l === primary ? ' checked' : ''}>`).join('');
    const pills = langs.length > 1 ? `<div class="langs" role="group" aria-label="Language">${langs.map(l => `<label for="lg-${l}" lang="${l}">${LANGS[l].short}</label>`).join('')}</div>` : '';
    const langCss = langs.map(l => `:root:has(#lg-${l}:checked) .t.${l}{display:inline}:root:has(#lg-${l}:checked) .langs label[for=lg-${l}]{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}`).join('');
    const info = [
      p.hours ? `<div class="info__row"><span class="info__k">${tUi('hours')}</span><span>${esc(p.hours).replace(/\n/g, '<br>')}</span></div>` : '',
      p.address ? `<div class="info__row"><span>${esc(p.address)}</span></div>` : ''
    ].join('');
    const ld = {
      '@context': 'https://schema.org', '@type': 'Restaurant', name: p.name, ...(p.address ? { address: p.address } : {}), ...(p.phone ? { telephone: p.phone } : {}),
      ...(p.url ? { url: p.url } : {}),
      hasMenu: { '@type': 'Menu', hasMenuSection: base.map(s => ({ '@type': 'MenuSection', name: s.title,
        hasMenuItem: s.dishes.map(d => ({ '@type': 'MenuItem', name: d.name, ...(d.desc ? { description: d.desc } : {}),
          ...(d.price && /\d/.test(d.price) ? { offers: { '@type': 'Offer', price: (d.price.match(/\d+[.,]?\d*/) || [''])[0].replace(',', '.'), priceCurrency: p.currencyCode || 'EUR' } } : {}) })) })) }
    };
    const uiJson = JSON.stringify(Object.fromEntries(langs.map(l => [l, { search: LANGS[l].search, note: ORD[l].note, hello: ORD[l].hello, total: ORD[l].total }])));

    return `<!doctype html>
<html lang="${primary}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.name)} · ${esc(LANGS[primary].menu)}</title>
<meta name="description" content="${esc(tag(primary) || p.name)}">
<meta name="theme-color" content="${th.bg}">
<meta property="og:title" content="${esc(p.name)} · ${esc(LANGS[primary].menu)}">
<meta property="og:description" content="${esc(tag(primary))}">
${th.font ? `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${th.font}&display=swap">` : ''}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>
:root{--bg:${th.bg};--card:${th.card};--ink:${th.ink};--muted:${th.muted};--line:${th.line};--accent:${th.accent};--on-accent:${th.onAccent};--head:${th.head};
  --body:${th.body || 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif'};color-scheme:${p.theme === 'night' || th.dark ? 'dark' : 'light'}}
*{box-sizing:border-box}html{scroll-padding-top:72px;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 var(--body)}
input[name=lg]{position:absolute;opacity:0;pointer-events:none}
.t{display:none}${langCss}
.wrap{max-width:760px;margin:0 auto;padding:0 20px}
.top{padding:calc(28px + env(safe-area-inset-top)) 0 20px}
.top__row{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}
.brand{font:700 clamp(30px,8vw,44px)/1.05 var(--head);letter-spacing:-.01em;margin:0}
.tag{margin:8px 0 0;color:var(--muted);font-size:17px;max-width:34ch}
.langs{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;max-width:min(46vw,232px)}
.langs label{min-width:40px;height:36px;display:inline-flex;align-items:center;justify-content:center;padding:0 8px;border:1px solid var(--line);border-radius:999px;font-weight:600;font-size:13px;cursor:pointer;background:var(--card);transition:background .2s,color .2s}
.info{margin-top:18px;display:grid;gap:6px;font-size:15px}
.info__row{display:flex;gap:12px}.info__k{color:var(--muted);min-width:0}
.bar{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);box-shadow:0 6px 12px -10px rgba(0,0,0,.25)}
.chips{display:flex;gap:8px;overflow-x:auto;padding:12px 20px;scrollbar-width:none;max-width:760px;margin:0 auto;scroll-padding-inline:20px}
.chips::-webkit-scrollbar{display:none}
.chip{flex:none;padding:8px 14px;border-radius:999px;background:var(--card);border:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600;font-size:14px;white-space:nowrap;transition:background .2s,color .2s}
.chip.is-on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.tools{display:flex;gap:10px;align-items:center;margin:20px 0 4px;flex-wrap:wrap}
.search{flex:1 1 220px;position:relative}
.search input{width:100%;height:46px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 40px 0 14px;font:inherit;font-size:16px}
.search input:focus{outline:2px solid var(--accent);outline-offset:1px}
.search button{position:absolute;right:6px;top:7px;width:32px;height:32px;border:0;background:none;color:var(--muted);font-size:20px;cursor:pointer;display:none}
.search.has-q button{display:block}
.vegf{display:inline-flex;align-items:center;gap:8px;height:46px;padding:0 14px;border:1px solid var(--line);border-radius:12px;background:var(--card);cursor:pointer;font-size:15px;user-select:none}
.vegf input{width:18px;height:18px;accent-color:var(--accent);margin:0}
:root:has(#vegonly:checked) .dish:not(.is-veg){display:none}
:root:has(#vegonly:checked) .sec:not(:has(.dish.is-veg)){display:none}
.sec{padding:28px 0 8px}
.sec__img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin-bottom:16px;background:var(--line)}
.sec__title{font:700 26px/1.15 var(--head);margin:0 0 8px}
.dishes{list-style:none;margin:0;padding:0}
.dish{padding:14px 0;border-bottom:1px solid var(--line)}
.dish:last-child{border-bottom:0}
.dish__top{display:flex;align-items:baseline;gap:8px}
.dish__nr{flex:none;font-size:13px;font-weight:700;color:var(--accent);min-width:22px}
.dish__name{margin:0;font-size:17px;font-weight:650;line-height:1.3}
.dish__dots{flex:1 1 12px;border-bottom:1px dotted var(--muted);opacity:.5;transform:translateY(-4px);min-width:12px}
.dish__price{flex:none;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.dish__desc{margin:4px 0 0;color:var(--muted);font-size:15px}
.dish__badges{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.badge{font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;border:1px solid var(--line);color:var(--muted)}
.badge--veg,.badge--vegan{color:#2d6a39;border-color:#9cc3a3}
.badge--hot{color:#b3261e;border-color:#e3a39e}
.dish.is-out{opacity:.5}.dish.is-out .dish__name{text-decoration:line-through}.badge--out{color:var(--ink);border-color:var(--ink)}
.badge--top,.badge--new{color:var(--on-accent);background:var(--accent);border-color:var(--accent)}
.none{display:none;padding:40px 0;text-align:center;color:var(--muted)}
.none.is-on{display:block}
.hide{display:none!important}
.foot{padding:32px 0 calc(110px + env(safe-area-inset-bottom));color:var(--muted);font-size:14px;border-top:1px solid var(--line);margin-top:24px}
.call{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:6;display:inline-flex;align-items:center;gap:8px;height:52px;padding:0 20px;border-radius:999px;background:var(--accent);color:var(--on-accent);text-decoration:none;font-weight:700;box-shadow:0 8px 24px -8px rgba(0,0,0,.45);transition:transform .15s}
.call:active{transform:scale(.96)}
.add{flex:none;width:34px;height:34px;margin-left:4px;border-radius:999px;border:1.5px solid var(--accent);background:transparent;color:var(--accent);font:700 20px/1 var(--body);cursor:pointer;align-self:center;transition:background .15s,color .15s,transform .12s}
.add:active{transform:scale(.9)}.add.in{background:var(--accent);color:var(--on-accent)}
.cartbar{position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:7;max-width:728px;margin:0 auto;display:none;align-items:center;justify-content:space-between;gap:12px;height:56px;padding:0 20px;border:0;border-radius:16px;background:var(--ink);color:var(--bg);font:700 16px var(--body);cursor:pointer;box-shadow:0 10px 30px -10px rgba(0,0,0,.5)}
.has-cart .cartbar{display:flex}.has-cart .call{bottom:calc(84px + env(safe-area-inset-bottom))}
.cartbar b{background:var(--accent);color:var(--on-accent);border-radius:999px;min-width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;padding:0 8px;margin-right:8px}
dialog.cart{border:0;padding:0;width:min(560px,100%);max-width:100%;max-height:88svh;margin:auto auto 0;border-radius:20px 20px 0 0;background:var(--bg);color:var(--ink)}
dialog.cart::backdrop{background:rgba(0,0,0,.45)}
@media (min-width:640px){dialog.cart{margin:auto;border-radius:20px}}
.cart__in{padding:20px 20px calc(20px + env(safe-area-inset-bottom));display:grid;gap:14px}
.cart__head{display:flex;justify-content:space-between;align-items:center}.cart__head h2{margin:0;font:700 22px var(--head)}
.cart__x{width:40px;height:40px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font-size:20px;cursor:pointer}
.cart__list{list-style:none;margin:0;padding:0;display:grid;gap:10px;max-height:42svh;overflow:auto}
.cart__list li{display:flex;align-items:center;gap:10px}.cart__list .n{flex:1;min-width:0}
.qty{display:inline-flex;align-items:center;gap:6px}.qty button{width:32px;height:32px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:18px;cursor:pointer}
.cart__sum{display:flex;justify-content:space-between;font-weight:700;font-size:18px;border-top:1px solid var(--line);padding-top:12px}
.cart textarea{width:100%;min-height:64px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);padding:10px 12px;font:inherit;font-size:16px;resize:vertical}
.cart__send{height:54px;border:0;border-radius:14px;background:#1f8f4e;color:#fff;font:700 17px var(--body);cursor:pointer}
.cart__send:disabled{opacity:.45;cursor:default}.cart__empty{color:var(--muted);margin:0}
.call svg{width:18px;height:18px}
@media (hover:hover){.chip:hover{border-color:var(--ink)}.langs label:hover{border-color:var(--ink)}}
/* раскладки шаблонов */
.L-cards .dish{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;margin:10px 0}
.L-cards .dish:last-child{border-bottom:1px solid var(--line)}.L-cards .dish__dots{visibility:hidden}
.L-grid .dishes{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
.L-grid .dish{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;display:flex;flex-direction:column}
.L-grid .dish:last-child{border-bottom:1px solid var(--line)}.L-grid .dish__dots{visibility:hidden}
.L-list .sec__title{text-align:center;letter-spacing:.04em}.L-list .brand{letter-spacing:.02em}
.T-smash .dish{border-width:2px;box-shadow:4px 4px 0 var(--ink)}.T-smash .brand{text-transform:uppercase}
.T-smash .chip.is-on{background:var(--ink);color:var(--bg)}
/* вход: блюда поднимаются по очереди */
@keyframes mIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.top .brand,.top .tag{animation:mIn .7s cubic-bezier(.2,.7,.2,1) both}.top .tag{animation-delay:.08s}
.sec{animation:mIn .6s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--i,0) * 70ms + .12s)}
@media (hover:hover){.L-cards .dish,.L-grid .dish{transition:transform .2s,box-shadow .2s}.L-cards .dish:hover,.L-grid .dish:hover{transform:translateY(-2px);box-shadow:0 10px 24px -14px rgba(0,0,0,.35)}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important;animation:none!important}}
@media print{.bar,.tools,.call,.langs{display:none}.dish{break-inside:avoid}}
${LAY.css || ''}
</style>
</head>
<body class="L-${th.layout || 'list'} T-${esc(p.theme)}">
${radios}
<header class="top"><div class="wrap">
  <div class="top__row"><div><h1 class="brand">${esc(p.name)}</h1>${langs.map(l => tag(l) ? `<p class="tag t ${l}">${esc(tag(l))}</p>` : '').join('')}</div>${pills}</div>
  <div class="info">${info}</div>
</div></header>
<nav class="bar" aria-label="Menu"><div class="chips">${chips}</div></nav>
<main class="wrap">
  <div class="tools">
    <div class="search"><input type="search" id="q" autocomplete="off" placeholder="${esc(LANGS[primary].search)}" aria-label="${esc(LANGS[primary].search)}"><button type="button" id="qx" aria-label="×">×</button></div>
    ${hasVeg ? `<label class="vegf"><input type="checkbox" id="vegonly">${tUi('veg')}</label>` : ''}
  </div>
  ${sectionsHtml}
  <p class="none" id="none">${tUi('none')}</p>
</main>
<footer class="foot"><div class="wrap"><p>${tUi('allergens')}</p><p>${esc(p.name)}${p.address ? ' · ' + esc(p.address) : ''}</p></div></footer>
${tel ? `<a class="call" href="tel:${esc(tel)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>${tUi('call')}</a>` : ''}
${wa ? `<button class="cartbar" type="button" id="cartbar"><span><b id="cartn">0</b>${tOrd('cart')}</span><span id="cartsum"></span></button>
<dialog class="cart" id="cart"><div class="cart__in">
  <div class="cart__head"><h2>${tOrd('cart')}</h2><button class="cart__x" type="button" id="cartx" aria-label="${esc(ORD[primary].close)}">×</button></div>
  <ul class="cart__list" id="cartlist"></ul><p class="cart__empty" id="cartempty">${tOrd('empty')}</p>
  <div class="cart__sum"><span>${tOrd('total')}</span><span id="carttotal"></span></div>
  <textarea id="cartnote" placeholder="${esc(ORD[primary].note)}" aria-label="${esc(ORD[primary].note)}"></textarea>
  <button class="cart__send" type="button" id="cartsend">${tOrd('send')}</button>
</div></dialog>` : ''}
${LAY.js ? `<script>${LAY.js}</script>` : ''}
<script>
(function(){
var UI=${uiJson},root=document.documentElement,q=document.getElementById('q'),qx=document.getElementById('qx'),none=document.getElementById('none');
var radios=[].slice.call(document.querySelectorAll('input[name=lg]'));
function setLang(l){radios.forEach(function(r){if(r.value===l)r.checked=true});onLang()}
function onLang(){var r=document.querySelector('input[name=lg]:checked');if(!r)return;root.lang=r.value;q.placeholder=UI[r.value].search;q.setAttribute('aria-label',UI[r.value].search);try{localStorage.setItem('menu-lang',r.value)}catch(e){}}
radios.forEach(function(r){r.addEventListener('change',onLang)});
var saved=null;try{saved=localStorage.getItem('menu-lang')}catch(e){}
var nav=(navigator.language||'').slice(0,2).toLowerCase();if(nav==='uk'||nav==='ru'){}
if(saved&&UI[saved])setLang(saved);else if(UI[nav])setLang(nav);
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/ß/g,'ss').replace(/đ/g,'d').replace(/ё/g,'е')}
var dishes=[].slice.call(document.querySelectorAll('.dish')),secs=[].slice.call(document.querySelectorAll('.sec'));
function run(){var v=norm(q.value.trim()),words=v.split(/\\s+/).filter(Boolean),shown=0;
 q.parentNode.classList.toggle('has-q',!!v);
 dishes.forEach(function(d){var s=d.getAttribute('data-s'),ok=words.every(function(w){return s.indexOf(w)>-1});d.classList.toggle('hide',!ok);if(ok)shown++});
 secs.forEach(function(s){s.classList.toggle('hide',!s.querySelector('.dish:not(.hide)'))});
 none.classList.toggle('is-on',!shown)}
q.addEventListener('input',run);qx.addEventListener('click',function(){q.value='';run();q.focus()});
var chips=[].slice.call(document.querySelectorAll('.chip')),bar=document.querySelector('.chips');
function on(id){chips.forEach(function(c){var a=c.getAttribute('href')==='#'+id;c.classList.toggle('is-on',a);if(a&&bar.scrollTo)bar.scrollTo({left:c.offsetLeft-20,behavior:'smooth'})})}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)on(e.target.id)})},{rootMargin:'-80px 0px -70% 0px'});secs.forEach(function(s){io.observe(s)})}
chips.forEach(function(c){c.addEventListener('click',function(ev){var t=document.querySelector(c.getAttribute('href'));if(!t)return;ev.preventDefault();var y=t.getBoundingClientRect().top+scrollY-70;scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});history.replaceState(null,'',c.getAttribute('href'));on(t.id)})});
${wa ? `var WA='${wa}',CUR=${JSON.stringify(p.currency || '€')},KEY='cart-'+location.pathname,cart={};
try{cart=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
var bar=document.getElementById('cartbar'),dlg=document.getElementById('cart'),list=document.getElementById('cartlist'),note=document.getElementById('cartnote');
function lang(){var r=document.querySelector('input[name=lg]:checked');return r?r.value:'${primary}'}
function money(v){return v.toFixed(2).replace('.',',')+'\u00a0'+CUR}
function nameOf(id){var b=document.querySelector('.add[data-id="'+id+'"]');if(!b)return id;var d=b.closest('.dish'),t=d.querySelector('.dish__name .t.'+lang())||d.querySelector('.dish__name .t');return (b.dataset.nr?b.dataset.nr+'. ':'')+t.textContent}
function priceOf(id){var b=document.querySelector('.add[data-id="'+id+'"]');return b?parseFloat(b.dataset.price):0}
function draw(){var n=0,sum=0,ids=Object.keys(cart).filter(function(k){return cart[k]>0&&document.querySelector('.add[data-id="'+k+'"]')});
 ids.forEach(function(k){n+=cart[k];sum+=cart[k]*priceOf(k)});
 root.classList.toggle('has-cart',n>0);document.getElementById('cartn').textContent=n;document.getElementById('cartsum').textContent=money(sum);document.getElementById('carttotal').textContent=money(sum);
 [].forEach.call(document.querySelectorAll('.add'),function(b){b.classList.toggle('in',cart[b.dataset.id]>0);b.textContent=cart[b.dataset.id]>0?cart[b.dataset.id]:'+'});
 list.innerHTML=ids.map(function(k){return '<li><span class="n">'+nameOf(k).replace(/</g,'&lt;')+'</span><span class="qty"><button type="button" data-q="-1" data-k="'+k+'">−</button><b>'+cart[k]+'</b><button type="button" data-q="1" data-k="'+k+'">+</button></span><span>'+money(cart[k]*priceOf(k))+'</span></li>'}).join('');
 document.getElementById('cartempty').style.display=ids.length?'none':'block';document.getElementById('cartsend').disabled=!ids.length;
 note.placeholder=UI[lang()].note;try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}}
document.addEventListener('click',function(e){var a=e.target.closest('.add');if(a){cart[a.dataset.id]=(cart[a.dataset.id]||0)+1;draw()}
 var q=e.target.closest('[data-q]');if(q){var k=q.dataset.k;cart[k]=Math.max(0,(cart[k]||0)+(+q.dataset.q));if(!cart[k])delete cart[k];draw()}});
bar.addEventListener('click',function(){draw();dlg.showModal?dlg.showModal():dlg.setAttribute('open','')});
document.getElementById('cartx').addEventListener('click',function(){dlg.close?dlg.close():dlg.removeAttribute('open')});
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
document.getElementById('cartsend').addEventListener('click',function(){var L=lang(),sum=0,lines=[UI[L].hello,''];
 Object.keys(cart).forEach(function(k){if(cart[k]>0){sum+=cart[k]*priceOf(k);lines.push(cart[k]+'× '+nameOf(k)+' — '+money(cart[k]*priceOf(k)))}});
 lines.push('',UI[L].total+': '+money(sum));if(note.value.trim())lines.push('',note.value.trim());
 window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(lines.join('\\n')),'_blank')});
radios.forEach(function(r){r.addEventListener('change',draw)});draw();` : ''}
})();
</script>
</body>
</html>`;
  }

  root.MenuGen = { LANGS, THEMES, FONTS, parseMenu, buildMenu, checkTranslations, esc, norm };
  if (typeof module !== 'undefined') module.exports = root.MenuGen;
})(typeof window !== 'undefined' ? window : globalThis);
