import { apiRequest } from './client.js';
import { mapSubjectFromApi } from '../utils/mappers.js';

export const subjectsApi = {
  async getAll(signal) {
    const data = await apiRequest('/Subjects', { signal });
    return Array.isArray(data) ? data.map(mapSubjectFromApi) : [];
  },

  async create({ title, teacherApiId, code, semester, description }) {
    const data = await apiRequest('/Subjects', {
      method: 'POST',
      body: {
        Subject_Name: title,
        Teacher_Id: teacherApiId,
        Code: code,
        Semester: semester,
        Description: description,
      },
    });
    return mapSubjectFromApi(data);
  },

  async toggleEnrollment(subjectId) {
    return apiRequest(`/Subjects/${subjectId}/enroll`, { method: 'POST' });
  },

  async remove(id) {
    return apiRequest(`/Subjects/${id}`, { method: 'DELETE' });
  },
};
