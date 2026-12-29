#!/usr/bin/env bash
# Monta o APK só com as ferramentas do SDK (sem Gradle). Uso: CHAVE=arquivo.p12 SENHA=... VERSAO=1 ./montar.sh saida.apk
set -euo pipefail
cd "$(dirname "$0")"
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | grep -E '/[0-9.]+$' | sort -V | tail -1)
PL=$(ls -d "$ANDROID_HOME"/platforms/android-* | grep -E 'android-[0-9]+$' | sort -V | tail -1)/android.jar
T=$(mktemp -d)
"$BT/aapt2" compile --dir res -o "$T/res.zip"
"$BT/aapt2" link -I "$PL" --manifest AndroidManifest.xml --min-sdk-version 26 --target-sdk-version 34 \
  --version-code "$VERSAO" --version-name "$VERSAO" -o "$T/a.apk" "$T/res.zip"
mkdir "$T/c"
javac --release 11 -classpath "$PL" -d "$T/c" $(find src -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$PL" --output "$T" $(find "$T/c" -name '*.class')
(cd "$T" && zip -q a.apk classes.dex)
"$BT/zipalign" -f -p 4 "$T/a.apk" "$T/b.apk"
"$BT/apksigner" sign --ks "$CHAVE" --ks-type PKCS12 --ks-pass env:SENHA --out "$1" "$T/b.apk"
"$BT/apksigner" verify --verbose --print-certs "$1"
"$BT/aapt2" dump badging "$1" | grep -E "^(package|sdkVersion|targetSdk|application-label:|launchable|uses-permission)"
