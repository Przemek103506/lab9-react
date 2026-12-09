import { request } from "./http"

export const authApi = {
  register(data) {
    return request("/auth/register", {
      method: "POST",
      body: JSON.stringify(data)
    })
  },
  login(data) {
    return request("/auth/login", {
      method: "POST",
      body: JSON.stringify(data)
    })
  }
}