import { useState } from "react";
import { Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Header } from "../../../src/components/Header";
import { MemberForm } from "../../../src/components/MemberForm";
import { teamApi } from "../../../src/api/team";
import { useAuth } from "../../../src/auth/AuthContext";
import { isAdmin } from "../../../src/auth/permissions";

export default function NewMember() {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      await teamApi.create(data);
      Alert.alert("Success", "Member created", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert("Failed", e?.response?.data?.message || "Could not create member");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <Header title="New Team Member" subtitle="Add a new team member" back />
      <MemberForm onSubmit={handleSubmit} submitting={submitting} allowAdmin={isAdmin(user)} />
    </SafeAreaView>
  );
}
