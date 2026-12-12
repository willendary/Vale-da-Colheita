import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const androidDir = path.join(rootDir, 'android');
const appDir = path.join(androidDir, 'app');
const mainDir = path.join(appDir, 'src', 'main');

if (!fs.existsSync(mainDir)) {
  console.error('Android project not found. Run "npx cap add android" first.');
  process.exit(1);
}

// 0. Regenerate the icon PNGs from scripts/generate-icon.py (best effort).
// The PNGs are build artifacts of the pixel-art grid in that script, which
// is the source of truth — so the APK always ships the current icon even
// when the PNGs committed in public/ are stale. If Python/Pillow is
// unavailable the build continues with whatever PNGs are already there.
const generateIconScript = path.join(rootDir, 'scripts', 'generate-icon.py');
if (fs.existsSync(generateIconScript)) {
  try {
    execSync('python3 -m pip install --quiet --break-system-externally-managed pillow', {
      stdio: 'pipe',
    });
    execSync(`python3 "${generateIconScript}"`, { stdio: 'inherit' });
    // Refresh the web bundle copy too: vite copied public/ into dist/
    // before this script ran, so overwrite dist/*.png with the fresh art.
    const distDir = path.join(rootDir, 'dist');
    for (const name of [
      'pwa-512x512.png',
      'pwa-192x192.png',
      'pwa-maskable-512x512.png',
      'apple-touch-icon.png',
      'icon-foreground-512x512.png',
      'icon-background-512x512.png',
    ]) {
      const src = path.join(rootDir, 'public', name);
      const dest = path.join(distDir, name);
      if (fs.existsSync(src) && fs.existsSync(distDir)) fs.copyFileSync(src, dest);
    }
    console.log('✓ Regenerated game icons from scripts/generate-icon.py');
  } catch (err) {
    console.warn(
      '⚠ Could not regenerate icons (continuing with committed PNGs):',
      err.message
    );
  }
}

// 1. Copy game launcher icons into Android mipmap directories
// v0.1.1: the old code copied the full-bleed 512px art as
// ic_launcher_foreground.png. Android then masked/cropped that square and
// the (already huge) turnip became an unrecognisable white blob. The new
// icon ships dedicated adaptive-icon layers: the foreground is the art
// scaled to 66% on transparency (so the whole scene fits inside Android's
// guaranteed-visible circle) and the background is a flat sky/field layer.
const icon512 = path.join(rootDir, 'public', 'pwa-512x512.png');
const icon192 = path.join(rootDir, 'public', 'pwa-192x192.png');
const iconForeground = path.join(rootDir, 'public', 'icon-foreground-512x512.png');
const iconBackground = path.join(rootDir, 'public', 'icon-background-512x512.png');
const resDir = path.join(mainDir, 'res');

if (fs.existsSync(icon512) && fs.existsSync(resDir)) {
  const mipmapDirs = fs
    .readdirSync(resDir)
    .filter((d) => d.startsWith('mipmap-') && !d.includes('anydpi'));

  for (const dir of mipmapDirs) {
    const targetDir = path.join(resDir, dir);
    const sourceIcon = dir.includes('mdpi') || dir.includes('hdpi') ? (fs.existsSync(icon192) ? icon192 : icon512) : icon512;
    for (const fileName of ['ic_launcher.png', 'ic_launcher_round.png']) {
      fs.copyFileSync(sourceIcon, path.join(targetDir, fileName));
    }
    // Adaptive-icon layers: foreground with padding, background flat.
    // Fall back to the full-bleed art only if a layer asset is missing.
    fs.copyFileSync(
      fs.existsSync(iconForeground) ? iconForeground : icon512,
      path.join(targetDir, 'ic_launcher_foreground.png')
    );
    if (fs.existsSync(iconBackground)) {
      fs.copyFileSync(iconBackground, path.join(targetDir, 'ic_launcher_background.png'));
    }
  }
  console.log('✓ Updated Android launcher icons from public/pwa-*.png (adaptive foreground + background)');
}

// 2. Patch AndroidManifest.xml for hardware acceleration, gamepad support & no-reload configChanges
const manifestPath = path.join(mainDir, 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');

  if (!manifest.includes('android:hardwareAccelerated="true"')) {
    manifest = manifest.replace('<application', '<application\n        android:hardwareAccelerated="true"');
  }

  // Prevent Activity restart when connecting/disconnecting Bluetooth gamepads or rotating screen
  manifest = manifest.replace(
    /android:configChanges="[^"]*"/,
    'android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|navigation|touchscreen"'
  );

  // Declare optional Gamepad & Touchscreen hardware features (Android Game Mode / Handhelds / TV)
  const gamepadFeatures = `
    <uses-feature android:name="android.hardware.gamepad" android:required="false" />
    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />`;

  if (!manifest.includes('android.hardware.gamepad')) {
    manifest = manifest.replace('</manifest>', `${gamepadFeatures}\n</manifest>`);
  }

  fs.writeFileSync(manifestPath, manifest, 'utf8');
  console.log('✓ Patched AndroidManifest.xml with gamepad & hardware acceleration support');
}

// 3. Patch MainActivity.java for immersive fullscreen & smooth WebAudio + Gamepad focus
const mainActivityPath = path.join(
  mainDir,
  'java',
  'com',
  'valedacolheita',
  'fazenda',
  'MainActivity.java'
);

if (fs.existsSync(mainActivityPath)) {
  const customMainActivity = `package com.valedacolheita.fazenda;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        enableImmersiveFullscreen();
    }

    @Override
    public void onStart() {
        super.onStart();
        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebView webView = this.bridge.getWebView();
            WebSettings settings = webView.getSettings();
            settings.setMediaPlaybackRequiresUserGesture(false);
            webView.setFocusable(true);
            webView.setFocusableInTouchMode(true);
            webView.requestFocus();
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            enableImmersiveFullscreen();
        }
    }

    private void enableImmersiveFullscreen() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        View decorView = getWindow().getDecorView();
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), decorView);
        if (controller != null) {
            controller.hide(WindowInsetsCompat.Type.systemBars());
            controller.setSystemBarsBehavior(
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            );
        }
    }
}
`;
  fs.writeFileSync(mainActivityPath, customMainActivity, 'utf8');
  console.log('✓ Patched MainActivity.java for immersive fullscreen, WebAudio & controller focus');
}

// 4. Stamp versionCode / versionName cleanly in android/app/build.gradle
const buildGradlePath = path.join(appDir, 'build.gradle');
if (fs.existsSync(buildGradlePath)) {
  let gradle = fs.readFileSync(buildGradlePath, 'utf8');
  const runNumber = Number(process.env.GITHUB_RUN_NUMBER || '1');
  const safeVersionCode = Number.isFinite(runNumber) && runNumber > 0 ? Math.floor(runNumber) : 1;
  // versionName follows the game version in package.json (e.g. 0.3.0) so the
  // installed APK reports the same version as the PWA; versionCode stays
  // monotonic via the Actions run number. Fall back to 1.0.<run> if the
  // package version is missing or not a plain x.y.z string.
  let versionName = `1.0.${safeVersionCode}`;
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    if (typeof pkg.version === 'string' && /^\d+\.\d+\.\d+$/.test(pkg.version)) {
      versionName = pkg.version;
    }
  } catch {
    // keep fallback
  }
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${safeVersionCode}`);
  gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${versionName}"`);
  fs.writeFileSync(buildGradlePath, gradle, 'utf8');
  console.log(`✓ Updated build.gradle version to ${versionName} (code ${safeVersionCode})`);
}
