module.exports = {
  preset: '@react-native/jest-preset',

  transformIgnorePatterns: [
    'node_modules/(?!((@)?react-native|@react-navigation|@react-native-community|react-native-safe-area-context|react-native-screens|react-native-gesture-handler|react-native-reanimated|react-native-quick-crypto|react-native-quick-base64|react-native-nitro-modules|react-native-nitro-image|react-native-mmkv)/)',
  ],
};
