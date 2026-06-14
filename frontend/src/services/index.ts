import api from './api'

export const authService = {
  register: (email: string, password: string) =>
    api.post('/auth/register', { email, password }),

  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
  },
}

export const categoriesService = {
  getAll: () => api.get('/categories'),
  create: (name: string, monthly_limit: number) =>
    api.post('/categories', { name, monthly_limit }),
  update: (id: number, name?: string, monthly_limit?: number) =>
    api.put(`/categories/${id}`, { name, monthly_limit }),
  delete: (id: number) => api.delete(`/categories/${id}`),
}

export const transactionsService = {
  getAll: () => api.get('/transactions'),
  create: (category_id: number, amount: number, title: string, date: string, type: string) =>
    api.post('/transactions', { category_id, amount, title, date, type }),
  update: (id: number, category_id?: number, amount?: number, title?: string, date?: string, type?: string) =>
    api.put(`/transactions/${id}`, { category_id, amount, title, date, type }),
  delete: (id: number) => api.delete(`/transactions/${id}`),
}
