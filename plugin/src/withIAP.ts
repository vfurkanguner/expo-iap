import {
  ConfigPlugin,
  createRunOncePlugin,
  WarningAggregator,
  withAndroidManifest,
  withAppBuildGradle,
} from '@expo/config-plugins';

const pkg = require('../../package.json');

// Import withIAPHorizon for Horizon Billing Compat SDK support
import withIAPHorizon from './withIAPHorizon';

// Global flag to prevent duplicate logs
let hasLoggedPluginExecution = false;

const addLineToGradle = (
  content: string,
  anchor: RegExp | string,
  lineToAdd: string,
  offset: number = 1,
): string => {
  const lines = content.split('\n');
  const index = lines.findIndex((line) => line.match(anchor));
  if (index === -1) {
    console.warn(
      `Anchor "${anchor}" not found in build.gradle. Appending to end.`,
    );
    lines.push(lineToAdd);
  } else {
    lines.splice(index + offset, 0, lineToAdd);
  }
  return lines.join('\n');
};

const modifyAppBuildGradle = (gradle: string): string => {
  let modified = gradle;

  // Add billing library dependencies to app-level build.gradle
  const billingDep = `    implementation "com.android.billingclient:billing-ktx:8.0.0"`;
  const gmsDep = `    implementation "com.google.android.gms:play-services-base:18.1.0"`;

  let hasAddedDependency = false;

  if (!modified.includes(billingDep)) {
    modified = addLineToGradle(modified, /dependencies\s*{/, billingDep);
    hasAddedDependency = true;
  }
  if (!modified.includes(gmsDep)) {
    modified = addLineToGradle(modified, /dependencies\s*{/, gmsDep, 1);
    hasAddedDependency = true;
  }

  // Log only once and only if we actually added dependencies
  if (hasAddedDependency && !hasLoggedPluginExecution) {
    console.log('🛠️ expo-iap: Added billing dependencies to build.gradle');
  }

  return modified;
};

const withIAPAndroid: ConfigPlugin = (config) => {
  // Add IAP dependencies to app build.gradle
  config = withAppBuildGradle(config, (config) => {
    config.modResults.contents = modifyAppBuildGradle(
      config.modResults.contents,
    );
    return config;
  });

  config = withAndroidManifest(config, (config) => {
    const manifest = config.modResults;
    if (!manifest.manifest['uses-permission']) {
      manifest.manifest['uses-permission'] = [];
    }

    const permissions = manifest.manifest['uses-permission'];
    const billingPerm = {$: {'android:name': 'com.android.vending.BILLING'}};

    const alreadyExists = permissions.some(
      (p) => p.$['android:name'] === 'com.android.vending.BILLING',
    );
    if (!alreadyExists) {
      permissions.push(billingPerm);
      if (!hasLoggedPluginExecution) {
        console.log(
          '✅ Added com.android.vending.BILLING to AndroidManifest.xml',
        );
      }
    } else {
      if (!hasLoggedPluginExecution) {
        console.log(
          'ℹ️ com.android.vending.BILLING already exists in AndroidManifest.xml',
        );
      }
    }

    return config;
  });

  return config;
};

const withIAP: ConfigPlugin<{
  horizon?: {
    appId?: string;
  };
} | void> = (config, props) => {
  try {
    // Check environment variable for platform selection
    const androidPlatform = process.env.EXPO_IAP_ANDROID_PLATFORM || 'google_play';
    
    // Log platform selection
    if (androidPlatform !== 'google_play' && !hasLoggedPluginExecution) {
      console.log(`📱 expo-iap: Building for Android platform: ${androidPlatform}`);
    }
    
    // Pass horizon config if provided
    if (props?.horizon?.appId && (config as any)) {
      (config as any).horizon = { appId: props.horizon.appId };
    }
    
    // Use appropriate plugin based on platform
    let result = config;
    switch (androidPlatform) {
      case 'horizon':
        result = withIAPHorizon(config);
        break;
      case 'amazon':
        // TODO: Implement withIAPAmazon when Amazon support is added
        if (!hasLoggedPluginExecution) {
          console.log('📱 expo-iap: Amazon support coming soon, falling back to Google Play');
        }
        result = withIAPAndroid(config);
        break;
      default:
        result = withIAPAndroid(config);
        break;
    }
    // Set flag after first execution to prevent duplicate logs
    hasLoggedPluginExecution = true;
    return result;
  } catch (error) {
    WarningAggregator.addWarningAndroid(
      'expo-iap',
      `expo-iap plugin encountered an error: ${error}`,
    );
    console.error('expo-iap plugin error:', error);
    return config;
  }
};

export default createRunOncePlugin(withIAP, pkg.name, pkg.version);
