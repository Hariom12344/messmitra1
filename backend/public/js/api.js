const BASE_URL = window.location.origin

const getToken = () => localStorage.getItem('mm_token')

const headers = (isFormData = false) => {
  const h = { Authorization: `Bearer ${getToken()}` }
  if (!isFormData) h['Content-Type'] = 'application/json'
  return h
}

const handle = async (res) => {
  const data = await res.json()
  if (!data.success) throw new Error(data.message || 'Request failed')
  return data.data
}

const api = {
  auth: {
    register: (body) => fetch(`${BASE_URL}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(handle),
    login:    (body) => fetch(`${BASE_URL}/api/auth/login`,    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(handle),
    me:       ()     => fetch(`${BASE_URL}/api/auth/me`,       { headers: headers() }).then(handle),
    update:   (body) => fetch(`${BASE_URL}/api/auth/me`,       { method: 'PUT',  headers: headers(), body: JSON.stringify(body) }).then(handle),
    password: (body) => fetch(`${BASE_URL}/api/auth/me/password`, { method: 'PATCH', headers: headers(), body: JSON.stringify(body) }).then(handle),
  },

  mess: {
    list:    (q = '') => fetch(`${BASE_URL}/api/mess?${q}`).then(handle),
    get:     (id)     => fetch(`${BASE_URL}/api/mess/${id}`).then(handle),
    my:      ()       => fetch(`${BASE_URL}/api/mess/my`, { headers: headers() }).then(handle),
    create:  (body)   => fetch(`${BASE_URL}/api/mess`,    { method: 'POST',  headers: headers(), body: JSON.stringify(body) }).then(handle),
    update:  (body)   => fetch(`${BASE_URL}/api/mess/my`, { method: 'PUT',   headers: headers(), body: JSON.stringify(body) }).then(handle),
    toggle:  ()       => fetch(`${BASE_URL}/api/mess/my/toggle`, { method: 'PATCH', headers: headers() }).then(handle),
  },

  plans: {
    byMess: (messId) => fetch(`${BASE_URL}/api/plans/mess/${messId}`).then(handle),
    my:     ()       => fetch(`${BASE_URL}/api/plans/my`, { headers: headers() }).then(handle),
    create: (body)   => fetch(`${BASE_URL}/api/plans`,    { method: 'POST',   headers: headers(), body: JSON.stringify(body) }).then(handle),
    update: (id, body) => fetch(`${BASE_URL}/api/plans/${id}`, { method: 'PUT', headers: headers(), body: JSON.stringify(body) }).then(handle),
    toggle: (id)     => fetch(`${BASE_URL}/api/plans/${id}/toggle`, { method: 'PATCH', headers: headers() }).then(handle),
    delete: (id)     => fetch(`${BASE_URL}/api/plans/${id}`, { method: 'DELETE', headers: headers() }).then(handle),
  },

  subscriptions: {
    request: (body)  => fetch(`${BASE_URL}/api/subscriptions`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handle),
    me:      ()      => fetch(`${BASE_URL}/api/subscriptions/me`, { headers: headers() }).then(handle),
    history: ()      => fetch(`${BASE_URL}/api/subscriptions/me/history`, { headers: headers() }).then(handle),
    cancel:  (id)    => fetch(`${BASE_URL}/api/subscriptions/${id}/cancel`, { method: 'PATCH', headers: headers() }).then(handle),
    mess:    (q='')  => fetch(`${BASE_URL}/api/subscriptions/mess?${q}`, { headers: headers() }).then(handle),
    approve: (id)    => fetch(`${BASE_URL}/api/subscriptions/${id}/approve`, { method: 'PATCH', headers: headers() }).then(handle),
    payment: (id)    => fetch(`${BASE_URL}/api/subscriptions/${id}/payment`, { method: 'PATCH', headers: headers() }).then(handle),
    reject:  (id)    => fetch(`${BASE_URL}/api/subscriptions/${id}/reject`,  { method: 'PATCH', headers: headers() }).then(handle),
  },

  attendance: {
    mark:    (body)  => fetch(`${BASE_URL}/api/attendance/mark`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handle),
    me:      (q='')  => fetch(`${BASE_URL}/api/attendance/me?${q}`, { headers: headers() }).then(handle),
    today:   ()      => fetch(`${BASE_URL}/api/attendance/me/today`, { headers: headers() }).then(handle),
    messToday:   ()  => fetch(`${BASE_URL}/api/attendance/mess/today`,   { headers: headers() }).then(handle),
    messSummary: (q='') => fetch(`${BASE_URL}/api/attendance/mess/summary?${q}`, { headers: headers() }).then(handle),
  },

  menu: {
    byMess:  (messId, q='') => fetch(`${BASE_URL}/api/menu/mess/${messId}?${q}`).then(handle),
    my:      (q='')  => fetch(`${BASE_URL}/api/menu/my?${q}`, { headers: headers() }).then(handle),
    create:  (body)  => fetch(`${BASE_URL}/api/menu`,         { method: 'POST',   headers: headers(), body: JSON.stringify(body) }).then(handle),
    bulk:    (body)  => fetch(`${BASE_URL}/api/menu/bulk`,    { method: 'POST',   headers: headers(), body: JSON.stringify(body) }).then(handle),
    update:  (id, body) => fetch(`${BASE_URL}/api/menu/${id}`, { method: 'PUT',  headers: headers(), body: JSON.stringify(body) }).then(handle),
    toggle:  (id)    => fetch(`${BASE_URL}/api/menu/${id}/toggle`, { method: 'PATCH', headers: headers() }).then(handle),
    delete:  (id)    => fetch(`${BASE_URL}/api/menu/${id}`,   { method: 'DELETE', headers: headers() }).then(handle),
  },

  holidays: {
    byMess:  (messId) => fetch(`${BASE_URL}/api/holidays/mess/${messId}`).then(handle),
    my:      ()       => fetch(`${BASE_URL}/api/holidays/my`, { headers: headers() }).then(handle),
    declare: (body)   => fetch(`${BASE_URL}/api/holidays`,    { method: 'POST',   headers: headers(), body: JSON.stringify(body) }).then(handle),
    delete:  (id)     => fetch(`${BASE_URL}/api/holidays/${id}`, { method: 'DELETE', headers: headers() }).then(handle),
  },

  delivery: {
    generate:    ()       => fetch(`${BASE_URL}/api/delivery/generate`,    { method: 'POST',  headers: headers() }).then(handle),
    today:       ()       => fetch(`${BASE_URL}/api/delivery/today`,       { headers: headers() }).then(handle),
    partners:    ()       => fetch(`${BASE_URL}/api/delivery/partners`,    { headers: headers() }).then(handle),
    assign:      (id, body) => fetch(`${BASE_URL}/api/delivery/${id}/assign`, { method: 'PATCH', headers: headers(), body: JSON.stringify(body) }).then(handle),
    bulkAssign:  (body)   => fetch(`${BASE_URL}/api/delivery/bulk-assign`, { method: 'POST',  headers: headers(), body: JSON.stringify(body) }).then(handle),
    my:          ()       => fetch(`${BASE_URL}/api/delivery/my`,          { headers: headers() }).then(handle),
    pickup:      (id)     => fetch(`${BASE_URL}/api/delivery/${id}/pickup`,  { method: 'PATCH', headers: headers() }).then(handle),
    deliver:     (id)     => fetch(`${BASE_URL}/api/delivery/${id}/deliver`, { method: 'PATCH', headers: headers() }).then(handle),
    fail:        (id, body) => fetch(`${BASE_URL}/api/delivery/${id}/fail`, { method: 'PATCH', headers: headers(), body: JSON.stringify(body) }).then(handle),
  },

  reviews: {
    byMess:  (messId) => fetch(`${BASE_URL}/api/reviews/mess/${messId}`).then(handle),
    my:      ()       => fetch(`${BASE_URL}/api/reviews/my`,    { headers: headers() }).then(handle),
    owner:   ()       => fetch(`${BASE_URL}/api/reviews/owner`, { headers: headers() }).then(handle),
    submit:  (body)   => fetch(`${BASE_URL}/api/reviews`,       { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handle),
  },

  upload: {
    profile: (formData) => fetch(`${BASE_URL}/api/upload/profile`, { method: 'POST', headers: { Authorization: `Bearer ${getToken()}` }, body: formData }).then(handle),
    mess:    (formData) => fetch(`${BASE_URL}/api/upload/mess`,    { method: 'POST', headers: { Authorization: `Bearer ${getToken()}` }, body: formData }).then(handle),
  },
}
