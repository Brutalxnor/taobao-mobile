import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { useLogin } from "@/features/auth/useAuth";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import type { ApiError } from "@/lib/api";

export default function Login() {
  const { colors } = useTheme();
  const router = useRouter();
  const login = useLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (login.isSuccess) router.replace("/(tabs)/account");
  }, [login.isSuccess, router]);

  const error = login.isError ? (login.error as ApiError).message : null;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: colors.app }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>تسجيل الدخول</Text>

        <View style={styles.form}>
          <Input
            label="البريد الإلكتروني"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <Input label="كلمة المرور" secureTextEntry value={password} onChangeText={setPassword} />

          {error && <Text style={{ color: colors.critical, fontWeight: "700" }}>{error}</Text>}

          <Button
            label="دخول"
            size="lg"
            fullWidth
            loading={login.isPending}
            onPress={() => login.mutate({ email, password })}
          />
        </View>

        <View style={styles.footer}>
          <Text style={{ color: colors.textSecondary }}>ليس لديك حساب؟</Text>
          <Text style={{ color: colors.brand500, fontWeight: "700" }} onPress={() => router.replace("/register")}>
            {" "}أنشئ حسابًا
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 24, flexGrow: 1, justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "800", textAlign: "center" },
  form: { gap: 14 },
  footer: { flexDirection: "row", justifyContent: "center" },
});
