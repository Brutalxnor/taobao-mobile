import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { useAuthStore } from "@/store/authStore";
import { useLogout } from "@/features/auth/useAuth";
import { useMyOrders } from "@/features/orders/useOrders";
import { formatDate, formatSar } from "@/lib/format";
import { ORDER_STATUS_LABELS_AR, ORDER_STATUS_TONE } from "@/lib/orderStatus";
import { Button } from "@/components/Button";
import { Badge } from "@/components/Badge";
import { Spinner } from "@/components/Spinner";
import { EmptyState } from "@/components/EmptyState";

export default function Account() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: colors.app, justifyContent: "center", gap: 16 }]}>
        <EmptyState title="سجّل الدخول للمتابعة" description="أنشئ حسابًا أو سجّل الدخول لعرض طلباتك وإتمام الشراء" />
        <Button label="تسجيل الدخول" fullWidth size="lg" onPress={() => router.push("/login")} />
        <Button label="إنشاء حساب" fullWidth variant="outline" onPress={() => router.push("/register")} />
      </View>
    );
  }

  return <AccountWithOrders userName={user.fullName} userRole={user.role} onLogout={logout} />;
}

function AccountWithOrders({ userName, onLogout }: { userName: string; userRole: string; onLogout: () => void }) {
  const { colors } = useTheme();
  const { data, isLoading } = useMyOrders();
  const router = useRouter();
  const orders = data?.data ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.app }]}>
      <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.brand500 }]}>
          <Text style={styles.avatarText}>{userName.slice(0, 1)}</Text>
        </View>
        <Text style={{ color: colors.textPrimary, fontWeight: "800", fontSize: 16, flex: 1 }}>{userName}</Text>
        <TouchableOpacity onPress={onLogout} accessibilityLabel="تسجيل الخروج">
          <Ionicons name="log-out-outline" size={22} color={colors.critical} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>طلباتي</Text>

      {isLoading ? (
        <Spinner />
      ) : orders.length === 0 ? (
        <EmptyState title="لا توجد طلبات بعد" description="ابدأ التسوق لإنشاء أول طلب" />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ gap: 10 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`/order/${item.id}`)}
              style={[styles.orderRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={{ gap: 4 }}>
                <Text style={{ color: colors.textPrimary, fontWeight: "700" }}>طلب رقم {item.order_number}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>{formatDate(item.created_at)}</Text>
              </View>
              <View style={{ alignItems: "flex-end", gap: 6 }}>
                <Badge tone={ORDER_STATUS_TONE[item.status]}>{ORDER_STATUS_LABELS_AR[item.status]}</Badge>
                <Text style={{ color: colors.brand500, fontWeight: "800" }}>{formatSar(item.total_sar)}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  profileCard: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 18, borderWidth: 1, padding: 16 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#ffffff", fontWeight: "800", fontSize: 18 },
  sectionTitle: { fontSize: 16, fontWeight: "800" },
  orderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
});
