#!/bin/bash
# Rah-e-Noor local build (VM). Usage: android/build-local.sh sideload|play VERSION_CODE
# sideload = website APK (no ads, no ads SDK, update checker opens the APK link)
# play     = Google Play AAB (one AdMob banner, no self-updater)
set -euo pipefail
VARIANT=${1:?sideload|play}; VC=${2:?versionCode}
REPO="$(cd "$(dirname "$0")/.." && pwd)"
export JAVA_HOME="$HOME/jdk-17.0.21.1+2"; export PATH="$JAVA_HOME/bin:$PATH"
SDK="$HOME/android-sdk"; BT="$SDK/build-tools/34.0.0"; AJAR="$SDK/platforms/android-36/android.jar"
D8="java -cp $HOME/workspace/tools/r8/r8-8.13.25.jar com.android.tools.r8.D8"
GMA="$HOME/workspace/tools/gma"
KS="$HOME/apkbuild-smartcam/release.keystore"; KSPASS="$HOME/.smartcam_ks.pass"
VN=$(tr -d '[:space:]' < "$REPO/android/versionName.txt")
B="$HOME/apkbuild-rahenoor/v3-$VARIANT"; rm -rf "$B"; mkdir -p "$B"
echo "== stage web assets"
W="$B/assets/www"; mkdir -p "$W/data"
cd "$REPO"
cp index.html book-toc.js manifest.json privacy-policy.html sw.js version.json icon-192.png icon-512.png "$W/"
cp -r css fonts js books img "$W/"; cp -r data/js "$W/data/"
if [ "$VARIANT" = play ]; then
python3 - "$W/index.html" <<'PY'
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
a=s.index('  <div class="card" id="updateCard"'); b=s.index('</div>\n',s.index('Update Download Karein</a>',a))+7
s=s[:a]+'  <!-- Play build: in-app updater removed - updates come via Google Play Store -->\n'+s[b:]
i=s.index('async function checkUpdate(){'); j=s.index('setTimeout(checkUpdate,3000);',i)+len('setTimeout(checkUpdate,3000);')
s=s[:i]+'/* PLAY BUILD: updates via Google Play Store */\nasync function checkUpdate(){}'+s[j:]
assert 'updateCard' not in s, 'updateCard still referenced'
open(p,'w',encoding='utf-8').write(s); print('play patch OK')
PY
fi
echo "== manifest"
if [ "$VARIANT" = play ]; then MF=android/AndroidManifest.xml; else MF=android/variants/sideload/AndroidManifest.xml; fi
sed -e "s/__VERSION_CODE__/$VC/" -e "s/__VERSION_NAME__/$VN/" "$MF" > "$B/AndroidManifest.xml"
echo "== resources"
mkdir -p "$B/res"; cp -r android/res/* "$B/res/"
[ "$VARIANT" = play ] && { cp -r android/variants/play/res/* "$B/res/"; cp -r "$GMA/basement/res/"* "$B/res/"; [ -d "$GMA/ads-lite/res" ] && cp -r "$GMA/ads-lite/res/"* "$B/res/" 2>/dev/null || true; }
"$BT/aapt2" compile --dir "$B/res" -o "$B/res.zip"
mkdir -p "$B/gen"
LINKFMT=""; [ "$VARIANT" = play ] && LINKFMT="--proto-format"
"$BT/aapt2" link -o "$B/linked.apk" -I "$AJAR" --manifest "$B/AndroidManifest.xml" --java "$B/gen" -A "$B/assets" $LINKFMT "$B/res.zip"
echo "== java + dex"
mkdir -p "$B/src" "$B/classes" "$B/dex"
cp android/src/com/jilanapps/rahenoor/*.java "$B/src/"; cp "android/variants/$VARIANT/AdsHelper.java" "$B/src/"
if [ "$VARIANT" = play ]; then sed -i 's/static final boolean PLAY_BUILD = false;/static final boolean PLAY_BUILD = true;/' "$B/src/MainActivity.java"; grep -q 'PLAY_BUILD = true' "$B/src/MainActivity.java"; fi
CP="$AJAR"; LIBS=""
[ "$VARIANT" = play ] && { CP="$AJAR:$GMA/ads-lite/classes.jar:$GMA/basement/classes.jar"; LIBS="$GMA/ads-lite/classes.jar $GMA/basement/classes.jar"; }
javac -encoding UTF-8 -source 1.8 -target 1.8 -bootclasspath "$AJAR" -classpath "$CP" -d "$B/classes" -Xlint:none -nowarn "$B/gen/com/jilanapps/rahenoor/R.java" "$B"/src/*.java 2>&1 | grep -v 'warning' || true
ls "$B/classes/com/jilanapps/rahenoor/MainActivity.class" >/dev/null
$D8 --release --min-api 24 --lib "$AJAR" --output "$B/dex" $(find "$B/classes" -name '*.class') $LIBS
if [ "$VARIANT" = sideload ]; then
  echo "== APK"
  cp "$B/linked.apk" "$B/unsigned.apk"
  (cd "$B/dex" && zip -q -j "$B/unsigned.apk" classes*.dex)
  # resources.arsc must be STORED: rebuild the zip with -n .arsc
  mkdir -p "$B/apkx"; (cd "$B/apkx" && unzip -q ../unsigned.apk && rm ../unsigned.apk && zip -q -r -n .arsc:.png:.ogg:.woff2:.webp ../unsigned.apk .)
  "$BT/zipalign" -p -f 4 "$B/unsigned.apk" "$B/aligned.apk"
  cp "$KSPASS" "$B/kp.tmp"   # apksigner needs separate ks/key pass files
  "$BT/apksigner" sign --ks "$KS" --ks-key-alias smartcam --ks-pass "file:$KSPASS" --key-pass "file:$B/kp.tmp" --out "$B/rah-e-noor.apk" "$B/aligned.apk"
  rm -f "$B/kp.tmp"
  "$BT/apksigner" verify --print-certs "$B/rah-e-noor.apk" | grep -i 'SHA-256' | head -1
  echo "OUT: $B/rah-e-noor.apk"
else
  echo "== AAB"
  rm -rf "$B/module"; mkdir -p "$B/module/manifest" "$B/module/dex"
  (cd "$B/module" && unzip -q ../linked.apk)
  mv "$B/module/AndroidManifest.xml" "$B/module/manifest/"
  cp "$B"/dex/classes*.dex "$B/module/dex/"
  (cd "$B/module" && zip -q -r ../base.zip .)
  java -jar "$HOME/workspace/tools/bundletool.jar" build-bundle --modules="$B/base.zip" --output="$B/unsigned.aab"
  jarsigner -keystore "$KS" -storepass:file "$KSPASS" -keypass:file "$KSPASS" -sigalg SHA256withRSA -digestalg SHA-256 -signedjar "$B/rah-e-noor.aab" "$B/unsigned.aab" smartcam >/dev/null
  jarsigner -verify "$B/rah-e-noor.aab" | tail -1
  java -jar "$HOME/workspace/tools/bundletool.jar" validate --bundle="$B/rah-e-noor.aab" | head -5
  echo "OUT: $B/rah-e-noor.aab"
fi
