/* Injects usercentrics-custom.css into the Usercentrics shadow root.
   The CMP renders inside #usercentrics-root's open shadow root, so a page-level
   <link> never reaches it. Temporary: once Legal has signed the stylesheet off
   and it lives in Usercentrics Admin → Appearance → Custom CSS, delete this
   file and its <script> tag. */
(function () {
  var HREF = "usercentrics-custom.css";
  var cssText = null;
  var sheet = null;

  function absolutise(css, baseHref) {
    var base = new URL(baseHref, location.href);
    return css.replace(/url\((['"]?)(?!data:|https?:|\/\/)([^)'"]+)\1\)/g, function (m, q, path) {
      return 'url("' + new URL(path, base).href + '")';
    });
  }

  /* Usercentrics ships no overlay here: add one so the page underneath is
     dimmed, blurred and unclickable, and clicking it closes the CMP. */
  function syncBackdrop(root) {
    var app = root.querySelector('[data-testid="uc-app-container"]');
    var open = !!root.querySelector('[data-testid="uc-container"]');
    var el = root.getElementById ? root.getElementById("trstd-uc-backdrop") : root.querySelector("#trstd-uc-backdrop");

    if (!open) {
      if (el) { el.removeAttribute("data-visible"); el.remove(); }
      return;
    }
    if (!el) {
      el = document.createElement("button");
      el.id = "trstd-uc-backdrop";
      el.type = "button";
      el.setAttribute("aria-label", "Close cookie settings");
      el.addEventListener("click", function () {
        // Remove immediately — never wait for a re-render that may not come
        el.removeAttribute("data-visible");
        el.remove();
        try { window.UC_UI && window.UC_UI.closeCMP(); } catch (e) {}
      });
      if (app) root.insertBefore(el, app); else root.appendChild(el);
      requestAnimationFrame(function () { el.setAttribute("data-visible", "true"); });
    }
  }

  var shadowWatched = false;

  function apply() {
    var host = document.getElementById("usercentrics-root");
    var root = host && host.shadowRoot;
    if (!root || !cssText) return;

    // Mutations inside a shadow root do NOT reach an observer on the document,
    // so the close of the CMP was invisible and the backdrop could survive.
    // Watch the shadow root itself, once.
    if (!shadowWatched) {
      shadowWatched = true;
      new MutationObserver(function () { syncBackdrop(root); }).observe(root, { childList: true, subtree: true });
    }
    syncBackdrop(root);

    if (root.adoptedStyleSheets && typeof CSSStyleSheet === "function") {
      try {
        if (!sheet) { sheet = new CSSStyleSheet(); sheet.replaceSync(cssText); }
        if (root.adoptedStyleSheets.indexOf(sheet) === -1) {
          root.adoptedStyleSheets = root.adoptedStyleSheets.concat(sheet);
        }
        return;
      } catch (e) { /* fall through to <style> */ }
    }
    if (!root.querySelector("style[data-trstd-theme]")) {
      var el = document.createElement("style");
      el.setAttribute("data-trstd-theme", "");
      el.textContent = cssText;
      root.appendChild(el);
    }
  }

  fetch(HREF)
    .then(function (r) { return r.text(); })
    .then(function (t) {
      cssText = absolutise(t, HREF);
      apply();
      // The CMP mounts late and re-renders on open/close, so keep watching.
      new MutationObserver(apply).observe(document.documentElement, { childList: true, subtree: true });
      var n = 0, iv = setInterval(function () { apply(); if (++n > 40) clearInterval(iv); }, 250);

      // Belt and braces: UC lifecycle events, Escape, and page hide.
      ["UC_UI_INITIALIZED", "UC_UI_VIEW_CHANGED", "UC_UI_CMP_EVENT", "UC_SDK_EVENT"].forEach(function (n2) {
        window.addEventListener(n2, apply);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setTimeout(apply, 0);
      });
      window.addEventListener("pagehide", function () {
        var host = document.getElementById("usercentrics-root");
        var el = host && host.shadowRoot && host.shadowRoot.querySelector("#trstd-uc-backdrop");
        if (el) el.remove();
      });
    })
    .catch(function () { /* styling is cosmetic — never block the banner */ });
})();
