import { useMemo } from "react";
import { useRouter } from "expo-router";
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { useCartStore, type CartItem } from "@/store/cartStore";
import { useQuote } from "@/features/orders/useOrders";
import { formatSar, formatWeight } from "@/lib/format";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { QuantityStepper } from "@/components/QuantityStepper";
import type { CartItemInput, QuoteItemResult } from "@/types/api";

export default function Cart() {
  const { colors } = useTheme();
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);

  const quoteItems: CartItemInput[] = useMemo(
    () => items.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
    [items],
  );
  const { data, isError, refetch } = useQuote(quoteItems);
  const quote = data?.data;
  const violations = quote?.moqViolations ?? [];

  function handleClear() {
    Alert.alert("تفريغ السلة", "هل أنت متأكد من رغبتك في تفريغ السلة بالكامل؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "تفريغ", style: "destructive", onPress: () => clear() },
    ]);
  }

  if (items.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.app, justifyContent: "center" }]}>
        <EmptyState
          title="سلتك فارغة"
          description="تصفّح المنتجات وابدأ التسوق"
          action={
            <Button label="تصفح المنتجات" onPress={() => router.push("/(tabs)")} />
          }
        />
      </View>
    );
  }

  function quoteLineFor(item: CartItem): QuoteItemResult | undefined {
    return quote?.items.find((q) => q.productId === item.productId && (q.variantId ?? null) === (item.variantId ?? null));
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.app }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>سلة التسوق</Text>
        <TouchableOpacity onPress={handleClear}>
          <Text style={{ color: colors.critical, fontWeight: "700" }}>تفريغ السلة</Text>
        </TouchableOpacity>
      </View>

      {violations.length > 0 && (
        <View style={[styles.violationBox, { backgroundColor: colors.critical + "1A", borderColor: colors.critical }]}>
          {violations.map((v) => {
            const line = items.find((i) => i.productId === v.productId);
            return (
              <Text key={v.productId} style={{ color: colors.critical, fontWeight: "700", fontSize: 12 }}>
                الكمية المطلوبة لـ «{line?.titleAr ?? "المنتج"}» أقل من الحد الأدنى ({v.requiredQty})، الحالية: {v.requestedQty}
              </Text>
            );
          })}
        </View>
      )}

      <FlatList
        data={items}
        keyExtractor={(i) => `${i.productId}:${i.variantId ?? ""}`}
        contentContainerStyle={{ gap: 12, paddingBottom: 12 }}
        renderItem={({ item }) => {
          const quoteLine = quoteLineFor(item);
          const unitPrice = quoteLine?.unitPriceSar ?? item.priceSarSnapshot;
          const lineTotal = quoteLine?.lineTotalSar ?? unitPrice * item.quantity;
          return (
            <View style={[styles.cartRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.thumb, { backgroundColor: colors.surfaceAlt }]}>
                {item.imageUrl && <Image source={{ uri: item.imageUrl }} style={styles.thumbImg} />}
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Text numberOfLines={2} style={{ color: colors.textPrimary, fontWeight: "700", fontSize: 13 }}>
                  {item.titleAr}
                </Text>
                {item.variantLabel && (
                  <Text style={{ color: colors.textMuted, fontSize: 12 }}>{item.variantLabel}</Text>
                )}
                <View style={styles.rowBetween}>
                  <QuantityStepper value={item.quantity} onChange={(q) => setQuantity(item.productId, item.variantId, q)} />
                  <Text style={{ color: colors.brand500, fontWeight: "800" }}>{formatSar(lineTotal)}</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => removeItem(item.productId, item.variantId)} style={styles.removeBtn}>
                <Text style={{ color: colors.textMuted }}>✕</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />

      <View style={[styles.summary, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {quote ? (
          <>
            <SummaryRow label="المجموع الفرعي" value={formatSar(quote.subtotalSar)} colors={colors} />
            <SummaryRow label="الشحن" value={formatSar(quote.shippingSar)} colors={colors} />
            <SummaryRow label="الوزن الإجمالي" value={formatWeight(quote.totalWeightG)} colors={colors} />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.rowBetween}>
              <Text style={{ color: colors.textPrimary, fontWeight: "800", fontSize: 16 }}>الإجمالي</Text>
              <Text style={{ color: colors.brand500, fontWeight: "800", fontSize: 18 }}>{formatSar(quote.totalSar)}</Text>
            </View>
          </>
        ) : isError ? (
          <TouchableOpacity onPress={() => refetch()}>
            <Text style={{ color: colors.warning, textAlign: "center" }}>تعذر حساب السعر، اضغط لإعادة المحاولة</Text>
          </TouchableOpacity>
        ) : (
          <Text style={{ color: colors.textMuted, textAlign: "center" }}>جارٍ حساب السعر...</Text>
        )}

        <Button
          label="المتابعة إلى الدفع"
          fullWidth
          size="lg"
          disabled={violations.length > 0 || !quote}
          onPress={() => router.push("/checkout")}
        />
      </View>
    </View>
  );
}

function SummaryRow({ label, value, colors }: { label: string; value: string; colors: { textSecondary: string; textPrimary: string } }) {
  return (
    <View style={styles.rowBetween}>
      <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: colors.textPrimary, fontWeight: "700", fontSize: 13 }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerTitle: { fontSize: 20, fontWeight: "800" },
  violationBox: { borderWidth: 1, borderRadius: 14, padding: 12, gap: 4 },
  cartRow: { flexDirection: "row", gap: 12, borderRadius: 16, borderWidth: 1, padding: 12, alignItems: "center" },
  thumb: { width: 64, height: 64, borderRadius: 12, overflow: "hidden" },
  thumbImg: { width: "100%", height: "100%" },
  removeBtn: { padding: 6 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  summary: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 10 },
  divider: { height: 1, marginVertical: 2 },
});
