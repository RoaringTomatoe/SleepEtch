# SleepEtch · Diário do sono

Ideia e sugestões de [@RoaringTomatoe](https://github.com/RoaringTomatoe). Desenvolvimento, interface e ilustrações por ChatGPT.

[简体中文](../README.md) · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Español](README.es.md) · **Português (Brasil)** · [Polski](README.pl.md) · [Русский](README.ru.md)

**[Android 10+ · SleepEtch 1.0.0-rc2 APK](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SleepEtch-1.0.0-rc2.apk)** · [5 × APK](https://github.com/RoaringTomatoe/SleepEtch/releases/tag/v1.0.0-rc2) · [SHA-256](https://github.com/RoaringTomatoe/SleepEtch/releases/download/v1.0.0-rc2/SHA256SUMS.txt)

> RC2 atualiza RC1 e é instalado separadamente da versão 0.5.0. Exporte o JSON e importe-o na tela inicial de idioma. Se o ícone não mudar, adicione um atalho nas configurações ou escolha um dos cinco APKs pelo ícone.

O SleepEtch estima o sono pelas pausas no uso do celular. Funciona melhor se você adormece logo depois de deixar o aparelho e o pega assim que acorda. A tela acender sozinha não indica que você acordou. Ler ou assistir a vídeos pode distorcer as estimativas. O app não mede a qualidade do sono.

<p><img src="en.png" alt="Language" width="32%"> <img src="nap.png" alt="Daytime" width="32%"></p>

## Primeiros passos

1. Confirme para acompanhar o idioma do sistema ou toque no cartão para experimentar outro idioma. O tema acompanha o Android. Você pode fixar o modo dia ou noite nas configurações.
2. Defina o horário de sono, escolha o registro diurno e pratique o toque longo. Permita o acesso aos dados de uso ou registre o sono manualmente.

## Registro diurno

- **Horário fixo.** Pausas inteiramente dentro do expediente contam como inatividade sem aviso, mesmo em turnos que passam da meia-noite. Toque e segure para marcar como sono.
- **Cochilos automáticos.** Fora do horário habitual, o app conta pausas com bloqueio ou tela apagada e uma interação clara no final. Mínimo ajustável de 45 minutos por padrão, máximo de 13 horas. Toque e segure para corrigir.
- **Perguntar** é a opção padrão. Você confirma o sono fora do horário. Trocar de modo recalcula as estimativas e mantém suas correções.

## Widgets e privacidade

Abra o app ou toque no widget para atualizar. O app pede atualizações a cada 30 minutos com widgets ou 6 horas sem eles. O Android pode adiar a tarefa.

Sem permissão de rede. Apenas a hora e o tipo do evento são armazenados. A consulta cobre até 5 dias, a retenção é de 33 e a exibição de 30. Nas configurações, exporte um JSON sem criptografia ou apague os dados locais. Arquivos exportados e histórico do Android permanecem.

![1d / 7d](widgets.png)

## Compilação e testes

No Linux, defina ANDROID_HOME e instale JDK 17 ou 21, Android SDK 35, Build Tools 35.0.0 e zip. Os testes usam Node.js, Python, Playwright e Chromium. Não publique registros pessoais ao relatar problemas.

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
