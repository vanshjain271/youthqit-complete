# YouthQit Mobile - Setup & Run Guide

## Prerequisites

### Both Platforms
- Node.js 18+
- npm or yarn
- Git

### Android
- Android Studio
- JDK 17
- Android SDK (API 33+)
- Set environment variables:
  ```
  ANDROID_HOME = C:\Users\<YourUsername>\AppData\Local\Android\Sdk
  PATH += %ANDROID_HOME%\platform-tools
  ```

### iOS (Mac Only)
- Xcode 14+
- CocoaPods: `sudo gem install cocoapods`
- Xcode Command Line Tools: `xcode-select --install`

---

## 🤖 ANDROID SETUP

### Step 1: Clone & Install
```bash
cd youthqit-mobile
npm install
```

### Step 2: Environment Variables
Create `.env` file in root:
```
API_BASE_URL=https://your-api.com
RAZORPAY_KEY_ID=your_razorpay_key
```

### Step 3: Firebase (FCM)
1. Download `google-services.json` from Firebase Console
2. Place in: `android/app/google-services.json`

### Step 4: Run
```bash
# Start Metro
npm start

# In new terminal - Run Android
npm run android
```

**Build Release APK:**
```bash
cd android
gradlew assembleRelease
```
APK: `android/app/build/outputs/apk/release/app-release.apk`

---

## 🍎 iOS SETUP

### Step 1: Clone & Install (if not done)
```bash
cd youthqit-mobile
npm install
```

### Step 2: Install iOS Dependencies
```bash
cd ios
pod install
cd ..
```

### Step 3: Environment Variables
Same `.env` as Android (already created)

### Step 4: Firebase (FCM)
1. Download `GoogleService-Info.plist` from Firebase Console
2. Open `ios/youthqit.xcworkspace` in Xcode
3. Drag `GoogleService-Info.plist` into project (check "Copy items if needed")

### Step 5: Configure iOS Project

**In Xcode:**

1. **Select Target** → youthqit → Signing & Capabilities
2. **Team**: Select your Apple Developer account
3. **Bundle Identifier**: Change if needed (e.g., com.yourcompany.youthqit)

4. **Add Capabilities:**
   - Push Notifications
   - Background Modes (check: Remote notifications)

5. **Info.plist Updates:**
   Right-click `Info.plist` → Open As → Source Code
   
   Add:
   ```xml
   <key>NSCameraUsageDescription</key>
   <string>Upload product images</string>
   <key>NSPhotoLibraryUsageDescription</key>
   <string>Select product images</string>
   ```

### Step 6: Run iOS
```bash
npm run ios
# Or specific simulator
npx react-native run-ios --simulator="iPhone 15 Pro"
```

**Build Release:**
In Xcode: Product → Archive

---

## 📁 Folder Structure Reference

```
youthqit-mobile/
├── .env                          # Environment variables
├── android/
│   └── app/
│       └── google-services.json  # Firebase Android config
├── ios/
│   ├── youthqit.xcworkspace      # Open this in Xcode
│   └── youthqit/
│       └── GoogleService-Info.plist  # Firebase iOS config
├── src/                          # App source code
└── package.json
```

---

## 🔧 Common Issues & Solutions

### Android

**Issue**: `ANDROID_HOME not set`
```bash
# Windows
setx ANDROID_HOME "C:\Users\<YourUsername>\AppData\Local\Android\Sdk"
# Restart terminal
```

**Issue**: `SDK location not found`
Create `android/local.properties`:
```
sdk.dir=C:\\Users\\<YourUsername>\\AppData\\Local\\Android\\Sdk
```

**Issue**: Build fails
```bash
cd android
gradlew clean
cd ..
npm start -- --reset-cache
npm run android
```

### iOS

**Issue**: CocoaPods not found
```bash
sudo gem install cocoapods
```

**Issue**: Module not found
```bash
cd ios
pod deintegrate
pod install
cd ..
```

**Issue**: Build fails
```bash
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
npx react-native start --reset-cache
```

---

## 🚀 Quick Commands Reference

### Development
```bash
npm start                  # Start Metro bundler
npm run android           # Run Android
npm run ios              # Run iOS
```

### Clean & Rebuild
```bash
# Android
cd android && gradlew clean && cd ..

# iOS
cd ios && rm -rf Pods && pod install && cd ..

# Metro cache
npm start -- --reset-cache
```

### Production Build
```bash
# Android APK
cd android && gradlew assembleRelease

# Android AAB (Play Store)
cd android && gradlew bundleRelease

# iOS (in Xcode)
# Product → Archive
```

---

## ✅ Verification

**Android:**
1. Metro running: Terminal shows "Metro waiting on..."
2. App installed: Check device/emulator
3. Test: Login with OTP

**iOS:**
1. Metro running
2. App opens in simulator
3. No red errors
4. Test: Login with OTP

---

## 📝 Notes

- **First run**: Takes 5-10 minutes (downloads dependencies)
- **Metro bundler**: Keep running in separate terminal
- **Hot reload**: Save files to see changes instantly
- **Errors**: Check Metro bundler terminal for logs
- **Device logs**: `adb logcat` (Android) or Xcode console (iOS)

---

## 🆘 Need Help?

1. Check Metro bundler terminal for errors
2. Check `npx react-native doctor` for environment issues
3. Clean & rebuild (commands above)
4. Check Firebase console for correct config files
5. Verify `.env` file has correct API URL

---

**Ready to run!** Start with Android (easier), then iOS if you have a Mac.
