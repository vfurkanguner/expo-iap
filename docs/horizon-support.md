# Meta Horizon OS (Quest) Support

expo-iap supports Meta Horizon OS (Quest devices) through the Horizon Billing Compatibility SDK.

## Setup

### For Expo Projects

1. **Set environment variable before build:**

   ```bash
   EXPO_IAP_ANDROID_PLATFORM=horizon npx expo prebuild --clean
   EXPO_IAP_ANDROID_PLATFORM=horizon npx expo run:android
   ```

2. **Configure Quest App ID in app.json:**

   ```json
   {
     "expo": {
       "plugins": [
         [
           "expo-iap",
           {
             "horizon": {
               "appId": "YOUR_QUEST_APP_ID"
             }
           }
         ]
       ]
     }
   }
   ```

### For React Native CLI Projects

1. **Set environment variable:**

   ```bash
   export EXPO_IAP_ANDROID_PLATFORM=horizon
   ```

2. **Or add to gradle.properties:**

   ```properties
   expoIapAndroidPlatform=horizon
   ```

3. **Configure Quest App ID in android/app/build.gradle:**

   ```gradle
   android {
     defaultConfig {
       buildConfigField "String", "QUEST_APP_ID", '"YOUR_QUEST_APP_ID"'
     }
   }
   ```

4. **Build your app:**

   ```bash
   cd android && ./gradlew assembleRelease
   ```

## Platform Detection

The library automatically detects the platform at runtime:

```typescript
import {getAndroidPlatformType, isHorizonOS} from 'expo-iap';

// Check platform type
const platformType = getAndroidPlatformType(); // 'horizon' | 'google_play' | 'amazon' | null

// Check if running on Horizon OS
if (isHorizonOS()) {
  console.log('Running on Meta Quest device');
}
```

## Supported Platforms

- **google_play** (default): Google Play Store
- **horizon**: Meta Horizon OS (Quest devices)
- **amazon**: Amazon Appstore (coming soon)

## Environment Variables

- `EXPO_IAP_ANDROID_PLATFORM`: Set to `horizon`, `google_play`, or `amazon`

## Gradle Properties

- `expoIapAndroidPlatform`: Alternative to environment variable

## Finding Your Quest App ID

1. Go to [Quest Developer Dashboard](https://developer.oculus.com/)
2. Navigate to your app
3. Find the App ID under Development > API

## Troubleshooting

### "Google Play Services are not available on this device"

This error means the app is trying to use Google Play billing on a Quest device. Make sure you've set the environment variable correctly before building.

### "Failed to get QUEST_APP_ID from BuildConfig"

Make sure you've configured the Quest App ID in your build configuration.

## Example

```typescript
import {useIAP} from 'expo-iap';

export default function App() {
  const {connected, products} = useIAP();

  // The same API works across all platforms
  // The library automatically uses the correct billing SDK
}
```
