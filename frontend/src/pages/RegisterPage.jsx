import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, setToken } from '../api'

export default function RegisterPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { access_token } = await api.register(email, password)
      setToken(access_token)
      onLogin(await api.me())
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 360, margin: '0 auto', display: 'grid', gap: 12 }}>
      <h1>Регистрация</h1>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Пароль (мин. 6 символов)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
      {error && <p style={{ color: 'crimson', margin: 0 }}>{error}</p>}
      <button disabled={busy}>{busy ? 'Создаём…' : 'Создать аккаунт'}</button>
      <p style={{ margin: 0 }}>
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </form>
  )
}