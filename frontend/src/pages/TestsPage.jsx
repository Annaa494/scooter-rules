import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import '../components/Card.css'
import './TestsPage.css'

export default function TestsPage() {
  const [tests, setTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getTests()
      .then(setTests)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="page-container tests-page">
      <header className="tests-page-header">
        <h1 className="tests-page-title">Тестирование</h1>

        <p className="tests-page-description">
          Выберите тест, чтобы проверить свои знания правил
          управления СИМ.
        </p>
      </header>

      {loading && (
        <p className="tests-loading">Загрузка тестов…</p>
      )}

      {error && (
        <p className="tests-page-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && tests.length === 0 && (
        <p className="tests-empty">
          Пока нет доступных тестов.
        </p>
      )}

      {!loading && !error && tests.length > 0 && (
        <section className="tests-grid" aria-label="Список тестов">
          {tests.map((test) => (
            <Link
              key={test.id}
              to={`/tests/${test.id}`}
              className="card test-card"
            >
              <div className="card__content">
                <h2 className="card__title">
                  {test.title}
                </h2>

                <p className="card__description">
                  {test.description}
                </p>

                <div className="test-card-meta">
                  <span>⏱ {test.duration} мин.</span>
                  <span>Вопросов: {test.questions}</span>
                </div>
              </div>
            </Link>
          ))}
        </section>
      )}
    </main>
  )
}
