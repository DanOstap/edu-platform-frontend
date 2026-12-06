import { apiRequest } from './client.js';
import { mapStudentFromApi } from '../utils/mappers.js';

export const studentsApi = {
  async getAll(signal) {
    const data = await apiRequest('/Students', { signal });
    return Array.isArray(data) ? data.map(mapStudentFromApi) : [];
  },

  async getById(id, signal) {
    const data = await apiRequest(`/Students/${id}`, { signal });
    return mapStudentFromApi(data);
  },

  async search(query, signal) {
    const data = await apiRequest(`/Students/search/${encodeURIComponent(query)}`, { signal });
    return Array.isArray(data) ? data.map(mapStudentFromApi) : [];
  },

  async create({ email, password }) {
    const data = await apiRequest('/Students', {
      method: 'POST',
      body: {
        Student_Email: email,
        Student_Password: password,
      },
    });
    return mapStudentFromApi(data);
  },

  async update(id, { firstName, surname, group, email, password = '' }) {
    const data = await apiRequest(`/Students/${id}`, {
      method: 'PUT',
      body: {
        Student_Id: id,
        Student_Name: firstName,
        Student_Surname: surname,
        Student_Group_Id: group,
        Student_Email: email,
        Student_Password: password,
      },
    });
    return mapStudentFromApi(data);
  },

  async remove(id) {
    const data = await apiRequest(`/Students/${id}`, { method: 'DELETE' });
    return data ? mapStudentFromApi(data) : null;
  },
};
