# SleepEtch · Schlafprotokoll

Idee und Verbesserungsvorschläge von [@RoaringTomatoe](https://github.com/RoaringTomatoe). Entwicklung, Gestaltung und Illustrationen von ChatGPT.

[简体中文](../README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Français](README.fr.md) · **Deutsch** · [Italiano](README.it.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

**[Android 10+ · SleepEtch 1.0.0-rc2 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)** · [5 × APK](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2) · [SHA-256](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SHA256SUMS.txt)

> RC2 aktualisiert RC1 und wird getrennt von 0.5.0 installiert. JSON zuerst exportieren und bei der ersten Sprachauswahl importieren. Bleibt das alte Symbol sichtbar, in den Einstellungen eine Verknüpfung hinzufügen oder eine der fünf APKs mit dem gewünschten Symbol wählen.

SleepEtch schätzt Schlaf anhand von Pausen bei der Handynutzung. Das passt am besten, wenn du nach dem Weglegen schnell einschläfst und beim Aufwachen gleich zum Handy greifst. Ein aufleuchtendes Display allein zählt nicht als Aufwachen. Lesen und Videos können die Schätzung verfälschen. Die Schlafqualität wird nicht gemessen.

<p><img src="en.png" alt="Language" width="32%"> <img src="nap.png" alt="Daytime" width="32%"></p>

## Erste Schritte

1. Bestätige die vorgeschlagene Sprache, um der Systemsprache zu folgen. Über die Sprachkarte kannst du vorher eine andere auswählen. Das Design folgt Android. In den Einstellungen kannst du Tag oder Nacht fest einstellen.
2. Gib deine üblichen Schlafzeiten an, wähle den Tagesmodus und übe das lange Drücken. Erlaube den Nutzungszugriff oder trage Schlaf manuell ein.

## Tagsüber

- **Feste Arbeitszeit.** Pausen innerhalb der gesamten Schicht werden ohne Nachfrage als inaktiv erfasst. Auch Schichten über Mitternacht sind möglich. Halte den Eintrag gedrückt, um Schlaf einzutragen.
- **Nickerchen automatisch erfassen.** Außerhalb der normalen Schlafzeit zählen Pausen mit Sperre oder ausgeschaltetem Display und anschließender eindeutiger Nutzung. Mindestdauer einstellbar, standardmäßig 45 Minuten, höchstens 13 Stunden. Zum Ändern gedrückt halten.
- **Nachfragen** ist voreingestellt. Du bestätigst Schlaf außerhalb deiner üblichen Zeiten. Beim Wechsel werden Schätzungen neu berechnet. Manuelle Änderungen haben Vorrang.

## Widgets und Datenschutz

Öffne die App oder tippe auf ein Widget. Mit Widget wird alle 30 Minuten eine Aktualisierung angefordert, sonst alle 6 Stunden. Android kann die Ausführung verschieben.

Kein Netzwerkzugriff. Nur Zeitpunkt und Ereignistyp werden gespeichert. Pro Abruf maximal 5 Tage, Aufbewahrung 33 Tage, Anzeige 30 Tage. In den Einstellungen kannst du unverschlüsselte JSON-Dateien exportieren oder lokale Daten löschen. Exporte und Android-Verlauf bleiben erhalten.

![1d / 7d](widgets.png)

## Build und Tests

Unter Linux ANDROID_HOME setzen und JDK 17 oder 21, Android SDK 35, Build Tools 35.0.0 und zip installieren. Die Tests benötigen Node.js, Python, Playwright und Chromium. Private Protokolle bitte nicht veröffentlichen.

```sh
bash build.sh
adb install -r build/local/SleepEtch.apk
TZ=Asia/Shanghai node --test tests/engine.test.js
node tests/parity.js
python preview.py
python tests/ui.py
python tests/languages.py
python tests/features.py
python tests/welcome.py
```

[Android · Java](../app/src/main/java/cn/yeji/night) · [WebView · JS](../app/src/main/assets) · [Tests](../tests) · [Issues](https://github.com/RoaringTomatoe/SleepEtch/issues)
