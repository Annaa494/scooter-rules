import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar'
import HomePage from './pages/HomePage'
import TopicPage from './pages/TopicPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import { api, clearToken, getToken } from './api'
import TestsPage from "./pages/TestsPage.jsx";
import TestPage from "./pages/TestPage.jsx";
import ProfilePage from './pages/ProfilePage'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!getToken()) {
      setLoading(false)
      return
    }
    api.me()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setLoading(false))
  }, [])

  const logout = () => {
    clearToken()
    setUser(null)
  }

  if (loading) return <div style={{ padding: 20 }}>Загрузка…</div>

  return (
    <BrowserRouter>
  <div className="site-background"></div>

      <NavBar user={user} onLogout={logout} />
      <main style={{ maxWidth: 900, margin: '0 auto', padding: 20 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/topics/:id" element={<TopicPage />} />
          <Route path="/tests" element={<TestsPage/>}/>
          <Route path="/tests/:id" element={<TestPage/>} />
          <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage onLogin={setUser} />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <RegisterPage onLogin={setUser} />} />
          <Route
            path="/profile"
            element={
              user
                ? <ProfilePage user={user} onLogout={logout} />
                : <Navigate to="/login" replace />
            }
          />
        </Routes>
      </main>
    </BrowserRouter>
  )
}