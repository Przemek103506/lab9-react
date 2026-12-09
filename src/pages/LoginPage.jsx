import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { authApi } from "../api/authApi"

function validateLogin(form) {
  const errors = {}
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    errors.email = "Niepoprawny adres e-mail"
  }
  if (!form.password) {
    errors.password = "Hasło jest wymagane"
  }
  return errors
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname ?? "/students"

  const [form, setForm] = useState({ email: "", password: "" })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [saving, setSaving] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm(current => ({
      ...current,
      [name]: value
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError("")

    const nextErrors = validateLogin(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      const data = await authApi.login({
        email: form.email.trim().toLowerCase(),
        password: form.password
      })

      localStorage.setItem("accessToken", data.accessToken)
      localStorage.setItem("authUser", JSON.stringify(data.user))

      navigate(from, { replace: true })
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section aria-label="Logowanie użytkownika" className="student-card">
      <h2>Logowanie</h2>

      {location.state?.registered && (
        <p role="status">Konto zostało utworzone. Możesz się teraz zalogować.</p>
      )}

      {formError && <p role="alert">{formError}</p>}

      <form onSubmit={handleSubmit} noValidate className="student-form">
        <div className="form-group">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && <p role="alert">{errors.email}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Hasło</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
          />
          {errors.password && <p role="alert">{errors.password}</p>}
        </div>

        <button type="submit" disabled={saving}>
          {saving ? "Logowanie..." : "Zaloguj się"}
        </button>
      </form>

      <p>
        Nie masz jeszcze konta? <Link to="/register">Zarejestruj się</Link>
      </p>
    </section>
  )
}