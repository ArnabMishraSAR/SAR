import { Pressable, Text, ActivityIndicator, View } from "react-native";

const variants = {
  primary: "bg-primary-600 active:bg-primary-700",
  secondary: "bg-gray-100 active:bg-gray-200",
  danger: "bg-red-600 active:bg-red-700",
  success: "bg-green-600 active:bg-green-700",
  outline: "bg-white border border-gray-300 active:bg-gray-50",
};

const textColors = {
  primary: "text-white",
  secondary: "text-gray-800",
  danger: "text-white",
  success: "text-white",
  outline: "text-gray-800",
};

export const Button = ({
  onPress,
  children,
  variant = "primary",
  loading = false,
  disabled = false,
  icon: Icon,
  className = "",
}) => {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      className={`${variants[variant]} px-4 py-3 rounded-lg ${
        isDisabled ? "opacity-50" : ""
      } ${className}`}
    >
      <View className="flex-row items-center justify-center gap-2">
        {loading ? (
          <ActivityIndicator size="small" color={variant === "primary" ? "#fff" : "#374151"} />
        ) : Icon ? (
          <Icon size={16} color={variant === "primary" || variant === "danger" || variant === "success" ? "#fff" : "#374151"} />
        ) : null}
        <Text className={`${textColors[variant]} font-semibold text-sm`}>{children}</Text>
      </View>
    </Pressable>
  );
};
