import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApiItemResponse, ApiListResponse, Category, ProductPublic } from "@/types/api";

export interface ProductFilters {
  page?: number;
  limit?: number;
  category?: string;
  size?: string;
  color?: string;
  priceMinSar?: number;
  priceMaxSar?: number;
}

function toQueryString(filters: ProductFilters): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ["products", filters],
    queryFn: () => api.get<ApiListResponse<ProductPublic>>(`/products${toQueryString(filters)}`, { auth: false }),
    placeholderData: (prev) => prev,
  });
}

export function useProduct(id: string | undefined) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => api.get<ApiItemResponse<ProductPublic>>(`/products/${id}`, { auth: false }),
    enabled: Boolean(id),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get<{ data: Category[] }>("/categories", { auth: false }),
    staleTime: 5 * 60 * 1000,
  });
}
