import { apiRequest } from './client.js';
import { mapTeacherFromApi } from '../utils/mappers.js';

export const teachersApi = {
  async getAll(signal) {
    const data = await apiRequest('/Teachers', { signal });
    return Array.isArray(data) ? data.map(mapTeacherFromApi) : [];
  },

  async getById(id, signal) {
    const data = await apiRequest(`/Teachers/${id}`, { signal });
    return mapTeacherFromApi(data);
  },

  async search(query, signal) {
    const data = await apiRequest(`/Teachers/search/${encodeURIComponent(query)}`, { signal });
    return Array.isArray(data) ? data.map(mapTeacherFromApi) : [];
  },

  async create({ email, firstName, surname, password }) {
    const fallbackName = email.split('@')[0] || 'Faculty';
    const data = await apiRequest('/Teachers', {
      method: 'POST',
      body: {
        Teacher_Email: email,
        Teacher_Name: (firstName || '').trim() || fallbackName,
        Teacher_SubName: (surname || '').trim() || 'Instructor',
        ...(password ? { Teacher_Password: password } : {}),
      },
    });
    return mapTeacherFromApi(data);
  },

  async update(id, { firstName, surname, subjectName, email, password = '' }) {
    const data = await apiRequest(`/Teachers/${id}`, {
      method: 'PUT',
      body: {
        Teacher_Id: id,
        Teacher_Name: firstName,
        Teacher_Surname: surname,
        Teacher_Subject_Name: subjectName,
        Teacher_Email: email,
        Teacher_Password: password,
      },
    });
    return mapTeacherFromApi(data);
  },

  async remove(id) {
    const data = await apiRequest(`/Teachers/${id}`, { method: 'DELETE' });
    return data ? mapTeacherFromApi(data) : null;
  },
};
