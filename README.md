<p align="center"><img src="logo.svg" width="76" alt="Lernspur Logo" /></p>
<h1 align="center">Lernspur</h1>
<p align="center"><strong>Lernen passiert. Überall.</strong><br>Dein Lernjournal fürs iPhone. Für die kleinen Aha-Momente im Betrieb, in der Schule und im ÜK.</p>
<p align="center"><a href="https://platret.github.io/lernspur-preview/">Website entdecken</a> · <a href="https://platret.github.io/lernspur-preview/release.html">Version 1.0 ansehen</a> · <a href="https://platret.github.io/lernspur-preview/support.html">Hilfe & Kontakt</a></p>

---

## Ein Gedanke reicht

Eine Notiz, ein Foto oder eine Sprachmemo: Lernspur beginnt beim Festhalten. Zuordnen kannst du später. Aus deinen alltäglichen Momenten werden Wochenrückblicke, praktische Fortschritte und Lernberichte nach IPERKA.

Lernspur **1.0 (7)** wird für die erste App-Store-Veröffentlichung vorbereitet. Die native SwiftUI-App speichert dein Journal lokal in SQLite. Du kannst das Onboarding manuell oder optional mit Apple durchlaufen. Das Xcode-Projekt wird separat gepflegt und ist hier nicht enthalten.

![Lernspur – Lernen passiert. Überall.](store/banner.png)

## Was die App kann

| Free – lokal auf deinem Gerät | Plus – optionales Monatsabo |
| --- | --- |
| Text, Foto und Sprachmemo schnell festhalten | Eigene Lernkarten erstellen |
| Eigene Module, ÜKs, Projekte und Kompetenzen | Nach Modul oder Fach üben |
| Wochenziele, Rückblicke und offene Fragen | Antworten aufdecken und nach links/rechts wischen |
| Lernberichte nach IPERKA und PDF-Export | Lernstand speichern, offene Karten zuerst |
| Widget, Teilen-Erweiterung und manuelle Backups | Kauf und Wiederherstellung über Apple |

Die Testfreischaltung ist im Release entfernt. Plus verwendet StoreKit 2 und verifizierte Kaufberechtigungen. Cloud-Synchronisation und KI sind nicht enthalten. Neue Installationen starten ohne Demo-Kompetenzen; eigene Kompetenzen und zur Nutzung freigegebene Modullisten können ergänzt werden.

**Noch nicht im App Store veröffentlicht.** Der StoreKit-Code ist lokal getestet; die reale App-Store-Produktkonfiguration und Apples Freigabe stehen noch aus. Der Download-Badge bleibt deshalb deaktiviert, bis eine echte Store-Adresse verfügbar ist.

## Auf deinem iPhone ansehen

