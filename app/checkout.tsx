import { useEffect, useMemo, useState } from "react";
import { Redirect, useRouter } from "expo-router";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { useCreateOrder, useQuote } from "@/features/orders/useOrders";
import { formatSar, formatWeight } from "@/lib/format";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { Spinner } from "@/components/Spinner";
import type { ApiError } from "@/lib/api";
import type { CartItemInput, MoqViolation } from "@/types/api";

export default function Checkout() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);

  const [customerPhone, setCustomerPhone] = useState(user?.phone ?? "");
  const [notes, setNotes] = useState("");

  const cartItemInputs: CartItemInput[] = useMemo(
    () => items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
    [items],
  );
  const quoteQuery = useQuote(cartItemInputs);
  const quote = quoteQuery.data?.data;
  const createOrder = useCreateOrder();

  useEffect(() => {
    if (createOrder.isSuccess) {
      clear();
      router.replace(`/order/${createOrder.data.data.orderId}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createOrder.isSuccess]);

  if (!user) return <Redirect href="/login" />;
  if (items.length === 0 && !createOrder.isSuccess) return <Redirect href="/(tabs)/cart" />;

  const hasMoqViolations = (quote?.moqViolations.length ?? 0) > 0;
  const orderError = createOrder.error as ApiError | null;
  const moqFromOrderError = orderError?.code === "MOQ_VIOLATION" ? (orderError.details as MoqViolation[] | undefined) : undefined;

  function titleFor(productId: string): string {
    return items.find((i) => i.productId === productId)?.titleAr ?? "المنتج";
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: colors.app }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>مراجعة الطلب</Text>
          {items.map((item) => (
            <View key={`${item.productId}-${item.variantId ?? ""}`} style={styles.reviewRow}>
              <Text style={{ color: colors.textPrimary, flex: 1 }} numberOfLines={1}>
                {item.titleAr} × {item.quantity}
              </Text>
              <Text style={{ color: colors.textPrimary, fontWeight: "700" }}>{formatSar(item.priceSarSnapshot * item.quantity)}</Text>
            </View>
          ))}
        </View>

        {quote && quote.moqViolations.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.warning + "1A", borderColor: colors.warning }]}>
            {quote.moqViolations.map((v) => (
              <Text key={v.productId} style={{ color: colors.warningText, fontSize: 12, fontWeight: "700" }}>
                الكمية المطلوبة لـ «{titleFor(v.productId)}» أقل من الحد الأدنى ({v.requiredQty})
              </Text>
            ))}
          </View>
        )}

        {moqFromOrderError && moqFromOrderError.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.critical + "1A", borderColor: colors.critical }]}>
            {moqFromOrderError.map((v) => (
              <Text key={v.productId} style={{ color: colors.critical, fontSize: 12, fontWeight: "700" }}>
                تعذر إنشاء الطلب: «{titleFor(v.productId)}» أقل من الحد الأدنى ({v.requiredQty})
              </Text>
            ))}
          </View>
        )}
        {orderError && orderError.code !== "MOQ_VIOLATION" && (
          <Text style={{ color: colors.critical, fontWeight: "700", textAlign: "center" }}>{orderError.message}</Text>
        )}

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, gap: 12 }]}>
          <Input label="رقم الجوال" keyboardType="phone-pad" value={customerPhone} onChangeText={setCustomerPhone} />
          <Input label="ملاحظات (اختياري)" value={notes} onChangeText={setNotes} multiline numberOfLines={3} />
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>ملخص الفاتورة</Text>
          {quoteQuery.isLoading ? (
            <Spinner />
          ) : quote ? (
            <>
              <SummaryRow label="المجموع الفرعي" value={formatSar(quote.subtotalSar)} colors={colors} />
              <SummaryRow label="الشحن" value={formatSar(quote.shippingSar)} colors={colors} />
              <SummaryRow label="الوزن" value={formatWeight(quote.totalWeightG)} colors={colors} />
              <View style={styles.reviewRow}>
                <Text style={{ color: colors.textPrimary, fontWeight: "800", fontSize: 16 }}>الإجمالي</Text>
                <Text style={{ color: colors.brand500, fontWeight: "800", fontSize: 18 }}>{formatSar(quote.totalSar)}</Text>
              </View>
            </>
          ) : (
            <Text style={{ color: colors.textMuted }}>تعذر حساب الإجمالي</Text>
          )}
        </View>

        <Button
          label="تأكيد الطلب"
          size="lg"
          fullWidth
          loading={createOrder.isPending}
          disabled={!quote || hasMoqViolations || !customerPhone.trim()}
          onPress={() => createOrder.mutate({ customerPhone, items: cartItemInputs, notes: notes.trim() || undefined })}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SummaryRow({ label, value, colors }: { label: string; value: string; colors: { textSecondary: string; textPrimary: string } }) {
  return (
    <View style={styles.reviewRow}>
      <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: colors.textPrimary, fontWeight: "700", fontSize: 13 }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, paddingBottom: 40 },
  card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: "800", marginBottom: 4 },
  reviewRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});
