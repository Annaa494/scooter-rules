import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { tests } from '../data(temporary)/tests'
import { testQuestions } from '../data(temporary)/testQuestions'
import "../components/Button.css"

export default function TestPage() {
  const { id } = useParams()

  const test = tests.find((t) => t.id === id)
  const questions = testQuestions[id] || []

  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [finished, setFinished] = useState(false)
    const [started, setStarted] = useState(false)

  if (!test) {
    return (
      <div>
        <h2>Тест не найден</h2>
        <Link to="/tests" >Вернуться к тестам</Link>
      </div>
    )
  }
if (!started) {
  return (
    <div>
      <Link to="/tests">← Все тесты</Link>

      <h1>{test.title}</h1>

      <p>{test.description}</p>

      <p>Время прохождения: {test.duration} мин.</p>
      <p>Количество вопросов: {test.questions}</p>

      <button
          className="button button-primary"
        onClick={() => setStarted(true)}
        disabled={questions.length === 0}
      >
        Начать тест
      </button>

      {questions.length === 0 && (
        <p>Вопросы пока не добавлены.</p>
      )}
    </div>
  )
}

  if (questions.length === 0) {
    return (
      <div>
        <h2>{test.title}</h2>
        <p>Вопросы для этого теста пока не добавлены.</p>
        <Link to="/tests">Вернуться к тестам</Link>
      </div>
    )
  }

  const question = questions[currentIndex]
  const selectedAnswer = answers[question.id]

  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctAnswer
  ).length

  const handleAnswer = (optionIndex) => {
    setAnswers((prev) => ({
      ...prev,
      [question.id]: optionIndex,
    }))
  }

  const handleNext = () => {
    if (currentIndex === questions.length - 1) {
      setFinished(true)
    } else {
      setCurrentIndex((prev) => prev + 1)
    }
  }

  const handleRestart = () => {
  setCurrentIndex(0)
  setAnswers({})
  setFinished(false)
  setStarted(false)
}

  if (finished) {
    const percentage = Math.round(
      (correctCount / questions.length) * 100
    )

    return (
      <div>
        <h1>Тест завершён!</h1>

        <h2>{test.title}</h2>

        <p>
          Правильных ответов: {correctCount} из {questions.length}
        </p>

        <h2>{percentage}%</h2>

        <button onClick={handleRestart} className="button button-primary">
          Пройти ещё раз
        </button>

        <Link to="/tests" style={{ marginLeft: 12 }}>
          К каталогу тестов
        </Link>
      </div>
    )
  }

  return (
    <div>
      <Link to="/tests">← Все тесты</Link>

      <h1>{test.title}</h1>

      <p>
        Вопрос {currentIndex + 1} из {questions.length}
      </p>

      <div
        style={{
          height: 6,
          background: '#e5e5e5',
          borderRadius: 10,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${((currentIndex) / questions.length) * 100}%`,
            background: '#2563eb',
            borderRadius: 10,
          }}
        />
      </div>

      <h2>{question.text}</h2>

      <div style={{ display: 'grid', gap: 12 }}>
        {question.options.map((option, index) => (
          <button
              className="button button-secondary"
            key={index}
            onClick={() => handleAnswer(index)}
            style={{
              padding: 16,
              borderRadius: 8,
              border: selectedAnswer === index
                ? '2px solid #2563eb'
                : '1px solid #e5e5e5',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            {option}
          </button>
        ))}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 24,
          gap: 12,
        }}
      >
        <button
            className="button button-primary"
          onClick={() => setCurrentIndex((prev) => prev - 1)}
          disabled={currentIndex === 0}
        >
          Назад
        </button>

        <button
            className="button button-primary"
          onClick={handleNext}
          disabled={selectedAnswer === undefined}
        >
          {currentIndex === questions.length - 1
            ? 'Завершить тест'
            : 'Далее'}
        </button>
      </div>
    </div>
  )
}