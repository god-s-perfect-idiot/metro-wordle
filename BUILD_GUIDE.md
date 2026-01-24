# Capacitor Build Guide - Metro Wordle

Complete guide for building the Metro Wordle Android app with Capacitor.

## Prerequisites

Before building, ensure you have:

- ✅ **Node.js** (v18 or higher) - `node --version`
- ✅ **pnpm** - `pnpm --version`
- ✅ **Android Studio** - Latest version installed
- ✅ **Java JDK 17+** - Set in Android Studio
- ✅ **Android SDK** - API level 33+ installed

## Initial Setup (First Time Only)

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Build the Web App

```bash
pnpm run build
```

This creates the `dist/` directory with your built web app.

### 3. Verify Capacitor Configuration

The Capacitor config is already set up in `capacitor.config.ts`:
- **App ID**: `com.metrowordle.app`
- **App Name**: `Metro Wordle`
- **Web Directory**: `dist`

### 4. Sync with Android

```bash
pnpm run android:sync
```

This syncs your web assets to the Android project.

### 5. Open in Android Studio

```bash
pnpm run android:open
```

Or manually open the `android/` folder in Android Studio.

## Building the App

### Development Build (Debug APK)

#### Option 1: Using npm scripts

```bash
# Build web app and sync
pnpm run android:build

# Then build APK
cd android
./gradlew assembleDebug
```

The APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`

#### Option 2: Using Android Studio

1. Open the project in Android Studio (`pnpm run android:open`)
2. Wait for Gradle sync to complete
3. Click **Build > Build Bundle(s) / APK(s) > Build APK(s)**
4. Wait for build to complete
5. Click "locate" to find your APK

### Release Build (Signed APK/AAB)

#### 1. Generate a Keystore (First Time Only)

```bash
keytool -genkey -v -keystore metro-wordle-release.keystore -alias metro-wordle -keyalg RSA -keysize 2048 -validity 10000
```

**Important**: 
- Store the keystore file securely
- Remember the password and alias
- Keep a backup of the keystore

#### 2. Configure Signing in Android Studio

1. Open Android Studio
2. Go to **Build > Generate Signed Bundle / APK**
3. Select **APK** or **Android App Bundle (AAB)**
4. Choose your keystore file
5. Enter keystore password and key alias
6. Select **release** build variant
7. Click **Finish**

The signed APK/AAB will be at:
- APK: `android/app/build/outputs/apk/release/app-release.apk`
- AAB: `android/app/build/outputs/bundle/release/app-release.aab`

#### 3. Alternative: Configure in build.gradle

Edit `android/app/build.gradle` and add:

```gradle
android {
    ...
    signingConfigs {
        release {
            storeFile file('path/to/your/keystore.jks')
            storePassword 'your-store-password'
            keyAlias 'your-key-alias'
            keyPassword 'your-key-password'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

Then build:
```bash
cd android
./gradlew assembleRelease
```

## Running the App

### On an Android Emulator

1. Open Android Studio
2. Click **Tools > Device Manager**
3. Create a new virtual device (or use existing)
4. Start the emulator
5. Click the **Run** button (green play icon) in Android Studio

### On a Physical Device

1. **Enable Developer Options** on your Android device:
   - Go to **Settings > About Phone**
   - Tap **Build Number** 7 times

2. **Enable USB Debugging**:
   - Go to **Settings > Developer Options**
   - Enable **USB Debugging**

3. **Connect your device** via USB

4. **In Android Studio**:
   - Select your device from the device dropdown
   - Click the **Run** button

## Development Workflow

### Making Changes

1. **Edit your code** in `src/`
2. **Build the web app**:
   ```bash
   pnpm run build
   ```
3. **Sync with Android**:
   ```bash
   pnpm run android:sync
   ```
4. **Run in Android Studio** (or use hot reload if available)

### Quick Build Script

Use the all-in-one command:

```bash
pnpm run android:build
```

This builds and syncs in one step.

## Available Scripts

- `pnpm run build` - Build production web app
- `pnpm run android:sync` - Sync web assets to Android
- `pnpm run android:open` - Open Android project in Android Studio
- `pnpm run android:build` - Build web app and sync with Android
- `pnpm run android:apk` - Build web app, sync, and generate debug APK

## Project Structure

```
metro-wordle/
├── dist/                    # Built web app (generated)
├── android/                 # Android project
│   ├── app/
│   │   ├── build/          # Build outputs
│   │   │   └── outputs/
│   │   │       └── apk/    # APK files here
│   │   └── src/main/       # Android source
│   └── build.gradle        # Gradle config
├── src/                     # Source code
├── capacitor.config.ts      # Capacitor config
└── package.json            # Dependencies
```

## Troubleshooting

### Build Fails

**"Gradle sync failed"**:
- Update Android Studio
- Invalidate caches: **File > Invalidate Caches / Restart**
- Update Gradle: `cd android && ./gradlew wrapper --gradle-version=8.3`

**"SDK not found"**:
- Open **Tools > SDK Manager** in Android Studio
- Install Android SDK Platform 33+
- Install Android SDK Build-Tools

**"JDK not found"**:
- Set JDK path in **File > Project Structure > SDK Location**
- Ensure JDK 17+ is installed

### Sync Issues

**"Capacitor not found"**:
```bash
pnpm install @capacitor/cli @capacitor/core @capacitor/android
```

**"Web assets not syncing"**:
- Ensure `dist/` directory exists: `pnpm run build`
- Check `capacitor.config.ts` has correct `webDir: 'dist'`

### Runtime Issues

**App crashes on launch**:
- Check Logcat in Android Studio for errors
- Verify all Capacitor plugins are installed
- Rebuild: `pnpm run build && pnpm run android:sync`

**Network requests fail**:
- Check AndroidManifest.xml has `<uses-permission android:name="android.permission.INTERNET" />`
- For development, ensure proxy server is running: `pnpm run proxy`

## Configuration Files

### Capacitor Config (`capacitor.config.ts`)
- App ID: `com.metrowordle.app`
- App Name: `Metro Wordle`
- Web Directory: `dist`

### Android Manifest (`android/app/src/main/AndroidManifest.xml`)
- Package: `com.metrowordle.app`
- Internet permission: Already configured
- Main activity: Configured

### Build Gradle (`android/app/build.gradle`)
- Min SDK: 22
- Target SDK: 33
- Compile SDK: 33
- Java version: 17

## Next Steps

1. **Build your first APK**: Follow "Development Build" section above
2. **Test on device**: Connect device and run from Android Studio
3. **Create release build**: Follow "Release Build" section for production APK
4. **Publish to Play Store**: Use the signed AAB from release build

## Additional Resources

- [Capacitor Android Docs](https://capacitorjs.com/docs/android)
- [Android Developer Guide](https://developer.android.com/guide)
- [Gradle Build Guide](https://developer.android.com/studio/build)




