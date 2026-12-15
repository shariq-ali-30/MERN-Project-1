const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

export async function api(path, options = {}) {
  const token = options.token || (typeof window !== "undefined" ? window.localStorage.getItem("dineflow_token") : null);
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", "Bearer " + token);

  let response;
  try {
    response = await fetch(API_BASE + (path.startsWith("/") ? path : "/" + path), {
      ...options,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new Error("Server se connection nahi ho saka. Backend aur API URL check karein.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Request complete nahi ho saki.");
  }
  return data;
}

export const money = value =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export const shortDate = value =>
  value ? new Intl.DateTimeFormat("en-PK", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value)) : "—";

export const dateForInput = date => {
  const value = new Date(date);
  const offset = value.getTimezoneOffset();
  return new Date(value.getTime() - offset * 60000).toISOString().slice(0, 10);
};
