import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
} from "react-native";
import { router } from "expo-router";
import { LogIn } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../src/auth/AuthContext";
import { landingRouteFor } from "../src/auth/landing";
import { Button } from "../src/components/Button";

export default function Login() {
  const { user, login, loading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const passwordRef = useRef(null);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(landingRouteFor(user));
    }
  }, [user, authLoading]);

  const handleSubmit = async () => {
    if (!email || !password) {
      setError("Email and password are required");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const result = await login(email.trim(), password);
      if (result?.otpRequired) {
        router.replace({
          pathname: "/verify-otp",
          params: {
            sessionId: result.sessionId,
            email: result.email,
            ttlMs: String(result.ttlMs || ""),
          },
        });
        return;
      }
      router.replace(landingRouteFor(result.user));
    } catch (e) {
      const msg = e?.response?.data?.message || "Login failed. Check credentials and API URL.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-indigo-900">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 justify-center px-5 py-10">
          <View className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            <View className="px-6 py-10">
              <View className="items-center mb-6">
                <Image
                  source={{ uri: "https://i.postimg.cc/J0QdFjty/sar-logo.png" }}
                  style={{ width: 120, height: 60, resizeMode: "contain" }}
                />
                <Text className="text-2xl font-bold text-gray-900 mt-4">Welcome Back</Text>
                <Text className="text-gray-500">Sign in to your account</Text>
              </View>

              {error ? (
                <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <Text className="text-sm text-red-600">{error}</Text>
                </View>
              ) : null}

              <View className="gap-4">
                <View>
                  <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">
                    Email Address
                  </Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter your email"
                    placeholderTextColor="#9ca3af"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900"
                  />
                </View>

                <View>
                  <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">
                    Password
                  </Text>
                  <TextInput
                    ref={passwordRef}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter your password"
                    placeholderTextColor="#9ca3af"
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="go"
                    onSubmitEditing={handleSubmit}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900"
                  />
                </View>

                <Button
                  onPress={handleSubmit}
                  loading={submitting}
                  icon={LogIn}
                  className="mt-2"
                >
                  Sign In to Dashboard
                </Button>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
