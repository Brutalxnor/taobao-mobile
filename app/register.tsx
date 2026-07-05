import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { useRegister } from "@/features/auth/useAuth";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import type { ApiError } from "@/lib/api";

export default function Register() {
  const { colors } = useTheme();
  const router = useRouter();
  const register = useRegister();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (register.isSuccess) router.replace("/(tabs)/account");
  }, [register.isSuccess, router]);

  const error = register.isError ? (register.error as ApiError).message : null;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: colors.app }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>إنشاء حساب</Text>

        <View style={styles.form}>
          <Input label="الاسم الكامل" value={fullName} onChangeText={setFullName} />
          <Input label="البريد الإلكتروني" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
          <Input label="كلمة المرور" secureTextEntry hint="٨ أحرف على الأقل" value={password} onChangeText={setPassword} />
          <Input label="رقم الهاتف (اختياري)" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />

          {error && <Text style={{ color: colors.critical, fontWeight: "700" }}>{error}</Text>}

          <Button
            label="إنشاء الحساب"
            size="lg"
            fullWidth
            loading={register.isPending}
            onPress={() => register.mutate({ fullName, email, password, phone: phone || undefined })}
          />
        </View>

        <View style={styles.footer}>
          <Text style={{ color: colors.textSecondary }}>لديك حساب بالفعل؟</Text>
          <Text style={{ color: colors.brand500, fontWeight: "700" }} onPress={() => router.replace("/login")}>
            {" "}سجّل الدخول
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
