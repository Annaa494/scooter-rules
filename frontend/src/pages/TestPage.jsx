import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'

import '../components/Button.css'
import '../components/Card.css'
import './TestPage.css'
import { api, getToken } from '../api'


export default function TestPage() {
  const { id } = useParams()

  const [test, setTest] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [finished, setFinished] = useState(false)
  const [started, setStarted] = useState(false)

  const [savingResult, setSavingResult] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  // Загружаем тест и его вопросы с сервера

  useEffect(() => {
    let isActive = true

    setLoading(true)
    setError('')
    setTest(null)
    setQuestions([])

    // Сбрасываем прохождение при смене теста
    setCurrentIndex(0)
    setAnswers({})
    setFinished(false)
    setStarted(false)

    api.getTest(id)
      .then((data) => {
        if (!isActive) return

        setTest(data.test)
        setQuestions(data.questions || [])
      })
      .catch((e) => {
        if (isActive) {
          setError(e.message)
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [id])


  // Экран загрузки

  if (loading) {
    return (
      <main className="page-container test-page">
        <p className="test-loading">Загрузка теста…</p>
      </main>
    )
  }


  // Ошибка загрузки

  if (error) {
    return (
      <main className="page-container test-page">
        <p className="test-page-error" role="alert">
          {error}
        </p>

        <Link to="/tests" className="test-back-link">
          Вернуться к тестам
        </Link>
      </main>
    )
  }


  // Тест не найден

  if (!test) {
    return (
      <main className="page-container test-page">
        <h2>Тест не найден</h2>

        <Link to="/tests" className="test-back-link">
          Вернуться к тестам
        </Link>
      </main>
    )
  }


  // Начальный экран теста

  if (!started) {
    return (
      <main className="page-container test-page">
        <Link to="/tests" className="test-back-link">
          ← Все тесты
        </Link>

        <section className="card test-intro-card">
          <div className="card__content">
            <h1 className="test-page-title">
              {test.title}
            </h1>

            <p className="test-page-description">
              {test.description}
            </p>

            <div className="test-details">
              <span>⏱ {test.duration} мин.</span>
              <span>Вопросов: {questions.length}</span>
            </div>

            {questions.length === 0 && (
              <p className="test-empty-message">
                Вопросы пока не добавлены.
              </p>
            )}

            <button
              className="button button-primary"
              onClick={() => setStarted(true)}
              disabled={questions.length === 0}
            >
              Начать тест
            </button>
          </div>
        </section>
      </main>
    )
  }


  // Проверка наличия вопросов

  if (questions.length === 0) {
    return (
      <main className="page-container test-page">
        <h2>{test.title}</h2>

        <p>Вопросы для этого теста пока не добавлены.</p>

        <Link to="/tests" className="test-back-link">
          Вернуться к тестам
        </Link>
      </main>
    )
  }


  // Текущий вопрос

  const question = questions[currentIndex]

  const hasAnswered = Object.prototype.hasOwnProperty.call(
    answers,
    question.id
  )

  const selectedAnswer = answers[question.id]
  const isCorrect = selectedAnswer === question.correctAnswer


  // Подсчёт правильных ответов

  const correctCount = questions.filter(
    (q) =>
      Object.prototype.hasOwnProperty.call(answers, q.id) &&
      answers[q.id] === q.correctAnswer
  ).length


  // Список неправильных ответов

  const wrongAnswers = questions.filter(
    (q) =>
      Object.prototype.hasOwnProperty.call(answers, q.id) &&
      answers[q.id] !== q.correctAnswer
  )


  // Прогресс прохождения

  const progress =
    ((currentIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100


  // Выбор ответа

  const handleAnswer = (optionIndex) => {
    if (hasAnswered) return

    setAnswers((prev) => ({
      ...prev,
      [question.id]: optionIndex,
    }))
  }


  // Переход к следующему вопросу

  const handleFinish = async () => {
  setFinished(true)

  // Анонимные пользователи могут пройти тест,
  // но результат сохраняется только для авторизованных.
  if (!getToken()) {
    setSaveMessage(
      'Войди в аккаунт, чтобы сохранить результат в историю.'
    )
    return
  }

  setSavingResult(true)
  setSaveError('')
  setSaveMessage('')

  try {
    await api.saveTestResult(id, answers)
    setSaveMessage('Результат успешно сохранён в истории!')
  } catch (e) {
    setSaveError(
      `Не удалось сохранить результат: ${e.message}`
    )
  } finally {
    setSavingResult(false)
  }
}

const handleNext = () => {
  if (!hasAnswered) return

  if (currentIndex === questions.length - 1) {
    handleFinish()
  } else {
    setCurrentIndex((prev) => prev + 1)
  }
}


  // Перезапуск теста

  const handleRestart = () => {
    setCurrentIndex(0)
    setAnswers({})
    setFinished(false)
    setStarted(false)
    setSavingResult(false)
    setSaveError('')
    setSaveMessage('')
  }


  // Экран результатов

  if (finished) {
    const percentage = Math.round(
      (correctCount / questions.length) * 100
    )

    return (
      <main className="page-container test-page">
        <section className="test-result">
          <Link to="/tests" className="test-back-link">
            ← Все тесты
          </Link>

          <header className="test-result-header">
            <h1>Тест завершён!</h1>

            <h2>{test.title}</h2>

            <div className="test-result-score">
              <span className="test-result-percentage">
                {percentage}%
              </span>

              <p>
                Правильных ответов: {correctCount} из {questions.length}
              </p>
            </div>
          </header>
          {savingResult && (
              <p className="test-save-message">
                Сохраняем результат...
              </p>
            )}

            {saveMessage && (
              <p className="test-save-message">
                {saveMessage}
              </p>
            )}

            {saveError && (
              <p className="test-page-error" role="alert">
                {saveError}
              </p>
            )}
          {wrongAnswers.length > 0 ? (
            <section className="test-review">
              <h2>Разбор ошибок</h2>

              <p className="test-review-description">
                Посмотри, в каких вопросах ты ошибся,
                и запомни правильные ответы.
              </p>

              <div className="test-review-list">
                {wrongAnswers.map((q) => {
                  const questionNumber =
                    questions.findIndex((item) => item.id === q.id) + 1

                  return (
                    <article
                      key={q.id}
                      className="card test-review-card"
                    >
                      <div className="card__content">
                        <h3 className="card__title">
                          Вопрос {questionNumber}. {q.text}
                        </h3>

                        <p className="test-review-wrong">
                          <strong>Твой ответ:</strong>{' '}
                          {q.options[answers[q.id]]}
                        </p>

                        <p className="test-review-correct">
                          <strong>Правильный ответ:</strong>{' '}
                          {q.options[q.correctAnswer]}
                        </p>

                        <p className="test-review-explanation">
                          {q.explanation ||
                            'Пояснение к этому вопросу пока не добавлено.'}
                        </p>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          ) : (
            <div className="test-all-correct">
              Отличный результат! Все ответы правильные!
            </div>
          )}

          <div className="test-result-actions">
            <button
              onClick={handleRestart}
              className="button button-primary"
            >
              Пройти ещё раз
            </button>

            <Link to="/tests" className="test-back-link">
              К каталогу тестов
            </Link>
          </div>
        </section>
      </main>
    )
  }


  // Экран прохождения теста

  return (
    <main className="page-container test-page">
      <Link to="/tests" className="test-back-link">
        ← Все тесты
      </Link>

      <header className="test-question-header">
        <h1 className="test-page-title">
          {test.title}
        </h1>

        <p className="test-progress-label">
          Вопрос {currentIndex + 1} из {questions.length}
        </p>

        <div
          className="test-progress"
          role="progressbar"
          aria-label="Прогресс теста"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            className="test-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <section className="card test-question-card">
        <div className="card__content">
          <h2 className="test-question-title">
            {question.text}
          </h2>

          <div className="test-options">
            {question.options.map((option, index) => {
              let optionClass = 'button button-secondary test-option'

              if (hasAnswered && index === question.correctAnswer) {
                optionClass += ' test-option-correct'
              } else if (
                hasAnswered &&
                index === selectedAnswer &&
                !isCorrect
              ) {
                optionClass += ' test-option-incorrect'
              }

              return (
                <button
                  type="button"
                  className={optionClass}
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={hasAnswered}
                  aria-pressed={selectedAnswer === index}
                >
                  {option}
                </button>
              )
            })}
          </div>

          {hasAnswered && (
            <div
              className={`test-feedback ${
                isCorrect
                  ? 'test-feedback-correct'
                  : 'test-feedback-incorrect'
              }`}
              role="status"
            >
              <h3>
                {isCorrect ? 'Правильно!' : 'Неправильно'}
              </h3>

              {!isCorrect && (
                <p>
                  Правильный ответ:{' '}
                  <strong>
                    {question.options[question.correctAnswer]}
                  </strong>
                </p>
              )}

              <p>
                {question.explanation ||
                  'Пояснение к этому вопросу пока не добавлено.'}
              </p>
            </div>
          )}

          <div className="test-controls">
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
              disabled={!hasAnswered}
            >
              {currentIndex === questions.length - 1
                ? 'Завершить тест'
                : 'Далее'}
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}