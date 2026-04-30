import { View, Text, Pressable } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { router } from "expo-router";

export const Header = ({ title, subtitle, back = false, right }) => (
  <View className="px-5 pt-4 pb-3 bg-white border-b border-gray-100">
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center flex-1">
        {back ? (
          <Pressable onPress={() => router.back()} className="mr-3 -ml-1 p-1">
            <ArrowLeft size={22} color="#111827" />
          </Pressable>
        ) : null}
        <View className="flex-1">
          <Text className="text-xl font-bold text-gray-900">{title}</Text>
          {subtitle ? (
            <Text className="text-xs text-gray-500 mt-0.5">{subtitle}</Text>
          ) : null}
        </View>
      </View>
      {right}
    </View>
  </View>
);
