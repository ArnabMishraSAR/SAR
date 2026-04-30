import { useState } from "react";
import { View, Text, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Send } from "lucide-react-native";
import { Header } from "../../../src/components/Header";
import { Field } from "../../../src/components/Field";
import { Picker } from "../../../src/components/Picker";
import { Button } from "../../../src/components/Button";
import { inquiriesApi } from "../../../src/api/inquiries";

const PROJECT_TYPES = [
  { value: "Web Development", label: "Web Development" },
  { value: "Mobile Apps", label: "Mobile Apps" },
  { value: "Cloud Migration", label: "Cloud Migration" },
  { value: "DevOps", label: "DevOps" },
  { value: "UI/UX Design", label: "UI/UX Design" },
  { value: "Digital Marketing", label: "Digital Marketing" },
  { value: "IT Consulting", label: "IT Consulting" },
  { value: "Cybersecurity", label: "Cybersecurity" },
  { value: "Other", label: "Other" },
];

const BUDGETS = [
  { value: "Under $10,000", label: "Under $10,000" },
  { value: "$10,000 - $25,000", label: "$10,000 - $25,000" },
  { value: "$25,000 - $50,000", label: "$25,000 - $50,000" },
  { value: "$50,000 - $100,000", label: "$50,000 - $100,000" },
  { value: "$100,000+", label: "$100,000+" },
  { value: "Let's discuss", label: "Let's discuss" },
];

const TIMELINES = [
  { value: "ASAP", label: "ASAP" },
  { value: "1-3 months", label: "1-3 months" },
  { value: "3-6 months", label: "3-6 months" },
  { value: "6-12 months", label: "6-12 months" },
  { value: "12+ months", label: "12+ months" },
  { value: "Flexible", label: "Flexible" },
];

export default function NewInquiry() {
  const [data, setData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    projectType: "",
    budget: "",
    timeline: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));

  const submit = async () => {
    if (!data.name || !data.phone || !data.projectType || !data.message) {
      Alert.alert("Missing", "Please fill all required fields (*)");
      return;
    }
    setSubmitting(true);
    try {
      await inquiriesApi.create(data);
      Alert.alert("Success", "Inquiry created", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert("Failed", e?.response?.data?.message || "Could not create inquiry");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <Header title="New Inquiry" subtitle="Quick add inquiry" back />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
        <View className="bg-white rounded-xl p-4 gap-3 border border-gray-100">
          <Field label="Full Name" required value={data.name} onChangeText={(v) => set("name", v)} placeholder="John Doe" />
          <Field label="Company" value={data.company} onChangeText={(v) => set("company", v)} placeholder="XYZ Pvt. Ltd." />
          <Field label="Phone" required value={data.phone} onChangeText={(v) => set("phone", v)} placeholder="+91 96799 23126" keyboardType="phone-pad" />
          <Field label="Email" value={data.email} onChangeText={(v) => set("email", v)} placeholder="example@example.com" keyboardType="email-address" autoCapitalize="none" />
          <Picker label="Service Interested In *" value={data.projectType} onChange={(v) => set("projectType", v)} options={PROJECT_TYPES} />
          <Picker label="Budget Range" value={data.budget} onChange={(v) => set("budget", v)} options={BUDGETS} />
          <Picker label="Timeline" value={data.timeline} onChange={(v) => set("timeline", v)} options={TIMELINES} />
          <Field label="Message" required value={data.message} onChangeText={(v) => set("message", v)} multiline numberOfLines={4} placeholder="Project goals, requirements..." />
          <Button onPress={submit} loading={submitting} icon={Send}>
            Add to List
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
