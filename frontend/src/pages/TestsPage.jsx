
import { Link } from 'react-router-dom'
import { tests } from '../data(temporary)/tests'
import '../components/Card.css'
import './TestsPage.css'

export default function TestsPage() {
  return (
    <main className="page-container tests-page">
      <header className="tests-page-header">
        <h1 className="tests-page-title">Тестирование</h1>

        <p className="tests-page-description">
          Выберите тест, чтобы проверить свои знания правил
          управления СИМ.
        </p>
      </header>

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
    </main>
  )
}
