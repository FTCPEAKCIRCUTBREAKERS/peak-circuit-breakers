import { API_BASE } from "./config";

const TOKEN_KEY = "hq_session_token";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Private browsing can block storage. The app will still ask for a sign in.
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function api<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
    ...(token ? { "x-hq-session": token } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    throw new ApiError("Cannot reach the Team HQ server. Check your connection, or ask the site owner to start the server.", 0);
  }
  let payload: any = null;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("The Team HQ server did not return valid data.", response.status);
  }
  if (!response.ok) {
    const fallback =
      response.status === 404
        ? "Team HQ was not found on this server."
        : `Request failed (${response.status})`;
    throw new ApiError(payload?.error || fallback, response.status);
  }
  return payload as T;
}

export function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}
