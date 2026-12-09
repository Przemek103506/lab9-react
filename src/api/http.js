const API_URL = import.meta.env.VITE_API_URL

if (!API_URL) {
  throw new Error("Brak zmiennej VITE_API_URL")
}

let onUnauthorized = null

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

function getAccessToken() {
  return localStorage.getItem("accessToken")
}

export async function request(path, options = {}) {
  const headers = new Headers(options.headers ?? {})
  const token = getAccessToken()

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json")
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers
    })
  } catch (error) {
    if (error.name === "AbortError") throw error
    const networkError = new Error("Brak połączenia z serwerem API.")
    networkError.status = 0
    throw networkError
  }

  if (response.status === 401 && token && onUnauthorized) {
    onUnauthorized()
  }

  const contentType = response.headers.get("content-type") ?? ""
  let data = null

  if (response.status !== 204) {
    if (contentType.includes("json")) {
      data = await response.json()
    } else {
      data = await response.text()
    }
  }

  if (!response.ok) {
    const error = new Error(
      data?.detail ??
      data?.message ??
      `Żądanie zakończone statusem ${response.status}`
    )
    error.status = response.status
    error.details = data
    throw error
  }

  return data
}