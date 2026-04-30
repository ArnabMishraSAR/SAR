import { useEffect } from "react";
import { Tabs, Redirect, router } from "expo-router";
import { LayoutDashboard, MessageSquare, Users, User } from "lucide-react-native";
import { View, ActivityIndicator } from "react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { hasPermission, isMember } from "../../src/auth/permissions";

export default function TabsLayout() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user?.mustChangePassword) {
      router.replace("/change-password");
    }
  }, [user, loading]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!user) return <Redirect href="/login" />;

  const showInquiries = hasPermission(user, "Inquiries");
  const showMembers = hasPermission(user, "Team");
  const showProfile = isMember(user);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "#6b7280",
        tabBarStyle: { borderTopWidth: 1, borderTopColor: "#e5e7eb" },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="inquiries"
        options={{
          title: "Inquiries",
          tabBarIcon: ({ color, size }) => <MessageSquare size={size} color={color} />,
          href: showInquiries ? "/(tabs)/inquiries" : null,
        }}
      />
      <Tabs.Screen
        name="members"
        options={{
          title: "Members",
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
          href: showMembers ? "/(tabs)/members" : null,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
          href: showProfile ? "/(tabs)/profile" : null,
        }}
      />
    </Tabs>
  );
}
