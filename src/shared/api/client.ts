import { z } from 'zod'

export interface RequestConfig extends RequestInit {
  params?: Record<string, string | number | boolean>
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export async function apiClient<T>(
  endpoint: string,
  schema: z.ZodType<T>,
  config: RequestConfig = {},
): Promise<T> {
  const { params, ...fetchConfig } = config

  // 전체 URL이 들어오면 BASE_URL을 붙이지 않음
  const isFullUrl = endpoint.startsWith('http://') || endpoint.startsWith('https://')
  let url = isFullUrl ? endpoint : `${BASE_URL}${endpoint}`

  if (params) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      searchParams.append(key, String(value))
    })
    url += `?${searchParams.toString()}`
  }

  const response = await fetch(url, {
    ...fetchConfig,
    headers: {
      'Content-Type': 'application/json',
      ...fetchConfig.headers,
    },
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)
    throw new ApiError(
      errorData?.message ?? `HTTP Error: ${response.status}`,
      response.status,
      errorData,
    )
  }

  const data = await response.json()

  const result = schema.safeParse(data)

  if (!result.success) {
    console.error('API Response Validation Error:', result.error.issues)
    if (import.meta.env.DEV) {
      throw new Error(`API Response Validation Failed: ${result.error.message}`)
    }
    return data as T
  }

  return result.data
}

export const api = {
  get: <T>(endpoint: string, schema: z.ZodType<T>, config?: RequestConfig) =>
    apiClient(endpoint, schema, { ...config, method: 'GET' }),

  post: <T>(endpoint: string, schema: z.ZodType<T>, body: unknown, config?: RequestConfig) =>
    apiClient(endpoint, schema, {
      ...config,
      method: 'POST',
      body: JSON.stringify(body),
    }),

  put: <T>(endpoint: string, schema: z.ZodType<T>, body: unknown, config?: RequestConfig) =>
    apiClient(endpoint, schema, {
      ...config,
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  patch: <T>(endpoint: string, schema: z.ZodType<T>, body: unknown, config?: RequestConfig) =>
    apiClient(endpoint, schema, {
      ...config,
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  delete: <T>(endpoint: string, schema: z.ZodType<T>, config?: RequestConfig) =>
    apiClient(endpoint, schema, { ...config, method: 'DELETE' }),
}
