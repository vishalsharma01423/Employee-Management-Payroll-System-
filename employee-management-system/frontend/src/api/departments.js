import api from './client';

export const getDepartments = () =>
  api.get('/departments').then((res) => res.data);

export const getDepartment = (id) =>
  api.get(`/departments/${id}`).then((res) => res.data);

export const createDepartment = (payload) =>
  api.post('/departments', payload).then((res) => res.data);

export const updateDepartment = (id, payload) =>
  api.put(`/departments/${id}`, payload).then((res) => res.data);

export const deleteDepartment = (id) =>
  api.delete(`/departments/${id}`).then((res) => res.data);
