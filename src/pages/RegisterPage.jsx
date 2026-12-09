import { useState } from "react"
import { Link, useNavigate } from "react-router"
import { authApi } from "../api/authApi"

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: ""
}

function validateRegister(form) {
  const errors = {}
  const firstName = form.firstName.trim()
  const lastName = form.lastName.trim()
  const email = form.email.trim()

  if (firstName.length < 2 || firstName.length > 80) {
    errors.firstName = "Imię: od 2 do 80 znaków"
  }
  if (lastName.length < 2 || lastName.length > 80) {
    errors.lastName = "Nazwisko: od 2 do 80 znaków"
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "Niepoprawny adres e-mail"
  }
  if (form.password.length < 10) {
    errors.password = "Hasło: co najmniej 10 znaków"
  } else if (new TextEncoder().encode(form.password).length > 72) {
    errors.password = "Hasło: najwyżej 72 bajty"
  }

  return errors
}

function mapServerErrors(error) {
  if (error.status === 409) {
    return { email: "Ten adres e-mail jest już zajęty." }
  }
  const list = error.details?.errors ?? []
  return Object.fromEntries(list.map(item => [item.field, item.message]))
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [serverErrors, setServerErrors] = useState({})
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
    setServerErrors({})

    const nextErrors = validateRegister(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      await authApi.register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password
      })
      navigate("/login", { state: { registered: true } })
    } catch (err) {
      setFormError(err.message)
      setServerErrors(mapServerErrors(err))
    } finally {
      setSaving(false)
    }
  }

  const firstNameError = errors.firstName ?? serverErrors.firstName
  const lastNameError = errors.lastName ?? serverErrors.lastName
  const emailError = errors.email ?? serverErrors.email
  const passwordError = errors.password ?? serverErrors.password

  return (
    <section aria-label="Rejestracja użytkownika" className="student-card">
      <h2>Rejestracja</h2>

      {formError && <p role="alert">{formError}</p>}

      <form onSubmit={handleSubmit} noValidate className="student-form">
        <div className="form-group">
          <label htmlFor="firstName">Imię</label>
          <input
            id="firstName"
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
          />
          {firstNameError && <p role="alert">{firstNameError}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="lastName">Nazwisko</label>
          <input
            id="lastName"
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
          />
          {lastNameError && <p role="alert">{lastNameError}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
          />
          {emailError && <p role="alert">{emailError}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Hasło (min. 10 znaków)</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
          />
          {passwordError && <p role="alert">{passwordError}</p>}
        </div>

        <button type="submit" disabled={saving}>
          {saving ? "Rejestrowanie..." : "Zarejestruj się"}
        </button>
      </form>

      <p>
        Masz już konto? <Link to="/login">Zaloguj się</Link>
      </p>
    </section>
  )
}