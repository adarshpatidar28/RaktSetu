import { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('raktsetu_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (userData, token) => {
    localStorage.setItem('raktsetu_user', JSON.stringify(userData));
    localStorage.setItem('raktsetu_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('raktsetu_user');
    localStorage.removeItem('raktsetu_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
