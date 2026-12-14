import axios, { AxiosError } from "axios";
import { environment } from "./environment";
import { useSessionStore } from "../features/authentication/sessionStore";

export const httpClient = axios.create({
  baseURL: environment.apiBaseUrl,
  headers: { Accept: "application/json", "Content-Type": "application/json", "X-Platform": "web" },
});

httpClient.interceptors.request.use((config) => {
  const token = useSessionStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

httpClient.interceptors.response.use(undefined, (error: AxiosError<{ message?: string }>) => {
  if (error.response?.status === 401) useSessionStore.getState().clearSession();
  return Promise.reject(error);
});
