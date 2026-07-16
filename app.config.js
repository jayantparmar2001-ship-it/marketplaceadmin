const role = process.env.EXPO_PUBLIC_APP_ROLE || 'user'; // 'user', 'provider', 'admin'

let appName = 'GharSeva';
let bundleId = 'com.gharseva.user';
let scheme = 'gharseva';

if (role === 'provider') {
  appName = 'GharSeva Pro';
  bundleId = 'com.gharseva.pro';
  scheme = 'gharsevapro';
} else if (role === 'admin') {
  appName = 'GharSeva Admin';
  bundleId = 'com.gharseva.admin';
  scheme = 'gharsevaadmin';
}

export default {
  expo: {
    name: appName,
    slug: 'MarketplaceApp',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    scheme: scheme,
    userInterfaceStyle: 'light',
    ios: {
      supportsTablet: true,
      bundleIdentifier: bundleId,
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false
      }
    },
    android: {
      package: bundleId,
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png'
      }
    },
    web: {
      favicon: './assets/favicon.png'
    },
    extra: {
      eas: {
        projectId: '0b7dba76-6a17-4eac-bab2-0bf730f21f89'
      }
    },
    runtimeVersion: 'exposdk:56.0.0',
    updates: {
      url: 'https://u.expo.dev/0b7dba76-6a17-4eac-bab2-0bf730f21f89'
    }
  }
};
