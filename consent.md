# Consent — verbindliche Regel für alle Drittanbieter-Skripte

Der Banner ist Usercentrics (CMP), geladen über den GTM-Container `GTM-PZ5LG2HT`.
Usercentrics blockt **nicht automatisch alles** — nur was auf einem der beiden Wege eingebunden ist.

## Weg 1 — über GTM (bevorzugt)
Tag in den GTM-Container legen und dort an einen Consent-Trigger hängen. Usercentrics
schreibt die Entscheidung in den Data Layer, GTM feuert nur bei erlaubter Kategorie.
Kein Eingriff in den Seitencode nötig.

## Weg 2 — direkt im Markup (Ausnahme)
```html
<script type="text/plain" data-usercentrics="HubSpot" src="…"></script>
```
- `type="text/plain"` verhindert die Ausführung durch den Browser.
- `data-usercentrics` muss den Dienstnamen **exakt** so tragen wie im Usercentrics-Backend.
- Usercentrics tauscht den Typ nach Zustimmung und lädt das Skript dann.

Für `<iframe>` analog: `src` leer lassen und die echte URL in `data-src` +
`data-usercentrics` legen.

## Falsch
Ein normales `<script src="…">` im Seitencode. Das läuft unabhängig vom Banner los und
ist ein Verstoß gegen §25 TDDDG.

## Aktueller Stand der Seite
Keine unkontrollierten Drittanbieter-Requests:
- Fonts (Wix Madefor) und Icons (Material Symbols) self-hosted in `fonts/`
- QR-Code lokal: `assets/qr-app-login.svg` (statisch, kodiert `https://my.trstd.com/login`
  — bei Änderung der Ziel-URL neu erzeugen)
- Join-Backdrop lokal: `assets/join-backdrop.png`
- YouTube nur hinter einem Klick-Gate (`Home.dc.html`): das Embed wird erst nach
  „Load video" gemountet. Liegt in Usercentrics bereits Consent für YouTube vor, wird
  das Gate übersprungen. Der Klick wird **nicht** in Usercentrics dokumentiert — soll er
  das, `UC_UI.acceptService(...)` beim Klick aufrufen.
- GTM selbst lädt immer; er transportiert das Einwilligungswerkzeug. Wer das vermeiden
  will, bindet Usercentrics direkt statt über GTM ein.

Ist-Zustand jederzeit prüfbar auf `LegalAudit.dc.html`.
