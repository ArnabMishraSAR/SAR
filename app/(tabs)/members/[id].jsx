import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Header } from "../../../src/components/Header";
import { MemberForm } from "../../../src/components/MemberForm";
import { Loading } from "../../../src/components/Loading";
import { teamApi } from "../../../src/api/team";
import { useAuth } from "../../../src/auth/AuthContext";
import { isAdmin } from "../../../src/auth/permissions";

export default function EditMember() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await teamApi.getById(id);
        setMember(data.data || data);
      } catch (e) {
        Alert.alert("Error", "Failed to load member");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      await teamApi.update(id, data);
      Alert.alert("Success", "Member updated", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert("Failed", e?.response?.data?.message || "Could not update");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
        <Header title="Edit Member" back />
        <Loading />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={["top"]}>
      <Header title="Edit Member" subtitle={member?.name} back />
      <MemberForm
        initial={member}
        onSubmit={handleSubmit}
        submitting={submitting}
        allowAdmin={isAdmin(user)}
      />
    </SafeAreaView>
  );
}
