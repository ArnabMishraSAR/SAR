import "../global.css";
import { useEffect } from "react";
import { Stack, router } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import * as Notifications from "expo-notifications";
import { AuthProvider } from "../src/auth/AuthContext";
import { ensureAndroidChannel } from "../src/notifications";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

const handleNotificationData = (data) => {
  if (!data) return;
  if (data.kind === "inquiry" && data.inquiryId) {
    router.push(`/(tabs)/inquiries/${data.inquiryId}`);
  } else if (data.kind === "inquiries") {
    router.push("/(tabs)/inquiries");
  } else if (data.kind === "profile") {
    router.push("/(tabs)/profile");
  }
};

export default function RootLayout() {
  useEffect(() => {
    // Ensure the Android notification channel exists at every cold start.
    // Without this, FCM-delivered pushes with channelId 'default' may be dropped
    // when the app process isn't running yet.
    ensureAndroidChannel().catch(() => {});

    // Cold start: app opened by tapping a notification.
    Notifications.getLastNotificationResponseAsync().then((res) => {
      if (res?.notification?.request?.content?.data) {
        handleNotificationData(res.notification.request.content.data);
      }
    });

    // Warm taps while app is running/backgrounded.
    const sub = Notifications.addNotificationResponseReceivedListener((res) => {
      handleNotificationData(res?.notification?.request?.content?.data);
    });

    return () => sub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="login" />
              <Stack.Screen name="verify-otp" />
              <Stack.Screen name="change-password" />
              <Stack.Screen name="(tabs)" />
            </Stack>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
