import { Link } from 'react-router-dom'

export default function NavBar({ user, onLogout }) {
  return (
    <nav
      style={{
        display: 'flex',
        gap: 16,
        alignItems: 'center',
        padding: '12px 20px',
        borderBottom: '1px solid #e5e5e5',
      }}
    >
      <Link to="/" style={{ textDecoration: 'none', color: '#111' }}>
        <strong>ПДД для СИМ</strong>
      </Link>
        <Link to="/tests">Проверка знаний</Link>
      <div style={{ flex: 1 }} />
      {user ? (
        <>
          <span style={{ color: '#555' }}>{user.email}</span>
          <button onClick={onLogout}>Выйти</button>
        </>
      ) : (
        <>
          <Link to="/login">Войти</Link>
          <Link to="/register">Регистрация</Link>
        </>
      )}
    </nav>
  )
}