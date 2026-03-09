import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
<<<<<<< HEAD
  updateUser: (userData: User) => void;
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

<<<<<<< HEAD
  const updateUser = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const isAuthenticated = !!user;

  return (
<<<<<<< HEAD
    <AuthContext.Provider value={{ user, login, logout, updateUser, isAuthenticated }}>
=======
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};