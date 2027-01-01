# SleepEtch · 수면 기록

아이디어와 개선 제안은 [@RoaringTomatoe](https://github.com/RoaringTomatoe), 앱 개발과 화면 디자인 및 일러스트는 ChatGPT가 담당했습니다.

[简体中文](../README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md) · **한국어** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

**[Android 10+ · SleepEtch 1.0.0-rc2 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)** · [5 × APK](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2) · [SHA-256](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SHA256SUMS.txt)

> RC1은 바로 업데이트할 수 있습니다. 0.5.0과는 별도로 설치되므로 먼저 JSON을 내보내고 첫 언어 화면에서 가져오세요. 아이콘이 바뀌지 않으면 설정에서 바로가기를 추가하거나 원하는 아이콘의 APK 하나를 선택하세요.

휴대폰을 사용하지 않은 시간을 바탕으로 수면을 추정합니다. 휴대폰을 내려놓고 바로 잠들거나 깨어나자마자 사용하는 분께 잘 맞습니다. 화면이 켜진 것만으로 기상으로 보지 않습니다. 독서나 영상 시청을 수면으로 오인할 수 있으며 수면의 질은 측정하지 않습니다.

<p><img src="en.png" alt="Language" width="32%"> <img src="nap.png" alt="Daytime" width="32%"></p>

## 시작하기

1. 바로 확인하면 기기 언어를 따릅니다. 언어 카드를 누르면 다른 언어로 미리 보고 확정할 수 있습니다. 테마는 기본적으로 시스템을 따르며 설정에서 낮이나 밤으로 고정할 수 있습니다.
2. 평소 수면 시간과 낮 시간 기록 방식을 선택하고 길게 누르기를 연습합니다. 사용 정보 접근을 허용하거나 건너뛰고 직접 기록하세요.

## 낮 시간 기록

- **고정 근무**는 자정을 넘길 수 있습니다. 근무 시간 안에 완전히 포함된 구간은 묻지 않고 대기로 기록합니다. 길게 눌러 수면으로 바꿀 수 있습니다.
- **낮잠 자동 기록**은 평소 수면 시간 밖에서 잠금 또는 화면 꺼짐과 이후의 명확한 조작이 확인된 경우에 적용됩니다. 최소 시간은 기본 45분이며 최대 13시간입니다. 길게 눌러 대기로 바꿀 수 있습니다.
- **먼저 묻기**가 기본입니다. 평소 시간 밖의 수면은 확인 후 합산합니다. 모드를 바꾸면 자동 추정치를 다시 계산하며 직접 수정한 기록이 우선합니다.

## 위젯과 개인정보

앱을 다시 열거나 위젯을 누르면 갱신합니다. 위젯을 쓰면 30분, 없으면 6시간 간격으로 백그라운드 작업을 요청합니다. 시스템에서 지연할 수 있습니다.

네트워크 권한은 없습니다. 이벤트 시각과 유형만 최대 5일 전까지 조회하며 33일간 보관하고 30일치를 표시합니다. 설정에서 암호화되지 않은 JSON 내보내기와 로컬 데이터 삭제를 지원합니다. 내보낸 파일과 시스템 기록은 남습니다.

![1d / 7d](widgets.png)

## 빌드 및 테스트

Linux에서 ANDROID_HOME을 설정하고 JDK 17 또는 21, Android SDK 35, Build Tools 35.0.0, zip을 설치하세요. 테스트에는 Node.js, Python, Playwright, Chromium이 필요합니다. 문제를 신고할 때 개인 기록은 제외하세요.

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
