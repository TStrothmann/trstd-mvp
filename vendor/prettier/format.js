/* Prettier, lazily and locally. Nothing is fetched until format() is called.
   See vendor/prettier/README.md for the files this expects. */
(function () {
  "use strict";

  var BASE = "vendor/prettier/";
  var PLUGINS = {
    json: ["babel", "estree"],
    babel: ["babel", "estree"],
    typescript: ["typescript", "estree"],
    html: ["html"],
    css: ["css"],
    scss: ["css"],
    less: ["css"],
    markdown: ["markdown"],
    yaml: ["yaml"]
  };
  var FILE = {
    babel: "plugins/babel.js",
    estree: "plugins/estree.js",
    typescript: "plugins/typescript.js",
    html: "plugins/html.js",
    css: "plugins/postcss.js",
    markdown: "plugins/markdown.js",
    yaml: "plugins/yaml.js"
  };

  var loading = {};
  function script(src) {
    if (loading[src]) return loading[src];
    loading[src] = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = BASE + src;
      s.onload = function () { resolve(true); };
      s.onerror = function () { reject(new Error("prettier file missing: " + src)); };
      document.head.appendChild(s);
    });
    return loading[src];
  }

  function ensure(parser) {
    var names = PLUGINS[parser];
    if (!names) return Promise.reject(new Error("unsupported parser: " + parser));
    return script("standalone.js").then(function () {
      return Promise.all(names.map(function (n) { return script(FILE[n]); }));
    });
  }

  var TrstdFormat = {
    parsers: Object.keys(PLUGINS),

    isAvailable: function (parser) {
      var names = PLUGINS[parser] || [];
      return !!(window.prettier && window.prettierPlugins &&
        names.every(function (n) { return window.prettierPlugins[n === "css" ? "postcss" : n]; }));
    },

    /* Resolves to formatted source, or to the input unchanged if anything
       is missing or the source does not parse. Never throws, never reaches
       the network beyond vendor/prettier/. */
    format: function (source, parser, options) {
      return ensure(parser).then(function () {
        var plugins = [];
        for (var k in window.prettierPlugins) plugins.push(window.prettierPlugins[k]);
        return window.prettier.format(source, Object.assign({
          parser: parser,
          plugins: plugins,
          printWidth: 80,
          tabWidth: 2,
          semi: true,
          singleQuote: false
        }, options || {}));
      }).catch(function () { return source; });
    }
  };

  window.TrstdFormat = TrstdFormat;
})();
