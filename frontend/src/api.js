const TOKEN_KEY = 'token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`/api${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.detail || 'Ошибка запроса')
  return data
}

export const api = {
  register: (email, password) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => request('/auth/me'),
  getTopics: () => request('/topics'),
  getTopic: (id) => request(`/topics/${id}`),
  getTests: () => request('/tests'),
  getTest: (id) => request(`/tests/${id}`),
  // Профиль
updateProfile: async (data) => {
  const result = await request('/auth/me', {
    method: 'PUT',
    body: JSON.stringify(data)
  })

  // После изменения email сохраняем новый токен
  if (result.access_token) {
    setToken(result.access_token)
  }

  return result.user
},

changePassword: (data) =>
  request('/auth/me/password', {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

deleteAccount: (password) =>
  request('/auth/me', {
    method: 'DELETE',
    body: JSON.stringify({ password })
  }),

// Статистика и история
getMyStats: () => request('/auth/me/stats'),

getMyResults: () => request('/auth/me/results'),

// Сохранение результата теста
saveTestResult: (testId, answers) =>
  request(`/tests/${testId}/results`, {
    method: 'POST',
    body: JSON.stringify({ answers })
  }),
}
