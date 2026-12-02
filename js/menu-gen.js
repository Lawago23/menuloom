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
    rubik: { label: 'Rubik', head: '"Rubik", system-ui, sans-serif', body: '"Rubik", system-ui, sans-serif', font: 'family=Rubik:wght@400;600;800' },
    montserrat: { label: 'Montserrat + Merriweather', head: '"Montserrat", system-ui, sans-serif', body: '"Merriweather", Georgia, serif', font: 'family=Montserrat:wght@600;800&family=Merriweather:wght@400;700' },
    prata: { label: 'Prata + Raleway', head: '"Prata", Georgia, serif', body: '"Raleway", system-ui, sans-serif', font: 'family=Prata&family=Raleway:wght@400;600' },
    pt: { label: 'PT Serif + PT Sans', head: '"PT Serif", Georgia, serif', body: '"PT Sans", system-ui, sans-serif', font: 'family=PT+Serif:wght@400;700&family=PT+Sans:wght@400;700' },
    exo: { label: 'Exo 2', head: '"Exo 2", system-ui, sans-serif', body: '"Exo 2", system-ui, sans-serif', font: 'family=Exo+2:wght@400;600;800' },
    alice: { label: 'Alice + Open Sans', head: '"Alice", Georgia, serif', body: '"Open Sans", system-ui, sans-serif', font: 'family=Alice&family=Open+Sans:wght@400;600' },
    ubuntu: { label: 'Ubuntu', head: '"Ubuntu", system-ui, sans-serif', body: '"Ubuntu", system-ui, sans-serif', font: 'family=Ubuntu:wght@400;500;700' }
  };
  const FLAG_ALIASES = { veg: 'veg', vegetarisch: 'veg', v: 'veg', вег: 'veg', vegan: 'vegan', hot: 'hot', scharf: 'hot', spicy: 'hot', острое: 'hot', гостре: 'hot',
    new: 'new', neu: 'new', out: 'out', soldout: 'out', стоп: 'out', новинка: 'new', top: 'top', tipp: 'top', empfehlung: 'top', хит: 'top' };
  const ALLERGEN_KEYS = ['gluten', 'crustaceans', 'eggs', 'fish', 'peanuts', 'soy', 'milk', 'nuts', 'celery', 'mustard', 'sesame', 'sulphites', 'lupin', 'molluscs'];
  const ALLERGEN_ABBR = { gluten: 'GL', crustaceans: 'CR', eggs: 'EG', fish: 'FI', peanuts: 'PN', soy: 'SO', milk: 'MI', nuts: 'NU', celery: 'CE', mustard: 'MU', sesame: 'SE', sulphites: 'SU', lupin: 'LU', molluscs: 'MO' };
  const ALLERGEN_ALIASES = {
    weizen: 'gluten', roggen: 'gluten', gerste: 'gluten', hafer: 'gluten', dinkel: 'gluten', глютен: 'gluten', пшениця: 'gluten', пшеница: 'gluten', жито: 'gluten', рожь: 'gluten', злаки: 'gluten', ячмінь: 'gluten', ячмень: 'gluten', овес: 'gluten', pszenica: 'gluten', zboza: 'gluten', zboża: 'gluten', zyto: 'gluten', żyto: 'gluten', jeczmien: 'gluten', jęczmień: 'gluten', owies: 'gluten',
    crustacean: 'crustaceans', krebstiere: 'crustaceans', krebs: 'crustaceans', krabben: 'crustaceans', garnelen: 'crustaceans', ракоподібні: 'crustaceans', ракообразные: 'crustaceans', креветки: 'crustaceans', креветка: 'crustaceans', краб: 'crustaceans', краби: 'crustaceans', крабы: 'crustaceans', skorupiaki: 'crustaceans', krewetki: 'crustaceans',
    egg: 'eggs', eier: 'eggs', ei: 'eggs', яйця: 'eggs', яйца: 'eggs', яйце: 'eggs', яйцо: 'eggs', jajka: 'eggs', jaja: 'eggs', jajo: 'eggs', jajko: 'eggs',
    fisch: 'fish', fische: 'fish', риба: 'fish', рыба: 'fish', ryba: 'fish', ryby: 'fish',
    peanut: 'peanuts', erdnüsse: 'peanuts', erdnusse: 'peanuts', erdnuss: 'peanuts', арахіс: 'peanuts', арахис: 'peanuts', orzeszki: 'peanuts', arachidowe: 'peanuts', fistaszki: 'peanuts',
    soya: 'soy', soja: 'soy', соя: 'soy', соєві: 'soy', соевые: 'soy',
    dairy: 'milk', lactose: 'milk', milch: 'milk', laktose: 'milk', молоко: 'milk', лактоза: 'milk', молочне: 'milk', молочное: 'milk', mleko: 'milk', laktoza: 'milk', nabiał: 'milk', nabial: 'milk',
    nut: 'nuts', treenuts: 'nuts', schalenfrüchte: 'nuts', schalenfruchte: 'nuts', nüsse: 'nuts', nusse: 'nuts', nuss: 'nuts', mandeln: 'nuts', haselnüsse: 'nuts', haselnusse: 'nuts', walnüsse: 'nuts', walnusse: 'nuts', горіхи: 'nuts', орехи: 'nuts', горіх: 'nuts', орех: 'nuts', orzechy: 'nuts', orzech: 'nuts', migdały: 'nuts', migdaly: 'nuts',
    sellerie: 'celery', селера: 'celery', сельдерей: 'celery', seler: 'celery',
    senf: 'mustard', гірчиця: 'mustard', горчица: 'mustard', gorczyca: 'mustard', musztarda: 'mustard',
    sesam: 'sesame', кунжут: 'sesame', сезам: 'sesame', sezam: 'sesame',
    sulfites: 'sulphites', sulphite: 'sulphites', sulfite: 'sulphites', schwefeldioxid: 'sulphites', сульфіти: 'sulphites', сульфиты: 'sulphites', siarczyny: 'sulphites', dwutlenek: 'sulphites',
    lupine: 'lupin', lupinen: 'lupin', люпин: 'lupin', łubin: 'lupin', lubin: 'lupin',
    mollusks: 'molluscs', mollusk: 'molluscs', weichtiere: 'molluscs', muscheln: 'molluscs', молюски: 'molluscs', моллюски: 'molluscs', mięczaki: 'molluscs', mieczaki: 'molluscs', małże: 'molluscs', malze: 'molluscs'
  };
  ALLERGEN_KEYS.forEach((k, i) => { ALLERGEN_ALIASES[k] = k; ALLERGEN_ALIASES['a' + (i + 1)] = k; });
  const EXTRA_I18N = {
    de: {
      veg: 'Vegetarisch', vegan: 'Vegan', avail: 'Verfügbar', table: 'Tisch', waiter: 'Kellner rufen', bill: 'Rechnung bitte', viewMenu: 'Speisekarte ansehen',
      waiterMsg: 'Bitte um Bedienung', billMsg: 'Bitte um die Rechnung',
      revTitle: 'Wie hat es Ihnen gefallen?', revAsk: 'Was können wir verbessern?', revSend: 'An den Inhaber senden', revDone: 'Danke, an den Inhaber weitergeleitet',
      al: { gluten: 'Gluten', crustaceans: 'Krebstiere', eggs: 'Eier', fish: 'Fisch', peanuts: 'Erdnüsse', soy: 'Soja', milk: 'Milch', nuts: 'Nüsse', celery: 'Sellerie', mustard: 'Senf', sesame: 'Sesam', sulphites: 'Sulfite', lupin: 'Lupinen', molluscs: 'Weichtiere' },
      no: { gluten: 'Ohne Gluten', crustaceans: 'Ohne Krebstiere', eggs: 'Ohne Eier', fish: 'Ohne Fisch', peanuts: 'Ohne Erdnüsse', soy: 'Ohne Soja', milk: 'Ohne Milch', nuts: 'Ohne Nüsse', celery: 'Ohne Sellerie', mustard: 'Ohne Senf', sesame: 'Ohne Sesam', sulphites: 'Ohne Sulfite', lupin: 'Ohne Lupinen', molluscs: 'Ohne Weichtiere' }
    },
    en: {
      veg: 'Vegetarian', vegan: 'Vegan', avail: 'Available', table: 'Table', waiter: 'Call waiter', bill: 'Ask for bill', viewMenu: 'View menu',
      waiterMsg: 'Please send a waiter', billMsg: 'Please bring the bill',
      revTitle: 'How was your visit?', revAsk: 'What could we improve?', revSend: 'Send to owner', revDone: 'Thank you, sent to the owner',
      al: { gluten: 'Gluten', crustaceans: 'Crustaceans', eggs: 'Eggs', fish: 'Fish', peanuts: 'Peanuts', soy: 'Soy', milk: 'Milk', nuts: 'Nuts', celery: 'Celery', mustard: 'Mustard', sesame: 'Sesame', sulphites: 'Sulphites', lupin: 'Lupin', molluscs: 'Molluscs' },
      no: { gluten: 'Gluten-free', crustaceans: 'No crustaceans', eggs: 'Egg-free', fish: 'No fish', peanuts: 'Peanut-free', soy: 'Soy-free', milk: 'Dairy-free', nuts: 'Nut-free', celery: 'No celery', mustard: 'No mustard', sesame: 'Sesame-free', sulphites: 'No sulphites', lupin: 'No lupin', molluscs: 'No molluscs' }
    },
    uk: {
      veg: 'Вегетаріанське', vegan: 'Веган', avail: 'Доступно', table: 'Стіл', waiter: 'Покликати офіціанта', bill: 'Попросити рахунок', viewMenu: 'Дивитись меню',
      waiterMsg: 'покличте офіціанта, будь ласка', billMsg: 'принесіть рахунок, будь ласка',
      revTitle: 'Як вам у нас?', revAsk: 'Що можна покращити?', revSend: 'Надіслати власнику', revDone: 'Дякуємо, передали власнику',
      al: { gluten: 'Глютен', crustaceans: 'Ракоподібні', eggs: 'Яйця', fish: 'Риба', peanuts: 'Арахіс', soy: 'Соя', milk: 'Молоко', nuts: 'Горіхи', celery: 'Селера', mustard: 'Гірчиця', sesame: 'Кунжут', sulphites: 'Сульфіти', lupin: 'Люпин', molluscs: 'Молюски' },
      no: { gluten: 'Без глютену', crustaceans: 'Без ракоподібних', eggs: 'Без яєць', fish: 'Без риби', peanuts: 'Без арахісу', soy: 'Без сої', milk: 'Без молока', nuts: 'Без горіхів', celery: 'Без селери', mustard: 'Без гірчиці', sesame: 'Без кунжуту', sulphites: 'Без сульфітів', lupin: 'Без люпину', molluscs: 'Без молюсків' }
    },
    ru: {
      veg: 'Вегетарианское', vegan: 'Веган', avail: 'Доступно', table: 'Стол', waiter: 'Позвать официанта', bill: 'Попросить счёт', viewMenu: 'Смотреть меню',
      waiterMsg: 'позовите официанта, пожалуйста', billMsg: 'принесите счёт, пожалуйста',
      revTitle: 'Как вам у нас?', revAsk: 'Что улучшить?', revSend: 'Отправить владельцу', revDone: 'Спасибо, передали владельцу',
      al: { gluten: 'Глютен', crustaceans: 'Ракообразные', eggs: 'Яйца', fish: 'Рыба', peanuts: 'Арахис', soy: 'Соя', milk: 'Молоко', nuts: 'Орехи', celery: 'Сельдерей', mustard: 'Горчица', sesame: 'Кунжут', sulphites: 'Сульфиты', lupin: 'Люпин', molluscs: 'Моллюски' },
      no: { gluten: 'Без глютена', crustaceans: 'Без ракообразных', eggs: 'Без яиц', fish: 'Без рыбы', peanuts: 'Без арахиса', soy: 'Без сои', milk: 'Без молока', nuts: 'Без орехов', celery: 'Без сельдерея', mustard: 'Без горчицы', sesame: 'Без кунжута', sulphites: 'Без сульфитов', lupin: 'Без люпина', molluscs: 'Без моллюсков' }
    },
    tr: {
      veg: 'Vejetaryen', vegan: 'Vegan', avail: 'Mevcut', table: 'Masa', waiter: 'Garson çağır', bill: 'Hesap iste', viewMenu: 'Menüyü gör',
      waiterMsg: 'Garson rica edebilir miyiz', billMsg: 'Hesabı rica edebilir miyiz',
      revTitle: 'Nasıl buldunuz?', revAsk: 'Neyi geliştirebiliriz?', revSend: 'İşletmeye gönder', revDone: 'Teşekkürler, işletmeye iletildi',
      al: { gluten: 'Glüten', crustaceans: 'Kabuklular', eggs: 'Yumurta', fish: 'Balık', peanuts: 'Yer fıstığı', soy: 'Soya', milk: 'Süt', nuts: 'Kuruyemiş', celery: 'Kereviz', mustard: 'Hardal', sesame: 'Susam', sulphites: 'Sülfitler', lupin: 'Acı bakla', molluscs: 'Yumuşakçalar' },
      no: { gluten: 'Glütensiz', crustaceans: 'Kabuklusuz', eggs: 'Yumurtasız', fish: 'Balıksız', peanuts: 'Yer fıstıksız', soy: 'Soyasız', milk: 'Sütsüz', nuts: 'Kuruyemişsiz', celery: 'Kerevizsiz', mustard: 'Hardalsız', sesame: 'Susamsız', sulphites: 'Sülfitsiz', lupin: 'Acı baklasız', molluscs: 'Yumuşakçasız' }
    },
    vi: {
      veg: 'Ăn chay', vegan: 'Thuần chay', avail: 'Phục vụ', table: 'Bàn', waiter: 'Gọi phục vụ', bill: 'Tính tiền', viewMenu: 'Xem thực đơn',
      waiterMsg: 'Vui lòng gọi nhân viên phục vụ', billMsg: 'Vui lòng tính tiền',
      revTitle: 'Bạn thấy thế nào?', revAsk: 'Chúng tôi có thể cải thiện gì?', revSend: 'Gửi cho chủ quán', revDone: 'Cảm ơn, đã gửi tới chủ quán',
      al: { gluten: 'Gluten', crustaceans: 'Giáp xác', eggs: 'Trứng', fish: 'Cá', peanuts: 'Đậu phộng', soy: 'Đậu nành', milk: 'Sữa', nuts: 'Các loại hạt', celery: 'Cần tây', mustard: 'Mù tạt', sesame: 'Mè', sulphites: 'Sulfit', lupin: 'Đậu lupin', molluscs: 'Nhuyễn thể' },
      no: { gluten: 'Không gluten', crustaceans: 'Không giáp xác', eggs: 'Không trứng', fish: 'Không cá', peanuts: 'Không đậu phộng', soy: 'Không đậu nành', milk: 'Không sữa', nuts: 'Không hạt', celery: 'Không cần tây', mustard: 'Không mù tạt', sesame: 'Không mè', sulphites: 'Không sulfit', lupin: 'Không lupin', molluscs: 'Không nhuyễn thể' }
    },
    pl: {
      veg: 'Wegetariańskie', vegan: 'Wegańskie', avail: 'Dostępne', table: 'Stolik', waiter: 'Wezwij kelnera', bill: 'Poproś o rachunek', viewMenu: 'Zobacz menu',
      waiterMsg: 'Prosimy o kelnera', billMsg: 'Prosimy o rachunek',
      revTitle: 'Jak wrażenia?', revAsk: 'Co możemy poprawić?', revSend: 'Wyślij do właściciela', revDone: 'Dziękujemy, przekazano właścicielowi',
      al: { gluten: 'Gluten', crustaceans: 'Skorupiaki', eggs: 'Jaja', fish: 'Ryby', peanuts: 'Orzeszki ziemne', soy: 'Soja', milk: 'Mleko', nuts: 'Orzechy', celery: 'Seler', mustard: 'Gorczyca', sesame: 'Sezam', sulphites: 'Siarczyny', lupin: 'Łubin', molluscs: 'Mięczaki' },
      no: { gluten: 'Bez glutenu', crustaceans: 'Bez skorupiaków', eggs: 'Bez jajek', fish: 'Bez ryb', peanuts: 'Bez orzeszków', soy: 'Bez soi', milk: 'Bez mleka', nuts: 'Bez orzechów', celery: 'Bez selera', mustard: 'Bez gorczycy', sesame: 'Bez sezamu', sulphites: 'Bez siarczynów', lupin: 'Bez łubinu', molluscs: 'Bez mięczaków' }
    }
  };

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/đ/g, 'd').replace(/ё/g, 'е');
  const parseHex = h => {
    const m = String(h || '').trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return null;
    const s = m[1].length === 3 ? m[1].replace(/./g, c => c + c) : m[1], n = parseInt(s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const toHex = rgb => '#' + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mixHex = (a, b, t) => { const x = parseHex(a), y = parseHex(b); return x && y ? toHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]) : a; };
  const lumHex = h => {
    const rgb = parseHex(h); if (!rgb) return 1;
    const c = rgb.map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const onAccentHex = h => { const l = lumHex(h); return 1.05 / (l + 0.05) >= (l + 0.05) / 0.05 ? '#ffffff' : '#000000'; };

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
      if (h) {
        const hm = h[1].match(/^(.*?)\s*@(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})\s*$/);
        const toMin = s => { const [a, b] = s.split(':').map(Number); return a <= 24 && b < 60 ? a * 60 + b : -1; };
        const padT = s => s.replace(/^(\d):/, '0$1:');
        const from = hm ? toMin(hm[2]) : -1, to = hm ? toMin(hm[3]) : -1;
        cur = { title: (hm && from >= 0 && to >= 0 ? hm[1] : h[1]).trim(), dishes: [] };
        if (hm && from >= 0 && to >= 0) cur.schedule = { from, to, label: padT(hm[2]) + '\u2013' + padT(hm[3]) };
        sections.push(cur); continue;
      }
      if (!cur) { cur = { title: '', dishes: [] }; sections.push(cur); }
      const parts = line.split('|').map(s => s.trim());
      let name = parts[0] || '', nr = '';
      const m = name.match(/^([A-Za-zА-Яа-я]{0,3}\d{1,3}[a-z]?)[.)]\s+(.+)$/);
      if (m) { nr = m[1]; name = m[2]; }
      const toks = (parts[3] || '').toLowerCase().split(/[\s,;]+/).filter(Boolean), flags = [], allergens = [];
      for (let k = 0; k < toks.length; k++) {
        const tk = toks[k];
        if (tk === 'без' || tk === 'ohne' || tk === 'bez' || tk === 'without') { k++; continue; }
        if (FLAG_ALIASES[tk]) flags.push(FLAG_ALIASES[tk]);
        const al = ALLERGEN_ALIASES[tk] || ALLERGEN_ALIASES[norm(tk)];
        if (al) allergens.push(al);
      }
      cur.dishes.push({ nr, name, desc: parts[1] || '', price: parts[2] || '', flags: [...new Set(flags)], allergens: [...new Set(allergens)] });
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
    if (th.dark == null && p.theme === 'night') th.dark = 1;
    const cols = p.colors && typeof p.colors === 'object' ? p.colors : {};
    const cBg = parseHex(cols.bg), cInk = parseHex(cols.ink), cAcc = parseHex(cols.accent);
    if (cBg) { th.bg = toHex(cBg); th.dark = lumHex(th.bg) < 0.35 ? 1 : 0; }
    if (cInk) th.ink = toHex(cInk);
    if (cBg || cInk) { th.card = mixHex(th.bg, th.ink, 0.04); th.muted = mixHex(th.bg, th.ink, 0.45); th.line = mixHex(th.bg, th.ink, 0.12); }
    if (cAcc) { th.accent = toHex(cAcc); th.onAccent = onAccentHex(th.accent); }
    const LAY = ((root.MenuLayouts || {})[th.layout]) || {};
    const base = parseMenu(p.texts[primary]);
    const tr = Object.fromEntries(langs.map(l => [l, l === primary ? base : parseMenu(p.texts[l] || '')]));
    // t(): все языки одной строки; пустой перевод -> основной язык
    const pick = (l, fn) => { try { const v = fn(tr[l]); return v || fn(base); } catch (e) { return fn(base); } };
    const t = fn => langs.map(l => `<span class="t ${l}">${esc(pick(l, fn))}</span>`).join('');
    const tUi = key => langs.map(l => `<span class="t ${l}">${esc(LANGS[l][key])}</span>`).join('');
    const tag = l => (p.tagline && (p.tagline[l] || p.tagline[primary])) || '';
    const hasVeg = base.some(s => s.dishes.some(d => d.flags.includes('veg') || d.flags.includes('vegan')));
    const hasVegan = base.some(s => s.dishes.some(d => d.flags.includes('vegan')));
    const usedAlSet = new Set(); base.forEach(s => s.dishes.forEach(d => d.allergens.forEach(a => usedAlSet.add(a))));
    const usedAl = ALLERGEN_KEYS.filter(a => usedAlSet.has(a));
    const tEx = key => langs.map(l => `<span class="t ${l}">${esc(EXTRA_I18N[l][key])}</span>`).join('');
    const tNo = a => langs.map(l => `<span class="t ${l}">${esc(EXTRA_I18N[l].no[a])}</span>`).join('');
    const filterBtns = [
      ...(hasVeg ? [`<button class="fchip" type="button" data-f="veg" aria-pressed="false">${tEx('veg')}</button>`] : []),
      ...(hasVegan ? [`<button class="fchip" type="button" data-f="vegan" aria-pressed="false">${tEx('vegan')}</button>`] : []),
      ...usedAl.map(a => `<button class="fchip" type="button" data-no="${a}" aria-pressed="false">${tNo(a)}</button>`)
    ];
    const revRaw = String(p.reviewUrl || '').trim();
    const safeRev = revRaw && !/^\s*(javascript|data|vbscript):/i.test(revRaw) ? revRaw : '';
    const fx = new Set(Array.isArray(p.effects) ? p.effects : []);
    const hasCin = fx.has('cinema');
    const vidRaw = String(p.videoUrl || '').trim();
    const vidUrl = vidRaw && !/^\s*(javascript|data|vbscript):/i.test(vidRaw) ? vidRaw : '';
    const safeVid = fx.has('video') ? vidUrl : '';
    const cinVid = hasCin ? vidUrl : '';
    const accRgb = (parseHex(th.accent) || [0, 0, 0]).join(',');
    const mqTxt = fx.has('marquee') ? esc(tag(primary) || p.name) : '';
    const fxCss = [
      fx.has('snow') ? '.fx-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9}@media (prefers-reduced-motion:reduce){.fx-snow{display:none}}' : '',
      fx.has('reveal') ? '@media (prefers-reduced-motion:no-preference){.sec{animation:none}.fx-r{opacity:0;transform:translateY(16px);transition:opacity .4s cubic-bezier(.2,.7,.2,1),transform .4s cubic-bezier(.2,.7,.2,1);transition-delay:var(--rd,0ms)}.fx-r.is-in{opacity:1;transform:none}}' : '',
      fx.has('parallax') ? '@media (prefers-reduced-motion:no-preference){.sec__img{will-change:transform}}' : '',
      fx.has('marquee') ? '.fx-mq{overflow:hidden;border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--card);color:var(--muted);font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;padding:8px 0;white-space:nowrap}.fx-mq__t{display:flex;width:max-content;min-width:200%;animation:fxMq 30s linear infinite}.fx-mq__g{display:flex;justify-content:space-around;gap:40px;padding-right:40px;min-width:50%;flex-shrink:0}@keyframes fxMq{from{transform:translateX(0)}to{transform:translateX(-50%)}}@media (prefers-reduced-motion:reduce){.fx-mq__t{animation:none!important;width:100%;min-width:0;justify-content:center}.fx-mq__g{min-width:0;padding-right:0}.fx-mq__g[aria-hidden],.fx-mq__g span+span{display:none}}' : '',
      fx.has('glow') ? `@media (prefers-reduced-motion:no-preference){.add,.chip,.fchip{transition:box-shadow .2s,background .2s,color .2s,border-color .2s,transform .15s}.add:active,.chip:active,.fchip:active,.chip.is-on,.fchip[aria-pressed=true],.add.in{box-shadow:0 0 16px rgba(${accRgb},.42)}.dish{transition:transform .2s,box-shadow .2s}@media (hover:hover){.add:hover,.chip:hover,.fchip:hover{box-shadow:0 0 18px rgba(${accRgb},.45);border-color:var(--accent)}.dish:hover{transform:translateY(-2px)}}}` : '',
      safeVid ? '.top--vid{position:relative;overflow:hidden;color:#fff;min-height:240px;display:flex;align-items:flex-end}.top--vid .wrap{position:relative;z-index:2;width:100%}.top--vid .tag,.top--vid .info__k{color:rgba(255,255,255,.82)}.top--vid .langs label{background:rgba(0,0,0,.45);color:#fff;border-color:rgba(255,255,255,.3)}.top__vid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;pointer-events:none}.top__scrim{position:absolute;inset:0;z-index:1;background:linear-gradient(to bottom,rgba(0,0,0,.38),rgba(0,0,0,.68));pointer-events:none}@media (prefers-reduced-motion:reduce){.top__vid,.top__scrim{display:none}.top--vid{color:var(--ink);min-height:0;display:block}.top--vid .tag,.top--vid .info__k{color:var(--muted)}.top--vid .langs label{background:var(--card);color:var(--ink);border-color:var(--line)}}' : '',
      hasCin ? `.fx-cin{position:relative;height:300vh;background:var(--bg);color:#fff}.fx-cin__s{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:24px}.fx-cin__bg{position:absolute;inset:-5%;z-index:0;pointer-events:none;background:radial-gradient(115% 85% at 22% 20%,rgba(${accRgb},.65) 0%,transparent 58%),radial-gradient(90% 80% at 80% 80%,rgba(${accRgb},.42) 0%,transparent 60%),linear-gradient(155deg,var(--bg) 0%,rgba(${accRgb},.24) 50%,var(--bg) 100%);background-color:var(--bg);animation:fxCinZ 22s ease-in-out infinite;will-change:transform}@keyframes fxCinZ{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}.fx-cin__v{position:absolute;inset:0;z-index:1;width:100%;height:100%;object-fit:cover;pointer-events:none;opacity:0;transition:opacity .45s ease}.fx-cin__v.is-rdy{opacity:1}.fx-cin__vig{position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,.18) 0%,rgba(0,0,0,.62) 100%),linear-gradient(to bottom,rgba(0,0,0,.35) 0%,rgba(0,0,0,.14) 45%,rgba(0,0,0,.58) 100%)}.fx-cin__in{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;text-align:center;max-width:92vw;gap:20px}.fx-cin__ti{margin:0;font:700 clamp(56px,16vw,220px)/.94 var(--head);letter-spacing:-.03em;color:#fff;text-shadow:0 6px 32px rgba(0,0,0,.55),0 2px 10px rgba(0,0,0,.4);will-change:transform,letter-spacing,opacity;max-width:100%;overflow-wrap:break-word}.fx-cin__tag{margin:0;max-width:34ch;font:500 clamp(17px,2.6vw,26px)/1.35 var(--body);color:rgba(255,255,255,.94);text-shadow:0 2px 18px rgba(0,0,0,.6)}.fx-cin__w{display:inline-block;overflow:hidden;vertical-align:bottom;padding-bottom:.08em;margin-bottom:-.08em}.fx-cin__wi{display:inline-block;transform:translateY(115%);opacity:0;will-change:transform,opacity}.fx-cin__cta{display:inline-flex;align-items:center;justify-content:center;margin-top:8px;height:50px;padding:0 28px;border-radius:999px;background:rgba(255,255,255,.94);color:#111;text-decoration:none;font:700 15px/1 var(--body);letter-spacing:.02em;box-shadow:0 12px 32px rgba(0,0,0,.35);opacity:0;transform:translateY(16px);pointer-events:none;will-change:transform,opacity;transition:background .2s,transform .2s}@media (hover:hover){.fx-cin__cta:hover{background:#fff}}.fx-cin__fade{position:absolute;inset:0;z-index:4;background:var(--bg);opacity:0;pointer-events:none;will-change:opacity}@media (prefers-reduced-motion:reduce){.fx-cin{height:100vh;height:100svh}.fx-cin__s{position:relative}.fx-cin__bg{animation:none!important}.fx-cin__v{opacity:1}.fx-cin__ti{transform:none!important;letter-spacing:-.01em!important;opacity:1!important}.fx-cin__wi{transform:none!important;opacity:1!important}.fx-cin__cta{opacity:1!important;transform:none!important;pointer-events:auto!important}.fx-cin__fade{display:none!important}}` : ''
    ].join('');
    const fxMqHtml = mqTxt ? `<div class="fx-mq"><div class="fx-mq__t"><div class="fx-mq__g">${`<span>${mqTxt}</span>`.repeat(3)}</div><div class="fx-mq__g" aria-hidden="true">${`<span>${mqTxt}</span>`.repeat(3)}</div></div></div>` : '';
    const fxCinTag = hasCin ? langs.map(l => {
      const ws = String(tag(l) || '').trim().split(/\s+/).filter(Boolean);
      return ws.length ? `<span class="t ${l}">${ws.map((w, idx) => `<span class="fx-cin__w"><span class="fx-cin__wi" style="--wt:${(ws.length > 1 ? idx / (ws.length - 1) : 0).toFixed(3)}">${esc(w)}</span></span>`).join(' ')}</span>` : '';
    }).join('') : '';
    const fxCinHtml = hasCin ? `<section class="fx-cin" aria-label="${esc(p.name)}"><div class="fx-cin__s"><div class="fx-cin__bg" aria-hidden="true"></div>${cinVid ? `<video class="fx-cin__v" src="${esc(cinVid)}" muted playsinline preload="auto" aria-hidden="true"></video>` : ''}<div class="fx-cin__vig" aria-hidden="true"></div><div class="fx-cin__in"><p class="fx-cin__ti">${esc(p.name)}</p>${fxCinTag ? `<p class="fx-cin__tag">${fxCinTag}</p>` : ''}<a class="fx-cin__cta" href="#menu">${tEx('viewMenu')}</a></div><div class="fx-cin__fade" aria-hidden="true"></div></div></section>` : '';
    const fxJs = [
      fx.has('snow') ? `(function(){var mq=matchMedia('(prefers-reduced-motion: reduce)');if(mq.matches)return;var cv=document.createElement('canvas');cv.className='fx-snow';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);var ctx=cv.getContext('2d');if(!ctx)return;var W=0,H=0,dpr=1,N=75,fl=[],raf=0,ink=getComputedStyle(root).getPropertyValue('--ink').trim()||'#ffffff';function sz(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}sz();addEventListener('resize',sz,{passive:true});for(var i=0;i<N;i++)fl.push({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.2,vy:.4+Math.random()*.9,vx:(Math.random()-.5)*.4,a:.2+Math.random()*.45});function step(){if(document.hidden||mq.matches){raf=0;return}ctx.clearRect(0,0,W,H);ctx.fillStyle=ink;for(var i=0;i<N;i++){var f=fl[i];f.y+=f.vy;f.x+=f.vx+Math.sin(f.y*.02)*.2;if(f.y>H+4){f.y=-4;f.x=Math.random()*W}if(f.x>W+4)f.x=-4;if(f.x<-4)f.x=W+4;ctx.globalAlpha=f.a;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.283);ctx.fill()}raf=requestAnimationFrame(step)}function vis(){if(document.hidden||mq.matches){if(raf){cancelAnimationFrame(raf);raf=0}}else if(!raf)raf=requestAnimationFrame(step)}document.addEventListener('visibilitychange',vis);if(mq.addEventListener)mq.addEventListener('change',function(){if(mq.matches){cv.style.display='none';vis()}else{cv.style.display='';vis()}});raf=requestAnimationFrame(step)})();` : '',
      fx.has('reveal') ? `(function(){if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var els=[].slice.call(document.querySelectorAll('.sec,.dish'));els.forEach(function(el){el.classList.add('fx-r')});var rio=new IntersectionObserver(function(es){var k=0;es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target,d=Math.min(k++,12)*40;el.style.setProperty('--rd',d+'ms');el.classList.add('is-in');rio.unobserve(el);setTimeout(function(){el.classList.remove('fx-r','is-in');el.style.removeProperty('--rd')},460+d)})},{threshold:.01,rootMargin:'0px 0px -16px 0px'});requestAnimationFrame(function(){els.forEach(function(el){rio.observe(el)})})})();` : '',
      fx.has('parallax') ? `(function(){var imgs=[].slice.call(document.querySelectorAll('.sec__img')),mq=matchMedia('(prefers-reduced-motion: reduce)');if(!imgs.length||mq.matches)return;var pys=imgs.map(function(){return 0}),tick=0;function upd(){tick=0;if(mq.matches){imgs.forEach(function(im,i){im.style.transform='';pys[i]=0});return}var vh=innerHeight||800;imgs.forEach(function(im,i){var r=im.getBoundingClientRect(),top=r.top-pys[i];if(top+r.height<-40||top>vh+40)return;var dy=Math.max(-14,Math.min(14,(vh/2-(top+r.height/2))*.06));pys[i]=dy;im.style.transform='translateY('+dy.toFixed(1)+'px)'})}function onS(){if(!tick)tick=requestAnimationFrame(upd)}addEventListener('scroll',onS,{passive:true});addEventListener('resize',onS,{passive:true});if(mq.addEventListener)mq.addEventListener('change',upd);upd()})();` : '',
      safeVid ? `(function(){var v=document.querySelector('.top__vid'),mq=matchMedia('(prefers-reduced-motion: reduce)');if(!v)return;function sv(){if(mq.matches)v.pause();else v.play&&v.play().catch(function(){})}sv();if(mq.addEventListener)mq.addEventListener('change',sv)})();` : '',
      hasCin ? `(function(){var cin=document.querySelector('.fx-cin');if(!cin)return;var v=cin.querySelector('.fx-cin__v'),ti=cin.querySelector('.fx-cin__ti'),wis=[].slice.call(cin.querySelectorAll('.fx-cin__wi')),cta=cin.querySelector('.fx-cin__cta'),fade=cin.querySelector('.fx-cin__fade'),mq=matchMedia('(prefers-reduced-motion: reduce)');var dur=0,tgt=0,cur=0,raf=0,inView=true,last=-1;function cl(x){return x<0?0:x>1?1:x}function ease(x){return 1-Math.pow(1-x,3)}if(cta){cta.addEventListener('click',function(e){var m=document.getElementById('menu');if(!m)return;e.preventDefault();m.scrollIntoView({behavior:mq.matches?'auto':'smooth'})})}if(v){var rdy=function(){dur=isFinite(v.duration)&&v.duration>0?v.duration:0;if(v.readyState>=2)v.classList.add('is-rdy');try{v.pause()}catch(e){}if(mq.matches&&dur){try{v.currentTime=0}catch(e){}}else if(inView)kick()};v.addEventListener('loadedmetadata',rdy);v.addEventListener('loadeddata',rdy);v.addEventListener('canplay',rdy);v.addEventListener('seeked',function(){if(!mq.matches&&inView&&dur>0&&Math.abs((v.currentTime||0)-cur*dur)>0.02)kick()});v.addEventListener('error',function(){v.style.display='none';dur=0});if(v.readyState>=1)rdy()}function meas(){var r=cin.getBoundingClientRect(),span=Math.max(1,cin.offsetHeight-(innerHeight||800));tgt=cl(-r.top/span)}function paint(p){if(ti){var tp=ease(cl(p/0.58));ti.style.transform='scale('+(1.12-0.18*tp).toFixed(4)+')';ti.style.letterSpacing=(-0.03+0.11*tp).toFixed(4)+'em';ti.style.opacity=(1-cl((p-0.78)/0.18)*0.6).toFixed(3)}for(var i=0;i<wis.length;i++){var w=wis[i],wt=parseFloat(w.style.getPropertyValue('--wt'))||0,wp=ease(cl((p-(0.26+wt*0.22))/0.16));w.style.transform='translateY('+((1-wp)*115).toFixed(2)+'%)';w.style.opacity=wp.toFixed(3)}if(cta){var cp=ease(cl((p-0.54)/0.18));cta.style.opacity=cp.toFixed(3);cta.style.transform='translateY('+((1-cp)*16).toFixed(2)+'px)';cta.style.pointerEvents=cp>0.25?'auto':'none'}if(fade)fade.style.opacity=cl((p-0.8)/0.2).toFixed(3);if(v&&dur>0&&v.readyState>=1&&!v.seeking){var vt=cur*dur;if(Math.abs((v.currentTime||0)-vt)>0.016){try{v.currentTime=vt}catch(e){}}}}function step(){raf=0;if(mq.matches||!inView)return;cur+=(tgt-cur)*0.12;if(Math.abs(tgt-cur)<0.0004)cur=tgt;if(Math.abs(cur-last)>0.0002||v&&dur>0&&Math.abs((v.currentTime||0)-cur*dur)>0.02){last=cur;paint(cur)}if(cur!==tgt)raf=requestAnimationFrame(step)}function kick(){if(mq.matches||!inView||raf)return;raf=requestAnimationFrame(step)}function onS(){if(mq.matches)return;meas();kick()}addEventListener('scroll',onS,{passive:true});addEventListener('resize',onS,{passive:true});if('IntersectionObserver' in window){var cio=new IntersectionObserver(function(es){inView=!!(es[0]&&es[0].isIntersecting);if(!inView&&raf){cancelAnimationFrame(raf);raf=0}else if(inView&&!mq.matches){meas();kick()}},{threshold:0});cio.observe(cin)}function onMq(){if(mq.matches){if(raf){cancelAnimationFrame(raf);raf=0}if(ti){ti.style.transform='';ti.style.letterSpacing='';ti.style.opacity=''}for(var i=0;i<wis.length;i++){wis[i].style.transform='';wis[i].style.opacity=''}if(cta){cta.style.opacity='';cta.style.transform='';cta.style.pointerEvents=''}if(fade)fade.style.opacity='';if(v&&dur){try{v.pause();v.currentTime=0}catch(e){}}}else{last=-1;meas();paint(cur);kick()}}if(mq.addEventListener)mq.addEventListener('change',onMq);if(mq.matches)onMq();else{meas();cur=tgt;last=cur;paint(cur)}})();` : ''
    ].join('');
    const SB = (typeof window !== 'undefined' && window.SiteBlocks) || root.SiteBlocks;
    const hasSb = SB && ['about', 'cover', 'wifi', 'social', 'gallery', 'hours', 'address'].some(k => {
      const v = p[k];
      return !v ? false : Array.isArray(v) ? v.length > 0 : typeof v === 'object' ? Object.values(v).some(Boolean) : String(v).trim().length > 0;
    });
    const sb = hasSb ? SB.render(p, langs, primary) : { html: '', css: '' };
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
        const alBadges = d.allergens.map(a => `<span class="al" data-a="${a}" title="${esc(EXTRA_I18N[primary].al[a])}" aria-label="${esc(EXTRA_I18N[primary].al[a])}">${ALLERGEN_ABBR[a]}</span>`).join('');
        const desc = d.desc || langs.some(l => ((tr[l][i] || {}).dishes || [])[j] && tr[l][i].dishes[j].desc);
        return `<li class="dish${veg ? ' is-veg' : ''}${d.flags.includes('out') ? ' is-out' : ''}" data-s="${esc(search)}"${d.flags.length ? ` data-f="${esc(d.flags.join(' '))}"` : ''}${d.allergens.length ? ` data-al="${esc(d.allergens.join(' '))}"` : ''}>
          <div class="dish__top">${d.nr ? `<span class="dish__nr">${esc(d.nr)}</span>` : ''}<h3 class="dish__name">${t(x => x[i].dishes[j].name)}</h3><span class="dish__dots" aria-hidden="true"></span><span class="dish__price">${esc(formatPrice(d.price, p.currency))}</span>${wa && num(d.price) && !d.flags.includes('out') ? `<button class="add" type="button" data-id="${i}-${j}" data-nr="${esc(d.nr)}" data-price="${num(d.price)}" aria-label="+">+</button>` : ''}</div>
          ${desc ? `<p class="dish__desc">${t(x => x[i].dishes[j].desc)}</p>` : ''}${badges || alBadges ? `<div class="dish__badges">${badges}${alBadges}</div>` : ''}</li>`;
      }).join('');
      const schedAttr = s.schedule ? ` data-from="${s.schedule.from}" data-to="${s.schedule.to}"` : '';
      const schedHtml = s.schedule ? `<p class="sec__time"><span class="sec__time-on">${esc(s.schedule.label)}</span><span class="sec__time-off">${tEx('avail')} ${esc(s.schedule.label)}</span></p>` : '';
      return `<section class="sec" style="--i:${Math.min(i,8)}" id="s${i}" aria-label="${esc(s.title)}"${schedAttr}>${photo}<h2 class="sec__title">${t(x => x[i].title)}</h2>${schedHtml}<ul class="dishes">${dishes}</ul></section>`;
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
    const uiJson = JSON.stringify(Object.fromEntries(langs.map(l => [l, {
      search: LANGS[l].search, note: ORD[l].note, hello: ORD[l].hello, total: ORD[l].total,
      table: EXTRA_I18N[l].table, waiterMsg: EXTRA_I18N[l].waiterMsg, billMsg: EXTRA_I18N[l].billMsg,
      ...(usedAl.length ? { al: Object.fromEntries(usedAl.map(a => [a, EXTRA_I18N[l].al[a]])) } : {}),
      ...(safeRev ? { revTitle: EXTRA_I18N[l].revTitle, revAsk: EXTRA_I18N[l].revAsk } : {})
    }])));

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
  --body:${th.body || 'system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif'};color-scheme:${th.dark ? 'dark' : 'light'}}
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
.tbl{display:inline-flex;align-items:center;margin-top:10px;padding:4px 12px;border-radius:999px;border:1px solid var(--accent);background:var(--card);color:var(--accent);font:700 13px/1.3 var(--body)}
.filters{display:flex;gap:8px;overflow-x:auto;padding:8px 0 4px;scrollbar-width:none}
.filters::-webkit-scrollbar{display:none}
.fchip{flex:none;height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 13px/1 var(--body);cursor:pointer;white-space:nowrap;transition:background .15s,color .15s,border-color .15s}
.fchip[aria-pressed=true]{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
.sec{padding:28px 0 8px}
.sec__img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin-bottom:16px;background:var(--line)}
.sec__title{font:700 26px/1.15 var(--head);margin:0 0 8px}
.sec__time{margin:0 0 10px;font-size:13px;color:var(--muted)}.sec__time-off{display:none}
.sec.is-closed .add{display:none}.sec.is-closed .sec__time-on{display:none}.sec.is-closed .sec__time-off{display:inline}
.dishes{list-style:none;margin:0;padding:0}
.dish{padding:14px 0;border-bottom:1px solid var(--line)}
.dish:last-child{border-bottom:0}
.dish__top{display:flex;align-items:baseline;gap:8px}
.dish__nr{flex:none;font-size:13px;font-weight:700;color:var(--accent);min-width:22px}
.dish__name{margin:0;font-size:17px;font-weight:650;line-height:1.3}
.dish__dots{flex:1 1 12px;border-bottom:1px dotted var(--muted);opacity:.5;transform:translateY(-4px);min-width:12px}
.dish__price{flex:none;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.dish__desc{margin:4px 0 0;color:var(--muted);font-size:15px}
.dish__badges{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}
.al{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--muted);font-size:10px;font-weight:700;letter-spacing:.02em;line-height:1}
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
.tblbar{position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:7;max-width:728px;margin:0 auto;display:none;gap:8px}
.has-tbl .tblbar{display:flex}
.tblbar__btn{flex:1;min-width:0;height:48px;padding:0 12px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font:600 14px/1.15 var(--body);cursor:pointer;box-shadow:0 8px 24px -10px rgba(0,0,0,.35)}
.has-tbl .call{bottom:calc(76px + env(safe-area-inset-bottom))}.has-tbl.has-cart .cartbar{bottom:calc(74px + env(safe-area-inset-bottom))}.has-tbl.has-cart .call{bottom:calc(142px + env(safe-area-inset-bottom))}.has-tbl .foot{padding-bottom:calc(170px + env(safe-area-inset-bottom))}
.rev{margin:0 0 20px;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink)}
.rev__q{margin:0 0 10px;font-weight:700;font-size:15px}
.rev__stars{display:flex;gap:6px}
.rev__star{width:38px;height:38px;padding:6px;border:1px solid var(--line);border-radius:10px;background:transparent;color:var(--muted);cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.rev__star svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8}
.rev__star.is-on{color:var(--accent);border-color:var(--accent)}.rev__star.is-on svg{fill:var(--accent)}
.rev__form{margin-top:12px;display:grid;gap:8px}
.rev__form textarea{width:100%;min-height:68px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);padding:10px 12px;font:inherit;font-size:15px;resize:vertical}
.rev__send{justify-self:start;height:40px;padding:0 16px;border:0;border-radius:999px;background:var(--accent);color:var(--on-accent);font:600 14px var(--body);cursor:pointer}
.rev__done{margin:10px 0 0;color:var(--accent);font-weight:600;font-size:14px}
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
@media print{.bar,.tools,.filters,.tblbar,.cartbar,.call,.langs,.rev{display:none}.dish{break-inside:avoid}}
${LAY.css || ''}${sb.css || ''}${fxCss}
</style>
</head>
<body class="L-${th.layout || 'list'} T-${esc(p.theme)}">
${radios}
${fxCinHtml}
<header class="top${safeVid ? ' top--vid' : ''}">${safeVid ? `<video class="top__vid" src="${esc(safeVid)}" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video><div class="top__scrim" aria-hidden="true"></div>` : ''}<div class="wrap">
  <div class="top__row"><div><h1 class="brand">${esc(p.name)}</h1>${langs.map(l => tag(l) ? `<p class="tag t ${l}">${esc(tag(l))}</p>` : '').join('')}<div class="tbl hide" id="tbl">${langs.map(l => `<span class="t ${l}">${esc(EXTRA_I18N[l].table)} <b class="tbln"></b></span>`).join('')}</div></div>${pills}</div>
  <div class="info">${info}</div>
