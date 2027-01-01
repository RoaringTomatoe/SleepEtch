# SleepEtch · Journal de sommeil

Idée et suggestions de [@RoaringTomatoe](https://github.com/RoaringTomatoe). Développement, interface et illustrations par ChatGPT.

[简体中文](../README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · **Français** · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

**[Android 10+ · SleepEtch 1.0.0-rc2 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)** · [5 × APK](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2) · [SHA-256](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SHA256SUMS.txt)

> RC2 met à jour RC1 et s’installe séparément de 0.5.0. Exportez le JSON puis importez-le sur le premier écran de langue. Si l’ancienne icône reste visible, ajoutez un raccourci dans les réglages ou choisissez un seul des cinq APK selon son icône.

SleepEtch estime votre sommeil à partir des pauses entre deux utilisations du téléphone. Les estimations sont plus pertinentes si vous vous endormez vite et reprenez votre téléphone au réveil. Un écran qui s’allume ne suffit pas à signaler un réveil. La lecture et les vidéos peuvent fausser les résultats. La qualité du sommeil n’est pas mesurée.

<p><img src="en.png" alt="Language" width="32%"> <img src="nap.png" alt="Daytime" width="32%"></p>

## Premiers pas

1. Confirmez pour suivre la langue du système ou touchez la carte pour choisir une autre langue avant de confirmer. Le thème suit Android par défaut. Vous pouvez fixer le mode jour ou nuit dans les réglages.
2. Indiquez vos horaires habituels, choisissez le suivi en journée et essayez l’appui long. Autorisez l’accès aux données d’utilisation ou saisissez vos nuits manuellement.

## Suivi en journée

- **Horaires fixes.** Une pause entièrement comprise dans vos heures de travail est classée sans question comme inactivité, même pour un poste de nuit. Un appui long permet de la compter comme sommeil.
- **Siestes automatiques.** Hors des heures habituelles de sommeil, un verrouillage ou une extinction d’écran suivi d’une interaction claire permet de compter les siestes. Seuil réglable de 45 min par défaut, maximum 13 h. Appui long pour corriger.
- **Me demander** est le choix par défaut. Vous confirmez les pauses hors horaires. Un changement de mode recalcule les estimations et respecte vos corrections.

## Widgets et vie privée

Ouvrez l’application ou touchez un widget pour actualiser. Le délai demandé est de 30 min avec un widget et de 6 h sans widget. Android peut différer la tâche.

Aucune autorisation réseau. Seuls l’heure et le type des événements sont enregistrés. Lecture sur 5 jours au plus, conservation 33 jours, affichage 30 jours. Les réglages permettent d’exporter un JSON non chiffré ou d’effacer les données locales. Les fichiers exportés et l’historique Android restent intacts.

![1d / 7d](widgets.png)

## Compilation et tests

Sous Linux, définissez ANDROID_HOME et installez JDK 17 ou 21, Android SDK 35, Build Tools 35.0.0 et zip. Les tests utilisent Node.js, Python, Playwright et Chromium. Ne publiez pas de données personnelles dans les tickets.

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
