#!/bin/sh
# Builds BadgeIQ27.apk from ../index.html with the Android SDK (build-tools 34, platform 34).
# Usage: ANDROID_HOME=/path/to/sdk KS=release.jks KS_PASS=... ./build.sh
set -e
BT=$ANDROID_HOME/build-tools/34.0.0; AJ=$ANDROID_HOME/platforms/android-34/android.jar
rm -rf build && mkdir -p build/res build/gen build/classes build/dex assets
cp ../index.html assets/index.html
$BT/aapt2 compile --dir res -o build/res/res.zip
$BT/aapt2 link -o build/base.apk -I $AJ --manifest AndroidManifest.xml -A assets --java build/gen build/res/res.zip
javac -source 8 -target 8 -bootclasspath $AJ:$BT/core-lambda-stubs.jar -classpath $AJ:$BT/core-lambda-stubs.jar -d build/classes $(find src build/gen -name '*.java')
$BT/d8 --release --min-api 24 --lib $AJ --output build/dex $(find build/classes -name '*.class')
cp build/base.apk build/unsigned.apk && (cd build/dex && zip -q ../unsigned.apk classes.dex)
$BT/zipalign -f -p 4 build/unsigned.apk build/aligned.apk
$BT/apksigner sign --ks "$KS" --ks-key-alias badgeiq --ks-pass pass:$KS_PASS --key-pass pass:$KS_PASS --out build/BadgeIQ27.apk build/aligned.apk
echo build/BadgeIQ27.apk
