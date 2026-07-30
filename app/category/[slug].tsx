import { useEffect } from "react";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { useCategories, useProducts } from "@/features/catalog/useCatalog";
import { ProductCard } from "@/components/ProductCard";
import { Spinner } from "@/components/Spinner";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/Button";
import type { Category } from "@/types/api";

function findCategory(categories: Category[], slug: string): Category | undefined {
  for (const category of categories) {
    if (category.slug === slug) return category;
    const nested = findCategory(category.children, slug);
    if (nested) return nested;
  }
  return undefined;
}

const PAGE_SIZE = 20;

export default function CategoryListing() {
  const { slug, page: pageParam } = useLocalSearchParams<{ slug: string; page?: string }>();
  const { colors } = useTheme();
  const navigation = useNavigation();
  // Page number lives in the route's own params (not local state) so that navigating to a
  // product and back restores the exact page the customer was on, instead of resetting to
  // page 1 when this screen regains focus.
  const parsedPage = Number(pageParam);
  const page = Number.isInteger(parsedPage) && parsedPage > 1 ? parsedPage : 1;
  const goToPage = (next: number) => router.setParams({ page: next > 1 ? String(next) : undefined });

  const { data: categoriesRes } = useCategories();
  const category = slug ? findCategory(categoriesRes?.data ?? [], slug) : undefined;

  useEffect(() => {
    if (category) navigation.setOptions({ title: category.nameAr });
  }, [category, navigation]);

  const { data, isLoading } = useProducts({ page, limit: PAGE_SIZE, category: slug });
  const products = data?.data ?? [];
  const meta = data?.meta;
  const pageCount = meta ? Math.max(1, Math.ceil(meta.total / meta.limit)) : 1;

  return (
    <View style={[styles.container, { backgroundColor: colors.app }]}>
      {isLoading ? (
        <Spinner />
      ) : products.length === 0 ? (
        <EmptyState title="لا توجد نتائج" description="سيتم إضافة منتجات جديدة قريبًا" />
      ) : (
        <>
          <FlatList
            data={products}
            keyExtractor={(p) => p.id}
            numColumns={2}
            columnWrapperStyle={{ gap: 12 }}
            contentContainerStyle={{ gap: 12, paddingBottom: 12 }}
            renderItem={({ item }) => <ProductCard product={item} />}
          />
          <View style={styles.pagination}>
            <Button label="السابق" variant="outline" size="sm" disabled={page <= 1} onPress={() => goToPage(Math.max(1, page - 1))} />
            <Text style={{ color: colors.textSecondary, fontWeight: "700" }}>
              صفحة {page} من {pageCount}
            </Text>
            <Button
              label="التالي"
              variant="outline"
              size="sm"
              disabled={page >= pageCount}
              onPress={() => goToPage(Math.min(pageCount, page + 1))}
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  pagination: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 16, paddingVertical: 8 },
});
