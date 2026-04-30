import { View, Text, TextInput } from "react-native";

export const Field = ({
  label,
  value,
  onChangeText,
  placeholder,
  required = false,
  multiline = false,
  keyboardType = "default",
  secureTextEntry = false,
  autoCapitalize = "sentences",
  numberOfLines = 1,
  editable = true,
}) => (
  <View>
    {label ? (
      <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">
        {label} {required ? <Text className="text-red-500">*</Text> : null}
      </Text>
    ) : null}
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#9ca3af"
      multiline={multiline}
      numberOfLines={multiline ? numberOfLines : 1}
      keyboardType={keyboardType}
      secureTextEntry={secureTextEntry}
      autoCapitalize={autoCapitalize}
      editable={editable}
      className={`bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 ${
        multiline ? "min-h-[90px] text-top" : ""
      }`}
      style={multiline ? { textAlignVertical: "top" } : undefined}
    />
  </View>
);
