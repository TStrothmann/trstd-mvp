# Prism.js — self-hosted

Version pinned for this project: **1.30.0** (latest stable on npm, published 2025-03-10).
Registered in `vendor/versions.json`, checked by `node vendor/check-versions.js`.

Two files belong in this folder. Nothing else, no CDN, no fallback.

```
vendor/prism/prism.js     # core + languages + plugins, one bundle
vendor/prism/prism.css    # bundle stylesheet (default light theme + plugin CSS)
```

`vendor/prism/theme-trstd.css` is ours, not Prism's — it maps Prism's token
classes onto the trstd Core tokens and provides the dark variant. Do not
overwrite it when updating Prism.

## How to produce the two files

Easiest route, no build step: https://prismjs.com/download — set the version to
1.30.0, "Minified", then tick exactly:

**Languages** — Markup (HTML/XML/SVG), CSS, C-like, JavaScript, TypeScript,
JSON, Markdown, Bash/Shell, YAML.

**Plugins** — Line Numbers, Show Language, Copy to Clipboard, Toolbar
(Toolbar is a dependency of the last two and is selected automatically).

**Theme** — Default. Colours are overridden by `theme-trstd.css`; the default
theme is only there to carry the plugin layout rules.

Download JS + CSS, drop them in here unrenamed.

Equivalent via npm, if you prefer a reproducible fetch:

```bash
npm pack prismjs@1.30.0        # then concatenate, in this order:
#   prism.js (core, includes markup, css, clike, javascript)
#   components/prism-typescript.min.js
#   components/prism-json.min.js
#   components/prism-markdown.min.js
#   components/prism-bash.min.js
#   components/prism-yaml.min.js
#   plugins/toolbar/prism-toolbar.min.js
#   plugins/show-language/prism-show-language.min.js
#   plugins/copy-to-clipboard/prism-copy-to-clipboard.min.js
#   plugins/line-numbers/prism-line-numbers.min.js
# and, for prism.css:
#   themes/prism.min.css
#   plugins/toolbar/prism-toolbar.min.css
#   plugins/line-numbers/prism-line-numbers.min.css
```

Order matters: core first, languages before plugins, toolbar before the
plugins that extend it.

After swapping the files, bump `version` and `fetched` in
`vendor/versions.json` in the same commit.

## How it is loaded

Never with a plain `<script src>` on a page. `vendor/code-presenter.js` loads
both files once, lazily, the first time a `<trstd-code>` element appears, and
sets `Prism.manual = true` beforehand so Prism never walks the document on its
own. If the files are absent the presenter degrades to a plain, escaped,
scrollable `<pre>` — no network request is attempted anywhere else.
