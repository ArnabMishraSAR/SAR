import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Modal,
  Pressable,
  Alert,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import {
  Mail,
  Phone,
  Calendar,
  Briefcase,
  DollarSign,
  History,
  Plus,
  X,
  Trash2,
  UserPlus,
  TrendingUp,
  MessageSquare,
  User,
  Check,
  Send,
} from "lucide-react-native";
import { useAuth } from "../../../src/auth/AuthContext";
import { isAdmin } from "../../../src/auth/permissions";
import { inquiriesApi } from "../../../src/api/inquiries";
import { csrApi } from "../../../src/api/csr";
import { Header } from "../../../src/components/Header";
import { StatusPill } from "../../../src/components/StatusPill";
import { Loading } from "../../../src/components/Loading";
import { Picker } from "../../../src/components/Picker";
import { Button } from "../../../src/components/Button";
import { STATUS_OPTIONS } from "../../../src/utils/status";
import { formatDDMMYYYY, formatDetailedDate } from "../../../src/utils/dates";

const NARRATION_TYPES = [
  { value: "Call notes", label: "Call notes" },
  { value: "Meeting summary", label: "Meeting summary" },
  { value: "Client feedback", label: "Client feedback" },
  { value: "Next action", label: "Next action" },
];

export default function InquiryDetail() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const admin = isAdmin(user);

  const [inquiry, setInquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [csrMembers, setCsrMembers] = useState([]);

  const [narrationOpen, setNarrationOpen] = useState(false);
  const [addNarration, setAddNarration] = useState(false);
  const [narrationType, setNarrationType] = useState("Call notes");
  const [narrationText, setNarrationText] = useState("");
  const [savingNarration, setSavingNarration] = useState(false);

  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteCurrency, setQuoteCurrency] = useState("USD");
  const [savingQuote, setSavingQuote] = useState(false);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignCsr, setAssignCsr] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const list = await inquiriesApi.list("all");
      const found = (list.inquiries || []).find((i) => String(i.id) === String(id));
      setInquiry(found || null);
      if (admin) {
        const csr = await csrApi.list("true");
        setCsrMembers(csr.data || []);
      }
    } catch (e) {
      Alert.alert("Error", "Failed to load inquiry");
    } finally {
      setLoading(false);
    }
  }, [id, admin]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateInquiry = async (payload) => {
    const updated = await inquiriesApi.update(inquiry.id, payload);
    setInquiry(updated);
  };

  const changeStatus = async (status) => {
    if (status === inquiry.status) return;
    const newEntry = {
      type: "Status Update",
      text: `Status updated to: ${status.replace("-", " ").toUpperCase()}`,
      date: new Date().toISOString(),
      author: "System",
    };
    try {
      await updateInquiry({
        status,
        narration: [...(inquiry.narration || []), newEntry],
      });
    } catch (e) {
      Alert.alert("Failed", "Status update failed");
    }
  };

  const handleDelete = () => {
    Alert.alert("Delete", "Are you sure you want to delete this inquiry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await inquiriesApi.remove(inquiry.id);
            router.back();
          } catch (e) {
            Alert.alert("Failed", "Could not delete");
          }
        },
      },
    ]);
  };

  const saveNarration = async () => {
    if (!narrationText.trim()) return;
    setSavingNarration(true);
    try {
      const entry = {
        type: narrationType,
        text: narrationText,
        date: new Date().toISOString(),
        author: user?.fullName || user?.email || "CSR",
      };
      await updateInquiry({
        narration: [...(inquiry.narration || []), entry],
      });
      setNarrationText("");
      setAddNarration(false);
    } catch (e) {
      Alert.alert("Failed", "Could not save narration");
    } finally {
      setSavingNarration(false);
    }
  };

  const saveQuote = async () => {
    const price = parseFloat(quoteAmount);
    if (!price || price <= 0) {
      Alert.alert("Invalid", "Enter a valid amount");
      return;
    }
    setSavingQuote(true);
    try {
      const newQuote = {
        items: [{ name: "Project Estimate", description: "Consolidated project quotation", price }],
        total: price,
        currency: quoteCurrency,
        createdAt: new Date().toISOString(),
        id: Date.now(),
      };
      const entry = {
        type: "Quote",
        text: `Estimate Recorded: ${price} ${quoteCurrency}`,
        date: new Date().toISOString(),
        author: user?.fullName || user?.email || "CSR",
      };
      await updateInquiry({
        quotes: [...(inquiry.quotes || []), newQuote],
        narration: [...(inquiry.narration || []), entry],
      });
      setQuoteAmount("");
      setQuoteOpen(false);
    } catch (e) {
      Alert.alert("Failed", "Could not save quote");
    } finally {
      setSavingQuote(false);
    }
  };

  const handleAssign = async () => {
    if (!assignCsr) return;
    const csr = csrMembers.find((c) => String(c.id) === String(assignCsr));
    if (!csr) return;
    const entry = {
      type: "Assignment",
      text: `Task assigned to: ${csr.fullName} (CSR)`,
      date: new Date().toISOString(),
      author: "System",
    };
    try {
      await updateInquiry({
        assignedTo: parseInt(assignCsr, 10),
        narration: [...(inquiry.narration || []), entry],
      });
      setAssignOpen(false);
      setAssignCsr("");
    } catch (e) {
      Alert.alert("Failed", "Could not assign");
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
        <Header title="Inquiry" back />
        <Loading />
      </SafeAreaView>
    );
  }

  if (!inquiry) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
        <Header title="Inquiry" back />
        <View className="flex-1 items-center justify-center">
          <Text className="text-gray-500">Inquiry not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <Header
        title={inquiry.subject || "Inquiry"}
        subtitle={inquiry.name}
        back
        right={
          admin ? (
            <Pressable onPress={handleDelete} className="p-2 rounded-lg bg-red-50">
              <Trash2 size={18} color="#dc2626" />
            </Pressable>
          ) : null
        }
      />

      <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
        <View className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-bold text-gray-900 flex-1 pr-2">
              {inquiry.subject || "No Subject"}
            </Text>
            <StatusPill status={inquiry.status} />
          </View>

          <View className="gap-1.5">
            <View className="flex-row items-center">
              <Mail size={14} color="#2563eb" />
              <Text className="text-sm text-gray-700 ml-2 font-semibold">{inquiry.name}</Text>
              <Text className="text-sm text-gray-500 ml-1">({inquiry.email})</Text>
            </View>
            {inquiry.phone ? (
              <View className="flex-row items-center">
                <Phone size={14} color="#2563eb" />
                <Text className="text-sm text-gray-700 ml-2">{inquiry.phone}</Text>
              </View>
            ) : null}
            <View className="flex-row items-center">
              <Calendar size={14} color="#2563eb" />
              <Text className="text-sm text-gray-700 ml-2">
                {formatDDMMYYYY(inquiry.createdAt)}
              </Text>
            </View>
            {inquiry.projectType ? (
              <View className="flex-row items-center">
                <Briefcase size={14} color="#2563eb" />
                <Text className="text-sm text-gray-700 ml-2">{inquiry.projectType}</Text>
              </View>
            ) : null}
            {inquiry.budget ? (
              <Text className="text-sm text-gray-700">Budget: {inquiry.budget}</Text>
            ) : null}
            {inquiry.timeline ? (
              <Text className="text-sm text-gray-700">Timeline: {inquiry.timeline}</Text>
            ) : null}
            {inquiry.company ? (
              <Text className="text-sm text-gray-700">Company: {inquiry.company}</Text>
            ) : null}
          </View>

          {inquiry.assignedCSR ? (
            <View className="flex-row items-center bg-primary-50 px-3 py-1.5 rounded-full self-start">
              <User size={14} color="#1d4ed8" />
              <Text className="text-xs text-primary-700 font-semibold ml-1">
                Assigned: {inquiry.assignedCSR.fullName}
              </Text>
            </View>
          ) : null}

          <View className="bg-gray-50 p-3 rounded-lg">
            <Text className="text-sm text-gray-700">{inquiry.message}</Text>
          </View>
        </View>

        <View className="bg-white rounded-xl p-4 border border-gray-100 gap-3">
          <Text className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            Status
          </Text>
          <Picker
            value={inquiry.status}
            onChange={changeStatus}
            options={STATUS_OPTIONS.filter((o) => o.value !== "all")}
          />
        </View>

        <View className="flex-row flex-wrap gap-2">
          <Pressable
            onPress={() => {
              setAddNarration(false);
              setNarrationOpen(true);
            }}
            className="flex-1 min-w-[45%] bg-indigo-50 border border-indigo-200 rounded-lg py-3 flex-row items-center justify-center gap-2"
          >
            <History size={14} color="#4338ca" />
            <Text className="text-xs font-bold text-indigo-700 uppercase">View Narration</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setAddNarration(true);
              setNarrationOpen(true);
            }}
            className="flex-1 min-w-[45%] bg-blue-50 border border-blue-200 rounded-lg py-3 flex-row items-center justify-center gap-2"
          >
            <Plus size={14} color="#1d4ed8" />
            <Text className="text-xs font-bold text-blue-700 uppercase">Add Narration</Text>
          </Pressable>
          <Pressable
            onPress={() => setQuoteOpen(true)}
            className="flex-1 min-w-[45%] bg-green-50 border border-green-200 rounded-lg py-3 flex-row items-center justify-center gap-2"
          >
            <DollarSign size={14} color="#15803d" />
            <Text className="text-xs font-bold text-green-700 uppercase">Create Quote</Text>
          </Pressable>
          {admin ? (
            <Pressable
              onPress={() => {
                setAssignCsr(inquiry.assignedTo ? String(inquiry.assignedTo) : "");
                setAssignOpen(true);
              }}
              className="flex-1 min-w-[45%] bg-gray-100 border border-gray-200 rounded-lg py-3 flex-row items-center justify-center gap-2"
            >
              <UserPlus size={14} color="#374151" />
              <Text className="text-xs font-bold text-gray-700 uppercase">Assign CSR</Text>
            </Pressable>
          ) : null}
        </View>

        {inquiry.quotes?.length ? (
          <View className="bg-white rounded-xl p-4 border border-gray-100 gap-2">
            <Text className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">
              Quotes
            </Text>
            {inquiry.quotes.map((q, i) => (
              <View key={i} className="flex-row justify-between items-center bg-gray-50 p-3 rounded-lg">
                <Text className="text-xs text-gray-500">{formatDDMMYYYY(q.createdAt)}</Text>
                <Text className="text-base font-bold text-gray-900">
                  {q.currency === "INR" ? "₹" : "$"}
                  {q.total}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {/* Narration Modal */}
      <Modal visible={narrationOpen} transparent animationType="slide" onRequestClose={() => setNarrationOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          className="flex-1 bg-black/50 justify-end"
        >
          <View className="bg-white rounded-t-2xl max-h-[85%]">
            <View className="px-5 py-4 border-b border-gray-100 flex-row items-center justify-between">
              <View className="flex-row items-center">
                {addNarration ? (
                  <>
                    <Plus size={20} color="#2563eb" />
                    <Text className="ml-2 text-base font-bold text-gray-900 uppercase">Add Narration</Text>
                  </>
                ) : (
                  <>
                    <History size={20} color="#2563eb" />
                    <Text className="ml-2 text-base font-bold text-gray-900 uppercase">Timeline</Text>
                  </>
                )}
              </View>
              <Pressable onPress={() => setNarrationOpen(false)} className="bg-gray-100 p-1.5 rounded-full">
                <X size={16} color="#6b7280" />
              </Pressable>
            </View>

            {addNarration ? (
              <View className="p-5 gap-3">
                <Picker
                  label="Type"
                  value={narrationType}
                  onChange={setNarrationType}
                  options={NARRATION_TYPES}
                />
                <View>
                  <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Note</Text>
                  <TextInput
                    value={narrationText}
                    onChangeText={setNarrationText}
                    placeholder="Write details of phone calls, meetings or feedback..."
                    placeholderTextColor="#9ca3af"
                    multiline
                    numberOfLines={5}
                    style={{ textAlignVertical: "top", minHeight: 120 }}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900"
                  />
                </View>
                <Button onPress={saveNarration} loading={savingNarration} icon={Send}>
                  Save Entry
                </Button>
              </View>
            ) : (
              <ScrollView className="px-5 py-4" style={{ maxHeight: 500 }}>
                {!inquiry.narration?.length ? (
                  <View className="items-center py-10">
                    <MessageSquare size={32} color="#d1d5db" />
                    <Text className="text-sm text-gray-400 mt-2 font-bold uppercase">
                      No history documented yet
                    </Text>
                  </View>
                ) : (
                  [...inquiry.narration]
                    .sort((a, b) => new Date(a.date) - new Date(b.date))
                    .map((note, idx) => {
                      const isSystem = note.author === "System";
                      const color =
                        note.type === "Status Update"
                          ? "#ca8a04"
                          : note.type === "Assignment"
                          ? "#4f46e5"
                          : note.type === "Quote"
                          ? "#16a34a"
                          : "#2563eb";
                      const Icon =
                        note.type === "Status Update"
                          ? TrendingUp
                          : note.type === "Assignment"
                          ? UserPlus
                          : note.type === "Quote"
                          ? DollarSign
                          : MessageSquare;
                      return (
                        <View key={idx} className="flex-row mb-3 gap-3">
                          <View
                            style={{ borderColor: color }}
                            className="w-9 h-9 rounded-full bg-white border-2 items-center justify-center"
                          >
                            <Icon size={14} color={color} />
                          </View>
                          <View className={`flex-1 p-3 rounded-xl border ${isSystem || note.type === "Quote" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-100"}`}>
                            <Text className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                              {formatDetailedDate(note.date)}
                            </Text>
                            {!["Status Update", "Assignment"].includes(note.type) && (
                              <Text className="text-[9px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded uppercase self-start mb-1">
                                {note.author} - {note.type}
                              </Text>
                            )}
                            <Text className={`text-sm ${isSystem ? "font-bold text-gray-800" : "text-gray-700"}`}>
                              {note.text}
                            </Text>
                          </View>
                        </View>
                      );
                    })
                )}
              </ScrollView>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Quote Modal */}
      <Modal visible={quoteOpen} transparent animationType="slide" onRequestClose={() => setQuoteOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          className="flex-1 bg-black/50 justify-end"
        >
          <View className="bg-white rounded-t-2xl">
            <View className="px-5 py-4 border-b border-gray-100 flex-row items-center justify-between">
              <View className="flex-row items-center">
                <DollarSign size={20} color="#16a34a" />
                <Text className="ml-2 text-base font-bold text-gray-900 uppercase">Professional Quote</Text>
              </View>
              <Pressable onPress={() => setQuoteOpen(false)} className="bg-gray-100 p-1.5 rounded-full">
                <X size={16} color="#6b7280" />
              </Pressable>
            </View>
            <View className="p-5 gap-4">
              <View className="flex-row gap-3 items-end">
                <View className="flex-1">
                  <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">
                    Estimate Amount
                  </Text>
                  <TextInput
                    value={quoteAmount}
                    onChangeText={setQuoteAmount}
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    placeholderTextColor="#9ca3af"
                    className="bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-4 text-2xl font-black text-gray-900"
                  />
                </View>
                <View style={{ width: 100 }}>
                  <Picker
                    label="Currency"
                    value={quoteCurrency}
                    onChange={setQuoteCurrency}
                    options={[
                      { value: "USD", label: "USD ($)" },
                      { value: "INR", label: "INR (₹)" },
                    ]}
                  />
                </View>
              </View>
              <Button onPress={saveQuote} loading={savingQuote} icon={Check} variant="primary">
                Save Estimate
              </Button>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Assign Modal */}
      {admin ? (
        <Modal visible={assignOpen} transparent animationType="slide" onRequestClose={() => setAssignOpen(false)}>
          <View className="flex-1 bg-black/50 justify-end">
            <View className="bg-white rounded-t-2xl">
              <View className="px-5 py-4 border-b border-gray-100 flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <UserPlus size={20} color="#2563eb" />
                  <Text className="ml-2 text-base font-bold text-gray-900 uppercase">Assign to CSR</Text>
                </View>
                <Pressable onPress={() => setAssignOpen(false)} className="bg-gray-100 p-1.5 rounded-full">
                  <X size={16} color="#6b7280" />
                </Pressable>
              </View>
              <View className="p-5 gap-4">
                <Picker
                  label="Choose CSR Member"
                  value={assignCsr}
                  onChange={setAssignCsr}
                  options={[
                    { value: "", label: "-- Select Member --" },
                    ...csrMembers.map((c) => ({
                      value: String(c.id),
                      label: `${c.fullName} (${c.designation || "CSR"})`,
                    })),
                  ]}
                />
                <Button onPress={handleAssign} disabled={!assignCsr}>
                  Confirm Assignment
                </Button>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </SafeAreaView>
  );
}
