import { apiRequest, setStoredToken, clearStoredToken } from './client.js';
import { studentsApi } from './studentsApi.js';
import { teachersApi } from './teachersApi.js';
import { mapStudentFromApi, mapTeacherFromApi } from '../utils/mappers.js';

export const authApi = {
  async login({ email, password }) {
    const data = await apiRequest('/Auth/login', {
      method: 'POST',
      body: {
        Email: email,
        Password: password,
      },
    });

    if (data?.token) {
      setStoredToken(data.token);
    }

    const role = (data?.role || data?.Role || '').toLowerCase();
    const rawUser = data?.user || data?.User || data;
    const mappedUser =
      role === 'teacher' ? mapTeacherFromApi(rawUser) : mapStudentFromApi(rawUser);

    return {
      token: data?.token || data?.Token || null,
      user: mappedUser,
    };
  },

  async register({ role, firstName, surname, email, password, meta }) {
    if (role === 'teacher') {
      const created = await teachersApi.create({ email, firstName, surname, password });
      if ((firstName || surname || meta) && created.apiId != null) {
        try {
          return await teachersApi.update(created.apiId, {
            firstName,
            surname,
            subjectName: meta || '',
            email,
          });
        } catch {
          return {
            ...created,
            firstName,
            surname,
            name: [firstName, surname].filter(Boolean).join(' ') || created.name,
            title: meta || created.title,
          };
        }
      }
      return created;
    }

    const created = await studentsApi.create({ email, password });
    if ((firstName || surname || meta) && created.apiId != null) {
      try {
        return await studentsApi.update(created.apiId, {
          firstName,
          surname,
          group: meta || '',
          email,
        });
      } catch {
        return {
          ...created,
          firstName,
          surname,
          name: [firstName, surname].filter(Boolean).join(' ') || created.name,
          group: meta || created.group,
        };
      }
    }
    return created;
  },

  logout() {
    clearStoredToken();
  },
};
