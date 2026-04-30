import { View, Text } from "react-native";

export const StatCard = ({ label, value, icon: Icon, color = "#2563eb", bg = "bg-blue-100" }) => (
  <View className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex-row items-center min-w-[45%]">
    <View className={`${bg} p-3 rounded-lg mr-3`}>
      {Icon ? <Icon size={20} color={color} /> : null}
    </View>
    <View className="flex-1">
      <Text className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">
        {label}
      </Text>
      <Text className="text-xl font-bold text-gray-900">{value}</Text>
    </View>
  </View>
);
