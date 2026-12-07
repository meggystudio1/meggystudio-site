// Turns /feed.xml into a readable page when someone opens it in a browser.
// Feed readers never run this; they read the XML as usual.
(function () {
  var X = 'http://www.w3.org/1999/xhtml';
  var doc = document;
  var root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== 'rss') return;
  var ch = root.getElementsByTagName('channel')[0];
  if (!ch) return;
  function txt(el, name) {
    for (var n = el.firstElementChild; n; n = n.nextElementSibling) if (n.nodeName === name) return n.textContent;
    return '';
  }
  function el(tag, attrs, kids) {
    var e = doc.createElementNS(X, tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return e;
  }
  var feedUrl = location.href.split('#')[0];
  var items = [].slice.call(ch.getElementsByTagName('item')).map(function (it) {
    var enc = it.getElementsByTagName('enclosure')[0];
    var d = new Date(txt(it, 'pubDate'));
    return { title: txt(it, 'title'), link: txt(it, 'link'), cat: txt(it, 'category'), desc: txt(it, 'description'),
             img: enc ? enc.getAttribute('url') : '', date: isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) };
  });

  var css = ':root{--bg:#F3F5FA;--text:#0F1420;--muted:#5B6472;--accent:#00917C;--line:rgba(15,25,50,.11);--card:#fff}' +
    '@media (prefers-color-scheme:dark){:root{--bg:#0E1430;--text:#ECEFF6;--muted:#97A0B4;--accent:#2EE6C9;--line:rgba(255,255,255,.10);--card:#151B3A}}' +
    '*{box-sizing:border-box;margin:0;padding:0}body{background:var(--bg);color:var(--text);font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;line-height:1.55;-webkit-font-smoothing:antialiased}' +
    'a{color:inherit;text-decoration:none}.wrap{max-width:820px;margin:0 auto;padding:28px 20px 60px}' +
    '.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:28px}.brand{font-weight:700;letter-spacing:.04em;font-size:15px}' +
    '.btn{display:inline-flex;align-items:center;height:40px;padding:0 16px;border-radius:10px;font-size:14px;font-weight:600;border:1px solid var(--line);background:var(--card);cursor:pointer;color:var(--text)}' +
    '.btn.p{background:var(--text);color:var(--bg);border-color:var(--text)}' +
    'h1{font-size:clamp(26px,5vw,36px);line-height:1.15;letter-spacing:-.02em;margin-bottom:10px}.lead{color:var(--muted);margin-bottom:18px}' +
    '.note{background:var(--card);border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:12px;padding:14px 16px;margin-bottom:30px;font-size:14.5px}' +
    '.note code{display:block;margin:8px 0 10px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;word-break:break-all;color:var(--muted)}' +
    '.acts{display:flex;gap:8px;flex-wrap:wrap}' +
    '.it{display:grid;grid-template-columns:180px 1fr;gap:16px;align-items:start;padding:16px 0;border-top:1px solid var(--line)}' +
    '.it img{width:180px;aspect-ratio:1200/630;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:var(--card)}' +
    '.it .ph{width:180px;aspect-ratio:1200/630;border-radius:10px;border:1px solid var(--line);background:var(--card);display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--muted)}' +
    '.it b{display:block;font-size:17px;line-height:1.3;margin-bottom:4px}.it:hover b{color:var(--accent)}' +
    '.meta{font-size:12.5px;color:var(--muted);margin-bottom:4px}.meta span{color:var(--accent);margin-right:8px}.it p{font-size:14.5px;color:var(--muted)}' +
    '@media (max-width:560px){.it{grid-template-columns:1fr}.it img,.it .ph{width:100%}}';

  var copyBtn = el('button', { 'class': 'btn', type: 'button' }, ['Copy feed address']);
  copyBtn.addEventListener('click', function () {
    try { navigator.clipboard.writeText(feedUrl); copyBtn.textContent = 'Copied'; } catch (e) {}
  });
  var list = items.map(function (i) {
    return el('a', { 'class': 'it', href: i.link }, [
      i.img ? el('img', { src: i.img, alt: i.title, loading: 'lazy' }) : el('div', { 'class': 'ph' }, ['Guide']),
      el('div', null, [el('div', { 'class': 'meta' }, [el('span', null, [i.cat]), i.date]), el('b', null, [i.title]), el('p', null, [i.desc])])
    ]);
  });
  var html = el('html', { lang: 'en' }, [
    el('head', null, [el('meta', { charset: 'utf-8' }), el('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }),
      el('title', null, ['MEGGYSTUDIO RSS feed: new templates and guides']), el('style', null, [css])]),
    el('body', null, [el('div', { 'class': 'wrap' }, [
      el('div', { 'class': 'top' }, [el('a', { 'class': 'brand', href: '/' }, ['MEGGYSTUDIO']), el('a', { 'class': 'btn p', href: '/templates' }, ['Browse templates'])]),
      el('h1', null, ['New templates and guides']),
      el('p', { 'class': 'lead' }, [txt(ch, 'description')]),
      el('div', { 'class': 'note' }, ['This is our RSS feed. Paste this address into a feed reader such as Feedly or Inoreader to get every new template and guide automatically:',
        el('code', null, [feedUrl]), el('div', { 'class': 'acts' }, [copyBtn, el('a', { 'class': 'btn', href: '/new' }, ['See what is new'])])]),
      el('div', null, list)
    ])])
  ]);
  doc.replaceChild(html, root);
})();
