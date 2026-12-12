#!/bin/bash
set -eu
cd "$(dirname "$0")"
B=${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}
J=${ANDROID_JAR:-$ANDROID_HOME/platforms/android-35/android.jar}
T=$(mktemp -d)
mkdir "$T/classes"
if [ -n "${ECJ:-}" ]; then
 java -jar "$ECJ" -1.8 -proc:none -classpath "$J" -d "$T/classes" Main.java Updates.java ApkProvider.java Backup.java
else
 javac -source 8 -target 8 -classpath "$J" -d "$T/classes" Main.java Updates.java ApkProvider.java Backup.java
fi
"$B/d8" --min-api 26 --lib "$J" --output "$T" "$T"/classes/es/franoo/midieta/*.class
"$B/aapt" package -M AndroidManifest.xml -S res -A assets -I "$J" -F "$T/base.apk"
(cd "$T"; "$B/aapt" add base.apk classes.dex)
"$B/zipalign" -f 4 "$T/base.apk" "$T/app.apk"
K=${KEYSTORE:-$T/debug.jks}
if [ ! -f "$K" ];then
 keytool -genkeypair -keystore "$K" -storepass android -keypass android -alias dieta -keyalg RSA -validity 10000 -dname CN=MiDieta
fi
"$B/apksigner" sign --ks "$K" --ks-pass pass:android --out MiDieta.apk "$T/app.apk"
"$B/apksigner" verify MiDieta.apk
