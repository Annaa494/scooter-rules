import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'

export default function HomePage() {
  const [topics, setTopics] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.getTopics().then(setTopics).catch((e) => setError(e.message))
  }, [])

  return (
    <div>
      <h1>Правила для электросамокатов</h1>
      <p style={{ color: '#555' }}>Выберите тему, чтобы изучить правила и штрафы.</p>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      <div style={{ display: 'grid', gap: 12 }}>
        {topics.map((t) => (
          <Link
            key={t.id}
            to={`/topics/${t.id}`}
            style={{
              display: 'block',
              border: '1px solid #e5e5e5',
              borderRadius: 8,
              padding: 16,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <h3 style={{ margin: 0 }}>{t.title}</h3>
            <p style={{ margin: '4px 0 0', color: '#555' }}>{t.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}