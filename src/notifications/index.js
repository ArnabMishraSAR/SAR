import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { authApi } from "../api/auth";

// Foreground notification behaviour: show banner + play sound + badge.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Android needs an explicit channel for heads-up notifications.
export async function ensureAndroidChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync("default", {
    name: "Default",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#2563eb",
  });
}

// Asks for permission, fetches the ExpoPushToken, and POSTs it to the backend.
// Returns the token string on success, null on failure (e.g. denied, simulator).
export async function registerForPushNotifications() {
  if (!Device.isDevice) {
    console.warn("[push] Not a physical device; skipping registration");
    return null;
  }

  await ensureAndroidChannel();

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    console.warn("[push] Permission not granted");
    return null;
  }

  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ||
      Constants?.easConfig?.projectId;
    if (!projectId) {
      console.warn("[push] Missing EAS projectId; cannot get push token");
      return null;
    }
    const tokenResp = await Notifications.getExpoPushTokenAsync({ projectId });
    const token = tokenResp.data;
    if (!token) return null;

    await authApi.registerPushToken(
      token,
      Platform.OS,
      Device.deviceName || `${Device.brand || ""} ${Device.modelName || ""}`.trim()
    );
    return token;
  } catch (e) {
    console.warn("[push] Registration failed:", e?.message);
    return null;
  }
}

export async function unregisterPushToken(token) {
  if (!token) return;
  try {
    await authApi.unregisterPushToken(token);
  } catch (e) {
    // best-effort; don't block logout
  }
}
