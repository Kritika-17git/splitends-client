import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('splitends_user');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  });

  function login(userData, token) {
    localStorage.setItem('splitends_token', token);
    localStorage.setItem('splitends_user',  JSON.stringify(userData));
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem('splitends_token');
    localStorage.removeItem('splitends_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
