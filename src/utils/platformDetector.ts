import { Platform } from 'react-native';
import ExpoIapModule from '../ExpoIapModule';

export type AndroidPlatformType =
  | 'google_play'
  | 'horizon'
  | 'amazon';

/**
 * Gets the specific Android platform type
 */
export function getAndroidPlatformType(): AndroidPlatformType | null {
  if (Platform.OS !== 'android') {
    return null;
  }

  // Check if the module exposes Android platform type
  if (ExpoIapModule.ANDROID_PLATFORM_TYPE) {
    return ExpoIapModule.ANDROID_PLATFORM_TYPE;
  }

  return 'google_play'; // Default to Google Play
}

/**
 * Detects if the app is running on Meta Horizon OS (Quest devices)
 */
export function isHorizonOS(): boolean {
  return getAndroidPlatformType() === 'horizon';
}

/**
 * Detects if the app is running on Amazon Kindle/Fire devices
 */
export function isAmazonOS(): boolean {
  return getAndroidPlatformType() === 'amazon';
}

/**
 * Gets detailed platform information
 */
export function getPlatformInfo(): {
  platform: 'ios' | 'android';
  androidPlatformType?: AndroidPlatformType;
  isHorizonOS: boolean;
  isAmazonOS: boolean;
} {
  if (Platform.OS === 'ios') {
    return { 
      platform: 'ios', 
      isHorizonOS: false,
      isAmazonOS: false
    };
  }

  const androidPlatformType = getAndroidPlatformType();
  
  return {
    platform: 'android',
    androidPlatformType: androidPlatformType || 'google_play',
    isHorizonOS: androidPlatformType === 'horizon',
    isAmazonOS: androidPlatformType === 'amazon',
  };
}

/**
 * Helper to log platform detection results
 */
export function logPlatformDetection(): void {
  const info = getPlatformInfo();
  console.log('[expo-iap] Platform Detection Results:');
  console.log(`  Platform: ${info.platform}`);
  if (info.platform === 'android' && info.androidPlatformType) {
    console.log(`  Android Platform Type: ${info.androidPlatformType}`);
  }
  console.log(`  Is Horizon OS: ${info.isHorizonOS}`);
  console.log(`  Is Amazon OS: ${info.isAmazonOS}`);
}