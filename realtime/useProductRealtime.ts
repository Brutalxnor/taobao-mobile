import { useEffect, useRef } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";

/**
 * True push, no polling (spec §12), and unsubscribes when backgrounded (spec §5.3) to save
 * battery/data. The payload itself is never rendered — it's purely an invalidation signal;
 * the REST refetch that follows goes through the API's serializers (the actual source of truth).
 */
export function useProductRealtime(productId: string | undefined) {
  const queryClient = useQueryClient();
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!productId) return;

    function subscribe() {
      if (channelRef.current) return;
      channelRef.current = supabase
        .channel(`product-${productId}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "products", filter: `id=eq.${productId}` },
          () => {
            void queryClient.invalidateQueries({ queryKey: ["product", productId] });
            void queryClient.invalidateQueries({ queryKey: ["products"] });
          },
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "product_variants", filter: `product_id=eq.${productId}` },
          () => {
            void queryClient.invalidateQueries({ queryKey: ["product", productId] });
          },
        )
        .subscribe();
    }

    function unsubscribe() {
      if (channelRef.current) {
        void supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    }

    subscribe();

    const sub = AppState.addEventListener("change", (state: AppStateStatus) => {
      if (state === "active") subscribe();
      else unsubscribe();
    });

    return () => {
      sub.remove();
      unsubscribe();
    };
  }, [productId, queryClient]);
}
