// Every request to Eco Tax Pay goes through here: the same server, accounts and data as the website.
import Constants from "expo-constants";
import { Platform } from "react-native";

// In a browser (testing only) the page and the server share an address.
export const API_URL: string = Platform.OS === "web" ? "" : String(Constants.expoConfig?.extra?.apiUrl ?? "https://app.ecotaxpay.com").replace(/\/$/, "");

export type ErrorCode = "offline" | "busy" | "auth" | "closed" | "other";
export class ApiError extends Error {
  constructor(message: string, readonly code: ErrorCode, readonly status = 0, readonly bad: string[] = []) {
    super(message);
  }
}

let token: string | null = null;
let language = "en";
let onAuth: (code: "auth" | "closed") => void = () => undefined;
export const setApiToken = (v: string | null) => { token = v; };
export const setApiLanguage = (v: string) => { language = v; };
export const onAuthProblem = (fn: typeof onAuth) => { onAuth = fn; };
export const authHeaders = (): Record<string, string> => ({ "Accept-Language": language, ...(token ? { Authorization: `Bearer ${token}` } : {}) });

const TIMEOUT = 30_000;
const BUSY_RETRIES = [1500, 3000, 5000];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Options = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown; form?: FormData; signal?: AbortSignal };

export async function api<T>(path: string, { method = "GET", body, form, signal }: Options = {}): Promise<T> {
  const sentToken = token;
  for (let attempt = 0; ; attempt++) {
    const ctrl = new AbortController();
    const stop = () => ctrl.abort();
    if (signal?.aborted) stop();
    signal?.addEventListener("abort", stop);
    const timer = setTimeout(stop, TIMEOUT);
    let res: Response;
    try {
      res = await fetch(`${API_URL}${path}`, {
        method,
        headers: { Accept: "application/json", ...authHeaders(), ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
        body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
        credentials: "omit",
        signal: ctrl.signal,
      });
    } catch (err) {
      if (signal?.aborted) throw err;
      // Not retried: the request may have arrived, and confirming or creating twice must stay the host's choice.
      throw new ApiError("offline", "offline");
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", stop);
    }
    const json = (res.headers.get("content-type") ?? "").includes("application/json");
    // The server is restarting for an update: it never saw the request, so sending it again is safe.
    if (res.status >= 502 && res.status <= 504 && attempt < BUSY_RETRIES.length) {
      await sleep(BUSY_RETRIES[attempt]);
      continue;
    }
    if (!json) throw new ApiError("busy", "busy", res.status);
    const data = await res.json().catch(() => ({}));
    if (res.ok) return data as T;
    const code: ErrorCode = data.code === "closed" ? "closed" : res.status === 401 && path !== "/api/mobile/v1/session" ? "auth" : "other";
    // Ignore an answer to a login that has since been replaced (e.g. right after changing the password).
    if ((code === "auth" || code === "closed") && sentToken === token) onAuth(code);
    throw new ApiError(String(data.error ?? ""), code, res.status, Array.isArray(data.bad) ? data.bad : []);
  }
}
