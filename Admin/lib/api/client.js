import axios from "axios";

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "");

export const USE_SAMPLE_DATA = process.env.NEXT_PUBLIC_USE_SAMPLE_DATA === "true";

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.errors = data?.errors ?? null;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

export async function apiGet(path, { params, signal } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError(
      "NEXT_PUBLIC_API_BASE_URL is not set. Please set it in your .env.local file.",
      0,
    );
  }

  const cleanParams = Object.fromEntries(
    Object.entries(params ?? {}).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

  try {
    const response = await apiClient.get(path, { params: cleanParams, signal });
    return response.data;
  } catch (error) {
    if (axios.isCancel(error) || error.name === "CanceledError" || error.name === "AbortError") {
      const abortError = new Error("Request aborted");
      abortError.name = "AbortError";
      throw abortError;
    }

    if (error.response) {
      throw new ApiError(
        error.response.data?.message ||
          `The API responded with ${error.response.status} ${error.response.statusText || ""}.`.trim(),
        error.response.status,
        error.response.data ?? null,
      );
    }

    throw new ApiError(`Could not reach the API at ${API_BASE_URL}.`, 0);
  }
}

export async function apiPost(path, body, { signal } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError(
      "NEXT_PUBLIC_API_BASE_URL is not set. Copy .env.local.example to .env.local and point it at your Lambda stage.",
      0,
    );
  }

  try {
    const response = await apiClient.post(path, body, {
      headers: { "Content-Type": "application/json" },
      signal,
    });
    return response.data;
  } catch (error) {
    if (axios.isCancel(error) || error.name === "CanceledError" || error.name === "AbortError") {
      const abortError = new Error("Request aborted");
      abortError.name = "AbortError";
      throw abortError;
    }

    if (error.response) {
      throw new ApiError(
        error.response.data?.message ||
          `The API responded with ${error.response.status} ${error.response.statusText || ""}.`.trim(),
        error.response.status,
        error.response.data ?? null,
      );
    }

    throw new ApiError(`Could not reach the API at ${API_BASE_URL}.`, 0);
  }
}
