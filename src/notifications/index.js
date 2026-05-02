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

// Returns { ok: true, token } or { ok: false, reason, detail } so the UI can
// tell the user exactly why registration failed.
export async function registerForPushNotifications() {
  if (!Device.isDevice) {
    return { ok: false, reason: "not_device", detail: "Push only works on real devices, not simulators." };
  }

  try {
    await ensureAndroidChannel();
  } catch (e) {
    return { ok: false, reason: "channel_error", detail: e?.message };
  }

  let finalStatus;
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    finalStatus = existing;
    if (existing !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
  } catch (e) {
    return { ok: false, reason: "permission_error", detail: e?.message };
  }
  if (finalStatus !== "granted") {
    return {
      ok: false,
      reason: "permission_denied",
      detail:
        "You denied notification permission. Open Android Settings → Apps → SAR Mobile → Notifications and turn it on.",
    };
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ||
    Constants?.easConfig?.projectId;
  if (!projectId) {
    return {
      ok: false,
      reason: "missing_project_id",
      detail: "EAS projectId not found in app config. Rebuild after running 'eas init'.",
    };
  }

  let token;
  try {
    const tokenResp = await Notifications.getExpoPushTokenAsync({ projectId });
    token = tokenResp?.data;
    if (!token) {
      return { ok: false, reason: "no_token", detail: "Expo returned an empty token." };
    }
  } catch (e) {
    return {
      ok: false,
      reason: "token_fetch_failed",
      detail: e?.message || "getExpoPushTokenAsync threw an error.",
    };
  }

  try {
    await authApi.registerPushToken(
      token,
      Platform.OS,
      Device.deviceName || `${Device.brand || ""} ${Device.modelName || ""}`.trim()
    );
    return { ok: true, token };
  } catch (e) {
    const status = e?.response?.status;
    const msg = e?.response?.data?.message || e?.message;
    return {
      ok: false,
      reason: "backend_error",
      detail: `Backend rejected the token (${status || "no status"}): ${msg}`,
      token,
    };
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
