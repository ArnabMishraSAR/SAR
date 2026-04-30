import { useState } from "react";
import { View, Text, ScrollView, Image, Pressable, Alert, Switch } from "react-native";
import { Camera, Save } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { Field } from "./Field";
import { Button } from "./Button";
import { teamApi } from "../api/team";

const ALL_PERMISSIONS = [
  "Dashboard",
  "Blogs",
  "Case Studies",
  "Team",
  "Inquiries",
  "User Location",
  "Manage CSR",
];

const generateSlug = (name) =>
  (name || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, "-")
    .replace(/(^-|-$)/g, "");

export const MemberForm = ({ initial, onSubmit, submitting, allowAdmin = true }) => {
  const [data, setData] = useState({
    empId: "",
    name: "",
    email: "",
    mobile: "",
    address: "",
    designation: "",
    linkedin: "",
    image: "",
    slug: "",
    published: true,
    sortOrder: 0,
    permissions: ["Dashboard"],
    ...(initial || {}),
  });
  const [uploading, setUploading] = useState(false);

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));

  const handleNameChange = (v) => {
    setData((d) => ({ ...d, name: v, slug: d.slug || generateSlug(v) }));
  };

  const togglePermission = (p) => {
    setData((d) => {
      const has = d.permissions?.includes(p);
      return {
        ...d,
        permissions: has
          ? d.permissions.filter((x) => x !== p)
          : [...(d.permissions || []), p],
      };
    });
  };

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission", "Photo library access is required");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (res.canceled) return;
    const asset = res.assets[0];
    setUploading(true);
    try {
      const out = await teamApi.uploadImage(asset.uri, asset.fileName || "photo.jpg");
      const url = out.url || out.secure_url || out.imageUrl;
      if (url) set("image", url);
      else Alert.alert("Failed", "Upload returned no URL");
    } catch (e) {
      Alert.alert("Failed", e?.response?.data?.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = () => {
    if (!data.name || !data.email || !data.designation) {
      Alert.alert("Missing", "Name, email, and designation are required");
      return;
    }
    onSubmit({ ...data, slug: data.slug || generateSlug(data.name) });
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
      <View className="bg-white rounded-xl p-4 border border-gray-100 items-center gap-3">
        {data.image ? (
          <Image source={{ uri: data.image }} style={{ width: 100, height: 100, borderRadius: 50 }} />
        ) : (
          <View className="w-24 h-24 rounded-full bg-gray-100 items-center justify-center">
            <Camera size={28} color="#9ca3af" />
          </View>
        )}
        <Pressable
          onPress={pickImage}
          disabled={uploading}
          className="bg-primary-600 px-4 py-2 rounded-lg flex-row items-center gap-2 active:bg-primary-700"
        >
          <Camera size={14} color="#fff" />
          <Text className="text-white text-xs font-semibold">
            {uploading ? "Uploading..." : data.image ? "Change Photo" : "Upload Photo"}
          </Text>
        </Pressable>
      </View>

      <View className="bg-white rounded-xl p-4 border border-gray-100 gap-3">
        <Text className="text-base font-bold text-gray-900 mb-1">Profile</Text>
        <Field label="Employee ID" value={data.empId} onChangeText={(v) => set("empId", v)} />
        <Field label="Full Name *" value={data.name} onChangeText={handleNameChange} />
        <Field label="Designation *" value={data.designation} onChangeText={(v) => set("designation", v)} />
        <Field
          label="Email *"
          value={data.email}
          onChangeText={(v) => set("email", v)}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Field label="Mobile" value={data.mobile} onChangeText={(v) => set("mobile", v)} keyboardType="phone-pad" />
        <Field label="LinkedIn URL" value={data.linkedin} onChangeText={(v) => set("linkedin", v)} autoCapitalize="none" />
        <Field label="Address" value={data.address} onChangeText={(v) => set("address", v)} multiline numberOfLines={3} />
        <Field label="Slug" value={data.slug} onChangeText={(v) => set("slug", v)} autoCapitalize="none" />

        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-gray-700">Publish immediately</Text>
          <Switch
            value={data.published}
            onValueChange={(v) => set("published", v)}
            trackColor={{ true: "#2563eb" }}
          />
        </View>
      </View>

      {allowAdmin ? (
        <View className="bg-white rounded-xl p-4 border border-gray-100 gap-2">
          <Text className="text-base font-bold text-gray-900">Account Permissions</Text>
          <Text className="text-xs text-gray-500 mb-2">
            Pages this member can access in addition to their own profile
          </Text>
          {ALL_PERMISSIONS.map((p) => {
            const active = data.permissions?.includes(p);
            return (
              <Pressable
                key={p}
                onPress={() => togglePermission(p)}
                className={`flex-row items-center justify-between px-3 py-3 rounded-lg border ${
                  active ? "bg-primary-50 border-primary-200" : "bg-gray-50 border-gray-100"
                }`}
              >
                <Text className={`text-sm ${active ? "text-primary-700 font-bold" : "text-gray-700"}`}>
                  {p}
                </Text>
                <View
                  className={`w-5 h-5 rounded ${
                    active ? "bg-primary-600" : "bg-white border border-gray-300"
                  } items-center justify-center`}
                >
                  {active ? <Text className="text-white text-xs font-bold">✓</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <Button onPress={handleSubmit} loading={submitting} icon={Save}>
        {initial?.id ? "Update Member" : "Create Member"}
      </Button>
    </ScrollView>
  );
};
