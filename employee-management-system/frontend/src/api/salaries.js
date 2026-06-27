import api from './client';

export const getSalaries = (params = {}) =>
  api.get('/salaries', { params }).then((res) => res.data);

export const getSalary = (id) =>
  api.get(`/salaries/${id}`).then((res) => res.data);

export const getSalariesByEmployee = (employeeId) =>
  api.get(`/salaries/employee/${employeeId}`).then((res) => res.data);

export const createSalary = (payload) =>
  api.post('/salaries', payload).then((res) => res.data);

export const updateSalary = (id, payload) =>
  api.put(`/salaries/${id}`, payload).then((res) => res.data);

export const markSalaryPaid = (id) =>
  api.patch(`/salaries/${id}/mark-paid`).then((res) => res.data);

export const deleteSalary = (id) =>
  api.delete(`/salaries/${id}`).then((res) => res.data);
