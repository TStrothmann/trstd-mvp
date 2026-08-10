# Icon subset — Material Symbols Rounded

`fonts/material-symbols-rounded.woff2` contains ONLY the glyphs listed below —
45 icons, ~64 kB instead of the full set at 5.3 MB. The
variable axes survive subsetting (FILL 0..1, wght 100..700, GRAD -50..200,
opsz 20..48), so `font-variation-settings` keeps working, including `'FILL' 1`
on play_arrow.

## Icons in the subset

- `add`
- `arrow_back`
- `arrow_forward`
- `arrow_outward`
- `badge`
- `battery_android_full`
- `battery_full`
- `campaign`
- `cancel`
- `check`
- `check_small`
- `close`
- `cloud`
- `dashboard`
- `deployed_code`
- `diversity_3`
- `domain`
- `expand_more`
- `group`
- `handshake`
- `ios_share`
- `key`
- `language`
- `lock`
- `menu`
- `network_cell`
- `notifications`
- `passkey`
- `pending`
- `person`
- `play_arrow`
- `radar`
- `search`
- `security`
- `shield`
- `shop`
- `signal_cellular_alt`
- `smart_toy`
- `smartphone`
- `storefront`
- `terminal`
- `trophy`
- `verified`
- `warning`
- `wifi`

## Identifying the file

Material Symbols has no release version — the tagged releases in
google/material-design-icons stop at Material Icons 4.0.0 (2021) and cover the
old icon library, not this variable font. The current build is identified by:

    bytes   64968
    sha256  6c8b268113fffdd17b19111ef991f7b62844eca29b30e3d550f6ddd9af4a1126

Recompute both after every rebuild and write them, with the upstream version,
into `vendor/versions.json` in the same commit. Version plus checksum plus the
glyph list is what makes the file auditable.

## Rebuilding the subset

The list above is **derived, not append-only**: it is the complete set of icons
the site currently uses. Rebuild it whenever icon usage changes in either
direction.

**Adding an icon.** Writing `<span class="material-symbols-rounded">new_name</span>`
is not enough on its own — the glyph is not in the font and the ligature text
renders as the word itself. Rebuild in the same turn.

**Removing an icon.** Deleting the last usage of an icon means it must drop out
of the subset too, or the font keeps carrying dead weight. Before removing a
name, confirm it appears nowhere else — the same icon is often used in several
places (`close` in the join dialog, the video lightbox and the consent banner;
`expand_more` in the mobile drawer and the hub links; `add` in the consent
banner's expand control, where it rotates 135° into an ×).
Re-derive the list from all the sources in the next section rather than deleting
the line by hand.

Either way:

1. Re-derive the list above from actual usage (see "Where icon names hide").
2. Delete `fonts/material-symbols-rounded.woff2` (the write is otherwise refused
   by the shrink safeguard).
3. Re-run the build with the full list:

```js
const ICONS = [/* the list above */];
const url = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded'
  + ':opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200'
  + '&icon_names=' + ICONS.join(',');
const css = await (await fetch(url)).text();
const m = css.match(/src:\s*url\(([^)]+)\)/);
await saveFile('fonts/material-symbols-rounded.woff2', await (await fetch(m[1])).blob());
```

## Where icon names hide

A regex over markup alone misses more than half of them. Sources to check:

- Literal spans: `<span class="material-symbols-rounded">close</span>`
- Template holes fed from logic: `Home.dc.html` card data (`icon:` keys),
  `SiteNav.dc.html` `drawerIcon` (menu / close), `join.storeIcon`
  (ios_share / shop), `statusIcons`
  (the phone-mockup status bar, different sets for iOS and Android)
- CSS `content:` declarations in `usercentrics-custom.css` (§8 chips, §9 icons)

The most reliable check is to enumerate the rendered DOM on every page:
`[...document.querySelectorAll('.material-symbols-rounded')].map(e => e.textContent.trim())`
across Home, the five hubs, Imprint, Accessibility, LegalAudit and DevAudit
(DevAudit uses `warning`, `check` and `pending` only), then union
with the CSS names. Google accepts any string in `icon_names` and returns 200,
so a bad name fails silently — verify by looking at the page, not the response.

The build fetches from Google once, at authoring time. The shipped site loads
nothing from Google — only this local file.
