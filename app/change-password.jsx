import { useState } from "react";
import { View, Text, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { KeyRound, LogOut } from "lucide-react-native";
import { useAuth } from "../src/auth/AuthContext";
import { authApi } from "../src/api/auth";
import { Field } from "../src/components/Field";
import { Button } from "../src/components/Button";

export default function ChangePassword() {
  const { user, refresh, logout } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!current || !next || !confirm) {
      Alert.alert("Missing", "All fields are required");
      return;
    }
    if (next !== confirm) {
      Alert.alert("Mismatch", "New password and confirmation do not match");
      return;
    }
    if (next.length < 6) {
      Alert.alert("Weak", "Password must be at least 6 characters");
      return;
    }
    setSubmitting(true);
    try {
      await authApi.changePassword(current, next);
      await refresh();
      Alert.alert("Done", "Password changed successfully", [
        { text: "OK", onPress: () => router.replace("/(tabs)/dashboard") },
      ]);
    } catch (e) {
      Alert.alert("Failed", e?.response?.data?.message || "Could not change password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View className="items-center mb-6">
          <View className="bg-primary-100 p-4 rounded-full mb-3">
            <KeyRound size={28} color="#2563eb" />
          </View>
          <Text className="text-xl font-bold text-gray-900">Change Password</Text>
          <Text className="text-sm text-gray-500 mt-1 text-center">
            {user?.mustChangePassword
              ? "You must update your password before continuing"
              : "Update your account password"}
          </Text>
        </View>

        <View className="bg-white rounded-2xl p-5 gap-4 shadow-sm">
          <Field
            label="Current Password"
            value={current}
            onChangeText={setCurrent}
            secureTextEntry
            autoCapitalize="none"
          />
          <Field
            label="New Password"
            value={next}
            onChangeText={setNext}
            secureTextEntry
            autoCapitalize="none"
          />
          <Field
            label="Confirm New Password"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            autoCapitalize="none"
          />
          <Button onPress={handleSubmit} loading={submitting} icon={KeyRound}>
            Update Password
          </Button>
          <Button
            variant="outline"
            icon={LogOut}
            onPress={async () => {
              await logout();
              router.replace("/login");
            }}
          >
            Sign Out
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
