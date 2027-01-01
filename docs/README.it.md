# SleepEtch · Diario del sonno

Idea e suggerimenti di [@RoaringTomatoe](https://github.com/RoaringTomatoe). Sviluppo, interfaccia e illustrazioni di ChatGPT.

[简体中文](../README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Italiano** · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

**[Android 10+ · SleepEtch 1.0.0-rc2 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)** · [5 × APK](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2) · [SHA-256](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SHA256SUMS.txt)

> RC2 aggiorna RC1 e si installa separatamente da 0.5.0. Esporta il JSON e importalo nella prima schermata della lingua. Se resta la vecchia icona, aggiungi una scorciatoia nelle impostazioni o scegli uno dei cinque APK in base all’icona.

SleepEtch stima il sonno dalle pause nell’uso del telefono. Funziona meglio se ti addormenti poco dopo averlo posato e lo riprendi al risveglio. Lo schermo che si accende da solo non indica un risveglio. Lettura e video possono falsare la stima. Non misura la qualità del sonno.

<p><img src="en.png" alt="Language" width="32%"> <img src="nap.png" alt="Daytime" width="32%"></p>

## Primi passi

1. Conferma per seguire la lingua del sistema oppure tocca la scheda e prova un’altra lingua. Il tema segue Android. Puoi fissare la modalità giorno o notte nelle impostazioni.
2. Indica gli orari abituali e scegli la modalità diurna. Prova la pressione prolungata. Autorizza l’accesso ai dati di utilizzo oppure registra il sonno a mano.

## Durante il giorno

- **Orari fissi.** Le pause interamente comprese nel turno sono registrate come inattività senza chiedere, anche se il turno supera la mezzanotte. Tieni premuto per indicare che dormivi.
- **Pisolini automatici.** Fuori dagli orari abituali, una pausa con blocco o spegnimento dello schermo e una chiara interazione finale conta come sonno. Soglia regolabile, inizialmente 45 minuti, massimo 13 ore. Tieni premuto per correggere.
- **Chiedimi** è la scelta predefinita. Confermi tu il sonno fuori orario. Cambiare modalità ricalcola le stime e conserva le correzioni manuali.

## Widget e privacy

Apri l’app o tocca un widget per aggiornare. L’intervallo richiesto è 30 minuti con widget, 6 ore senza. Android può rimandare l’operazione.

Nessun permesso di rete. Vengono registrati solo ora e tipo di evento. Lettura fino a 5 giorni, conservazione per 33, visualizzazione di 30. Nelle impostazioni puoi esportare JSON non cifrato o cancellare i dati locali. I file esportati e la cronologia Android rimangono.

![1d / 7d](widgets.png)

## Compilazione e test

Su Linux imposta ANDROID_HOME e installa JDK 17 o 21, Android SDK 35, Build Tools 35.0.0 e zip. I test richiedono Node.js, Python, Playwright e Chromium. Non allegare dati personali alle segnalazioni.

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
