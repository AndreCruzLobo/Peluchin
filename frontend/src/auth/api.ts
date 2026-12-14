interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  token?: string | null
  body?: unknown
}

interface ApiErrorResponse {
  message?: string | string[]
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

export async function apiRequest<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (options.token) headers.Authorization = `Bearer ${options.token}`

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'No se pudo conectar con la API. Verifica que el backend esté activo y que CORS permita este origen.',
        { cause: error },
      )
    }
    throw error
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as ApiErrorResponse
    const message = Array.isArray(body.message)
      ? body.message.join(' ')
      : body.message
    throw new Error(message || `La solicitud falló (${response.status}).`)
  }

  return (await response.json()) as T
}
