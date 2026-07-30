import { useEffect, useMemo, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { useProduct } from "@/features/catalog/useCatalog";
import { useProductRealtime } from "@/realtime/useProductRealtime";
import { useCartStore } from "@/store/cartStore";
import { formatSar, formatWeight } from "@/lib/format";
import { Button } from "@/components/Button";
import { Badge } from "@/components/Badge";
import { Spinner } from "@/components/Spinner";
import { QuantityStepper } from "@/components/QuantityStepper";
import { WhatsAppCTA } from "@/components/WhatsAppCTA";

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data, isLoading, isError } = useProduct(id);
  useProductRealtime(id);
  const addItem = useCartStore((s) => s.addItem);

  const product = data?.data;
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product && !selectedVariantId && product.variants.length > 0) {
      setSelectedVariantId(product.variants[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  const selectedVariant = useMemo(
    () => product?.variants.find((v) => v.id === selectedVariantId),
    [product, selectedVariantId],
  );
  const sizes = useMemo(() => [...new Set(product?.variants.map((v) => v.size).filter(Boolean))] as string[], [product]);
  const colorsList = useMemo(
    () => [...new Set(product?.variants.map((v) => v.color).filter(Boolean))] as string[],
    [product],
  );
  // Split off variants' non-color "image description" text (see aiProductCleaner.ts on the
  // backend — variant.color scraped as free text is often actually a style/photo description,
  // sometimes mixed with a real color) into its own section instead of polluting the color list.
  const imageDescriptions = useMemo(
    () => [...new Set(product?.variants.map((v) => v.imageDescriptionAr).filter(Boolean))] as string[],
    [product],
  );

  if (isLoading) return <Spinner />;
  if (isError || !product) {
    return (
      <View style={[styles.container, { backgroundColor: colors.app }]}>
        <Text style={{ color: colors.textSecondary, textAlign: "center" }}>هذا المنتج غير متوفر حاليًا.</Text>
      </View>
    );
  }

  const unitPrice = selectedVariant?.priceSar ?? product.priceSar;
  const outOfStock = product.status === "out_of_stock" || selectedVariant?.stock === 0;
  const moqOk = !product.moq.enabled || quantity >= (product.moq.quantity ?? 1);

  function handleAddToCart() {
    addItem({
      productId: product!.id,
      variantId: selectedVariant?.id,
      quantity,
      titleAr: product!.titleAr,
      imageUrl: product!.images[0]?.url,
      variantLabel: [selectedVariant?.color, selectedVariant?.size].filter(Boolean).join(" / ") || undefined,
      priceSarSnapshot: unitPrice,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  }

  return (
    <ScrollView style={{ backgroundColor: colors.app }} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.imageWrap, { backgroundColor: colors.surfaceAlt }]}>
        {product.images[activeImage] ? (
          <Image source={{ uri: product.images[activeImage].url }} style={styles.image} resizeMode="cover" />
        ) : (
          <Text style={{ color: colors.textMuted }}>لا توجد صورة</Text>
        )}
      </View>
      {product.images.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbRow}>
          {product.images.map((img, i) => (
            <TouchableOpacity key={img.id} onPress={() => setActiveImage(i)}>
              <Image
                source={{ uri: img.url }}
                style={[styles.thumb, { borderColor: i === activeImage ? colors.brand500 : "transparent" }]}
              />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <View style={styles.info}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{product.titleAr}</Text>
        {product.descriptionAr && <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{product.descriptionAr}</Text>}

        <View style={styles.rowGap}>
          <Text style={[styles.price, { color: colors.brand500 }]}>{formatSar(unitPrice)}</Text>
          {outOfStock && <Badge tone="critical">نفدت الكمية</Badge>}
        </View>

        {product.moq.enabled && <Badge tone="warning">الحد الأدنى للطلب: {product.moq.quantity} قطعة</Badge>}

        {colorsList.length > 0 && (
          <View style={styles.optionSection}>
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>اللون</Text>
            <View style={styles.chipsRow}>
              {colorsList.map((color) => {
                const variant = product.variants.find(
                  (v) => v.color === color && (!selectedVariant?.size || v.size === selectedVariant.size),
                );
                const active = selectedVariant?.color === color;
                return (
                  <TouchableOpacity
                    key={color}
                    onPress={() => variant && setSelectedVariantId(variant.id)}
                    style={[
                      styles.chip,
                      { borderColor: active ? colors.brand500 : colors.border, backgroundColor: active ? colors.brand500 + "1A" : "transparent" },
                    ]}
                  >
                    <Text style={{ color: active ? colors.brand500 : colors.textPrimary, fontWeight: "700" }}>{color}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {sizes.length > 0 && (
          <View style={styles.optionSection}>
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>المقاس</Text>
            <View style={styles.chipsRow}>
              {sizes.map((size) => {
                const variant = product.variants.find(
                  (v) => v.size === size && (!selectedVariant?.color || v.color === selectedVariant.color),
                );
                const active = selectedVariant?.size === size;
                return (
                  <TouchableOpacity
                    key={size}
                    onPress={() => variant && setSelectedVariantId(variant.id)}
                    style={[
                      styles.chip,
                      { borderColor: active ? colors.brand500 : colors.border, backgroundColor: active ? colors.brand500 + "1A" : "transparent" },
                    ]}
                  >
                    <Text style={{ color: active ? colors.brand500 : colors.textPrimary, fontWeight: "700" }}>{size}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {imageDescriptions.length > 0 && (
          <View style={styles.optionSection}>
            <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>وصف الصورة</Text>
            <View style={styles.chipsRow}>
              {imageDescriptions.map((desc) => {
                const variant = product.variants.find((v) => v.imageDescriptionAr === desc);
                const active = selectedVariant?.imageDescriptionAr === desc;
                return (
                  <TouchableOpacity
                    key={desc}
                    onPress={() => variant && setSelectedVariantId(variant.id)}
                    style={[
                      styles.chip,
                      { borderColor: active ? colors.brand500 : colors.border, backgroundColor: active ? colors.brand500 + "1A" : "transparent" },
                    ]}
                  >
                    <Text style={{ color: active ? colors.brand500 : colors.textPrimary, fontWeight: "700" }}>{desc}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.optionSection}>
          <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>الكمية</Text>
          <QuantityStepper value={quantity} onChange={setQuantity} />
          {!moqOk && (
            <Text style={{ color: colors.warningText, fontSize: 12, fontWeight: "700" }}>
              الكمية أقل من الحد الأدنى ({product.moq.quantity} قطعة)
            </Text>
          )}
        </View>

        <Text style={{ color: colors.textMuted, fontSize: 12 }}>
          وزن الشحن المقدر: {formatWeight(product.shipWeightG * quantity)}
        </Text>

        <View style={{ gap: 10, marginTop: 8 }}>
          <Button
            label={justAdded ? "تمت الإضافة ✓" : "أضف إلى السلة"}
            size="lg"
            fullWidth
            disabled={outOfStock || !moqOk}
            onPress={handleAddToCart}
          />
          <WhatsAppCTA message={`مرحبًا، أنا مهتم بالمنتج: ${product.titleAr} (${product.internalSku})`} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  scrollContent: { paddingBottom: 40 },
  imageWrap: { width: "100%", aspectRatio: 1, alignItems: "center", justifyContent: "center" },
  image: { width: "100%", height: "100%" },
  thumbRow: { gap: 8, padding: 12 },
  thumb: { width: 56, height: 56, borderRadius: 10, borderWidth: 2 },
  info: { padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: "800" },
  price: { fontSize: 24, fontWeight: "800" },
  rowGap: { flexDirection: "row", alignItems: "center", gap: 10 },
  optionSection: { gap: 8 },
  optionLabel: { fontSize: 14, fontWeight: "700" },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 },
});
