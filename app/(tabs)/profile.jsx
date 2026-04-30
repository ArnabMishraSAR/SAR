import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  Alert,
  RefreshControl,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  QrCode,
  KeyRound,
  LogOut,
  ShieldCheck,
  X,
} from "lucide-react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { teamApi } from "../../src/api/team";
import { API_BASE_URL } from "../../src/api/client";
import { Header } from "../../src/components/Header";
import { Loading } from "../../src/components/Loading";

const buildQrUrl = (member) => {
  if (member?.qrCode) return member.qrCode;
  if (!member?.slug) return null;
  const profileUrl = `${API_BASE_URL}/${member.slug}`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(profileUrl)}`;
};

export default function Profile() {
  const { user, logout } = useAuth();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const fetch = useCallback(async () => {
    try {
      const data = await teamApi.list("all");
      const all = data.data || [];
      const own = all.find((m) => m.email?.toLowerCase() === user?.email?.toLowerCase());
      setMember(own || null);
    } catch (e) {
      console.warn(e?.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) fetch();
  }, [user, fetch]);

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
        <Header title="My Profile" />
        <Loading />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <Header
        title="My Profile"
        subtitle={user?.email}
        right={
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => router.push("/change-password")}
              className="p-2 rounded-lg bg-gray-100"
            >
              <KeyRound size={18} color="#374151" />
            </Pressable>
            <Pressable onPress={handleLogout} className="p-2 rounded-lg bg-red-50">
              <LogOut size={18} color="#dc2626" />
            </Pressable>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 14 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetch();
            }}
          />
        }
      >
        {!member ? (
          <View className="bg-white rounded-xl p-6 items-center border border-gray-100">
            <Text className="text-base font-bold text-gray-900">No profile found</Text>
            <Text className="text-xs text-gray-500 mt-1 text-center">
              Your account is signed in as {user?.email} but no team profile is linked. Contact an administrator.
            </Text>
          </View>
        ) : (
          <>
            <View className="bg-white rounded-xl p-5 border border-gray-100 items-center shadow-sm">
              {member.image ? (
                <Image
                  source={{ uri: member.image }}
                  style={{ width: 110, height: 110, borderRadius: 55 }}
                />
              ) : (
                <View className="w-28 h-28 rounded-full bg-primary-100 items-center justify-center">
                  <Text className="text-primary-700 font-bold text-3xl">
                    {member.name?.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </Text>
                </View>
              )}
              <Text className="text-xl font-bold text-gray-900 mt-3">{member.name}</Text>
              <Text className="text-sm text-gray-500">{member.designation}</Text>
              {member.empId ? (
                <View className="bg-gray-100 px-2 py-0.5 rounded-full mt-2">
                  <Text className="text-[10px] font-bold text-gray-600">ID: {member.empId}</Text>
                </View>
              ) : null}

              <Pressable
                onPress={() => setQrOpen(true)}
                className="mt-4 bg-primary-600 active:bg-primary-700 px-4 py-2 rounded-lg flex-row items-center gap-2"
              >
                <QrCode size={16} color="#fff" />
                <Text className="text-white text-xs font-semibold">View My QR Code</Text>
              </Pressable>
            </View>

            <View className="bg-white rounded-xl p-5 border border-gray-100 gap-3">
              <Text className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">
                Contact
              </Text>
              <View className="flex-row items-center">
                <Mail size={16} color="#2563eb" />
                <Text className="ml-2 text-sm text-gray-800">{member.email}</Text>
              </View>
              {member.mobile ? (
                <View className="flex-row items-center">
                  <Phone size={16} color="#2563eb" />
                  <Text className="ml-2 text-sm text-gray-800">{member.mobile}</Text>
                </View>
              ) : null}
              {member.address ? (
                <View className="flex-row items-start">
                  <MapPin size={16} color="#2563eb" />
                  <Text className="ml-2 text-sm text-gray-800 flex-1">{member.address}</Text>
                </View>
              ) : null}
              {member.linkedin ? (
                <View className="flex-row items-center">
                  <Linkedin size={16} color="#2563eb" />
                  <Text className="ml-2 text-sm text-primary-700" numberOfLines={1}>
                    {member.linkedin}
                  </Text>
                </View>
              ) : null}
            </View>

            <View className="bg-white rounded-xl p-5 border border-gray-100 gap-2">
              <View className="flex-row items-center mb-1">
                <ShieldCheck size={16} color="#16a34a" />
                <Text className="ml-2 text-xs font-bold text-gray-500 uppercase tracking-widest">
                  My Permissions
                </Text>
              </View>
              {(user?.permissions?.length ? user.permissions : ["Dashboard"]).map((p) => (
                <View key={p} className="bg-primary-50 px-3 py-2 rounded-lg flex-row items-center">
                  <Text className="text-sm text-primary-700 font-semibold">{p}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <Modal visible={qrOpen} transparent animationType="fade" onRequestClose={() => setQrOpen(false)}>
        <Pressable
          onPress={() => setQrOpen(false)}
          className="flex-1 bg-black/60 items-center justify-center p-6"
        >
          <Pressable className="bg-white rounded-2xl p-6 w-full max-w-sm items-center">
            <Pressable onPress={() => setQrOpen(false)} className="self-end p-1">
              <X size={20} color="#6b7280" />
            </Pressable>
            <Text className="text-base font-bold text-gray-900">{member?.name}</Text>
            <Text className="text-xs text-gray-500 mb-4">My Profile QR Code</Text>
            <View className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              {(() => {
                const qrUrl = buildQrUrl(member);
                return qrUrl ? (
                  <Image
                    source={{ uri: qrUrl }}
                    style={{ width: 220, height: 220 }}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={{ width: 220, height: 220 }} className="items-center justify-center">
                    <Text className="text-gray-400 italic text-xs text-center">
                      QR not available — your profile slug is missing.
                    </Text>
                  </View>
                );
              })()}
            </View>
            {member?.slug ? (
              <Text className="text-[10px] text-gray-400 mt-2">
                Profile: {API_BASE_URL}/{member.slug}
              </Text>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
