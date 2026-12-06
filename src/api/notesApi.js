import { apiRequest } from './client.js';
import { mapNoteFromApi } from '../utils/mappers.js';

export const notesApi = {
  async getAll(signal) {
    const data = await apiRequest('/Notes', { signal });
    return Array.isArray(data) ? data.map((item) => mapNoteFromApi(item)) : [];
  },

  async getByDate(isoDate, signal) {
    const data = await apiRequest(`/Notes/by-date/${encodeURIComponent(isoDate)}`, { signal });
    return Array.isArray(data) ? data.map((item) => mapNoteFromApi(item)) : [];
  },

  async create({ title, content, isoDate, teacherApiId, subjectApiId }) {
    const data = await apiRequest('/Notes', {
      method: 'POST',
      body: {
        Note_Title: title,
        Note_Content: content,
        Note_Create_Date: isoDate,
        Teacher_Id: teacherApiId,
        ...(subjectApiId != null ? { Subject_Id: subjectApiId } : {}),
      },
    });
    return mapNoteFromApi(data, subjectApiId != null ? `sub-${subjectApiId}` : null);
  },

  async remove(id) {
    return apiRequest(`/Notes/${id}`, { method: 'DELETE' });
  },
};
