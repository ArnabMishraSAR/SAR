import { View, Text } from "react-native";
import { getStatusColor } from "../utils/status";

export const StatusPill = ({ status }) => {
  const c = getStatusColor(status);
  return (
    <View className={`${c.bg} ${c.border} border px-2 py-0.5 rounded-full self-start`}>
      <Text className={`${c.text} text-[10px] font-bold uppercase`}>
        {status?.replace("-", " ")}
      </Text>
    </View>
  );
};
