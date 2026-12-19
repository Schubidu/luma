# Luma 0.1.0

Frameworkunabhängiges npm-Paket mit fünf Farbprofilen aus dem Luma-Playground. Keine Laufzeitabhängigkeiten. Für die öffentliche npm-Registry als `@schubidu/luma` konfiguriert. Nach der ersten Freigabe mit `npm install @schubidu/luma` installieren.

## Anwendung

Mit npm pack im Luma-Checkout das Archiv erzeugen. Das Archiv im Zielprojekt unter vendor/ ablegen und den Dateinamen an die Version anpassen.

```sh
npm install ./vendor/schubidu-luma-0.1.0.tgz
```

```js
import '@schubidu/luma/theme.css'
```

```html
<html lang="de" data-luma-brand="aletsaf" data-luma-mode="system">
```

```css
body { background: var(--luma-background); color: var(--luma-text); }
main { background: var(--luma-surface); }
small { color: var(--luma-muted-text); }
button { background: var(--luma-accent); color: var(--luma-accent-text); }
button:hover { background: var(--luma-hover); }
:focus-visible { outline: 3px solid var(--luma-focus-ring); outline-offset: 3px; }
```

Marken sind aletsaf (Standard), trackorbis, staysum, onceveil und ebike. Modi sind system (Standard), light und dark. Beide Attribute können auch auf einzelne Bereiche gesetzt werden. Das Stylesheet setzt color-scheme am Dokument und verwendet @layer luma, light-dark() und OKLCH. Es gibt keinen Legacy-Fallback. Der Aufrufer entscheidet über Speicherung. Für normalen Linktext auf der Oberfläche eignet sich focus-ring. Accent ist eine Füllfarbe. Rule dient der dekorativen Trennung.

Optionaler Zugriff aus ES-Modulen mit TypeScript-Deklarationen

```ts
import { themes, variables, type Brand } from '@schubidu/luma'
const brand: Brand = 'aletsaf'
console.log(themes[brand].dark.accent, variables.accent)
```

## Aletsaf BrandBuilder v1

Die Dateien in dist/brands enthalten contractVersion und appearance. Nur appearance in ein vorhandenes Manifest übernehmen, damit Texte, Assets, Typografie und Layout bestehen bleiben. Bestehende Moduswahl bei Bedarf nach dem Zusammenführen setzen. Das Ergebnis in Aletsaf validieren und als Entwurf prüfen.

```js
import brand from '@schubidu/luma/brands/aletsaf.json' with { type: 'json' }
const draft = { ...existingManifest, appearance: brand.appearance }
```

Die acht Rollen werden aus palette.js in deckende sRGB-Hexwerte konvertiert. Werte außerhalb von sRGB werden kanalweise begrenzt. CSS und Hex können auf Wide-Gamut-Displays unterschiedlich erscheinen. Die Helligkeit des Akzents wird für Kontrast auf beiden Flächen sowie beim Hover angepasst. Bei Aletsaf ergibt sich 63 % in Light und 75 % in Dark. Die automatisierten Kontrastprüfungen beziehen sich auf die generierten sRGB-Werte. Die konkrete Oberfläche muss separat geprüft werden.

## Entwicklung aus dem Quellarchiv

Mit Node 24 und npm im Checkout ausführen. npm run check baut dist neu, prüft Kontraste, TypeScript und die Offline-Installation des erzeugten Pakets.

```sh
npm ci --ignore-scripts
npm run check
node --experimental-transform-types verify-aletsaf.js ../aletsaf/src/brand/contract.ts
npm pack
```

Der dritte Befehl ist optional und benötigt einen vertrauenswürdigen Aletsaf-Checkout. Der Validator ist nicht enthalten. Getestet gegen Schubidu/aletsaf, src/brand/contract.ts, Contract v1. demo.html lässt sich nach dem Build lokal öffnen. Änderungen an palette.js werden mit npm run build nach dist geschrieben. Der gehostete Playground ist ein separater Prototyp und bezieht dieses Paket bisher nicht.

## Versionierung

Für Änderungen am Paket mit `npm run changeset` eine Änderung samt SemVer-Stufe erfassen und im PR einchecken. Die CI zeigt den Versionsvorschlag gegenüber der PR-Basis. Reine Dokumentation braucht keinen Eintrag.

Für einen Release auf einem eigenen Branch von main `npm run version-packages` ausführen. Changelog, Paketversion, Lockfile und verbrauchte Changesets prüfen, `npm run check` ausführen und einen Versions-PR öffnen. Die öffentliche Zugriffsstufe ist in publishConfig festgelegt. Eine Freigabe auf npm ist ein separater Schritt.
