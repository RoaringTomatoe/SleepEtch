# 夜跡 · 睡眠記録

企画・改善提案は [@RoaringTomatoe](https://github.com/RoaringTomatoe)、開発・画面デザイン・イラストは ChatGPT が担当しました。

[简体中文](../README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · **日本語** · [한국어](README.ko.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

**[Android 10+ · SleepEtch 1.0.0-rc2 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)** · [5 × APK](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2) · [SHA-256](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SHA256SUMS.txt)

> RC1 は上書き更新できます。0.5.0 とは別にインストールされるため、先に JSON を書き出し、初回の言語画面で読み込んでください。アイコンが変わらない場合は設定でショートカットを追加するか、好みのアイコンの APK を 1 つ選んでください。

スマートフォンの使用間隔から睡眠時間を推定します。置いてすぐ眠り、起きてすぐ手に取る方に向いています。画面の点灯だけでは起床と判定しません。読書や動画視聴を睡眠と誤認する場合があり、睡眠の質は測定できません。

<p><img src="en.png" alt="Language" width="32%"> <img src="nap.png" alt="Daytime" width="32%"></p>

## はじめに

1. そのまま確定すると端末の言語に従います。言語カードから別の言語を選んで確認することもできます。テーマは標準で端末に連動し、設定から昼・夜に固定できます。
2. 普段の睡眠時間と日中の記録方法を選び、長押しを練習します。使用状況へのアクセスを許可するか、スキップして手入力してください。

## 日中の記録

- **勤務時間が固定**の場合、勤務時間内に収まる区間は確認なしで待機扱いです。日付をまたぐ勤務も設定できます。長押しで睡眠に変更できます。
- **日中も眠る**場合、通常の睡眠時間外で、ロックまたは消灯と明確な操作が確認できる区間を自動記録します。下限は変更可能で初期値は45分、上限は13時間です。長押しで待機に戻せます。
- **確認する**が初期設定です。時間外の睡眠は確認後に加算します。モード変更時は自動記録を再計算し、手動の修正を優先します。

## ウィジェットとプライバシー

アプリを開くかウィジェットをタップすると更新されます。バックグラウンド更新はウィジェットありで30分、なしで6時間ごとに要求します。実行は端末の状況により遅れることがあります。

ネット接続権限はありません。イベントは時刻と種類のみを保存し、最大5日分を取得、33日間保持し、30日分を表示します。設定で暗号化されていないJSONの書き出しや端末内データの削除ができます。書き出したファイルと端末の履歴は残ります。

![1d / 7d](widgets.png)

## ビルドとテスト

Linux で ANDROID_HOME を設定し、JDK 17 または 21、Android SDK 35、Build Tools 35.0.0、zip を用意します。テストには Node.js、Python、Playwright、Chromium が必要です。報告時は個人の記録を添付しないでください。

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
