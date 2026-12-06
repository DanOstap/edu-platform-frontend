import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/authApi.js';

const USER_STORAGE_KEY = 'faculty_current_user';

const AuthContext = createContext(null);

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveStoredUser(user) {
  try {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children, users, onUserRegistered }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'dashboard') {
      const demoId = params.get('role') === 'student' ? 'u-s1' : 'u-t1';
      const found = users.find((u) => u.id === demoId);
      if (found) return found;
    }
    return loadStoredUser();
  });

  useEffect(() => {
    saveStoredUser(currentUser);
  }, [currentUser]);

  // Keep currentUser synced if edited in users list or upgraded from demo to API user
  useEffect(() => {
    if (!currentUser) return;
    const updated =
      users.find((u) => u.id === currentUser.id) ||
      users.find(
        (u) =>
          u.role === currentUser.role &&
          u.email &&
          currentUser.email &&
          u.email.toLowerCase() === currentUser.email.toLowerCase()
      );
    if (updated && updated !== currentUser) {
      setCurrentUser(updated);
    }
  }, [users, currentUser]);

  const login = useCallback(
    async ({ email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail || !password) {
        throw new Error('Please enter both your email and password.');
      }

      try {
        const result = await authApi.login({ email: normalizedEmail, password });
        if (result?.user) {
          onUserRegistered?.(result.user);
          setCurrentUser(result.user);
          return { user: result.user, source: 'api' };
        }
      } catch (apiErr) {
        // If backend returned explicit 401/400, surface that real auth error
        if (apiErr?.status === 401 || apiErr?.status === 400) {
          throw new Error(apiErr.message || 'Invalid email or password.');
        }
        // Otherwise backend/AuthController is not running yet — fall back to local users
      }

      const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (!found) {
        throw new Error(
          'No user found with this email. Use Quick Demo Access or create a new account.'
        );
      }

      setCurrentUser(found);
      return { user: found, source: 'demo' };
    },
    [users, onUserRegistered]
  );

  const register = useCallback(
    async ({ role, firstName, surname, email, password, meta }) => {
      const trimmedFirst = firstName.trim();
      const trimmedSurname = surname.trim();
      const trimmedEmail = email.trim();

      if (!trimmedFirst || !trimmedSurname || !trimmedEmail || !password) {
        throw new Error('Please fill in First Name, Surname, Email, and Password.');
      }

      try {
        const created = await authApi.register({
          role,
          firstName: trimmedFirst,
          surname: trimmedSurname,
          email: trimmedEmail,
          password,
          meta: meta.trim(),
        });
        onUserRegistered?.(created);
        setCurrentUser(created);
        return { user: created, source: 'api' };
      } catch (apiErr) {
        if (apiErr?.status >= 400 && apiErr?.status < 500 && apiErr?.status !== 404) {
          throw new Error(apiErr.message || 'Registration failed.');
        }
        // Fallback when backend is offline
        const newId = `u-${Date.now()}`;
        const fullName = `${trimmedFirst} ${trimmedSurname}`.trim();
        const localUser =
          role === 'teacher'
            ? {
                id: newId,
                role: 'teacher',
                firstName: trimmedFirst,
                surname: trimmedSurname,
                name: fullName,
                email: trimmedEmail,
                title: meta.trim() || 'Faculty Lecturer',
                subjectName: meta.trim() || '',
                department: 'Faculty of Computer Science',
                office: 'Room 301-MB',
                bio: 'Faculty member on the academic platform.',
                code: `TCH-0${users.filter((u) => u.role === 'teacher').length + 1}`,
                source: 'demo',
              }
            : {
                id: newId,
                role: 'student',
                firstName: trimmedFirst,
                surname: trimmedSurname,
                name: fullName,
                email: trimmedEmail,
                group: meta.trim() || 'CS-241 • Year 1',
                department: 'Applied Mathematics & Computer Science',
                code: `STD-${100 + users.filter((u) => u.role === 'student').length + 1}`,
                source: 'demo',
              };

        onUserRegistered?.(localUser);
        setCurrentUser(localUser);
        return { user: localUser, source: 'demo' };
      }
    },
    [users, onUserRegistered]
  );

  const demoLogin = useCallback(
    (role) => {
      const target =
        users.find((u) => u.role === role) ||
        users.find((u) => u.id === (role === 'teacher' ? 'u-t1' : 'u-s1')) ||
        null;
      if (target) {
        setCurrentUser(target);
      }
      return target;
    },
    [users]
  );

  const logout = useCallback(() => {
    authApi.logout();
    setCurrentUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        login,
        register,
        demoLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
