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
    if (label && opt) label.textContent = opt.textContent;
    var buttons = document.querySelectorAll('[data-theme-option]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-theme-option') === t));
    }
  }
  apply(stored());
  document.addEventListener('DOMContentLoaded', function () {
    apply(stored());
    var menus = document.querySelectorAll('details.menu');
    function closeAll(except) {
      for (var i = 0; i < menus.length; i++) if (menus[i] !== except) menus[i].open = false;
    }
    for (var i = 0; i < menus.length; i++) {
      menus[i].addEventListener('toggle', function (e) { if (e.target.open) closeAll(e.target); });
    }
    document.addEventListener('click', function (e) {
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
