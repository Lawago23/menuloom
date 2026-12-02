/* Блоки мини-сайта кафе над меню: SiteBlocks.render(p, langs, primary) -> { html, css } */
(function (root) {
  const UI = {
    de: {
      menu: 'Speisekarte', route: 'Anfahrt', about: 'Über uns', hours: 'Öffnungszeiten',
      openNow: 'Jetzt geöffnet', closed: 'Geschlossen', address: 'Adresse', phone: 'Telefon',
      copyPass: 'Passwort kopieren', copied: 'Kopiert', links: 'Links & Lieferung', gallery: 'Galerie'
    },
    en: {
      menu: 'Menu', route: 'Directions', about: 'About us', hours: 'Opening hours',
      openNow: 'Open now', closed: 'Closed', address: 'Address', phone: 'Phone',
      copyPass: 'Copy password', copied: 'Copied', links: 'Social & Delivery', gallery: 'Gallery'
    },
    uk: {
      menu: 'Меню', route: 'Як дістатися', about: 'Про нас', hours: 'Години роботи',
      openNow: 'Відчинено зараз', closed: 'Зачинено', address: 'Адреса', phone: 'Телефон',
      copyPass: 'Скопіювати пароль', copied: 'Скопійовано', links: 'Соцмережі та доставка', gallery: 'Галерея'
    },
    ru: {
      menu: 'Меню', route: 'Как добраться', about: 'О нас', hours: 'Часы работы',
      openNow: 'Открыто сейчас', closed: 'Закрыто', address: 'Адрес', phone: 'Телефон',
      copyPass: 'Скопировать пароль', copied: 'Скопировано', links: 'Соцсети и доставка', gallery: 'Галерея'
    },
    tr: {
      menu: 'Menü', route: 'Yol tarifi', about: 'Hakkımızda', hours: 'Çalışma saatleri',
      openNow: 'Şimdi açık', closed: 'Kapalı', address: 'Adres', phone: 'Telefon',
      copyPass: 'Şifreyi kopyala', copied: 'Kopyalandı', links: 'Sosyal medya ve teslimat', gallery: 'Galeri'
    },
    vi: {
      menu: 'Thực đơn', route: 'Chỉ đường', about: 'Về chúng tôi', hours: 'Giờ mở cửa',
      openNow: 'Đang mở cửa', closed: 'Đã đóng cửa', address: 'Địa chỉ', phone: 'Điện thoại',
      copyPass: 'Sao chép mật khẩu', copied: 'Đã sao chép', links: 'Mạng xã hội & Giao hàng', gallery: 'Thư viện ảnh'
    },
    pl: {
      menu: 'Menu', route: 'Jak dojechać', about: 'O nas', hours: 'Godziny otwarcia',
      openNow: 'Otwarte teraz', closed: 'Zamknięte', address: 'Adres', phone: 'Telefon',
      copyPass: 'Kopiuj hasło', copied: 'Skopiowano', links: 'Social media i dostawa', gallery: 'Galeria'
    }
  };

  const PILL_META = [
    ['social', 'instagram', 'Instagram', 'I'],
    ['social', 'facebook', 'Facebook', 'F'],
    ['social', 'tiktok', 'TikTok', 'T'],
    ['social', 'google', 'Google', 'G'],
    ['delivery', 'wolt', 'Wolt', 'W'],
    ['delivery', 'bolt', 'Bolt Food', 'B'],
    ['delivery', 'glovo', 'Glovo', 'G'],
    ['delivery', 'uber', 'Uber Eats', 'U']
  ];

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  const str = v => (typeof v === 'string' ? v.trim() : (v == null ? '' : String(v).trim()));

  function safeUrl(raw, allowDataImg) {
    const s = str(raw);
    if (!s) return '';
    if (/^https?:\/\//i.test(s) || /^\/(?!\/)/.test(s) || /^\.\.?\//.test(s)) return s;
    if (allowDataImg && /^data:image\/(?:png|jpe?g|webp|gif|avif);/i.test(s)) return s;
    return '';
  }

  function safeWa(raw) {
    const s = str(raw);
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    const digits = s.replace(/\D/g, '');
    return digits ? 'https://wa.me/' + digits : '';
  }

  function hasLangValue(val) {
    if (!val) return false;
    if (typeof val === 'string') return Boolean(val.trim());
    if (typeof val === 'object') return Object.keys(val).some(k => Boolean(str(val[k])));
    return false;
  }

  function circleSvg(letter) {
    return `<svg class="sb-ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.75"/><text x="12" y="16" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor" font-family="system-ui,sans-serif">${esc(letter)}</text></svg>`;
  }

  function buildScript() {
    return `<script>(function(){
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/ł/g,'l').replace(/ß/g,'ss').replace(/[\\u2012\\u2013\\u2014\\u2212]/g,'-')}
var DAYS={mo:1,mon:1,monday:1,montag:1,'пн':1,'пон':1,'понеділок':1,'понедельник':1,pn:1,pon:1,poniedzialek:1,
tu:2,tue:2,tues:2,tuesday:2,di:2,die:2,dienstag:2,'вт':2,'втор':2,'вторник':2,'вів':2,'вівторок':2,wt:2,wto:2,wtorek:2,
we:3,wed:3,wednesday:3,mi:3,mit:3,mittwoch:3,'ср':3,'сер':3,'середа':3,'сред':3,'среда':3,sr:3,sro:3,sroda:3,
th:4,thu:4,thur:4,thurs:4,thursday:4,'do':4,don:4,donnerstag:4,'чт':4,'чет':4,'четвер':4,'четверг':4,cz:4,czw:4,czwartek:4,
fr:5,fri:5,friday:5,fre:5,freitag:5,'пт':5,'пят':5,'пятница':5,'пятниця':5,"п'ятниця":5,'пʼятниця':5,pt:5,pia:5,piatek:5,
sa:6,sat:6,saturday:6,sam:6,samstag:6,'сб':6,'суб':6,'субота':6,'суббота':6,sb:6,sob:6,sobota:6,
su:0,sun:0,sunday:0,so:0,son:0,sonntag:0,'нд':0,'нед':0,'неділя':0,'вс':0,'вос':0,'воскресенье':0,nd:0,nie:0,niedz:0,niedziela:0};
var DAILY={daily:1,everyday:1,taglich:1,'ежедневно':1,'щодня':1,'щоденно':1,codziennie:1};
var CLOSED_RE=/(?:^|[\\s:])(closed|geschlossen|ruhetag|zu|закрыто|выходнои|зачинено|вихіднии|nieczynne|zamkniete)(?:\\s|$|[.!])/;
var TIME_RE=/(\\d{1,2})(?:[:.](\\d{2}))?\\s*-\\s*(\\d{1,2})(?:[:.](\\d{2}))?/g;
function parseDays(raw){
 var s=raw.replace(/[.:]/g,' ').trim();if(!s)return null;
 if(DAILY[s])return [0,1,2,3,4,5,6];
 var out=[],parts=s.split(/(?:\\s*[,&/]\\s*|\\s+(?:and|und|и|та|i)\\s+)/);
 for(var i=0;i<parts.length;i++){
  var p=parts[i].trim();if(!p)continue;
  if(p.indexOf('-')>-1){
   var ab=p.split(/\\s*-\\s*/);if(ab.length!==2)return null;
   var d1=DAYS[ab[0].trim()],d2=DAYS[ab[1].trim()];
   if(d1==null||d2==null)return null;
   var c=d1;out.push(c);while(c!==d2){c=(c+1)%7;out.push(c)}
  }else{
   var d=DAYS[p];if(d==null)return null;out.push(d)
  }
 }
 return out.length?out:null
}
function parseSeg(raw){
 var s=norm(raw).trim();if(!s)return null;
 var m24=/^(.*?)(?:^|\\s)24\\s*\\/\\s*7(?:\\s|$)/.exec(s);
 if(m24){var d24=m24[1].trim()?parseDays(m24[1]):[0,1,2,3,4,5,6];return d24?{days:d24,ranges:[[0,1440]]}:null}
 TIME_RE.lastIndex=0;var tm=TIME_RE.exec(s),cm=CLOSED_RE.exec(s),cut=-1;
 if(tm&&tm.index>0)cut=tm.index;
 if(cm&&cm.index>0&&(cut<0||cm.index<cut))cut=cm.index;
 if(cut<=0)return null;
 var days=parseDays(s.slice(0,cut));if(!days)return null;
 var rest=s.slice(cut),ranges=[],m;TIME_RE.lastIndex=0;
 while((m=TIME_RE.exec(rest))!==null){
  var h1=+m[1],m1=+(m[2]||0),h2=+m[3],m2=+(m[4]||0);
  if(h1>24||m1>=60||h2>24||m2>=60||(h1===24&&m1>0)||(h2===24&&m2>0))continue;
  ranges.push([h1*60+m1,h2*60+m2])
 }
 if(ranges.length)return {days:days,ranges:ranges};
 if(cm)return {days:days,ranges:[]};
 return null
}
function parseLine(line){
 var segs=String(line||'').split(';'),res=[];
 for(var i=0;i<segs.length;i++){var p=parseSeg(segs[i]);if(p)res.push(p)}
 return res
}
var roots=[].slice.call(document.querySelectorAll('[data-sb-root]'));
roots.forEach(function(root){
 if(root.dataset.sbInit)return;root.dataset.sbInit='1';
 var box=root.querySelector('[data-sb-hours]');
 if(box){
  var now=new Date(),today=now.getDay(),prev=(today+6)%7,mins=now.getHours()*60+now.getMinutes();
  var rows=[].slice.call(box.querySelectorAll('[data-sb-line]')),parsedAny=false,isOpen=false;
  rows.forEach(function(row){
   var items=parseLine(row.getAttribute('data-sb-line'));if(!items.length)return;
   parsedAny=true;
   var isToday=false;
   items.forEach(function(it){
    if(it.days.indexOf(today)>-1)isToday=true;
    it.ranges.forEach(function(r){
     if(r[1]>r[0]){if(it.days.indexOf(today)>-1&&mins>=r[0]&&mins<r[1])isOpen=true}
     else{if((it.days.indexOf(today)>-1&&mins>=r[0])||(it.days.indexOf(prev)>-1&&mins<r[1]))isOpen=true}
    })
   });
   if(isToday)row.classList.add('sb-is-today')
  });
  var badge=root.querySelector('[data-sb-status]');
  if(badge&&parsedAny){
   badge.classList.add('sb-is-visible',isOpen?'sb-is-open':'sb-is-closed')
  }
 }
 [].forEach.call(root.querySelectorAll('[data-sb-pass]'),function(btn){
  var timer=0;
  function done(){
   btn.classList.add('sb-is-copied');clearTimeout(timer);
   timer=setTimeout(function(){btn.classList.remove('sb-is-copied')},2000)
  }
  function fallback(txt){
   try{
    var ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');
    ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);
    ta.select();document.execCommand('copy');document.body.removeChild(ta);done()
   }catch(e){}
  }
  btn.addEventListener('click',function(){
   var pass=btn.getAttribute('data-sb-pass')||'';if(!pass)return;
   if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(pass).then(done,function(){fallback(pass)})
   }else{fallback(pass)}
  })
 })
})
})();</script>`;
  }

  function render(p, langs, primary) {
    const data = p && typeof p === 'object' ? p : {};
    const rawLangs = Array.isArray(langs) && langs.length ? langs : (Array.isArray(data.langs) && data.langs.length ? data.langs : ['en']);
    const useLangs = rawLangs.filter(l => UI[l]);
    const safeLangs = useLangs.length ? useLangs : ['en'];
    const prim = safeLangs.includes(primary) ? primary : (safeLangs.includes(data.primary) ? data.primary : safeLangs[0]);

    const tUi = key => safeLangs.map(l => `<span class="t ${l}">${esc(UI[l][key])}</span>`).join('');
    const tObj = (val, keepBr) => {
      if (typeof val === 'string') {
        const txt = esc(val.trim());
        return keepBr ? txt.replace(/\r?\n/g, '<br>') : txt;
      }
      const fb = str(val && val[prim]) || safeLangs.map(l => str(val && val[l])).find(Boolean) || '';
      return safeLangs.map(l => {
        const s = esc(str(val && val[l]) || fb);
        return `<span class="t ${l}">${keepBr ? s.replace(/\r?\n/g, '<br>') : s}</span>`;
      }).join('');
    };

    const name = str(data.name);
    const cover = safeUrl(data.cover, true);
    const mapsUrl = safeUrl(data.mapsUrl, false);
    const hasTag = hasLangValue(data.tagline);
    const hasAbout = hasLangValue(data.about);
    const hoursLines = str(data.hours).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const address = str(data.address);
    const phone = str(data.phone);
    const tel = phone.replace(/[^\d+]/g, '');
    const waRaw = str(data.wa);
    const waUrl = safeWa(waRaw);

    const wifiObj = data.wifi && typeof data.wifi === 'object' ? data.wifi : null;
    const wifiName = wifiObj ? str(wifiObj.name) : '';
    const wifiPass = wifiObj ? str(wifiObj.pass) : '';
    const hasWifi = Boolean(wifiName || wifiPass);

    const pills = [];
    PILL_META.forEach(([group, key, label, letter]) => {
      const box = data[group];
      const url = box && typeof box === 'object' ? safeUrl(box[key], false) : '';
      if (url) pills.push({ url, label, letter });
    });

    const gallery = Array.isArray(data.gallery)
      ? data.gallery.map(u => safeUrl(u, true)).filter(Boolean).slice(0, 6)
      : [];

    const hasHero = Boolean(cover || name || hasTag || mapsUrl);
    const hasInfo = Boolean(hoursLines.length || address || phone || waUrl);

    if (!hasHero && !hasAbout && !hasInfo && !hasWifi && !pills.length && !gallery.length) {
      return { html: '', css: '' };
    }

    let cardIdx = 0;
    const parts = [];

    if (hasHero) {
      const heroBtns = `<div class="sb-actions"><a class="sb-btn sb-btn--primary" href="#menu">${tUi('menu')}</a>${mapsUrl ? `<a class="sb-btn sb-btn--ghost" href="${esc(mapsUrl)}" target="_blank" rel="noopener noreferrer">${tUi('route')}</a>` : ''}</div>`;
      const heroBody = `${name ? `<h1 class="sb-title">${esc(name)}</h1>` : ''}${hasTag ? `<p class="sb-tag">${tObj(data.tagline, false)}</p>` : ''}${heroBtns}`;
      if (cover) {
        parts.push(`<header class="sb-hero sb-hero--photo"><img class="sb-hero-img" src="${esc(cover)}" alt="" decoding="async"><div class="sb-hero-scrim" aria-hidden="true"></div><div class="sb-wrap"><div class="sb-hero-in">${heroBody}</div></div></header>`);
      } else {
        parts.push(`<div class="sb-wrap"><header class="sb-hero sb-hero--plain">${heroBody}</header></div>`);
      }
    }

    const cards = [];

    if (hasAbout) {
      cards.push(`<section class="sb-card sb-sec" style="--sb-i:${cardIdx++}"><h2 class="sb-h">${tUi('about')}</h2><p class="sb-about">${tObj(data.about, true)}</p></section>`);
    }

    if (hasInfo) {
      const rows = [];
      if (hoursLines.length) {
        const list = hoursLines.map(l => `<div class="sb-hour" data-sb-line="${esc(l)}"><span>${esc(l)}</span></div>`).join('');
        rows.push(`<div class="sb-info-block"><div class="sb-hours-head"><span class="sb-k">${tUi('hours')}</span><span class="sb-status" data-sb-status><span class="sb-status-on">${tUi('openNow')}</span><span class="sb-status-off">${tUi('closed')}</span></span></div><div class="sb-hours" data-sb-hours>${list}</div></div>`);
      }
      if (address) {
        const addrVal = mapsUrl
          ? `<a class="sb-link" href="${esc(mapsUrl)}" target="_blank" rel="noopener noreferrer">${esc(address)}</a>`
          : `<span>${esc(address)}</span>`;
        rows.push(`<div class="sb-info-row"><span class="sb-k">${tUi('address')}</span><span class="sb-v">${addrVal}</span></div>`);
      }
      if (phone) {
        const phoneVal = /\d/.test(tel)
          ? `<a class="sb-link" href="tel:${esc(tel)}">${esc(phone)}</a>`
          : `<span>${esc(phone)}</span>`;
        rows.push(`<div class="sb-info-row"><span class="sb-k">${tUi('phone')}</span><span class="sb-v">${phoneVal}</span></div>`);
      }
      if (waUrl) {
        const waText = /^https?:\/\//i.test(waRaw) ? 'WhatsApp' : waRaw;
        rows.push(`<div class="sb-info-row"><span class="sb-k">WhatsApp</span><span class="sb-v"><a class="sb-link" href="${esc(waUrl)}" target="_blank" rel="noopener noreferrer">${esc(waText)}</a></span></div>`);
      }
      cards.push(`<section class="sb-card sb-sec" style="--sb-i:${cardIdx++}">${rows.join('')}</section>`);
    }

    if (hasWifi) {
      cards.push(`<section class="sb-card sb-sec sb-wifi" style="--sb-i:${cardIdx++}"><div class="sb-wifi-meta"><span class="sb-k">Wi-Fi</span>${wifiName ? `<strong class="sb-wifi-name">${esc(wifiName)}</strong>` : ''}${wifiPass ? `<code class="sb-wifi-pass">${esc(wifiPass)}</code>` : ''}</div>${wifiPass ? `<button class="sb-wifi-btn" type="button" data-sb-pass="${esc(wifiPass)}"><span class="sb-wifi-lbl">${tUi('copyPass')}</span><span class="sb-wifi-done">${tUi('copied')}</span></button>` : ''}</section>`);
    }

    if (pills.length) {
      const pillsHtml = pills.map(x => `<a class="sb-pill" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${circleSvg(x.letter)}<span>${esc(x.label)}</span></a>`).join('');
      cards.push(`<section class="sb-card sb-sec" style="--sb-i:${cardIdx++}"><h2 class="sb-h">${tUi('links')}</h2><div class="sb-pills">${pillsHtml}</div></section>`);
    }

    if (gallery.length) {
      const galHtml = gallery.map(u => `<div class="sb-gal-item"><img class="sb-gal-img" src="${esc(u)}" alt="" loading="lazy" decoding="async"></div>`).join('');
      cards.push(`<section class="sb-card sb-sec" style="--sb-i:${cardIdx++}"><h2 class="sb-h">${tUi('gallery')}</h2><div class="sb-gal sb-gal--${gallery.length}">${galHtml}</div></section>`);
    }

    if (cards.length) {
      parts.push(`<div class="sb-wrap"><div class="sb-stack">${cards.join('')}</div></div>`);
    }

    const needScript = Boolean(hoursLines.length || wifiPass);
    const html = `<div class="sb-root" data-sb-root>${parts.join('')}${needScript ? buildScript() : ''}</div>`;

    const css = [
      '.sb-root{color:var(--ink);font-family:var(--body,system-ui,-apple-system,sans-serif)}',
      '.sb-wrap{max-width:720px;margin:0 auto;padding:0 16px}',
      '.sb-hero{position:relative;overflow:hidden}',
      '.sb-hero--photo{min-height:clamp(260px,52vw,400px);display:flex;align-items:flex-end;color:#fff;background:#1a1a1a}',
      '.sb-hero--photo .sb-wrap{width:100%;position:relative;z-index:2}',
      '.sb-hero-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
      '.sb-hero-scrim{position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.78) 0%,rgba(0,0,0,.42) 55%,rgba(0,0,0,.2) 100%);z-index:1}',
      '.sb-hero-in{padding:32px 0 24px}',
      '.sb-hero--plain{margin-top:16px;padding:22px 18px;border-radius:16px;background:var(--card);border:1px solid var(--line);color:var(--ink)}',
      '.sb-title{margin:0;font:700 clamp(26px,6.5vw,40px)/1.08 var(--head,Georgia,serif);letter-spacing:-.01em}',
      '.sb-hero--photo .sb-title{text-shadow:0 2px 12px rgba(0,0,0,.35)}',
      '.sb-tag{margin:8px 0 0;font-size:16px;line-height:1.4;max-width:44ch;color:var(--muted)}',
      '.sb-hero--photo .sb-tag{color:rgba(255,255,255,.9)}',
      '.sb-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}',
      '.sb-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:999px;font:600 15px/1 var(--body,system-ui,sans-serif);text-decoration:none;transition:transform .15s,opacity .15s,border-color .15s}',
      '.sb-btn:active{transform:scale(.97)}',
      '.sb-btn--primary{background:var(--accent);color:var(--on-accent);border:1px solid var(--accent)}',
      '.sb-btn--ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}',
      '.sb-hero--photo .sb-btn--ghost{background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.45);backdrop-filter:blur(6px)}',
      '.sb-stack{display:grid;gap:12px;padding:14px 0 10px}',
      '.sb-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;color:var(--ink)}',
      '.sb-h{margin:0 0 10px;font:700 18px/1.25 var(--head,Georgia,serif)}',
      '.sb-about{margin:0;font-size:15.5px;line-height:1.6}',
      '.sb-k{font-size:12.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}',
      '.sb-info-block+.sb-info-row,.sb-info-row+.sb-info-row{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}',
      '.sb-info-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:6px 14px}',
      '.sb-v{font-size:15px;line-height:1.45;text-align:right}',
      '.sb-link{color:var(--ink);text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:3px}',
      '.sb-hours-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}',
      '.sb-status{display:none;align-items:center;padding:3px 10px;border-radius:999px;font-size:12.5px;font-weight:600;line-height:1.3}',
      '.sb-status.sb-is-visible{display:inline-flex}',
      '.sb-status-on,.sb-status-off{display:none}',
      '.sb-status.sb-is-open{background:#246b3b;color:#fff}',
      '.sb-status.sb-is-open .sb-status-on{display:inline}',
      '.sb-status.sb-is-closed{background:var(--bg);color:var(--muted);border:1px solid var(--line)}',
      '.sb-status.sb-is-closed .sb-status-off{display:inline}',
      '.sb-hours{display:grid;gap:3px}',
      '.sb-hour{padding:4px 8px;margin:0 -8px;border-radius:8px;font-size:14.5px;line-height:1.45}',
      '.sb-hour.sb-is-today{background:var(--bg);font-weight:700;border-left:3px solid var(--accent);padding-left:9px}',
      '.sb-wifi{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}',
      '.sb-wifi-meta{display:grid;gap:2px;min-width:0}',
      '.sb-wifi-name{font-size:16px;font-weight:700;word-break:break-word}',
      '.sb-wifi-pass{font:500 13.5px ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--muted);word-break:break-all}',
      '.sb-wifi-btn{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 16px;border-radius:999px;border:1px solid var(--accent);background:var(--accent);color:var(--on-accent);font:600 14px/1 var(--body,system-ui,sans-serif);cursor:pointer;white-space:nowrap;transition:background .15s,color .15s,border-color .15s,transform .15s}',
      '.sb-wifi-btn:active{transform:scale(.97)}',
      '.sb-wifi-done{display:none}',
      '.sb-wifi-btn.sb-is-copied{background:var(--ink);color:var(--bg);border-color:var(--ink)}',
      '.sb-wifi-btn.sb-is-copied .sb-wifi-lbl{display:none}',
      '.sb-wifi-btn.sb-is-copied .sb-wifi-done{display:inline}',
      '.sb-pills{display:flex;flex-wrap:wrap;gap:8px}',
      '.sb-pill{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:6px 14px 6px 8px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--ink);text-decoration:none;font:600 14px/1 var(--body,system-ui,sans-serif);transition:border-color .15s,transform .15s}',
      '.sb-ico{flex:none;display:block;color:var(--accent)}',
      '.sb-gal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
      '.sb-gal--1{grid-template-columns:minmax(0,1fr);max-width:340px}',
      '.sb-gal-item{aspect-ratio:1/1;border-radius:12px;overflow:hidden;background:var(--line)}',
      '.sb-gal-img{width:100%;height:100%;object-fit:cover;display:block}',
      '@keyframes sbIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
      '.sb-hero,.sb-sec{animation:sbIn .55s cubic-bezier(.2,.7,.2,1) both}',
      '.sb-sec{animation-delay:calc(var(--sb-i,0) * 60ms + .06s)}',
      '@media (min-width:520px){.sb-gal:not(.sb-gal--1):not(.sb-gal--2){grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '@media (min-width:640px){.sb-wrap{padding:0 20px}.sb-hero--plain{padding:26px 24px}.sb-card{padding:20px 22px}}',
      '@media (hover:hover){.sb-btn:hover,.sb-pill:hover,.sb-wifi-btn:hover{transform:translateY(-1px)}.sb-pill:hover,.sb-btn--ghost:hover{border-color:var(--ink)}}',
      '@media (prefers-reduced-motion:reduce){.sb-hero,.sb-sec,.sb-btn,.sb-pill,.sb-wifi-btn{animation:none!important;transition:none!important}}'
    ].join('');

    return { html, css };
  }

  root.SiteBlocks = { render };
  if (typeof module !== 'undefined') module.exports = root.SiteBlocks;
})(typeof window !== 'undefined' ? window : globalThis);
