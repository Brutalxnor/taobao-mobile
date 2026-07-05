import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/authStore";
import type { AuthResponse } from "@/types/api";

async function syncSession(auth: AuthResponse) {
  useAuthStore.getState().setSession(auth);
  if (auth.accessToken && auth.refreshToken) {
    await supabase.auth.setSession({ access_token: auth.accessToken, refresh_token: auth.refreshToken });
  }
}

export function useLogin() {
  return useMutation({
    mutationFn: async (input: { email: string; password: string }) => {
      const res = await api.post<{ data: AuthResponse }>("/auth/login", input, { auth: false });
      await syncSession(res.data);
      return res.data;
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: async (input: { email: string; password: string; fullName: string; phone?: string }) => {
      const res = await api.post<{ data: AuthResponse }>("/auth/register", input, { auth: false });
      await syncSession(res.data);
      return res.data;
    },
  });
}

export function useLogout() {
  return () => {
    useAuthStore.getState().logout();
    void supabase.auth.signOut();
  };
}
