
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import '../components/Card.css'
import './TopicPage.css'

export default function TopicPage() {
  const { id } = useParams()
  const [topic, setTopic] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getTopic(id)
      .then(setTopic)
      .catch((e) => setError(e.message))
  }, [id])

  if (error) {
    return (
      <main className="page-container topic-page">
        <p className="topic-error" role="alert">{error}</p>
      </main>
    )
  }

  if (!topic) {
    return (
      <main className="page-container topic-page">
        <p className="topic-loading" role="status">
          Загрузка…
        </p>
      </main>
    )
  }

  return (
    <main className="page-container topic-page">
      <Link to="/" className="topic-back-link">
        ← На главную
      </Link>

      <header className="topic-page-header">
        <h1 className="topic-page-title">{topic.title}</h1>

        <p className="topic-page-description">
          {topic.description}
        </p>
      </header>

      <section className="rules-grid" aria-label="Правила темы">
        {topic.rules.map((rule, index) => (
          <article key={index} className="card rule-card">
            <div className="card__content">
              <h2 className="card__title">
                {rule.title}
              </h2>

              <p className="rule-card-text">
                {rule.text}
              </p>

              {rule.penalty && rule.penalty !== '—' && (
                <p className="rule-card-penalty">
                  <strong>Штраф:</strong> {rule.penalty}
                </p>
              )}
            </div>
          </article>
        ))}
      </section>
    </main>
  )


}