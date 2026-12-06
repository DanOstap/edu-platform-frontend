import { apiRequest } from './client.js';

export const reportsApi = {
  async getSummary(signal) {
    return apiRequest('/Reports/summary', { signal });
  },

  async recordArticleView(noteApiId, studentApiId) {
    return apiRequest(`/Reports/articles/${noteApiId}/view`, {
      method: 'POST',
      body: { studentId: studentApiId },
    });
  },

  async savePdf() {
    return apiRequest('/Reports/faculty-pdf/save', { method: 'POST' });
  },

  getPdfUrl() {
    return '/api/Reports/faculty-pdf';
  },
};
