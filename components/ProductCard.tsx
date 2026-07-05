import { useRouter } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { formatSar } from "@/lib/format";
import type { ProductPublic } from "@/types/api";

export function ProductCard({ product }: { product: ProductPublic }) {
  const router = useRouter();
  const { colors } = useTheme();
  const primaryImage = product.images.find((i) => i.isPrimary) ?? product.images[0];

  return (
    <TouchableOpacity
      onPress={() => router.push(`/product/${product.id}`)}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      accessibilityRole="button"
    >
      <View style={[styles.imageWrap, { backgroundColor: colors.surfaceAlt }]}>
        {primaryImage ? (
          <Image source={{ uri: primaryImage.url }} style={styles.image} resizeMode="cover" />
        ) : (
          <Text style={[styles.noImage, { color: colors.textMuted }]}>لا توجد صورة</Text>
        )}
        {product.status === "out_of_stock" && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>نفدت الكمية</Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <Text numberOfLines={2} style={[styles.title, { color: colors.textPrimary }]}>
          {product.titleAr}
        </Text>
        <Text style={[styles.price, { color: colors.brand500 }]}>{formatSar(product.priceSar)}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  imageWrap: {
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  image: { width: "100%", height: "100%" },
  noImage: { fontSize: 12 },
  outOfStockOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#00000066",
    alignItems: "center",
    justifyContent: "center",
  },
  outOfStockText: { color: "#ffffff", fontWeight: "700", fontSize: 12 },
  info: { padding: 10, gap: 4 },
  title: { fontSize: 13, fontWeight: "600", minHeight: 34 },
  price: { fontSize: 15, fontWeight: "800" },
});
