import { useState, useEffect, useCallback } from 'react';

export function parseRoute(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/login') {
    return { page: 'login', subjectId: null };
  }
  if (clean === '/directory') {
    return { page: 'directory', subjectId: null };
  }
  if (clean === '/subjects') {
    return { page: 'subjects', subjectId: null };
  }
  const notesMatch = clean.match(/^\/subjects\/([^/]+)\/notes$/);
  if (notesMatch) {
    return { page: 'materials', subjectId: decodeURIComponent(notesMatch[1]) };
  }
  return { page: 'root', subjectId: null };
}

export function useRouter() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    if (window.location.pathname === to) return;
    if (replace) {
      window.history.replaceState(null, '', to);
    } else {
      window.history.pushState(null, '', to);
    }
    setPathname(to);
  }, []);

  const route = parseRoute(pathname);
  return { pathname, route, navigate };
}
