module.exports = ({ config }) => {
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();
  const googleServicesFile = process.env.ANDROID_GOOGLE_SERVICES_FILE?.trim();
  const projectId = process.env.EXPO_PROJECT_ID?.trim();
  const scheme = process.env.APP_URL_SCHEME?.trim() || config.scheme;

  return {
    ...config,
    scheme,
    ios: {
      ...config.ios,
      bundleIdentifier: process.env.IOS_BUNDLE_IDENTIFIER?.trim() || config.ios.bundleIdentifier,
    },
    android: {
      ...config.android,
      package: process.env.ANDROID_APPLICATION_ID?.trim() || config.android.package,
      ...(googleServicesFile && { googleServicesFile }),
    },
    plugins: [
      ...config.plugins,
      ...(iosClientId ? [["@react-native-google-signin/google-signin", {
        iosUrlScheme: iosClientId.split(".").reverse().join("."),
      }]] : []),
    ],
    extra: {
      ...config.extra,
      ...(projectId && { eas: { projectId } }),
    },
  };
};
