# SleepEtch · Registro del sueño

Idea y sugerencias de [@RoaringTomatoe](https://github.com/RoaringTomatoe). Desarrollo, interfaz e ilustraciones de ChatGPT.

[简体中文](../README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · **Español** · [Português (Brasil)](README.pt-BR.md) · [Polski](README.pl.md) · [Русский](README.ru.md)

**[Android 10+ · SleepEtch 1.0.0-rc2 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)** · [5 × APK](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2) · [SHA-256](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SHA256SUMS.txt)

> RC2 actualiza RC1 y se instala por separado de 0.5.0. Exporta el JSON e impórtalo en la pantalla inicial de idioma. Si el icono sigue igual, añade un acceso directo en Ajustes o elige uno de los cinco APK según su icono.

SleepEtch estima el sueño a partir de las pausas en el uso del móvil. Funciona mejor si te duermes poco después de dejarlo y lo coges al despertar. Que se encienda la pantalla no basta para indicar que te has despertado. Leer o ver vídeos puede alterar los resultados. No mide la calidad del sueño.

<p><img src="en.png" alt="Language" width="32%"> <img src="nap.png" alt="Daytime" width="32%"></p>

## Primeros pasos

1. Confirma para seguir el idioma del sistema o toca la tarjeta para probar otro idioma antes de confirmar. El tema sigue el sistema. Puedes fijar el modo día o noche en Ajustes.
2. Indica tus horas habituales de sueño, elige el registro diurno y practica la pulsación larga. Permite el acceso a los datos de uso o registra el sueño a mano.

## Registro diurno

- **Horario fijo.** Las pausas que quedan por completo dentro del turno cuentan como inactividad sin avisos, incluso si el turno cruza la medianoche. Mantén pulsado para cambiar a sueño.
- **Siestas automáticas.** Fuera de tu horario habitual se cuentan las pausas con bloqueo o apagado de pantalla y una interacción clara al final. El mínimo es ajustable, inicialmente 45 minutos, y el máximo es de 13 horas. Mantén pulsado para corregir.
- **Preguntar** es la opción predeterminada. Tú confirmas el sueño fuera de horario. Cambiar de modo recalcula las estimaciones y respeta las correcciones manuales.

## Widgets y privacidad

Abre la aplicación o toca un widget para actualizar. Se solicita una actualización cada 30 minutos con widgets o cada 6 horas sin ellos. Android puede retrasarla.

Sin permiso de red. Solo se guardan la hora y el tipo de evento. Se consultan hasta 5 días, se conservan 33 y se muestran 30. En Ajustes puedes exportar un JSON sin cifrar o borrar los datos locales. Se mantienen los archivos exportados y el historial de Android.

![1d / 7d](widgets.png)

## Compilación y pruebas

En Linux configura ANDROID_HOME e instala JDK 17 o 21, Android SDK 35, Build Tools 35.0.0 y zip. Las pruebas usan Node.js, Python, Playwright y Chromium. No adjuntes registros privados a los informes.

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
