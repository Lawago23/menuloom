/* Фото бумажного меню -> строки нашего формата. OCR: Tesseract.js в браузере (без сервера и ключей).
   ocrToMenu(text) разбирает распознанный текст: строка с ценой в конце = блюдо, короткая строка без цены
   перед блюдами = раздел, строка без цены сразу после блюда = его описание. */
(function (root) {
  const PRICE = /(?:€|₴|\$|£|zł|грн\.?|uah|eur)?\s*(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|₴|\$|£|zł|грн\.?|uah|eur|,-)?\s*$/i;
  const LEAD = /[\s.·…_\-–—]{2,}$/;
  const clean = s => s.replace(/[|¦]/g, ' ').replace(/\s{2,}/g, ' ').replace(/^[^\p{L}\d]+/u, '').trim();
  function ocrToMenu(text) {
    const lines = String(text || '').split(/\r?\n/).map(clean).filter(l => l.length > 1);
    const out = []; let last = null, pendingTitle = null;
    const hasPrice = l => { const m = l.match(PRICE); if (!m) return null; const before = l.slice(0, m.index); if (/\d\s*[-–:]\s*$/.test(before)) return null; const name = before.replace(LEAD, '').trim(); return name.length >= 2 && /\p{L}/u.test(name) ? { name, price: m[1].replace('.', ',') } : null; };
    lines.forEach((l, i) => {
      const d = hasPrice(l);
      if (d) {
        if (pendingTitle) { out.push('## ' + pendingTitle); pendingTitle = null; }
        else if (!out.length) out.push('## Menu');
        const nr = d.name.match(/^(\d{1,3})[.)]?\s+(.+)$/);
        last = { line: (nr ? nr[1] + '. ' + nr[2] : d.name), desc: '', price: d.price }; out.push(last); return;
      }
      if (!/\p{L}/u.test(l)) return;
      const next = lines.slice(i + 1, i + 3).some(hasPrice);
      const looksTitle = l.length <= 32 && (l === l.toUpperCase() || !last || next) && !/[,;]/.test(l);
      if (looksTitle && next) { pendingTitle = l.charAt(0) + l.slice(1).toLowerCase(); last = null; return; }
      if (last && !last.desc && (/^\p{Ll}/u.test(l) || /,/.test(l))) { last.desc = l; return; }
      if (looksTitle) { pendingTitle = l.charAt(0) + l.slice(1).toLowerCase(); last = null; }
    });
    return out.map(x => typeof x === 'string' ? x : `${x.line} | ${x.desc} | ${x.price}`).join('\n');
  }
  const TESS = { en: 'eng', uk: 'ukr', de: 'deu', ru: 'rus', pl: 'pol', tr: 'tur', vi: 'vie' };
  let loading = null;
  function loadTesseract() {
    if (root.Tesseract) return Promise.resolve(root.Tesseract);
    return loading || (loading = new Promise((ok, bad) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'; s.onload = () => ok(root.Tesseract); s.onerror = () => bad(new Error('Could not load the text reader')); document.head.appendChild(s); }));
  }
  /* картинку уменьшаем до 2000 px и делаем серой: быстрее и точнее */
  function prepare(file) {
    return new Promise((ok, bad) => { const img = new Image(); img.onload = () => { const k = Math.min(1, 2000 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
      const x = c.getContext('2d'); x.filter = 'grayscale(1) contrast(1.35)'; x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c); }; img.onerror = () => bad(new Error('Not an image')); img.src = URL.createObjectURL(file); });
  }
  async function photoToMenu(file, lang, onProgress) {
    const T = await loadTesseract(); const canvas = await prepare(file);
    const langs = [...new Set([TESS[lang] || 'eng', 'eng'])].join('+');
    const r = await T.recognize(canvas, langs, { logger: m => onProgress && m.status === 'recognizing text' && onProgress(m.progress) });
    return { raw: r.data.text, menu: ocrToMenu(r.data.text) };
  }
  root.PhotoMenu = { ocrToMenu, photoToMenu };
  if (typeof module !== 'undefined') module.exports = root.PhotoMenu;
})(typeof window !== 'undefined' ? window : globalThis);
