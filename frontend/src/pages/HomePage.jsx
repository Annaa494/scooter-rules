import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import '../components/Card.css'
import './HomePage.css'

export default function HomePage() {
  const [topics, setTopics] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.getTopics()
      .then(setTopics)
      .catch((e) => setError(e.message))
  }, [])

  return (
    <main className="page-container home-page">
      <header className="home-page-header">
        <h1 className="home-page-title">
          Правила для электросамокатов
        </h1>

        <p className="home-page-description">
          Выберите тему, чтобы изучить правила и штрафы.
        </p>
      </header>

      {error && (
        <p className="home-page-error" role="alert">
          {error}
        </p>
      )}

      <section className="topics-grid" aria-label="Темы правил">
        {topics.map((topic) => (
          <Link
            key={topic.id}
            to={`/topics/${topic.id}`}
            className="card topic-card"
          >
            <div className="card__content">
              <h2 className="card__title">
                {topic.title}
              </h2>

              <p className="card__description">
                {topic.description}
              </p>
            </div>
          </Link>
        ))}
      </section>
    </main>
  )
}