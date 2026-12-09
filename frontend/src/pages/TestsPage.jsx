import { Link } from 'react-router-dom'
import { tests } from '../data(temporary)/tests'

export default function TestsPage() {
  return (
    <div>
      <h1>Тестирование</h1>
      <p style={{ color: '#555' }}>
        Выберите тест, чтобы проверить свои знания правил управления СИМ.
      </p>

      <div style={{ display: 'grid', gap: 12 }}>
        {tests.map((test) => (
          <Link
            key={test.id}
            to={`/tests/${test.id}`}
            style={{
              display: 'block',
              border: '1px solid #e5e5e5',
              borderRadius: 8,
              padding: 16,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <h3 style={{ margin: 0 }}>{test.title}</h3>

            <p style={{ margin: '4px 0 12px', color: '#555' }}>
              {test.description}
            </p>

            <div style={{
              display: 'flex',
              gap: 20,
              color: '#777',
              fontSize: 14,
            }}>
              <span>⏱ {test.duration} мин.</span>
              <span>Вопросов: {test.questions}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}