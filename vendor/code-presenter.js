/* trstd code presentation — one component for every code block on the site.

   <trstd-code language="json" label="Response" line-numbers theme="dark" format>
     <script type="text/plain">{"a":1}</script>
   </trstd-code>

   Rules this file keeps:
   - Prism is loaded from vendor/prism/ only, once, lazily, never from a CDN.
   - Prism.manual = true, so Prism never walks the document by itself.
   - Displayed code is untrusted text: it is set with textContent and never
     evaluated, never inserted as HTML.
   - Without the vendor files the block still renders as a scrollable,
     escaped <pre>. Nothing else is attempted.
*/
(function () {
  "use strict";

  var BASE = "vendor/prism/";
  var prismPromise = null;

  function loadOnce(tag, attrs) {
    return new Promise(function (resolve, reject) {
      var el = document.createElement(tag);
      for (var k in attrs) el.setAttribute(k, attrs[k]);
      el.onload = function () { resolve(true); };
      el.onerror = function () { reject(new Error("not available: " + (attrs.src || attrs.href))); };
      document.head.appendChild(el);
    });
  }

  function loadPrism() {
    if (prismPromise) return prismPromise;
    window.Prism = window.Prism || {};
    window.Prism.manual = true;
    /* Prism can run its grammar in a Web Worker and can act as a worker script
       itself. Neither is used here — highlighting is called synchronously on an
       element we built ourselves. */
    window.Prism.disableWorkerMessageHandler = true;
    prismPromise = Promise.all([
      loadOnce("link", { rel: "stylesheet", href: BASE + "prism.css" }).catch(function () { return false; }),
      loadOnce("link", { rel: "stylesheet", href: BASE + "theme-trstd.css" }).catch(function () { return false; }),
      loadOnce("script", { src: BASE + "prism.js" })
    ]).then(function () {
      return window.Prism && window.Prism.highlightElement ? window.Prism : null;
    }).catch(function () { return null; });
    return prismPromise;
  }

  /* language id -> the Prism component that has to be in the bundle */
  var ALIAS = {
    html: "markup", xml: "markup", svg: "markup", markup: "markup",
    css: "css", js: "javascript", javascript: "javascript",
    ts: "typescript", typescript: "typescript", json: "json",
    md: "markdown", markdown: "markdown",
    sh: "bash", shell: "bash", bash: "bash",
    yml: "yaml", yaml: "yaml", none: "none"
  };
  var LABEL = {
    markup: "HTML", css: "CSS", javascript: "JavaScript", typescript: "TypeScript",
    json: "JSON", markdown: "Markdown", bash: "Shell", yaml: "YAML", none: "Text"
  };
  /* language id -> Prettier parser, for format="" */
  var PARSER = {
    markup: "html", css: "css", javascript: "babel", typescript: "typescript",
    json: "json", markdown: "markdown", yaml: "yaml"
  };

  function dedent(text) {
    var lines = String(text).replace(/\t/g, "  ").replace(/\r\n?/g, "\n").split("\n");
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    var indent = lines.reduce(function (min, l) {
      if (!l.trim()) return min;
      var m = l.match(/^ */)[0].length;
      return m < min ? m : min;
    }, Infinity);
    if (!isFinite(indent) || indent === 0) return lines.join("\n");
    return lines.map(function (l) { return l.slice(indent); }).join("\n");
  }

  var css = function (v) { return "var(--" + v + ")"; };

  function palette(dark) {
    return dark
      ? { bg: css("neutral-silver-900"), fg: "#E6EDFE", bar: "rgba(255,255,255,0.06)",
          rule: "rgba(255,255,255,0.12)", muted: "rgba(230,237,254,0.62)", btnHover: "rgba(255,255,255,0.12)" }
      : { bg: css("neutral-silver-50"), fg: css("text-primary"), bar: "rgba(0,0,0,0.03)",
          rule: css("divider-default"), muted: css("neutral-silver-500"), btnHover: "rgba(0,0,0,0.06)" };
  }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

  function TrstdCodeFactory() {
    return class TrstdCode extends HTMLElement {
      connectedCallback() {
        if (this._built) return;
        var holder = this.querySelector('script[type="text/plain"]');
        var raw = holder ? holder.textContent : this.textContent;
        if (!raw || !raw.trim()) {
          /* children may still be streaming in (React, template engines) */
          if (!this._waiting) {
            this._waiting = true;
            var self = this;
            var obs = new MutationObserver(function () {
              var t = self.querySelector('script[type="text/plain"]');
              var v = t ? t.textContent : self.textContent;
              if (v && v.trim()) { obs.disconnect(); self._waiting = false; self.connectedCallback(); }
            });
            obs.observe(this, { childList: true, characterData: true, subtree: true });
          }
          return;
        }
        this._built = true;
        this._source = dedent(raw);
        /* The source stays in the DOM as a zero-sized text node instead of being
           removed: template engines keep a reference to it, and deleting a node
           they still own makes their next update fail. */
        this.style.fontSize = "0";
        this.style.lineHeight = "0";
        this.render();
      }

      resolveTheme() {
        var t = this.getAttribute("theme");
        if (t === "dark" || t === "light") return t;
        var host = this.closest("[data-code-theme]");
        var inherited = host && host.getAttribute("data-code-theme");
        if (inherited === "dark" || inherited === "light") return inherited;
        return "light";
      }

      render() {
        var self = this;
        var lang = ALIAS[(this.getAttribute("language") || "none").toLowerCase()] || "none";
        var dark = this.resolveTheme() === "dark";
        var p = palette(dark);
        var numbered = this.hasAttribute("line-numbers");

        this.style.display = "block";

        var shell = document.createElement("div");
        shell.setAttribute("data-code-theme", dark ? "dark" : "light");
        shell.style.cssText = "display:flex;flex-direction:column;font-size:15px;line-height:1.6;border:1px solid " + p.rule +
          ";border-radius:var(--radius-12);overflow:hidden;background:" + p.bg;

        var bar = document.createElement("div");
        bar.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:16px;padding:8px 10px 8px 16px;background:" +
          p.bar + ";border-bottom:1px solid " + p.rule;

        var label = document.createElement("span");
        label.textContent = this.getAttribute("label") || LABEL[lang] || "Text";
        label.style.cssText = "font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:" + p.muted;

        var copy = document.createElement("button");
        copy.type = "button";
        copy.textContent = "Copy";
        copy.style.cssText = "display:inline-flex;align-items:center;height:28px;padding:0 12px;border:1px solid " + p.rule +
          ";border-radius:var(--radius-full);background:transparent;color:" + p.muted +
          ";font:inherit;font-size:12px;cursor:pointer;transition:background 120ms ease,color 120ms ease";
        copy.addEventListener("mouseenter", function () { copy.style.background = p.btnHover; });
        copy.addEventListener("mouseleave", function () { copy.style.background = "transparent"; });
        copy.addEventListener("focus", function () {
          copy.style.outline = "2px solid " + (dark ? "#9EC5FF" : css("primary-main"));
          copy.style.outlineOffset = "2px";
        });
        copy.addEventListener("blur", function () { copy.style.outline = "none"; });

        var status = document.createElement("span");
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        status.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";

        copy.addEventListener("click", function () {
          var text = self._shown != null ? self._shown : self._source;
          var done = function (ok) {
            copy.textContent = ok ? "Copied" : "Press Ctrl+C";
            status.textContent = ok ? "Code copied to clipboard" : "Copy failed, select the code and press Control C";
            setTimeout(function () { copy.textContent = "Copy"; }, 1800);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
          } else { done(false); }
        });

        bar.appendChild(label);
        var right = document.createElement("div");
        right.style.cssText = "display:flex;align-items:center;gap:8px";
        right.appendChild(copy);
        right.appendChild(status);
        bar.appendChild(right);

        var pre = document.createElement("pre");
        pre.tabIndex = 0;
        /* line-numbers puts its gutter at left:-3.2em, so the pre needs that much
           left padding — inline, or the inline shorthand would win over the sheet */
        pre.style.cssText = "margin:0;padding:16px 18px 16px " + (numbered ? "3.6em" : "18px") +
          ";overflow-x:auto;background:transparent;color:" + p.fg +
          ";font-family:" + MONO + ";font-size:13px;line-height:1.7;white-space:pre;-webkit-font-smoothing:auto";
        var code = document.createElement("code");
        /* Pages style inline <code> as a light chip. Reset it here, or that
           rule paints a pale box behind every line inside the block. */
        code.style.cssText = "background:none;padding:0;border-radius:0;border:none;" +
          "font-family:inherit;font-size:inherit;line-height:inherit;color:inherit;text-shadow:none;display:block";
        if (lang !== "none") code.className = "language-" + lang;
        code.textContent = this._source;
        this._shown = this._source;
        pre.appendChild(code);
        if (numbered) pre.classList.add("line-numbers");

        shell.appendChild(bar);
        shell.appendChild(pre);
        this.appendChild(shell);

        var ready = Promise.resolve(this._source);
        if (this.hasAttribute("format") && PARSER[lang] && window.TrstdFormat) {
          ready = window.TrstdFormat.format(this._source, PARSER[lang]);
        }
        ready.then(function (text) {
          code.textContent = text;
          self._shown = text;
          if (lang === "none") return;
          return loadPrism().then(function (Prism) {
            /* Synchronous highlight of a node whose content we set with
               textContent. Prism escapes before it writes its markup, so the
               code cannot become executable content. */
            if (Prism && Prism.languages[lang]) Prism.highlightElement(code, false);
          });
        });
      }
    };
  }

  if (window.customElements && !customElements.get("trstd-code")) {
    customElements.define("trstd-code", TrstdCodeFactory());
  }
})();
