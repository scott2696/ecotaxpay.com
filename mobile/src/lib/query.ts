// Data on screen: fetched when needed, refreshed when the app comes back, and the main lists kept on the
// phone so they can be read without a connection.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { focusManager, keepPreviousData, QueryClient, useQuery } from "@tanstack/react-query";
import Constants from "expo-constants";
import { AppState, Platform } from "react-native";
import { api, ApiError } from "./api";

const WEEK = 7 * 86_400_000;
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: WEEK,
      refetchOnWindowFocus: "always", // back in the app: a guest may have paid meanwhile
      retry: (n, err) => n < 2 && !(err instanceof ApiError && ["auth", "closed", "other"].includes(err.code)),
      retryDelay: 700, // without a connection, say so within a couple of seconds
      networkMode: "always",
    },
    mutations: { networkMode: "always", retry: false },
  },
});

if (Platform.OS !== "web") AppState.addEventListener("change", (s) => focusManager.setFocused(s === "active"));

// Bank details, door codes and Wi-Fi passwords are never written to the phone's storage.
const KEEP = new Set(["me", "dashboard", "payments", "stays"]);
const persister = createAsyncStoragePersister({ storage: AsyncStorage, key: "etp:data", throttleTime: 1000 });
export const persistOptions = {
  persister,
  maxAge: WEEK,
  buster: Constants.expoConfig?.version ?? "1",
  dehydrateOptions: { shouldDehydrateQuery: (q: { queryKey: readonly unknown[]; state: { status: string } }) => q.state.status === "success" && KEEP.has(String(q.queryKey[0])) },
};

/** Log out: nothing about this host or their guests stays on the phone. */
export async function forgetData() {
  await queryClient.cancelQueries();
  queryClient.clear();
  await persister.removeClient();
}

export function useApi<T>(key: readonly unknown[], path: string, opts: { enabled?: boolean; keep?: boolean; staleTime?: number } = {}) {
  return useQuery<T>({
    queryKey: key,
    queryFn: ({ signal }) => api<T>(path, { signal }),
    enabled: opts.enabled ?? true,
    ...(opts.staleTime !== undefined ? { staleTime: opts.staleTime } : {}),
    ...(opts.keep ? { placeholderData: keepPreviousData } : {}),
  });
}

/** Coming to a tab: read again whatever is older than half a minute. */
export const refreshStale = () => queryClient.refetchQueries({ type: "active", stale: true });
/** After any change: everything on screen is read again, so the app and the website always agree. */
export const refreshAll = () => queryClient.invalidateQueries();
