import { apiRequest } from './client.js';
import { mapCommentFromApi } from '../utils/mappers.js';

export const commentsApi = {
  async getAll(signal) {
    const data = await apiRequest('/Comments', { signal });
    return Array.isArray(data) ? data.map(mapCommentFromApi) : [];
  },

  async getByTeacher(teacherApiId, signal) {
    const data = await apiRequest(`/Comments/by-teacher/${teacherApiId}`, { signal });
    return Array.isArray(data) ? data.map(mapCommentFromApi) : [];
  },

  async getByStudent(studentApiId, signal) {
    const data = await apiRequest(`/Comments/by-student/${studentApiId}`, { signal });
    return Array.isArray(data) ? data.map(mapCommentFromApi) : [];
  },

  async create({ text, teacherApiId, studentApiId }) {
    const data = await apiRequest('/Comments', {
      method: 'POST',
      body: {
        comments_Context: text,
        teacher_Id: teacherApiId,
        student_Id: studentApiId,
      },
    });
    return mapCommentFromApi(data);
  },
};
