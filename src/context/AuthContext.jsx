import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const roles = {
  ADMIN: 'Admin',
  WORKER: 'Worker',
  CLIENT: 'Client'
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setIsAuthenticated(true);
    }
  }, []);

  const login = (email, role) => {
    let id = 1;
    if (email === 'worker@example.com') id = 2;
    else if (email === 'worker2@example.com') id = 3;
    else if (email === 'worker3@example.com') id = 4;
    else if (email === 'admin@example.com') id = 5;
    else if (email !== 'client@example.com') id = Date.now();

    const userData = { id, email, role, name: email.split('@')[0] };
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('currentUser');
  };

  const hasRole = (requiredRole) => {
    if (!user) return false;
    if (requiredRole === roles.ADMIN) return user.role === roles.ADMIN;
    return user.role === requiredRole || user.role === roles.ADMIN;
  };

  const value = {
    user,
    isAuthenticated,
    login,
    logout,
    hasRole
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
