/* Язык кабинета: русский по умолчанию, английский по выбору.
   Шаблоны кабинета написаны по-английски; этот слой подменяет готовый текст,
   placeholder, aria-label и title по словарю window.QRS_RU (js/i18n-ru.js).
   Превью меню в iframe и то, что вводит пользователь, не трогаются. */
(function () {
  const KEY = 'qrs-lang';
  const lang = () => localStorage.getItem(KEY) || 'ru';
  const DICT = () => window.QRS_RU || {};
  /* строки с числами и именами */
  const PATTERNS = [
    [/^(\d+) dishes found$/, '$1 блюд найдено'],
    [/^(\d+) dish(?:es)? · (\d+) sections?$/, '$1 блюд · $2 разделов'],
    [/^Imported (\d+) of (\d+)(.*)$/, (m, a, b, c) => `Импортировано ${a} из ${b}${c ? ' (лимит тарифа)' : ''}`],
    [/^member for (\d+) days?$/, 'с нами $1 дн.'],
    [/^(.*) · member for (\d+) days?$/, '$1 · с нами $2 дн.'],
    [/^(\d+)\/(\d+) menus?$/, '$1/$2 меню'],
    [/^Table (\d+)$/, 'Стол $1'],
    [/^All (\d+)$/, 'Все $1'],
    [/^\/ month · €(\d+) a year$/, '/ мес · $1 € в год'],
    [/^(\d+)\/(\d+) on (.+)$/, '$1/$2 на тарифе $3'],
    [/^(\d+) \/ (\d+)$/, '$1 / $2']
  ];
  const ATTRS = ['placeholder', 'aria-label', 'title'];
  function tr(t) {
    const k = t.trim(); if (!k) return null;
    const d = DICT(); let v = d[k];
    if (v == null) for (const [re, to] of PATTERNS) if (re.test(k)) { v = k.replace(re, to); break; }
    return v == null || v === k ? null : t.replace(k, v);
  }
  function skip(el) { return !el || el.closest('[data-noi18n], textarea, script, style, code, .phone, iframe'); }
  function walk(node) {
    if (lang() !== 'ru' || !node) return;
    if (node.nodeType === 3) { if (!skip(node.parentElement)) { const v = tr(node.nodeValue); if (v) node.nodeValue = v; } return; }
    if (node.nodeType !== 1 || skip(node)) return;
    for (const a of ATTRS) if (node.hasAttribute(a)) { const v = tr(node.getAttribute(a)); if (v) node.setAttribute(a, v); }
    if (node.tagName === 'OPTION') { const v = tr(node.textContent); if (v) node.textContent = v; return; }
    const tw = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n; while ((n = tw.nextNode())) {
      if (n.nodeType === 3) { if (!skip(n.parentElement)) { const v = tr(n.nodeValue); if (v) n.nodeValue = v; } }
      else if (!skip(n)) for (const a of ATTRS) if (n.hasAttribute(a)) { const v = tr(n.getAttribute(a)); if (v) n.setAttribute(a, v); }
    }
  }
  function start() {
    document.documentElement.lang = lang();
    walk(document.body);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.QRSi18n = { lang, set(l) { localStorage.setItem(KEY, l); location.reload(); }, t: s => (lang() === 'ru' && tr(s)) || s };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
