import { useState } from "react";
import { View, Text, Pressable, Modal, FlatList } from "react-native";
import { ChevronDown, Check } from "lucide-react-native";

export const Picker = ({ label, value, onChange, options, placeholder = "Select..." }) => {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View>
      {label ? (
        <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">
          {label}
        </Text>
      ) : null}
      <Pressable
        onPress={() => setOpen(true)}
        className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 flex-row items-center justify-between"
      >
        <Text className={`text-sm ${selected ? "text-gray-900" : "text-gray-400"}`}>
          {selected?.label || placeholder}
        </Text>
        <ChevronDown size={16} color="#6b7280" />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          onPress={() => setOpen(false)}
          className="flex-1 bg-black/50 justify-end"
        >
          <Pressable className="bg-white rounded-t-2xl max-h-[60%]">
            <View className="px-5 py-4 border-b border-gray-100">
              <Text className="text-base font-bold text-gray-900">{label || "Choose"}</Text>
            </View>
            <FlatList
              data={options}
              keyExtractor={(it) => String(it.value)}
              renderItem={({ item }) => {
                const active = item.value === value;
                return (
                  <Pressable
                    onPress={() => {
                      onChange(item.value);
                      setOpen(false);
                    }}
                    className={`px-5 py-4 flex-row items-center justify-between border-b border-gray-100 ${
                      active ? "bg-primary-50" : ""
                    }`}
                  >
                    <Text className={`text-sm ${active ? "text-primary-700 font-bold" : "text-gray-800"}`}>
                      {item.label}
                    </Text>
                    {active ? <Check size={16} color="#2563eb" /> : null}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};
