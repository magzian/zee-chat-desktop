const removeTrailingSlash = (value: string) => value.replace(/\/$/, "");

const browserOrigin = () => {
  if (typeof window === "undefined") return "";
  return window.location.origin;
};

const readUrl = (name: "VITE_API_BASE_URL" | "VITE_SOCKET_URL", fallback: string) =>
  removeTrailingSlash(import.meta.env[name] || fallback);

export const environment = {
  // Production runs behind the same HTTPS origin as the API and Socket.IO server.
  // Local environment overrides are deliberately ignored in production so a
  // developer's localhost values can never be embedded in a deployable bundle.
  apiBaseUrl: import.meta.env.PROD ? "/api" : readUrl("VITE_API_BASE_URL", `${browserOrigin()}/api`),
  socketUrl: import.meta.env.PROD ? browserOrigin() : readUrl("VITE_SOCKET_URL", browserOrigin()),
  isPreviewSession: import.meta.env.VITE_ENABLE_DEV_LOGIN === "true",
};
