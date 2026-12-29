import type { ExpoConfig } from "expo/config";

// Everything here ends up inside the app and can be read by anyone: addresses only, never a key or password.
// EXPO_PROJECT_ID is the id Expo gives the project (`eas init`); notifications need it.
const projectId = process.env.EXPO_PROJECT_ID;

const config: ExpoConfig = {
  name: "EcoTaxPay",
  slug: "ecotaxpay",
  version: "1.0.0",
  scheme: "ecotaxpay",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  backgroundColor: "#05070f",
  primaryColor: "#05070f",
  icon: "./assets/icon.png",
  platforms: ["ios", "android", "web"],
  ios: {
    bundleIdentifier: "com.ecotaxpay.app",
    supportsTablet: true,
    config: { usesNonExemptEncryption: false }, // only the phone's own HTTPS
    infoPlist: {
      NSFaceIDUsageDescription: "Face ID keeps your guests' payments private when you open the app.",
      CFBundleLocalizations: ["en", "es", "it", "fr", "de", "mt"],
      LSApplicationQueriesSchemes: ["whatsapp"],
    },
  },
  android: {
    package: "com.ecotaxpay.app",
    allowBackup: false, // guests' details never leave the phone in a cloud backup
    adaptiveIcon: { foregroundImage: "./assets/icon-foreground.png", monochromeImage: "./assets/icon-mono.png", backgroundColor: "#05070f" },
    blockedPermissions: ["android.permission.READ_EXTERNAL_STORAGE", "android.permission.WRITE_EXTERNAL_STORAGE", "android.permission.SYSTEM_ALERT_WINDOW", "android.permission.RECORD_AUDIO", "android.permission.CAMERA"],
  },
  web: { output: "single", favicon: "./assets/icon.png" }, // only for testing screens in a browser
  plugins: [
    "expo-router",
    ["expo-splash-screen", { image: "./assets/logo.png", imageWidth: 132, backgroundColor: "#05070f" }],
    ["expo-local-authentication", { faceIDPermission: "Face ID keeps your guests' payments private when you open the app." }],
    ["expo-notifications", { icon: "./assets/icon-notification.png", color: "#d8dade", defaultChannel: "default" }],
    "expo-secure-store",
    "expo-localization",
    "expo-font",
    "expo-sharing",
    "expo-web-browser",
    "expo-status-bar",
  ],
  experiments: { typedRoutes: false },
  extra: {
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? "https://app.ecotaxpay.com",
    ...(projectId ? { eas: { projectId } } : {}),
  },
};

export default config;
