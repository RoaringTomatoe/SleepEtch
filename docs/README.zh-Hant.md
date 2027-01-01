# 夜跡 · 睡眠記錄

產品構想與改進建議由 [@RoaringTomatoe](https://github.com/RoaringTomatoe) 提出。程式開發與美術設計由 ChatGPT 完成。

[简体中文](../README.md) · **繁體中文** · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

**[Android 10+ · SleepEtch 1.0.0-rc2 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)** · [5 × APK](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2) · [SHA-256](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SHA256SUMS.txt)

> RC2 可直接更新 RC1，與 0.5.0 分開安裝。請先匯出 JSON，在首次語言頁匯入。若桌面圖示未變，請在設定中加入捷徑，或選擇對應圖示的 APK。五款只需安裝一款。

夜跡從手機使用間隔推估睡眠。放下手機很快入睡、醒來就拿起手機的人，估算通常更貼近實際。單純亮屏不代表醒來，長時間看影片、讀書也可能誤判。這些記錄無法判斷睡眠品質。

<p><img src="start.png" alt="Language" width="32%"> <img src="work.png" alt="Daytime" width="32%"></p>

## 第一次使用

1. 確認語言即可繼續跟隨系統。想指定語言，請先點語言卡片再確認。主題預設跟隨系統，可在設定中固定日間或夜間。
2. 選擇平常的睡眠時間和白天模式，練習長按後開啟使用情形存取權，也可略過並手動補記。

## 白天怎麼記錄

- **固定工作時間**可跨午夜。完全落在工作時段內的片段算待機，不跳出提示。長按可改為睡眠。
- **白天也可能睡覺**會自動計入作息以外、有鎖定或熄屏及明確使用訊號的片段。時長須達到設定下限（預設 45 分鐘），最長 13 小時。長按可改回待機。
- **先問我**是預設選項。作息外的片段等你確認才計入。變更模式會重算自動記錄，手動修正優先。

## 桌面小工具與隱私

點選小工具或回到前景就會更新。有小工具時每 30 分鐘要求一次背景更新，否則每 6 小時一次。系統可能延後執行。

不要求網路權限。只儲存事件時間與類型，最多回查 5 天，保留 33 天，顯示 30 天。可在設定中匯出未加密的 JSON 或清除本機資料。清除不影響系統記錄與已匯出的檔案。

![1d / 7d](widgets.png)

## 建置與測試

Linux 需要 JDK 17 或 21、Android SDK 35、Build Tools 35.0.0 和 zip。請設定 ANDROID_HOME。測試另需 Node.js、Python、Playwright 和 Chromium。回報問題時請勿附上私人記錄。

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
