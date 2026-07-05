import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  ApiItemResponse,
  ApiListResponse,
  CartItemInput,
  CreateOrderResult,
  OrderDetail,
  OrderRow,
  QuoteResult,
} from "@/types/api";

export function useQuote(items: CartItemInput[]) {
  return useQuery({
    queryKey: ["quote", items],
    queryFn: () => api.post<{ data: QuoteResult }>("/quote", { items }, { auth: false }),
    enabled: items.length > 0,
    retry: false,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { customerPhone: string; items: CartItemInput[]; notes?: string }) =>
      api.post<{ data: CreateOrderResult }>("/orders", input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    },
  });
}

export function useMyOrders() {
  return useQuery({
    queryKey: ["my-orders"],
    queryFn: () => api.get<ApiListResponse<OrderRow>>("/orders"),
  });
}

export function useOrder(id: string | undefined) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => api.get<ApiItemResponse<OrderDetail>>(`/orders/${id}`),
    enabled: Boolean(id),
  });
}
