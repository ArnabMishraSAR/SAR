import { ActivityIndicator, View } from "react-native";

export const Loading = ({ size = "large" }) => (
  <View className="flex-1 items-center justify-center py-16">
    <ActivityIndicator size={size} color="#2563eb" />
  </View>
);
