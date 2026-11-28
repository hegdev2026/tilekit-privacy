// Theme picker: System, Light, Black, Ocean, Forest, Lavender.
(function () {
  var KEY = 'toolbox-theme';
  var BG = { light: '#F2F2F7', black: '#000000', ocean: '#06121E', forest: '#07130E', lavender: '#F5F3FB' };
  var NAMES = { system: 'System', light: 'Light', black: 'Black', ocean: 'Ocean', forest: 'Forest', lavender: 'Lavender' };
  var root = document.documentElement;
  function stored() {
    try { var t = localStorage.getItem(KEY); return NAMES[t] ? t : 'system'; } catch (e) { return 'system'; }
  }
  function resolved(t) {
    if (t !== 'system') return t;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'black' : 'light';
  }
  function apply(t) {
    root.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', BG[resolved(t)]);
    var label = document.querySelector('.theme-name');
    var opt = document.querySelector('[data-theme-option="' + t + '"] .opt');
    if (label && opt) label.innerHTML = opt.innerHTML;
    var buttons = document.querySelectorAll('[data-theme-option]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-theme-option') === t));
    }
  }
  apply(stored());

  // Language (privacy page only): ?lang=, then the saved choice, then the
  // browser language, then English. English is shown when JavaScript is off.
  var LKEY = 'toolbox-lang';
  var langMeta = document.querySelector('meta[name="toolbox-languages"]');
  var LANGS = langMeta ? langMeta.getAttribute('content').split(',') : [];
  function pickLang() {
    var q = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1];
    if (q && LANGS.indexOf(q) >= 0) return q;
    try { var s = localStorage.getItem(LKEY); if (s && LANGS.indexOf(s) >= 0) return s; } catch (e) {}
    var nav = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < nav.length; i++) {
      var c = String(nav[i]).slice(0, 2).toLowerCase();
      if (LANGS.indexOf(c) >= 0) return c;
    }
    return 'en';
  }
  function setLang(l) {
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    var pane = document.querySelector('.pane[data-lang="' + l + '"]');
    if (pane && pane.getAttribute('data-title')) document.title = pane.getAttribute('data-title');
    var name = document.querySelector('[data-lang-option="' + l + '"] .opt');
    var label = document.querySelector('.lang-name');
    if (label && name) label.textContent = name.textContent;
    var bs = document.querySelectorAll('[data-lang-option]');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(bs[i].getAttribute('data-lang-option') === l));
  }
  if (LANGS.length) setLang(pickLang());

  document.addEventListener('DOMContentLoaded', function () {
    apply(stored());
    if (LANGS.length) setLang(root.getAttribute('data-lang') || 'en');
    var tabs = document.querySelector('.tabs');
    var cur = tabs && tabs.querySelector('[aria-current]');
    if (cur && cur.offsetLeft + cur.offsetWidth > tabs.clientWidth) tabs.scrollLeft = cur.offsetLeft - 16;
    var menus = document.querySelectorAll('details.menu');
    function closeAll(except) {
      for (var i = 0; i < menus.length; i++) if (menus[i] !== except) menus[i].open = false;
    }
    for (var i = 0; i < menus.length; i++) {
      menus[i].addEventListener('toggle', function (e) { if (e.target.open) closeAll(e.target); });
    }
    document.addEventListener('click', function (e) {
      var lb = e.target.closest && e.target.closest('[data-lang-option]');
      if (lb) {
        var l = lb.getAttribute('data-lang-option');
        try { localStorage.setItem(LKEY, l); } catch (err) {}
        setLang(l);
        try { history.replaceState(null, '', l === 'en' ? location.pathname : '?lang=' + l); } catch (err) {}
        closeAll(null);
        window.scrollTo(0, 0);
        return;
      }
      var b = e.target.closest && e.target.closest('[data-theme-option]');
      if (b) {
        var t = b.getAttribute('data-theme-option');
        try { localStorage.setItem(KEY, t); } catch (err) {}
        apply(t);
        closeAll(null);
      } else if (!(e.target.closest && e.target.closest('details.menu'))) {
        closeAll(null);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      for (var i = 0; i < menus.length; i++) {
        if (menus[i].open) { menus[i].open = false; menus[i].querySelector('summary').focus(); }
      }
    });
    if (window.matchMedia) {
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { apply(stored()); });
    }
  });
})();
