import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  RefreshControl,
  Alert,
  Image,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  Plus,
  Edit,
  Trash2,
  QrCode,
  UserPlus,
  Users,
  Calendar,
  X,
} from "lucide-react-native";
import { useAuth } from "../../../src/auth/AuthContext";
import { isAdmin } from "../../../src/auth/permissions";
import { teamApi } from "../../../src/api/team";
import { API_BASE_URL } from "../../../src/api/client";
import { Header } from "../../../src/components/Header";
import { Loading } from "../../../src/components/Loading";
import { EmptyState } from "../../../src/components/EmptyState";
import { formatDDMMYYYY } from "../../../src/utils/dates";

const buildQrUrl = (member) => {
  if (member?.qrCode) return member.qrCode;
  if (!member?.slug) return null;
  const profileUrl = `${API_BASE_URL}/${member.slug}`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(profileUrl)}`;
};

export default function MembersList() {
  const { user } = useAuth();
  const admin = isAdmin(user);

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [qrMember, setQrMember] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const data = await teamApi.list("all");
      setMembers(data.data || []);
    } catch (e) {
      Alert.alert("Error", e?.response?.data?.message || "Failed to load members");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const handleDelete = (member) => {
    Alert.alert("Delete", `Delete ${member.name}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await teamApi.remove(member.id);
            setMembers((m) => m.filter((x) => x.id !== member.id));
          } catch (e) {
            Alert.alert("Failed", "Could not delete");
          }
        },
      },
    ]);
  };

  const handlePromote = (member) => {
    Alert.alert("Promote", `Promote ${member.name} to CSR?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Promote",
        onPress: async () => {
          try {
            await teamApi.addToCSR(member.id);
            Alert.alert("Done", "Member promoted to CSR. Welcome email sent.");
          } catch (e) {
            Alert.alert("Failed", e?.response?.data?.message || "Could not promote");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
        <Header title="Team Members" subtitle="Manage your team members" />
        <Loading />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <Header
        title="Team Members"
        subtitle="Manage your team members"
        right={
          admin ? (
            <Pressable
              onPress={() => router.push("/(tabs)/members/new")}
              className="bg-primary-600 px-3 py-2 rounded-lg flex-row items-center gap-1"
            >
              <Plus size={16} color="#fff" />
              <Text className="text-white text-xs font-semibold">New</Text>
            </Pressable>
          ) : null
        }
      />

      <FlatList
        data={members}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetch();
            }}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon={Users}
            title="No team members"
            subtitle={admin ? "Tap New to add your first member" : "No data available"}
          />
        }
        renderItem={({ item }) => (
          <View className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm flex-row items-center">
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                style={{ width: 48, height: 48, borderRadius: 24 }}
              />
            ) : (
              <View className="w-12 h-12 rounded-full bg-primary-100 items-center justify-center">
                <Text className="text-primary-700 font-bold text-sm">
                  {item.name?.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </Text>
              </View>
            )}

            <View className="flex-1 ml-3">
              <Text className="text-sm font-bold text-gray-900" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-xs text-gray-500" numberOfLines={1}>
                {item.designation}
              </Text>
              <View className="flex-row items-center gap-2 mt-1">
                <View className="flex-row items-center">
                  <Calendar size={10} color="#9ca3af" />
                  <Text className="text-[10px] text-gray-400 ml-0.5">
                    {formatDDMMYYYY(item.createdAt)}
                  </Text>
                </View>
                <View className={`px-1.5 py-0.5 rounded-full ${item.published ? "bg-green-100" : "bg-yellow-100"}`}>
                  <Text className={`text-[9px] font-bold ${item.published ? "text-green-800" : "text-yellow-800"}`}>
                    {item.published ? "Published" : "Draft"}
                  </Text>
                </View>
              </View>
            </View>

            <View className="flex-row items-center gap-1">
              <Pressable
                onPress={() => router.push(`/(tabs)/members/${item.id}`)}
                className="p-2"
              >
                <Edit size={16} color="#2563eb" />
              </Pressable>
              <Pressable onPress={() => setQrMember(item)} className="p-2">
                <QrCode size={16} color="#374151" />
              </Pressable>
              {admin ? (
                <>
                  <Pressable onPress={() => handlePromote(item)} className="p-2">
                    <UserPlus size={16} color="#4f46e5" />
                  </Pressable>
                  <Pressable onPress={() => handleDelete(item)} className="p-2">
                    <Trash2 size={16} color="#dc2626" />
                  </Pressable>
                </>
              ) : null}
            </View>
          </View>
        )}
      />

      <Modal visible={!!qrMember} transparent animationType="fade" onRequestClose={() => setQrMember(null)}>
        <Pressable
          onPress={() => setQrMember(null)}
          className="flex-1 bg-black/60 items-center justify-center p-6"
        >
          <Pressable className="bg-white rounded-2xl p-6 w-full max-w-sm items-center">
            <Pressable onPress={() => setQrMember(null)} className="self-end p-1">
              <X size={20} color="#6b7280" />
            </Pressable>
            <Text className="text-base font-bold text-gray-900">{qrMember?.name}</Text>
            <Text className="text-xs text-gray-500 mb-4">Profile QR Code</Text>
            <View className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              {(() => {
                const qrUrl = buildQrUrl(qrMember);
                return qrUrl ? (
                  <Image
                    source={{ uri: qrUrl }}
                    style={{ width: 200, height: 200 }}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={{ width: 200, height: 200 }} className="items-center justify-center">
                    <Text className="text-gray-400 italic text-xs text-center">
                      Slug missing — cannot generate QR.
                    </Text>
                  </View>
                );
              })()}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
