# Project rules

- Design system: trstd Core tokens (_ds/…/colors_and_type.css) are binding.
- Components follow material.io (M3). **Grundsatzregel: wo Material 3 Expressive eine Umsetzung definiert, gilt M3 Expressive** (expressive Motion mit Spring-Kurven, Shape-Morphing auf Interaktion, größere/asymmetrische Radii, emphasized type styles) — vor klassischem M3.
- Buttons: DS-Button-Spec (preview/component-button.html) + Ripple; hover filled = --primary-hover, outlined = --primary-hover-surface.
- Icons: Material Symbols Rounded, FILL 0 / wght 300 / GRAD 0 / opsz 40, self-hosted (fonts.css). Der Font ist ein **Subset** — nur die in `fonts/icons.md` gelisteten Glyphen. Die Liste ist abgeleitet, nicht additiv: bei jeder Änderung der Icon-Nutzung (neu **oder** entfernt) im selben Turn neu aus der tatsächlichen Verwendung herleiten und Subset neu bauen (Anleitung in der Datei). Vor dem Entfernen prüfen, ob das Icon nicht an anderer Stelle noch verwendet wird.
- Fonts: self-hosted; Fontsource-woff2 einwechseln sobald in fonts/ vorhanden (fonts.css).
- Typo: H1/H2 regular (400), Hervorhebung per <strong> (700), nie grau; Fließtext max ~50–75 Zeichen (max-width: min(Nch, 620–640px)).
- Explizite Textfluss-Zeichen (&shy;, U+2060, U+200B, NBSP) müssen wirken: hyphens:manual, kein text-wrap:balance auf Headlines, white-space:pre-wrap auf H1–H3.
- Stage-Headlines auf allen Seiten: clamp(36px,4.4vw,64px), max-width 900px.
- Kein Google/CDN als Quelle für Fonts/Icons im Zielzustand.
- User-Texte wörtlich übernehmen, nichts dazu erfinden; Referenz: https://trstd0626.dasprinzip.de/
- Mehrsprachigkeit: `i18n.md` ist verbindlich für URL-/Slug-/Anchor-Entscheidungen und Textexpansion. Noch nicht umsetzen, aber nichts bauen, was dem widerspricht (Labels als Daten-Arrays, Anchors englisch/stabil, keine Fixbreiten für Labels).
- Inhaltliche Wissensbasis: `knowledge.md` (Digest) + Volltexte in `uploads/extracted/*.txt` (White Paper, Commercial Model, Standards, Data Trails, Good Citizen, Target Architecture). Website-Copy nur daraus ableiten, keine Produktaussagen erfinden.
