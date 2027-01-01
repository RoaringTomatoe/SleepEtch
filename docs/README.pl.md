# SleepEtch · Dziennik snu

Pomysł i sugestie ulepszeń pochodzą od [@RoaringTomatoe](https://github.com/RoaringTomatoe). Za kod, projekt interfejsu i ilustracje odpowiada ChatGPT.

[简体中文](../README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · **Polski** · [Русский](README.ru.md)

**[Android 10+ · SleepEtch 1.0.0-rc2 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)** · [5 × APK](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2) · [SHA-256](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SHA256SUMS.txt)

> RC2 aktualizuje RC1 i instaluje się osobno obok wersji 0.5.0. Wyeksportuj JSON i zaimportuj go na pierwszym ekranie języka. Jeśli ikona się nie zmieni, dodaj skrót w ustawieniach lub wybierz jeden z pięciu plików APK z odpowiednią ikoną.

SleepEtch szacuje sen na podstawie przerw w korzystaniu z telefonu. Sprawdza się szczególnie wtedy, gdy zasypiasz zaraz po odłożeniu telefonu i sięgasz po niego tuż po przebudzeniu. Samo podświetlenie ekranu nie oznacza pobudki. Czytanie i oglądanie filmów mogą zniekształcić wynik. Aplikacja nie mierzy jakości snu.

<p><img src="en.png" alt="Language" width="32%"> <img src="nap.png" alt="Daytime" width="32%"></p>

## Pierwsze kroki

1. Potwierdź, aby używać języka systemu, lub dotknij karty języka i wybierz inny. Motyw domyślnie zmienia się wraz z systemem. W ustawieniach można wybrać na stałe dzień lub noc.
2. Ustaw zwykłe godziny snu i tryb dzienny. Wypróbuj przytrzymanie wpisu. Zezwól na dostęp do statystyk użytkowania lub wpisuj sen ręcznie.

## W ciągu dnia

- **Stałe godziny pracy.** Przerwy mieszczące się w całości w zmianie są oznaczane jako bezczynność bez pytania. Zmiana może obejmować północ. Przytrzymaj wpis, aby oznaczyć sen.
- **Automatyczne drzemki.** Poza porą snu liczą się przerwy z blokadą lub wygaszeniem ekranu i wyraźną aktywnością na końcu. Minimum można zmienić, domyślnie to 45 minut. Maksimum to 13 godzin. Przytrzymaj, aby poprawić.
- **Pytaj** to ustawienie domyślne. Ty potwierdzasz sen poza harmonogramem. Zmiana trybu przelicza szacunki i zachowuje ręczne poprawki.

## Widżety i prywatność

Otwórz aplikację lub dotknij widżetu, aby odświeżyć dane. Aplikacja prosi o aktualizację co 30 minut z widżetem lub co 6 godzin bez niego. Android może ją opóźnić.

Brak uprawnień sieciowych. Zapisywane są tylko czas i rodzaj zdarzenia. Odczyt do 5 dni wstecz, przechowywanie przez 33 dni, widok 30 dni. W ustawieniach można wyeksportować niezaszyfrowany plik JSON lub usunąć dane lokalne. Pliki eksportu i historia Androida pozostają.

![1d / 7d](widgets.png)

## Kompilacja i testy

W systemie Linux ustaw ANDROID_HOME i zainstaluj JDK 17 lub 21, Android SDK 35, Build Tools 35.0.0 i zip. Testy wymagają Node.js, Pythona, Playwright i Chromium. Nie dołączaj prywatnych zapisów do zgłoszeń.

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
