import { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/theme/ThemeProvider";
import { useAiSearch } from "@/features/search/useSearch";
import { ProductCard } from "@/components/ProductCard";
import { Spinner } from "@/components/Spinner";
import { EmptyState } from "@/components/EmptyState";
import { Badge } from "@/components/Badge";
import type { AiSearchResponse } from "@/types/api";

export default function Search() {
  const { colors } = useTheme();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const search = useAiSearch();

  function handleSubmit() {
    const trimmed = query.trim();
    if (!trimmed) return;
    setSubmitted(trimmed);
    search.mutate(trimmed);
  }

  const result: AiSearchResponse | undefined = search.data?.data;

  return (
    <View style={[styles.container, { backgroundColor: colors.app }]}>
      <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSubmit}
          returnKeyType="search"
          placeholder="ابحث... مثال: جاكيت أكبر من مقاس M"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.textPrimary }]}
        />
      </View>

      {search.isPending && <Spinner />}

      {!search.isPending && !submitted && (
        <EmptyState title="اكتب كلمة في مربع البحث للبدء" />
      )}

      {!search.isPending && result?.blocked && (
        <EmptyState
          title="لم نتمكن من إجراء هذا البحث"
          description="جرّب وصف المنتج الذي تبحث عنه، مثل: «حذاء رياضي أسود مقاس 42»."
        />
      )}

      {!search.isPending && result && !result.blocked && (
        <FlatList
          data={result.results}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{ gap: 12, paddingTop: 12, paddingBottom: 24 }}
          ListHeaderComponent={
            result.interpreted ? (
              <View style={styles.chipsRow}>
                {result.interpreted.category && <Badge tone="info">الفئة: {result.interpreted.category}</Badge>}
                {result.interpreted.sizeMin && <Badge tone="info">المقاس: {result.interpreted.sizeMin} فأكبر</Badge>}
                {result.interpreted.priceMaxSar !== undefined && (
                  <Badge tone="info">أقل من {result.interpreted.priceMaxSar} ريال</Badge>
                )}
              </View>
            ) : null
          }
          ListEmptyComponent={<EmptyState title="لا توجد نتائج" description="جرّب كلمات مختلفة" />}
          renderItem={({ item }) => <ProductCard product={item} />}
        />
      )}

      {search.isError && (
        <TouchableOpacity onPress={handleSubmit}>
          <Text style={{ color: colors.critical, textAlign: "center", marginTop: 12 }}>
            تعذّر البحث، اضغط لإعادة المحاولة
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  input: { flex: 1, fontSize: 15, textAlign: "right" },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
});
