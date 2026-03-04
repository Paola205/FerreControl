import api from './axios';

export const movimientosApi = {
  getAll: () => api.get('/movimientos'),
  getById: (id) => api.get(`/movimientos/${id}`),
  getByProducto: (productoId) => api.get(`/movimientos/producto/${productoId}`),
  create: (data) => api.post('/movimientos', data),
};