import { useQuery } from "@tanstack/react-query";
import type { ChangePasswordDto, DeleteAccountDto, LoginDto, RegisterDto, User } from "@project/shared";
import { http } from "@/shared/api/http";

export const authKeys = {
  me: () => ["auth", "me"] as const,
};

export function fetchMe(): Promise<User> {
  return http.get<User>("/auth/me");
}

export function register(dto: RegisterDto): Promise<User> {
  return http.post<User>("/auth/register", dto);
}

export function login(dto: LoginDto): Promise<User> {
  return http.post<User>("/auth/login", dto);
}

// El service worker guarda respuestas de la API para usarlas sin conexión;
// al salir de la cuenta se borran para que el siguiente usuario del
// dispositivo no vea datos ajenos.
async function clearOfflineApiCache(): Promise<void> {
  if ("caches" in window) await caches.delete("sonora-api").catch(() => false);
}

export async function logout(): Promise<{ ok: true }> {
  const result = await http.post<{ ok: true }>("/auth/logout", {});
  await clearOfflineApiCache();
  return result;
}

export function changePassword(dto: ChangePasswordDto): Promise<{ ok: true }> {
  return http.post<{ ok: true }>("/auth/password", dto);
}

export async function deleteAccount(dto: DeleteAccountDto): Promise<{ ok: true }> {
  const result = await http.post<{ ok: true }>("/auth/delete-account", dto);
  await clearOfflineApiCache();
  return result;
}

// A 401 here just means "not logged in" — not worth retrying. Callers treat
// `data === undefined` (once isLoading settles) as the logged-out state.
export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: fetchMe,
    retry: false,
  });
}
