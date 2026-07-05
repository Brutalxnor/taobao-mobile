import { ActivityIndicator, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";

export function Spinner() {
  const { colors } = useTheme();
  return (
    <View style={{ paddingVertical: 40, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator size="large" color={colors.brand500} />
    </View>
  );
}
