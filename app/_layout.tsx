import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ensureRTL } from "@/lib/rtl";
import { ThemeProvider, useTheme } from "@/theme/ThemeProvider";

ensureRTL();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
    },
  },
});

function RootNavigator() {
  const { colors, scheme } = useTheme();

  return (
    <>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: colors.app },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="category/[slug]" options={{ title: "الفئة" }} />
        <Stack.Screen name="product/[id]" options={{ title: "المنتج" }} />
        <Stack.Screen name="login" options={{ title: "تسجيل الدخول", presentation: "modal" }} />
        <Stack.Screen name="register" options={{ title: "إنشاء حساب", presentation: "modal" }} />
        <Stack.Screen name="checkout" options={{ title: "إتمام الطلب" }} />
        <Stack.Screen name="order/[id]" options={{ title: "تفاصيل الطلب" }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    ensureRTL();
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <RootNavigator />
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
