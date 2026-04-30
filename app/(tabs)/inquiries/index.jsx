import { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  Mail,
  Phone,
  Calendar,
  Briefcase,
  Plus,
  MessageSquare,
  TrendingUp,
  HardHat,
  Check,
  Filter,
  X,
} from "lucide-react-native";
import { useAuth } from "../../../src/auth/AuthContext";
import { isAdmin } from "../../../src/auth/permissions";
import { inquiriesApi } from "../../../src/api/inquiries";
import { Header } from "../../../src/components/Header";
import { StatCard } from "../../../src/components/StatCard";
import { StatusPill } from "../../../src/components/StatusPill";
import { Loading } from "../../../src/components/Loading";
import { EmptyState } from "../../../src/components/EmptyState";
import { Field } from "../../../src/components/Field";
import { Picker } from "../../../src/components/Picker";
import { STATUS_OPTIONS } from "../../../src/utils/status";
import { formatDDMMYYYY, parseDDMMYYYY } from "../../../src/utils/dates";

export default function InquiriesList() {
  const { user } = useAuth();
  const admin = isAdmin(user);

  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const fetch = useCallback(async () => {
    try {
      const data = await inquiriesApi.list(statusFilter);
      setInquiries(data.inquiries || []);
    } catch (e) {
      Alert.alert("Error", e?.response?.data?.message || "Failed to load inquiries");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const filtered = useMemo(() => {
    return inquiries.filter((inq) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !(inq.name || "").toLowerCase().includes(q) &&
          !(inq.email || "").toLowerCase().includes(q)
        )
          return false;
      }
      const created = new Date(inq.createdAt);
      if (fromDate) {
        const start = parseDDMMYYYY(fromDate);
        if (start) {
          start.setHours(0, 0, 0, 0);
          if (created < start) return false;
        }
      }
      if (toDate) {
        const end = parseDDMMYYYY(toDate);
        if (end) {
          end.setHours(23, 59, 59, 999);
          if (created > end) return false;
        }
      }
      return true;
    });
  }, [inquiries, search, fromDate, toDate]);

  const counts = useMemo(
    () => ({
      total: inquiries.length,
      new: inquiries.filter((i) => i.status === "new").length,
      active: inquiries.filter((i) =>
        ["contacted", "qualified", "proposal-sent", "in-progress", "invoice-sent"].includes(i.status)
      ).length,
      won: inquiries.filter((i) => i.status === "won").length,
    }),
    [inquiries]
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
        <Header title="Inquiries" subtitle="Manage customer inquiries and leads" />
        <Loading />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <Header
        title="Inquiries"
        subtitle="Manage customer inquiries and leads"
        right={
          <View className="flex-row gap-2">
            {admin ? (
              <Pressable
                onPress={() => router.push("/(tabs)/inquiries/new")}
                className="bg-green-600 px-3 py-2 rounded-lg flex-row items-center gap-1"
              >
                <Plus size={16} color="#fff" />
                <Text className="text-white text-xs font-semibold">New</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => setShowFilters((s) => !s)}
              className="p-2 rounded-lg bg-gray-100"
            >
              <Filter size={18} color={showFilters ? "#2563eb" : "#374151"} />
            </Pressable>
          </View>
        }
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          <View className="gap-3 mb-2">
            <View className="flex-row flex-wrap gap-2">
              <StatCard label="Total" value={counts.total} icon={MessageSquare} bg="bg-blue-100" color="#2563eb" />
              <StatCard label="New" value={counts.new} icon={TrendingUp} bg="bg-sky-100" color="#0284c7" />
              <StatCard label="Active" value={counts.active} icon={HardHat} bg="bg-indigo-100" color="#4f46e5" />
              <StatCard label="Won" value={counts.won} icon={Check} bg="bg-green-100" color="#16a34a" />
            </View>

            <Picker
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_OPTIONS}
            />

            {showFilters ? (
              <View className="bg-white rounded-xl p-4 gap-3 border border-gray-100">
                <Field
                  label="Search"
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Name or email"
                  autoCapitalize="none"
                />
                <View className="flex-row gap-2">
                  <View className="flex-1">
                    <Field
                      label="From (DD-MM-YYYY)"
                      value={fromDate}
                      onChangeText={setFromDate}
                      placeholder="01-01-2025"
                      keyboardType="numbers-and-punctuation"
                    />
                  </View>
                  <View className="flex-1">
                    <Field
                      label="To (DD-MM-YYYY)"
                      value={toDate}
                      onChangeText={setToDate}
                      placeholder="31-12-2025"
                      keyboardType="numbers-and-punctuation"
                    />
                  </View>
                </View>
                <Pressable
                  onPress={() => {
                    setSearch("");
                    setFromDate("");
                    setToDate("");
                  }}
                  className="self-end px-3 py-1.5 bg-gray-100 rounded-md flex-row items-center gap-1"
                >
                  <X size={12} color="#374151" />
                  <Text className="text-xs text-gray-700 font-semibold">Clear</Text>
                </Pressable>
              </View>
            ) : null}

            <Text className="text-xs text-gray-500 italic">
              Found {inquiries.length} | Showing {filtered.length} filtered
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={TrendingUp}
            title="No inquiries found"
            subtitle="Try adjusting your filters or status"
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetch();
            }}
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/(tabs)/inquiries/${item.id}`)}
            className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm"
          >
            <View className="flex-row justify-between items-start mb-2">
              <Text className="text-base font-bold text-gray-900 flex-1 pr-2" numberOfLines={1}>
                {item.subject || "No Subject"}
              </Text>
              <StatusPill status={item.status} />
            </View>

            <View className="flex-row flex-wrap gap-x-4 gap-y-1 mb-2">
              <View className="flex-row items-center">
                <Mail size={12} color="#2563eb" />
                <Text className="text-xs text-gray-700 ml-1 font-semibold" numberOfLines={1}>
                  {item.name}
                </Text>
                <Text className="text-xs text-gray-500 ml-1" numberOfLines={1}>
                  ({item.email})
                </Text>
              </View>
              {item.phone ? (
                <View className="flex-row items-center">
                  <Phone size={12} color="#2563eb" />
                  <Text className="text-xs text-gray-600 ml-1">{item.phone}</Text>
                </View>
              ) : null}
              <View className="flex-row items-center">
                <Calendar size={12} color="#2563eb" />
                <Text className="text-xs text-gray-600 ml-1">
                  {formatDDMMYYYY(item.createdAt)}
                </Text>
              </View>
              {item.projectType ? (
                <View className="flex-row items-center">
                  <Briefcase size={12} color="#2563eb" />
                  <Text className="text-xs text-gray-600 ml-1">{item.projectType}</Text>
                </View>
              ) : null}
            </View>

            <Text className="text-xs text-gray-700 bg-gray-50 p-2 rounded-md" numberOfLines={2}>
              {item.message}
            </Text>

            {item.assignedCSR ? (
              <View className="mt-2 self-start bg-primary-50 px-2 py-0.5 rounded-full">
                <Text className="text-[10px] text-primary-700 font-semibold">
                  Assigned to: {item.assignedCSR.fullName}
                </Text>
              </View>
            ) : null}
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}
