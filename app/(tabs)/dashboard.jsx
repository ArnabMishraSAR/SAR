import { useEffect, useState, useCallback } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  FileText,
  Briefcase,
  MessageSquare,
  TrendingUp,
  Users,
  HardHat,
  Check,
  LogOut,
  KeyRound,
  User,
  ChevronRight,
  Bell,
} from "lucide-react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { isAdmin, isCSR, isMember, hasPermission } from "../../src/auth/permissions";
import { inquiriesApi } from "../../src/api/inquiries";
import { teamApi } from "../../src/api/team";
import { authApi } from "../../src/api/auth";
import { Header } from "../../src/components/Header";
import { StatCard } from "../../src/components/StatCard";

export default function Dashboard() {
  const { user, logout, tryRegisterPush } = useAuth();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sendingTestPush, setSendingTestPush] = useState(false);
  const [registering, setRegistering] = useState(false);

  const handleRegister = async () => {
    setRegistering(true);
    try {
      const res = await tryRegisterPush();
      if (res.ok) {
        Alert.alert(
          "Device registered",
          `Token (long-press OK to copy):\n\n${res.token}`,
          [
            { text: "Copy token", onPress: () => res.token && require("react-native").Clipboard?.setString?.(res.token) },
            { text: "OK" },
          ]
        );
      } else {
        Alert.alert(
          `Registration failed: ${res.reason}`,
          res.detail || "Unknown error. Check server logs."
        );
      }
    } finally {
      setRegistering(false);
    }
  };

  const handleTestPush = async () => {
    setSendingTestPush(true);
    try {
      // First make sure the device is registered. If a previous attempt
      // failed silently, this surfaces the precise reason instead of "No devices".
      const reg = await tryRegisterPush();
      if (!reg.ok) {
        Alert.alert(
          `Registration failed: ${reg.reason}`,
          reg.detail || "Could not register this device with the backend."
        );
        return;
      }

      const res = await authApi.sendTestPush();
      if (res?.sent === 0) {
        Alert.alert(
          "No devices",
          "Token was registered but the server still reports zero devices. The push_tokens table may not exist on production — run the CREATE TABLE SQL."
        );
      } else {
        Alert.alert(
          "Sent",
          `Dispatched to ${res?.sent || 0} device(s). The notification should arrive in 1-3 seconds.${
            res?.errors?.length ? `\n\nErrors: ${JSON.stringify(res.errors)}` : ""
          }`
        );
      }
    } catch (e) {
      Alert.alert("Failed", e?.response?.data?.message || e?.message || "Could not send test push");
    } finally {
      setSendingTestPush(false);
    }
  };

  const fetchStats = useCallback(async () => {
    try {
      if (isAdmin(user)) {
        const [inq, team] = await Promise.all([
          inquiriesApi.list("all"),
          teamApi.list("all"),
        ]);
        const inquiries = inq.inquiries || [];
        setStats({
          inquiries: inq.pagination?.total || inquiries.length,
          newInquiries: inquiries.filter((i) => i.status === "new").length,
          teamMembers: team.data?.length || 0,
          won: inquiries.filter((i) => i.status === "won").length,
          inProgress: inquiries.filter((i) =>
            ["contacted", "qualified", "proposal-sent", "in-progress", "invoice-sent"].includes(i.status)
          ).length,
        });
      } else if (isCSR(user)) {
        const inq = await inquiriesApi.list("all");
        const inquiries = inq.inquiries || [];
        setStats({
          total: inquiries.length,
          new: inquiries.filter((i) => i.status === "new").length,
          inProgress: inquiries.filter((i) => i.status === "in-progress").length,
          resolved: inquiries.filter((i) => i.status === "won").length,
        });
      } else {
        setStats({});
      }
    } catch (e) {
      console.warn("Stats fetch failed", e?.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) fetchStats();
  }, [user, fetchStats]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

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

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <Header
        title={isAdmin(user) ? "Dashboard" : isCSR(user) ? "CSR Dashboard" : "Dashboard"}
        subtitle={`Welcome, ${user?.email || ""}`}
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
        contentContainerStyle={{ padding: 16, gap: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {isAdmin(user) ? (
          <>
            <View className="flex-row flex-wrap gap-3">
              <StatCard label="Total Inquiries" value={stats.inquiries || 0} icon={MessageSquare} bg="bg-purple-100" color="#9333ea" />
              <StatCard label="New Inquiries" value={stats.newInquiries || 0} icon={TrendingUp} bg="bg-red-100" color="#dc2626" />
              <StatCard label="In Progress" value={stats.inProgress || 0} icon={HardHat} bg="bg-yellow-100" color="#ca8a04" />
              <StatCard label="Won" value={stats.won || 0} icon={Check} bg="bg-green-100" color="#16a34a" />
              <StatCard label="Team Members" value={stats.teamMembers || 0} icon={Users} bg="bg-indigo-100" color="#4f46e5" />
            </View>

            <View className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <Text className="text-base font-bold text-gray-900 mb-3">Quick Actions</Text>
              <View className="gap-2">
                <Pressable
                  onPress={() => router.push("/(tabs)/inquiries")}
                  className="bg-purple-600 active:bg-purple-700 rounded-lg py-3 items-center"
                >
                  <Text className="text-white font-semibold">View Inquiries</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push("/(tabs)/members")}
                  className="bg-indigo-600 active:bg-indigo-700 rounded-lg py-3 items-center"
                >
                  <Text className="text-white font-semibold">Manage Team</Text>
                </Pressable>
              </View>
            </View>
          </>
        ) : isCSR(user) ? (
          <>
            <View className="flex-row flex-wrap gap-3">
              <StatCard label="Total Assigned" value={stats.total || 0} icon={MessageSquare} bg="bg-blue-100" color="#2563eb" />
              <StatCard label="New Leads" value={stats.new || 0} icon={TrendingUp} bg="bg-red-100" color="#dc2626" />
              <StatCard label="In Progress" value={stats.inProgress || 0} icon={HardHat} bg="bg-orange-100" color="#ea580c" />
              <StatCard label="Won" value={stats.resolved || 0} icon={Users} bg="bg-green-100" color="#16a34a" />
            </View>

            <View className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <Text className="text-base font-bold text-gray-900 mb-3">Quick Actions</Text>
              <Pressable
                onPress={() => router.push("/(tabs)/inquiries")}
                className="bg-primary-600 active:bg-primary-700 rounded-lg py-3 items-center"
              >
                <Text className="text-white font-semibold">View My Inquiries</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <View className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <Text className="text-base font-bold text-gray-900 mb-2">Welcome</Text>
              <Text className="text-sm text-gray-600">
                Tap a card below to jump to a section, or use the tabs at the bottom.
              </Text>
            </View>

            <View className="gap-3">
              {isMember(user) ? (
                <Pressable
                  onPress={() => router.push("/(tabs)/profile")}
                  className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex-row items-center"
                >
                  <View className="bg-primary-100 p-3 rounded-lg mr-3">
                    <User size={20} color="#2563eb" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-bold text-gray-900">My Profile</Text>
                    <Text className="text-xs text-gray-500 mt-0.5">View your details, QR code, and permissions</Text>
                  </View>
                  <ChevronRight size={18} color="#9ca3af" />
                </Pressable>
              ) : null}

              {hasPermission(user, "Inquiries") ? (
                <Pressable
                  onPress={() => router.push("/(tabs)/inquiries")}
                  className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex-row items-center"
                >
                  <View className="bg-purple-100 p-3 rounded-lg mr-3">
                    <MessageSquare size={20} color="#9333ea" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-bold text-gray-900">Inquiries</Text>
                    <Text className="text-xs text-gray-500 mt-0.5">Manage customer inquiries and leads</Text>
                  </View>
                  <ChevronRight size={18} color="#9ca3af" />
                </Pressable>
              ) : null}

              {hasPermission(user, "Team") ? (
                <Pressable
                  onPress={() => router.push("/(tabs)/members")}
                  className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex-row items-center"
                >
                  <View className="bg-indigo-100 p-3 rounded-lg mr-3">
                    <Users size={20} color="#4f46e5" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-bold text-gray-900">Team Members</Text>
                    <Text className="text-xs text-gray-500 mt-0.5">View and manage team members</Text>
                  </View>
                  <ChevronRight size={18} color="#9ca3af" />
                </Pressable>
              ) : null}
            </View>
          </>
        )}

        <View className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <View className="flex-row items-center mb-2">
            <Bell size={16} color="#2563eb" />
            <Text className="ml-2 text-base font-bold text-gray-900">Push Notifications</Text>
          </View>
          <Text className="text-xs text-gray-500 mb-3">
            Tap "Register" first to grant notification permission and save this device's token. Then tap "Send Test" — your phone should receive a push within seconds.
          </Text>
          <View className="gap-2">
            <Pressable
              onPress={handleRegister}
              disabled={registering}
              className={`rounded-lg py-3 items-center ${
                registering ? "bg-gray-300" : "bg-indigo-600 active:bg-indigo-700"
              }`}
            >
              <Text className="text-white font-semibold">
                {registering ? "Registering..." : "Register This Device"}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleTestPush}
              disabled={sendingTestPush}
              className={`rounded-lg py-3 items-center ${
                sendingTestPush ? "bg-gray-300" : "bg-primary-600 active:bg-primary-700"
              }`}
            >
              <Text className="text-white font-semibold">
                {sendingTestPush ? "Sending..." : "Send Test Notification"}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