</div></header>${fxMqHtml}
${sb.html || ''}
<nav class="bar" aria-label="Menu"><div class="chips">${chips}</div></nav>
<main class="wrap" id="menu">
  <div class="tools">
    <div class="search"><input type="search" id="q" autocomplete="off" placeholder="${esc(LANGS[primary].search)}" aria-label="${esc(LANGS[primary].search)}"><button type="button" id="qx" aria-label="×">×</button></div>
  </div>
  ${filterBtns.length ? `<div class="filters" id="filters">${filterBtns.join('')}</div>` : ''}
  ${sectionsHtml}
  <p class="none" id="none">${tUi('none')}</p>
</main>
<footer class="foot"><div class="wrap">${safeRev ? `<div class="rev" id="rev"><p class="rev__q">${tEx('revTitle')}</p><div class="rev__stars" role="group" aria-label="${esc(EXTRA_I18N[primary].revTitle)}">${[1, 2, 3, 4, 5].map(n => `<button class="rev__star" type="button" data-star="${n}" aria-label="${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3 1.2-6.8-5-4.9 6.9-1z"/></svg></button>`).join('')}</div><div class="rev__form hide" id="revform"><textarea id="revtext" placeholder="${esc(EXTRA_I18N[primary].revAsk)}" aria-label="${esc(EXTRA_I18N[primary].revAsk)}"></textarea><button class="rev__send" type="button" id="revsend">${tEx('revSend')}</button></div><p class="rev__done hide" id="revdone">${tEx('revDone')}</p></div>` : ''}<p>${tUi('allergens')}</p><p>${esc(p.name)}${p.address ? ' · ' + esc(p.address) : ''}</p></div></footer>
${tel ? `<a class="call" href="tel:${esc(tel)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>${tUi('call')}</a>` : ''}
${wa ? `<div class="tblbar" id="tblbar"><button class="tblbar__btn" type="button" data-tbl-act="waiter">${tEx('waiter')}</button><button class="tblbar__btn" type="button" data-tbl-act="bill">${tEx('bill')}</button></div><button class="cartbar" type="button" id="cartbar"><span><b id="cartn">0</b>${tOrd('cart')}</span><span id="cartsum"></span></button>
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
var TBL='';try{var sp=new URLSearchParams(location.search);TBL=(window.MENU_TABLE!=null&&String(window.MENU_TABLE).trim())||sp.get('table')||sp.get('t')||''}catch(e){}
TBL=String(TBL).trim().slice(0,24);
function ev(n,d){try{dispatchEvent(new CustomEvent('menuloom:'+n,{detail:d||{}}))}catch(e){}}
if(TBL)root.classList.add('has-tbl');
if(TBL){var tbEl=document.getElementById('tbl');if(tbEl){[].forEach.call(tbEl.querySelectorAll('.tbln'),function(b){b.textContent=TBL});tbEl.classList.remove('hide')}}
var radios=[].slice.call(document.querySelectorAll('input[name=lg]'));
function setLang(l){radios.forEach(function(r){if(r.value===l)r.checked=true});onLang()}
function onLang(){var r=document.querySelector('input[name=lg]:checked');if(!r)return;root.lang=r.value;var u=UI[r.value];q.placeholder=u.search;q.setAttribute('aria-label',u.search);
 if(u.al)[].forEach.call(document.querySelectorAll('.al[data-a]'),function(el){var txt=u.al[el.getAttribute('data-a')];if(txt){el.title=txt;el.setAttribute('aria-label',txt)}});
 var rt=document.getElementById('revtext');if(rt&&u.revAsk){rt.placeholder=u.revAsk;rt.setAttribute('aria-label',u.revAsk)}
 var rs=document.querySelector('.rev__stars');if(rs&&u.revTitle)rs.setAttribute('aria-label',u.revTitle);
 try{localStorage.setItem('menu-lang',r.value)}catch(e){}}
radios.forEach(function(r){r.addEventListener('change',onLang)});
var saved=null;try{saved=localStorage.getItem('menu-lang')}catch(e){}
var nav=(navigator.language||'').slice(0,2).toLowerCase();if(nav==='uk'||nav==='ru'){}
if(saved&&UI[saved])setLang(saved);else if(UI[nav])setLang(nav);
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/ß/g,'ss').replace(/đ/g,'d').replace(/ё/g,'е')}
var dishes=[].slice.call(document.querySelectorAll('.dish')),secs=[].slice.call(document.querySelectorAll('.sec'));
function run(){var v=norm(q.value.trim()),words=v.split(/\\s+/).filter(Boolean),shown=0;
 q.parentNode.classList.toggle('has-q',!!v);
 var need=[].slice.call(document.querySelectorAll('.fchip[aria-pressed=true]')).map(function(c){return c.getAttribute('data-f')||('-'+c.getAttribute('data-no'))});
 dishes.forEach(function(d){var s=d.getAttribute('data-s'),f=' '+(d.getAttribute('data-f')||'')+' ',al=' '+(d.getAttribute('data-al')||'')+' ',ok=words.every(function(w){return s.indexOf(w)>-1});
  need.forEach(function(n){if(!ok)return;if(n.charAt(0)==='-'){if(al.indexOf(' '+n.slice(1)+' ')>-1)ok=false}else if(n==='veg'){if(f.indexOf(' veg ')<0&&f.indexOf(' vegan ')<0)ok=false}else if(f.indexOf(' '+n+' ')<0)ok=false});
  d.classList.toggle('hide',!ok);if(ok)shown++});
 secs.forEach(function(s){s.classList.toggle('hide',!s.querySelector('.dish:not(.hide)'))});
 none.classList.toggle('is-on',!shown)}
q.addEventListener('input',run);
[].forEach.call(document.querySelectorAll('.fchip'),function(c){c.addEventListener('click',function(){c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')==='true'?'false':'true');run()})});
function sched(){var n=new Date(),m=n.getHours()*60+n.getMinutes();secs.forEach(function(s){if(!s.hasAttribute('data-from'))return;var a=+s.getAttribute('data-from'),b=+s.getAttribute('data-to'),open=a<=b?(m>=a&&m<b):(m>=a||m<b);s.classList.toggle('is-closed',!open)})}
sched();setInterval(sched,60000);
(function(){var rv=document.getElementById('rev');if(!rv)return;var stars=0,REV=${JSON.stringify(safeRev || '')};
 rv.addEventListener('click',function(e){var b=e.target.closest('[data-star]');if(b){stars=+b.getAttribute('data-star');[].forEach.call(rv.querySelectorAll('[data-star]'),function(x){x.classList.toggle('is-on',+x.getAttribute('data-star')<=stars)});
   if(stars>=4){document.getElementById('revform').classList.add('hide');window.open(REV,'_blank','noopener')}else{document.getElementById('revform').classList.remove('hide');document.getElementById('revtext').focus()}}
  if(e.target.closest('#revsend')){var t=document.getElementById('revtext').value.trim();ev('feedback',{stars:stars,text:t,table:TBL});document.getElementById('revform').classList.add('hide');document.getElementById('revdone').classList.remove('hide')}});})();
ev('view',{table:TBL});qx.addEventListener('click',function(){q.value='';run();q.focus()});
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
bar.addEventListener('click',function(){draw();ev('cart');dlg.showModal?dlg.showModal():dlg.setAttribute('open','')});
document.getElementById('cartx').addEventListener('click',function(){dlg.close?dlg.close():dlg.removeAttribute('open')});
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
document.getElementById('cartsend').addEventListener('click',function(){var L=lang(),sum=0,lines=[UI[L].hello,''];
 Object.keys(cart).forEach(function(k){if(cart[k]>0){sum+=cart[k]*priceOf(k);lines.push(cart[k]+'× '+nameOf(k)+' — '+money(cart[k]*priceOf(k)))}});
 lines.push('',UI[L].total+': '+money(sum));if(TBL)lines.push(UI[L].table+' '+TBL);if(note.value.trim())lines.push('',note.value.trim());
 ev('order',{sum:Math.round(sum*100)/100,items:Object.keys(cart).length,table:TBL});
 window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(lines.join('\\n')),'_blank')});
[].forEach.call(document.querySelectorAll('[data-tbl-act]'),function(b){b.addEventListener('click',function(){var L=lang(),act=b.getAttribute('data-tbl-act');ev(act,{table:TBL});
 window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(UI[L].table+' '+TBL+': '+(act==='bill'?UI[L].billMsg:UI[L].waiterMsg)),'_blank')})});
radios.forEach(function(r){r.addEventListener('change',draw)});draw();` : ''}
${fxJs}
})();
</script>
</body>
</html>`;
  }

  root.MenuGen = { LANGS, THEMES, FONTS, parseMenu, buildMenu, checkTranslations, esc, norm };
  if (typeof module !== 'undefined') module.exports = root.MenuGen;
})(typeof window !== 'undefined' ? window : globalThis);
