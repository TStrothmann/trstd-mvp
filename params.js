/* Query parameters travel with the visitor.
   Any parameter present on the current URL is appended to every internal link
   on the page, so campaign, locale or debug parameters survive navigation.
   Parameters already set on the link itself win. See i18n.md. */
(function () {
  if (window.__trstdParams) return;
  window.__trstdParams = true;

  function carry() {
    var here = new URLSearchParams(location.search);
    if (![].concat.apply([], [Array.from(here.keys())]).length) return;

    var links = document.querySelectorAll('a[href]:not([data-params-done])');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var raw = a.getAttribute('href');
      if (!raw || /^(https?:|mailto:|tel:|javascript:)/i.test(raw) && !raw.startsWith(location.origin)) {
        if (!/^(#|\/|\.|[a-z0-9_-]+\.)/i.test(raw)) { a.setAttribute('data-params-done', ''); continue; }
      }
      if (raw.charAt(0) === '#') { a.setAttribute('data-params-done', ''); continue; }

      var url;
      try { url = new URL(raw, location.href); } catch (e) { a.setAttribute('data-params-done', ''); continue; }
      if (url.origin !== location.origin) { a.setAttribute('data-params-done', ''); continue; }

      here.forEach(function (v, k) { if (!url.searchParams.has(k)) url.searchParams.set(k, v); });
      a.setAttribute('href', url.pathname + url.search + url.hash);
      a.setAttribute('data-params-done', '');
    }
  }

  function start() {
    carry();
    new MutationObserver(carry).observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
