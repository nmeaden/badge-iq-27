#!/bin/sh
# Builds BadgeIQ27-v<versionName>.apk from ../index.html with the Android SDK (build-tools 34, platform 34),
# then puts it in the repo root as BadgeIQ27-v<version>.apk (older versioned files removed) and BadgeIQ27.apk (always the latest).
# Usage: ANDROID_HOME=/path/to/sdk KS=release.jks KS_PASS=... ./build.sh
set -e
V=$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' AndroidManifest.xml | head -1)
BT=$ANDROID_HOME/build-tools/34.0.0; AJ=$ANDROID_HOME/platforms/android-34/android.jar
rm -rf build && mkdir -p build/res build/gen build/classes build/dex assets
cp ../index.html assets/index.html
$BT/aapt2 compile --dir res -o build/res/res.zip
$BT/aapt2 link -o build/base.apk -I $AJ --manifest AndroidManifest.xml -A assets --java build/gen build/res/res.zip
javac -source 8 -target 8 -bootclasspath $AJ:$BT/core-lambda-stubs.jar -classpath $AJ:$BT/core-lambda-stubs.jar -d build/classes $(find src build/gen -name '*.java')
$BT/d8 --release --min-api 24 --lib $AJ --output build/dex $(find build/classes -name '*.class')
cp build/base.apk build/unsigned.apk && (cd build/dex && zip -q ../unsigned.apk classes.dex)
$BT/zipalign -f -p 4 build/unsigned.apk build/aligned.apk
$BT/apksigner sign --ks "$KS" --ks-key-alias badgeiq --ks-pass pass:$KS_PASS --key-pass pass:$KS_PASS --out build/BadgeIQ27-v$V.apk build/aligned.apk
rm -f ../BadgeIQ27-v*.apk && cp build/BadgeIQ27-v$V.apk ../ && cp build/BadgeIQ27-v$V.apk ../BadgeIQ27.apk
echo BadgeIQ27-v$V.apk
