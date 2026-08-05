const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const body = await response.json();
      message = body.message || body.detail || message;
    } catch {
      // response wasn't JSON - fall back to statusText
    }
    throw new ApiError(response.status, message);
  }

  return response.json() as Promise<T>;
}

export interface StoreWeatherPayload {
  latitude: number;
  longitude: number;
  start_date: string;
  end_date: string;
}

export interface StoreWeatherResponse {
  status: string;
  file: string;
}

export interface FileMetadata {
  name: string;
  size: number;
  created_at: string;
}

export interface ListFilesResponse {
  files: FileMetadata[];
}

export interface OpenMeteoDaily {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max: number[];
  apparent_temperature_min: number[];
}

export interface WeatherFileContent {
  latitude: number;
  longitude: number;
  daily: OpenMeteoDaily;
  [key: string]: unknown;
}

export function storeWeatherData(payload: StoreWeatherPayload) {
  return request<StoreWeatherResponse>("/store-weather-data", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listWeatherFiles() {
  return request<ListFilesResponse>("/list-weather-files");
}

export function getWeatherFileContent(fileName: string) {
  return request<WeatherFileContent>(
    `/weather-file-content/${encodeURIComponent(fileName)}`
  );
}
