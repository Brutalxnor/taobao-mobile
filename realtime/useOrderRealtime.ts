import { useEffect, useRef } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";

/** Live order-status updates (spec §12), unsubscribed while backgrounded (spec §5.3). */
export function useOrderRealtime(orderId: string | undefined) {
  const queryClient = useQueryClient();
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!orderId) return;

    function subscribe() {
      if (channelRef.current) return;
      channelRef.current = supabase
        .channel(`order-${orderId}`)
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${orderId}` },
          () => {
            void queryClient.invalidateQueries({ queryKey: ["order", orderId] });
            void queryClient.invalidateQueries({ queryKey: ["my-orders"] });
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
  }, [orderId, queryClient]);
}
