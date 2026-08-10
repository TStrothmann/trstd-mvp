# Prettier — self-hosted, lazy

Version pinned for this project: **3.9.6** (verify against
https://registry.npmjs.org/prettier/latest before the next refresh).
Registered in `vendor/versions.json`, checked by `node vendor/check-versions.js`.

Prettier is **never** loaded on page load. `vendor/prettier/format.js` fetches
`standalone.js` plus only the plugins a given call needs, once, on demand.
Formatting is source formatting only — presentation stays with Prism.

## Files that belong here

From `npm pack prettier@3.9.6`, folder `package/`:

```
vendor/prettier/standalone.js            # ~0.3 MB, always needed
vendor/prettier/plugins/babel.js         # JS + JSON
vendor/prettier/plugins/estree.js        # printer for babel/typescript
vendor/prettier/plugins/typescript.js    # ~1.3 MB — the heavy one
vendor/prettier/plugins/html.js
vendor/prettier/plugins/postcss.js       # CSS
vendor/prettier/plugins/markdown.js
vendor/prettier/plugins/yaml.js
```

Take the UMD builds (`standalone.js`, `plugins/*.js`), not the `.mjs`
ES-module variants — the site runs unbundled and loads them as classic
scripts.

Nothing else from the package is used: no CLI, no config resolution, no
filesystem access.

## Parser map

| parser       | plugins loaded                          |
|--------------|-----------------------------------------|
| `json`       | babel, estree                           |
| `babel`      | babel, estree                           |
| `typescript` | typescript, estree                      |
| `html`       | html                                    |
| `css`        | postcss                                 |
| `markdown`   | markdown                                |
| `yaml`       | yaml                                    |

## Use

```js
const pretty = await TrstdFormat.format(source, "json");   // never throws
TrstdFormat.isAvailable("typescript");                     // false until loaded
```

`format()` resolves to the original source untouched if the files are missing
or the parser fails, so a missing vendor file degrades the presentation, never
the page. Everything happens in the browser; no code, JSON or token content
leaves the machine.

Weight is the reason for the lazy rule: loading every plugin eagerly would add
roughly 2.5 MB to a page that mostly does not format anything. If a page only
ever shows JSON, only `standalone.js`, `babel.js` and `estree.js` are ever
fetched.

After swapping the files, bump `version` and `fetched` in
`vendor/versions.json` in the same commit.
