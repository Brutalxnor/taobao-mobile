import { I18nManager, Platform } from "react-native";

/**
 * This storefront is Arabic-only and always RTL (spec §5.3), regardless of the device's
 * own locale. I18nManager's RTL flag is a NATIVE setting cached at the OS/bridge level —
 * flipping it only takes visual effect after a full app reload, not just a JS refresh.
 * On web there's no such native flag; the root layout sets `dir="rtl"` via CSS instead.
 */
export function ensureRTL() {
  if (Platform.OS === "web") return;
  if (I18nManager.isRTL && I18nManager.doLeftAndRightSwapInRTL) return;

  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);

  // Reload so the native layout direction actually takes effect. expo-updates'
  // reloadAsync only works in a built/updates-enabled runtime; in Expo Go / a bare
  // dev client without it configured this throws, so the very first launch after
  // install may need one manual restart — documented, not silently broken.
  void import("expo-updates")
    .then((Updates) => Updates.reloadAsync())
    .catch(() => {
      // no-op: dev environment without expo-updates configured
    });
}
