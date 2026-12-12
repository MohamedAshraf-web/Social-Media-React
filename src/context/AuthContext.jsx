import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { TOKEN_KEY, USER_KEY, getData, readUser, request } from '../api.js';
import Toast from '../components/Toast.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(readUser);
  const [toast, setToast] = useState('');
  const timer = useRef();

  const notify = useCallback((message) => {
    setToast(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(''), 3000);
  }, []);

  const saveUser = useCallback((next) => {
    setUser(next);
    if (next) localStorage.setItem(USER_KEY, JSON.stringify(next));
  }, []);

  const logout = useCallback((message = '') => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken('');
    setUser(null);
    if (message) notify(message);
  }, [notify]);

  const login = useCallback((newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    saveUser(newUser || null);
    notify('أهلًا بيك في لَمّة');
  }, [notify, saveUser]);

  const updateToken = useCallback((newToken) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
  }, []);

  useEffect(() => {
    const expired = () => logout('انتهت الجلسة، سجّل دخولك تاني.');
    window.addEventListener('social-session-expired', expired);
    return () => window.removeEventListener('social-session-expired', expired);
  }, [logout]);

  useEffect(() => {
    if (!token) return;
    request('/users/profile-data')
      .then((result) => saveUser(getData(result).user))
      .catch(() => {
        // A page that needs the profile shows its own error; a dead token is handled by the 401 event above.
      });
  }, [token, saveUser]);

  return (
    <AuthContext.Provider value={{ token, user, notify, login, logout, saveUser, updateToken }}>
      {children}
      <Toast message={toast} />
    </AuthContext.Provider>
  );
}
