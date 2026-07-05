import { useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { useOrder } from "@/features/orders/useOrders";
import { useOrderRealtime } from "@/realtime/useOrderRealtime";
import { formatDate, formatSar, formatWeight } from "@/lib/format";
import { ORDER_STATUS_LABELS_AR, ORDER_STATUS_TONE } from "@/lib/orderStatus";
import { Badge } from "@/components/Badge";
import { Spinner } from "@/components/Spinner";
import type { OrderStatus } from "@/types/api";

const LIFECYCLE_STEPS: OrderStatus[] = ["pending", "sent_to_whatsapp", "confirmed", "purchasing", "shipped", "completed"];

export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data, isLoading, isError } = useOrder(id);
  useOrderRealtime(id);

  if (isLoading) return <Spinner />;
  if (isError || !data?.data) {
    return (
      <View style={[styles.container, { backgroundColor: colors.app }]}>
        <Text style={{ color: colors.critical, textAlign: "center" }}>لم يتم العثور على الطلب.</Text>
      </View>
    );
  }

  const order = data.data;
  const currentStepIndex = LIFECYCLE_STEPS.indexOf(order.status);

  return (
    <ScrollView style={{ backgroundColor: colors.app }} contentContainerStyle={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.orderNumber, { color: colors.textPrimary }]}>طلب رقم {order.order_number}</Text>
          <Text style={{ color: colors.textMuted, fontSize: 12 }}>{formatDate(order.created_at)}</Text>
        </View>
        <Badge tone={ORDER_STATUS_TONE[order.status]}>{ORDER_STATUS_LABELS_AR[order.status]}</Badge>
      </View>

      {order.status !== "cancelled" && (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>حالة الطلب</Text>
          {LIFECYCLE_STEPS.map((step, idx) => {
            const isCurrent = step === order.status;
            const isDone = idx < currentStepIndex;
            return (
              <View key={step} style={styles.stepRow}>
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: isCurrent ? colors.brand500 : isDone ? colors.brand500 + "80" : colors.border },
                  ]}
                />
                <Text
                  style={{
                    color: isCurrent ? colors.brand500 : isDone ? colors.textSecondary : colors.textMuted,
                    fontWeight: isCurrent ? "800" : "500",
                    fontSize: 13,
                  }}
                >
                  {ORDER_STATUS_LABELS_AR[step]}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>المنتجات</Text>
        {order.items.map((item) => (
          <View key={item.id} style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.textPrimary, fontWeight: "700", fontSize: 13 }}>{item.title_ar}</Text>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                {item.quantity} × {formatSar(item.unit_price_sar)} · {formatWeight(item.weight_g)}
              </Text>
            </View>
            <Text style={{ color: colors.textPrimary, fontWeight: "800" }}>{formatSar(item.line_total_sar)}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>ملخص الفاتورة</Text>
        <SummaryRow label="المجموع الفرعي" value={formatSar(order.subtotal_sar)} colors={colors} />
        <SummaryRow label="الشحن" value={formatSar(order.shipping_sar)} colors={colors} />
        <View style={styles.itemRow}>
          <Text style={{ color: colors.textPrimary, fontWeight: "800", fontSize: 16 }}>الإجمالي</Text>
          <Text style={{ color: colors.brand500, fontWeight: "800", fontSize: 18 }}>{formatSar(order.total_sar)}</Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <SummaryRow label="رقم الجوال" value={order.customer_phone} colors={colors} />
        {order.notes && (
          <View style={{ gap: 4 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 13 }}>ملاحظات</Text>
            <Text style={{ color: colors.textPrimary }}>{order.notes}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function SummaryRow({ label, value, colors }: { label: string; value: string; colors: { textSecondary: string; textPrimary: string } }) {
  return (
    <View style={styles.itemRow}>
      <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: colors.textPrimary, fontWeight: "700", fontSize: 13 }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, paddingBottom: 40 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  orderNumber: { fontSize: 18, fontWeight: "800" },
  card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: "800", marginBottom: 2 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  itemRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});
