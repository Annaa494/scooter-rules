import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'

export default function TopicPage() {
  const { id } = useParams()
  const [topic, setTopic] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getTopic(id).then(setTopic).catch((e) => setError(e.message))
  }, [id])

  if (error) return <p style={{ color: 'crimson' }}>{error}</p>
  if (!topic) return <p>Загрузка…</p>

  return (
    <div>
      <Link to="/">← На главную</Link>
      <h1>{topic.title}</h1>
      <p style={{ color: '#555' }}>{topic.description}</p>
      <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
        {topic.rules.map((r, i) => (
          <div key={i} style={{ border: '1px solid #e5e5e5', borderRadius: 8, padding: 16 }}>
            <h3 style={{ marginTop: 0 }}>{r.title}</h3>
            <p>{r.text}</p>
            {r.penalty && r.penalty !== '—' && (
              <p style={{ color: 'crimson', marginBottom: 0 }}>
                <strong>Штраф:</strong> {r.penalty}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}