import { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, ScrollView, Pressable } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ShieldCheck, ArrowLeft } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../src/auth/AuthContext";
import { landingRouteFor } from "../src/auth/landing";
import { Button } from "../src/components/Button";

export default function VerifyOtp() {
  const { completeOtpLogin } = useAuth();
  const params = useLocalSearchParams();
  const sessionId = String(params.sessionId || "");
  const email = String(params.email || "");
  const ttlMs = Number(params.ttlMs || 5 * 60 * 1000);

  const [otp, setOtp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(Math.floor(ttlMs / 1000));
  const otpRef = useRef(null);

  useEffect(() => {
    if (!sessionId) {
      router.replace("/login");
      return;
    }
    setTimeout(() => otpRef.current?.focus(), 100);
  }, [sessionId]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const handleSubmit = async () => {
    if (!otp || otp.length < 4) {
      setError("Please enter the OTP");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const u = await completeOtpLogin(sessionId, otp.trim());
      router.replace(landingRouteFor(u));
    } catch (e) {
      const status = e?.response?.status;
      const msg = e?.response?.data?.message || "Verification failed.";
      setError(msg);
      if (status === 429 || status === 400) {
        setTimeout(() => router.replace("/login"), 2500);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const expired = secondsLeft <= 0;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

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
                <View className="bg-indigo-100 p-4 rounded-full mb-3">
                  <ShieldCheck size={28} color="#4f46e5" />
                </View>
                <Text className="text-2xl font-bold text-gray-900">OTP Verification</Text>
                <Text className="text-sm text-gray-500 mt-2 text-center">
                  An OTP has been sent to your supervisor.{"\n"}
                  Please get it from <Text className="font-semibold">Shayak</Text> to proceed.
                </Text>
                {email ? (
                  <Text className="text-xs text-gray-400 mt-2">Logging in as {email}</Text>
                ) : null}
              </View>

              {error ? (
                <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <Text className="text-sm text-red-600">{error}</Text>
                </View>
              ) : null}

              <View className="gap-4">
                <View>
                  <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">
                    Enter 6-digit OTP
                  </Text>
                  <TextInput
                    ref={otpRef}
                    value={otp}
                    onChangeText={(v) => setOtp(v.replace(/\D/g, "").slice(0, 6))}
                    placeholder="••••••"
                    placeholderTextColor="#cbd5e1"
                    keyboardType="number-pad"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="go"
                    onSubmitEditing={handleSubmit}
                    maxLength={6}
                    editable={!expired}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-center text-2xl font-bold text-gray-900 tracking-[8px]"
                  />
                  <Text
                    className={`text-xs mt-2 text-center ${
                      expired ? "text-red-500" : "text-gray-500"
                    }`}
                  >
                    {expired ? "OTP expired. Please log in again." : `Expires in ${mm}:${ss}`}
                  </Text>
                </View>

                <Button
                  onPress={handleSubmit}
                  loading={submitting}
                  icon={ShieldCheck}
                  disabled={expired}
                  className="mt-2"
                >
                  Verify & Sign In
                </Button>

                <Pressable
                  onPress={() => router.replace("/login")}
                  className="flex-row items-center justify-center gap-1 py-2"
                >
                  <ArrowLeft size={14} color="#4f46e5" />
                  <Text className="text-sm text-indigo-600 font-semibold">Back to login</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
