import { View, Text } from "react-native";

export const EmptyState = ({ icon: Icon, title, subtitle }) => (
  <View className="items-center justify-center py-16 px-6">
    {Icon ? <Icon size={40} color="#d1d5db" /> : null}
    <Text className="mt-3 text-lg font-medium text-gray-500 text-center">{title}</Text>
    {subtitle ? (
      <Text className="text-sm text-gray-400 text-center mt-1">{subtitle}</Text>
    ) : null}
  </View>
);