- **[Promo](https://platret.github.io/lernspur-preview/):** Drehbares 3D-Telefon und seitlich wischbare Feature-Kapitel.
- **[Release-Vorschau](https://platret.github.io/lernspur-preview/release.html):** Sechs koordinierte Store-Motive aus echten nativen Aufnahmen, Beschreibung und Banner.
- **[Datenschutz](https://platret.github.io/lernspur-preview/privacy.html)** und **[Support](https://platret.github.io/lernspur-preview/support.html)**.

Die Website läuft auf GitHub Pages und funktioniert auch, wenn der Entwicklungs-Mac ausgeschaltet ist. Die früheren Browser-Prototypen bleiben im Repository als Entwicklungshistorie erhalten; sie sind nicht die aktuelle native App.

## Store-Artwork

`store/screenshots/` enthält sechs RGB-PNGs mit 1320 × 2868 Pixeln. Die Screenshots zeigen die tatsächliche native Oberfläche mit eigens angelegten Beispielinhalten. `store/banner.png` ist für Website und Social Sharing gestaltet; die Standard-App-Store-Seite bietet keinen beliebigen Website-Bannerplatz.

## Website entwickeln

Voraussetzung: Node.js 22.12+ und npm.

```sh
cd site
npm ci
npm run dev
```

Öffne `http://localhost:5187`. Die Website verwendet TypeScript, CSS und Vite ohne UI-Framework, externe Fonts, Tracker oder 3D-Bibliothek. Das Phone-Modell besteht aus CSS-Flächen mit Perspektive und Tiefe. Seine Drehung folgt dem Scrollfortschritt. Die burgunderrote Konzept-Rückseite hat ein separates Glaspanel mit Lernspur-Monogramm. Kameraplateau, Linsen und Gehäuse besitzen geschlossene Seitenflächen, damit sie auch bei 90° und 270° nicht durchsichtig werden. Die Seiten werden in `src/phone-geometry.ts` erzeugt. Das unveränderte offizielle App-Store-Badge ist bis zur Veröffentlichung ein Bild ohne Link; daneben steht «Noch nicht im App Store».

```text
site/
├── index.html            Startseite, vollständig als HTML
├── walkthrough.html      Einstieg der Basis-Demo
├── native.html           App-Einblicke
├── release.html          Version 1.0
├── privacy.html          Datenschutz
├── support.html          Hilfe
├── 404.html              Seite für falsche Adressen
├── build/
│   ├── pages.ts          Titel, Beschreibung und Adresse jeder Seite
│   ├── pictures.ts       Bietet dem Browser die kleinen Kopien der App-Bilder an
│   └── shell.ts          Gemeinsamer Kopf, Menü und Fuss, dazu _headers und sitemap.xml
├── scripts/
│   └── images.mjs        Macht die kleinen Kopien der App-Bilder
├── src/
│   ├── shell.css         Farben, Grundregeln, Menü und Fuss für alle Seiten
│   ├── style.css         Startseite und Phone-Modell
│   ├── pages.css         App-Einblicke, Version 1.0, Datenschutz, Hilfe, 404
│   ├── main.ts           Scroll-Interaktionen der Startseite
│   ├── phone.ts          Ergänzt das stehende Phone um Rückseite, Kanten und Drehung
│   ├── reading.css       Lesegrössen, Kontrast und Tippflächen der Startseite, nach style.css
│   ├── pictures.css      App-Bilder und die Reihe der Store-Motive
│   ├── pictures/         Kleine Kopien in AVIF und WebP, erzeugt
│   ├── hero-try.ts/.css  «Halte deinen ersten Moment fest»: dreht das Phone nach vorn und startet die Demo darin
│   ├── hero-app.ts/.css  Die Demo im Phone der Startseite, erst bei Bedarf geladen, ohne Speicherung
│   ├── path.css          Der Weg von der Notiz zum Lernbericht auf der Startseite
│   ├── demo.ts           Interaktive Basis-Demo, auf eigener Seite und im Phone der Startseite
│   ├── demo.css          Gestaltung der Basis-Demo
│   ├── reading-demo.css  Dasselbe für die Demo, auf ihrer Seite und im Phone der Startseite
│   ├── walkthrough.ts    Startet die Demo auf ihrer eigenen Seite, speichert im Browser
│   └── print-report.css  Druckansicht eines fertigen Lernberichts
├── public/
│   ├── share.jpg         Vorschaubild für geteilte Links, 1200 × 630
│   ├── screens/          Aktuelle App-Aufnahmen, in path/ Ausschnitte aus store/screenshots
│   └── native/           Bestehende Screens und Beispiel-PDF
└── tests/                Browser-Journeys und Prüfungen für alle Seiten
```

Eine Seite holt sich die gemeinsamen Teile mit Kommentaren wie `<!--@head-->`, `<!--@header-->` und `<!--@footer-->`; sie werden beim Bauen eingesetzt. Alle Seiten sind ohne JavaScript lesbar. Das 3D-Phone kommt nur dazu, wenn der Browser mit Grafikchip zeichnet; sonst bleibt es ein stehendes Bild. Interne Links stehen ohne `.html`, weil beide Hosts diese Adressen direkt beantworten. Die Adressen mit `.html` bleiben gültig.

### Bilder

Die PNG-Dateien in `public/` sind die Originale. `npm run images` macht daraus AVIF- und WebP-Kopien in den Breiten, die die Seiten wirklich zeichnen, und legt sie in `src/pictures/` ab. Eine Seite nennt nur das Original und die gezeichnete Breite, zum Beispiel `<img src="/screens/capture.png" sizes="(max-width: 760px) 160px, 266px" alt="…" />`; Kopien, Masse und das PNG als Rückfall setzt der Build ein. Nach jeder Änderung an einem Original `npm run images` ausführen und das Ergebnis mit einchecken, sonst bricht der Build ab. Ein neues Bild kommt zuerst in die Liste in `scripts/images.mjs`.

Sechs App-Aufnahmen in `public/screens/` (`capture`, `journal`, `goals`, `cards`, `weekly`, `report`) schneidet das Skript aus den Store-Motiven aus.

### Prüfen

```sh
cd site
npm run build
npx playwright install chromium webkit
npx playwright test
```

Die Tests starten den Server für die gebaute Seite selbst. Auf GitHub laufen Build und Tests bei jedem Push (`.github/workflows/check.yml`).

Der Build prüft TypeScript strikt. Die Browser-Journeys laufen in Desktop-Chromium und iPhone-WebKit: Rotation, Kapitel-Navigation, reduzierte Bewegung, Galerie, lokale Erfassung, Filter und Berichte. Dazu kommen Metadaten, interne Links, fremde Anfragen, die 404-Seite und die Seiten ohne JavaScript.

### Veröffentlichen

Ein Push auf `main` veröffentlicht an zwei Orten: Cloudflare baut `site/` und liefert `site/dist` unter [lernspur.alexplatret.com](https://lernspur.alexplatret.com/) aus (`wrangler.jsonc`, `_headers`). GitHub Pages zeigt die gebaute Kopie im Repository-Stammverzeichnis; sie ändert sich nur mit diesen Schritten:

```sh
cd site
npm ci
npm run build
rm -r ../assets
cp -R dist/. ../
cd ..
git add *.html _headers robots.txt sitemap.xml share.jpg assets screens native store vendor logo.svg app-icon.png site README.md .nojekyll
git commit -m "Update Lernspur website"
git push origin main
```

Relative Asset-Pfade erhalten die Funktionsfähigkeit unter `/lernspur-preview/`. `.nojekyll` bleibt erhalten. Änderungen zuerst lokal prüfen; keine privaten Journale, Backups, Signierungsdaten oder Provisioning-Profile veröffentlichen.

### App-Store-Artwork

`public/vendor/app-store-badge.svg` ist unverändertes Apple-Artwork, direkt von [Apple Developer](https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg) bezogen. Quelle und Nutzungshinweise: [Apple Marketing Resources](https://developer.apple.com/app-store/marketing/guidelines/). Das Badge wird separat vom Verfügbarkeitshinweis angezeigt; es führt bis zum Release zu keiner Store-Seite. Apple behält die Rechte an diesem Artwork.
