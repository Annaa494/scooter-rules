
import { Link, NavLink } from 'react-router-dom'
import './NavBar.css'

export default function NavBar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="navbar-logo">
          <span>СИМ</span>
        </span>
        <span className="navbar-brand-text">
          <strong>ПДД для СИМ</strong>
          <small>Правила и безопасность</small>
        </span>
      </Link>

      <div className="navbar-links">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            isActive ? 'nav-link active' : 'nav-link'
          }
        >
          Правила
        </NavLink>

        <NavLink
          to="/tests"
          className={({ isActive }) =>
            isActive ? 'nav-link nav-link-tests active' : 'nav-link nav-link-tests'
          }
        >
          Проверка знаний
        </NavLink>
      </div>

      <div className="navbar-account">
        {user ? (
  <>
    <NavLink
      to="/profile"
      className={({ isActive }) =>
        isActive
          ? 'nav-link navbar-profile active'
          : 'nav-link navbar-profile'
      }
    >
      Личный кабинет
    </NavLink>

    <button className="nav-button" onClick={onLogout}>
      Выйти
    </button>
  </>
) : (
          <>
            <NavLink to="/login" className="nav-link">
              Войти
            </NavLink>
            <NavLink to="/register" className="nav-button nav-register">
              Регистрация
            </NavLink>
          </>
        )}
      </div>
    </nav>
  )
}
