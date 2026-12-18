
import { Link } from 'react-router-dom'
import '../components/Card.css'
import './ProfilePage.css'

export default function ProfilePage({ user }) {
  const email = user?.email || 'Не указан'
  const initial = email !== 'Не указан'
    ? email[0].toUpperCase()
    : 'П'

  return (
    <main className="page-container profile-page">

      <header className="profile-header">
        <h1 className="profile-title">Личный кабинет</h1>
        <p className="profile-description">
          Управляйте своим профилем и следите за результатами обучения.
        </p>
      </header>

      {/* Информация о пользователе */}

      <section className="card profile-main-card">
        <div className="card__content">

          <div className="profile-identity">
            <div className="profile-avatar">
              {initial}
            </div>

            <div>
              <h2>Мой профиль</h2>
              <p>{email}</p>
            </div>
          </div>

          <div className="profile-details">

            <div className="profile-detail-row">
              <span>Имя</span>
              <strong>Не указано</strong>
            </div>

            <div className="profile-detail-row">
              <span>Электронная почта</span>
              <strong>{email}</strong>
            </div>

            <div className="profile-detail-row">
              <span>Статус аккаунта</span>
              <strong className="profile-status">
                Активен
              </strong>
            </div>

          </div>

          <p className="profile-hint">
            Редактирование личных данных пока не подключено.
          </p>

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
              <strong className="profile-stat-value">—</strong>
            </div>
          </div>

          <div className="card profile-stat-card">
            <div className="card__content">
              <span className="profile-stat-label">
                Средний результат
              </span>
              <strong className="profile-stat-value">—</strong>
            </div>
          </div>

          <div className="card profile-stat-card">
            <div className="card__content">
              <span className="profile-stat-label">
                Лучший результат
              </span>
              <strong className="profile-stat-value">—</strong>
            </div>
          </div>

        </div>

        <p className="profile-hint">
          Статистика появится после подключения сохранения результатов тестирования.
        </p>
      </section>


      {/* Настройки */}

      <section className="card profile-settings-card">
        <div className="card__content">
          <h2 className="card__title">Настройки аккаунта</h2>

          <p className="card__description">
            В дальнейшем здесь можно будет изменить имя,
            электронную почту и пароль.
          </p>

          <p className="profile-hint">
            Функции редактирования пока находятся в разработке.
          </p>
        </div>
      </section>


      {/* Удаление аккаунта */}

      <section className="profile-delete-section">
        <h2>Удаление аккаунта</h2>

        <p>
          Здесь в будущем можно будет удалить свой аккаунт
          и связанные с ним данные.
        </p>

        <p className="profile-hint">
          Функция пока недоступна.
        </p>
      </section>


      <div className="profile-actions">
        <Link to="/tests" className="button button-primary">
          Перейти к тестам
        </Link>
      </div>

    </main>
  )
}
