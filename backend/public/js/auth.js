const TOKEN_KEY  = 'mm_token'
const USER_KEY   = 'mm_user'
const ROLE_DASHBOARDS = {
  STUDENT:  '/student/dashboard.html',
  OWNER:    '/index.html',       // TODO: create /owner/dashboard.html
  DELIVERY: '/index.html',       // TODO: create /delivery/dashboard.html
}

const auth = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getUser:  () => { try { return JSON.parse(localStorage.getItem(USER_KEY)) } catch { return null } },
  getRole:  () => { const u = auth.getUser(); return u ? u.role : null },

  save: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },

  clear: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },

  isLoggedIn: () => !!auth.getToken(),

  logout: () => {
    auth.clear()
    window.location.href = '/login.html'
  },

  requireAuth: (allowedRoles = []) => {
    if (!auth.isLoggedIn()) {
      window.location.href = '/login.html'
      return false
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(auth.getRole())) {
      window.location.href = ROLE_DASHBOARDS[auth.getRole()] || '/login.html'
      return false
    }
    return true
  },

  redirectIfLoggedIn: () => {
    if (auth.isLoggedIn()) {
      const role = auth.getRole()
      window.location.href = ROLE_DASHBOARDS[role] || '/login.html'
    }
  },

  redirectToDashboard: () => {
    const role = auth.getRole()
    window.location.href = ROLE_DASHBOARDS[role] || '/login.html'
  },
}
