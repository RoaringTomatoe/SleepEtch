# SleepEtch · Sleep Log

**Product idea and feedback** by [@RoaringTomatoe](https://github.com/RoaringTomatoe). **Software development, UI and illustrations** by ChatGPT.

[简体中文](../README.md) · [繁體中文](README.zh-Hant.md) · **English** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

**[Android 10+ · SleepEtch 1.0.0-rc2 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)** · [5 × APK](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2) · [SHA-256](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SHA256SUMS.txt)

> RC2 updates RC1 in place. It installs separately from 0.5.0. Export JSON first and import it on the initial language screen. If your launcher keeps the old icon, add a shortcut in Settings or choose an APK with the matching icon. Install just one of the five.

SleepEtch estimates sleep from gaps in Android usage events. It works best if you fall asleep soon after putting your phone down and reach for it as soon as you wake up. A lit screen alone does not mean you are awake. Reading or watching a film can look like sleep. The app cannot assess sleep quality or stages.

<p><img src="en.png" alt="Language" width="32%"> <img src="nap.png" alt="Daytime" width="32%"></p>

## Getting started

1. Confirm the suggested language to keep following your device, or tap the language card to preview a specific language before confirming. The theme follows Android by default. Choose Day or Night in Settings to lock it. The home screen toggle also selects a fixed theme.
2. Set your usual sleep hours and a daytime rule. Practice a long press, then grant Usage Access or skip it and log sleep manually.

## Daytime tracking

- **Fixed hours** can cross midnight. Gaps fully inside the shift count as idle without a prompt. Hold a record to count it as sleep. A gap that only partly overlaps the shift follows the usual rules.
- **Daytime sleep** counts a gap entirely outside your usual sleep hours when a nearby lock or screen-off event and a clear interaction support it. The minimum is configurable (45 minutes by default), the maximum is 13 hours. Hold to change it back to idle.
- **Ask me** is the default. Confirm uncertain periods before they count. Changing modes recalculates automatic estimates. Manual edits take priority. Sleep is grouped by wake date. The total includes all sleep intervals, while the start and end times refer to the longest one.

## Widgets and privacy

Tap the 1d or 7d widget or reopen SleepEtch to refresh. Android schedules background work at a requested interval of 30 minutes with widgets or 6 hours without. Power restrictions may delay it. You do not have to wait for your usual wake time.

No network permission. Only event times and types are kept, along with your settings and corrections. Each read looks back up to 5 days. Events are kept for 33 days and the UI covers 30 days. Settings lets you export unencrypted JSON or delete local data. Exported files and Android’s own history remain.

![1d / 7d](widgets.png)

## Build and test

On Linux, set ANDROID_HOME and install JDK 17 or 21, Android SDK 35, Build Tools 35.0.0 and zip. Tests use Node.js, Python, Playwright and Chromium. The 27 rule tests and 1,000 comparisons across four time zones check foreground and widget estimates. Please omit personal logs when reporting issues.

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
