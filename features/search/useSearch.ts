import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { AiSearchResponse } from "@/types/api";

export function useAiSearch() {
  return useMutation({
    mutationFn: (query: string) => api.post<{ data: AiSearchResponse }>("/search", { query }, { auth: false }),
  });
}
