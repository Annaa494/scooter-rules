
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken } from '../api'
import '../components/Card.css'
import './ProfilePage.css'

export default function ProfilePage({ onLogout }) {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const [stats, setStats] = useState({
    completed_tests: 0,
    average_percentage: 0,
    best_percentage: 0
  })

  const [results, setResults] = useState([])

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [deletePassword, setDeletePassword] = useState('')

  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  // Загружаем профиль, статистику и историю

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await api.me()

        if (active) {
          setProfile(data)
          setName(data.name || '')
          setEmail(data.email || '')
        }
      } catch (e) {
        if (active) setError(e.message)
      } finally {
        if (active) setLoading(false)
      }

      try {
        const data = await api.getMyStats()
        if (active) setStats(data)
      } catch (e) {
        console.error('Ошибка загрузки статистики:', e)
      }

      try {
        const data = await api.getMyResults()
        if (active) setResults(data)
      } catch (e) {
        console.error('Ошибка загрузки истории:', e)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  // Сохранение имени и email

  const handleProfileSave = async (e) => {
    e.preventDefault()

    setSavingProfile(true)
    setError('')
    setMessage('')

    try {
      const updated = await api.updateProfile({
        name,
        email
      })

      setProfile(updated)
      setName(updated.name || '')
      setEmail(updated.email)
      setMessage('Данные профиля успешно обновлены.')
    } catch (e) {
      setError(e.message)
    } finally {
      setSavingProfile(false)
    }
  }

  // Смена пароля

  const handlePasswordChange = async (e) => {
    e.preventDefault()

    setPasswordError('')
    setPasswordMessage('')

    if (newPassword.length < 8) {
      setPasswordError('Новый пароль должен содержать минимум 8 символов.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Новые пароли не совпадают.')
      return
    }

    setSavingPassword(true)

    try {
      await api.changePassword({
        current_password: currentPassword,
        new_password: newPassword
      })

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')

      setPasswordMessage('Пароль успешно изменён.')
    } catch (e) {
      setPasswordError(e.message)
    } finally {
      setSavingPassword(false)
    }
  }

  // Удаление аккаунта

  const handleDeleteAccount = async (e) => {
    e.preventDefault()

    setDeleteError('')

    const confirmed = window.confirm(
      'Ты действительно хочешь удалить аккаунт? Это действие нельзя отменить.'
    )

    if (!confirmed) return

    setDeleting(true)

    try {
      await api.deleteAccount(deletePassword)

      clearToken()

      if (onLogout) {
        onLogout()
      }

      navigate('/login', { replace: true })
    } catch (e) {
      setDeleteError(e.message)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <main className="page-container profile-page">
        <p>Загрузка профиля…</p>
      </main>
    )
  }

  if (error && !profile) {
    return (
      <main className="page-container profile-page">
        <p className="profile-error">{error}</p>
      </main>
    )
  }

  const initial = (profile?.name || profile?.email || 'П')[0]
    .toUpperCase()

  return (
    <main className="page-container profile-page">

      <header className="profile-header">
        <h1 className="profile-title">Личный кабинет</h1>
        <p className="profile-description">
          Управляйте своим профилем и следите за результатами обучения.
        </p>
      </header>

      {/* Профиль */}

      <section className="card profile-main-card">
        <div className="card__content">

          <div className="profile-identity">


            <div>
              <h2>{profile?.name || 'Пользователь'}</h2>
              <p>{profile?.email}</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave}>
            <div className="profile-form-field">
              <label htmlFor="profile-name">Имя</label>
              <input
                id="profile-name"
                className="profile-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                placeholder="Введите имя"
              />
            </div>

            <div className="profile-form-field">
              <label htmlFor="profile-email">Электронная почта</label>
              <input
                id="profile-email"
                className="profile-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>


            {error && <p className="profile-error">{error}</p>}
            {message && <p className="profile-success">{message}</p>}

            <button
              type="submit"
              className="button button-primary"
              disabled={savingProfile}
            >
              {savingProfile ? 'Сохранение...' : 'Сохранить изменения'}
            </button>
          </form>
        </div>
      </section>

      {/* Статистика */}

      <section className="profile-section">
        <h2>Моя статистика</h2>

        <div className="profile-stats-grid">

          <div className="card profile-stat-card">
            <div className="card__content">
              <span className="profile-stat-label">
                Пройдено тестов
              </span>
              <strong className="profile-stat-value">
                {stats.completed_tests}
              </strong>
            </div>
          </div>

          <div className="card profile-stat-card">
            <div className="card__content">
              <span className="profile-stat-label">
                Средний результат
              </span>
              <strong className="profile-stat-value">
                {stats.average_percentage}%
              </strong>
            </div>
          </div>

          <div className="card profile-stat-card">
            <div className="card__content">
              <span className="profile-stat-label">
                Лучший результат
              </span>
              <strong className="profile-stat-value">
                {stats.best_percentage}%
              </strong>
            </div>
          </div>

        </div>
      </section>

      {/* История тестов */}

{/* История тестов */}

<section className="profile-history-section">
  <details className="profile-history-details">
    <summary className="profile-history-summary">
      <span>История прохождения</span>
      <span className="profile-history-count">
        {results.length}
      </span>
    </summary>

    {results.length === 0 ? (
      <p className="profile-hint">
        Вы пока не проходили тесты.
      </p>
    ) : (
      <div className="profile-history-list">
        {results.map((result) => (
          <article
            key={result.id}
            className="card profile-history-card"
          >
            <div className="card__content">
              <div className="profile-history-top">
                <h3>{result.test_title}</h3>
                <strong>{result.percentage}%</strong>
              </div>

              <p>
                Правильных ответов: {result.correct_answers} из{' '}
                {result.total_questions}
              </p>

              <span className="profile-history-date">
                {new Date(result.created_at).toLocaleString('ru-RU')}
              </span>
            </div>
          </article>
        ))}
      </div>
    )}
  </details>
</section>

      {/* Смена пароля */}

      <section className="profile-separated-section">
        <div className="card__content">
          <h2 className="card__title">Смена пароля</h2>

          <form onSubmit={handlePasswordChange}>
            <div className="profile-form-field">
              <label htmlFor="current-password">Текущий пароль</label>
              <input
                id="current-password"
                className="profile-input"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="profile-form-field">
              <label htmlFor="new-password">Новый пароль</label>
              <input
                id="new-password"
                className="profile-input"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>

            <div className="profile-form-field">
              <label htmlFor="confirm-password">
                Повторите новый пароль
              </label>
              <input
                id="confirm-password"
                className="profile-input"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>

            {passwordError && (
              <p className="profile-error">{passwordError}</p>
            )}

            {passwordMessage && (
              <p className="profile-success">{passwordMessage}</p>
            )}

            <button
              type="submit"
              className="button button-primary"
              disabled={savingPassword}
            >
              {savingPassword ? 'Сохранение...' : 'Изменить пароль'}
            </button>
          </form>
        </div>
      </section>

      {/* Удаление аккаунта */}

      <section className="profile-separated-section">
        <h2>Удаление аккаунта</h2>

        <p>
          Удаление аккаунта приведёт к удалению профиля
          и сохранённой истории тестирования.
        </p>

        <form onSubmit={handleDeleteAccount}>
          <div className="profile-form-field">
            <label htmlFor="delete-password">
              Введите пароль для подтверждения
            </label>
            <input
              id="delete-password"
              className="profile-input"
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              required
            />
          </div>

          {deleteError && (
            <p className="profile-error">{deleteError}</p>
          )}

          <button
            type="submit"
            className="button button-danger"
            disabled={deleting}
          >
            {deleting ? 'Удаление...' : 'Удалить аккаунт'}
          </button>
        </form>
      </section>

    </main>
  )
}
