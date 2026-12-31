#!/usr/bin/env bash
# Build a local test APK using only Android SDK 35 and a JDK.
set -eu
cd "$(dirname "$0")"
BT=${BT:-"${ANDROID_HOME:-}/build-tools/35.0.0"}
JAR=${JAR:-"${ANDROID_HOME:-}/platforms/android-35/android.jar"}
OUT="$PWD/build/local"
SRC="$PWD/app/src/main"
mkdir -p "$OUT/classes" "$OUT/dex"
rm -rf "$OUT/classes" "$OUT/dex"
mkdir "$OUT/classes" "$OUT/dex"
"$BT/aapt2" compile --dir "$SRC/res" -o "$OUT/resources.zip"
sed 's/<manifest /<manifest package="cn.yeji.night" /' "$SRC/AndroidManifest.xml" > "$OUT/AndroidManifest.xml"
"$BT/aapt2" link -I "$JAR" --manifest "$OUT/AndroidManifest.xml" -A "$SRC/assets" \
    --min-sdk-version 29 --target-sdk-version 35 --rename-manifest-package cn.yeji.sleepetch.review --version-code 11 --version-name 1.0.0-rc1 --java "$OUT" \
    -o "$OUT/raw.apk" "$OUT/resources.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -source 17 -target 17 -encoding UTF-8 -cp "$JAR" -d "$OUT/classes" "$OUT"/cn/yeji/night/R.java "$SRC"/java/cn/yeji/night/*.java
"$BT/d8" --min-api 29 --lib "$JAR" --output "$OUT/dex" "$OUT"/classes/cn/yeji/night/*.class
(cd "$OUT/dex"; zip -q "$OUT/raw.apk" classes.dex)
"$BT/zipalign" -f 4 "$OUT/raw.apk" "$OUT/aligned.apk"
export KEY_PASSWORD=${KEY_PASSWORD:-android}
KEY=${KEY:-"$OUT/test.p12"}
if [ ! -f "$KEY" ]; then
    keytool -genkeypair -keystore "$KEY" -storepass:env KEY_PASSWORD -alias test -keyalg RSA -keysize 2048 -validity 3650 -dname 'CN=SleepEtch Local Test'
fi
"$BT/apksigner" sign --ks "$KEY" --ks-pass env:KEY_PASSWORD --out "$OUT/SleepEtch.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose "$OUT/SleepEtch.apk"

