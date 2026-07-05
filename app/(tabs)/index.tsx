import { useRouter } from "expo-router";
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useState } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { useCategories, useProducts } from "@/features/catalog/useCatalog";
import { ProductCard } from "@/components/ProductCard";
import { Spinner } from "@/components/Spinner";
import { EmptyState } from "@/components/EmptyState";

export default function Home() {
  const { colors } = useTheme();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const categoriesQuery = useCategories();
  const productsQuery = useProducts({ page: 1, limit: 12 });

  const categories = categoriesQuery.data?.data ?? [];
  const products = productsQuery.data?.data ?? [];

  async function onRefresh() {
    setRefreshing(true);
    await Promise.all([categoriesQuery.refetch(), productsQuery.refetch()]);
    setRefreshing(false);
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.app }}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand500} />}
    >
      <View style={[styles.hero, { backgroundColor: colors.brand600 }]}>
        <Text style={styles.heroTitle}>تسوّق من الصين بسهولة، بأسعار واضحة بالريال السعودي</Text>
        <Text style={styles.heroSubtitle}>نستورد لك أحدث المنتجات ونتولى كل التفاصيل</Text>
      </View>

      {categories.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>تسوّق حسب الفئة</Text>
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(c) => c.id}
            contentContainerStyle={{ gap: 10 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => router.push(`/category/${item.slug}`)}
                style={[styles.categoryChip, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <Text style={{ color: colors.textPrimary, fontWeight: "700" }}>{item.nameAr}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>منتجات مميزة</Text>
        {productsQuery.isLoading ? (
          <Spinner />
        ) : products.length === 0 ? (
          <EmptyState title="لا توجد منتجات بعد" description="سيتم إضافة منتجات جديدة قريبًا" />
        ) : (
          <View style={styles.grid}>
            {products.map((product) => (
              <View key={product.id} style={styles.gridItem}>
                <ProductCard product={product} />
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 24, paddingBottom: 40 },
  hero: { borderRadius: 20, padding: 24, gap: 8 },
  heroTitle: { color: "#ffffff", fontSize: 20, fontWeight: "800", lineHeight: 28 },
  heroSubtitle: { color: "#ffffffcc", fontSize: 14 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "800" },
  categoryChip: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  gridItem: { width: "47%" },
});
