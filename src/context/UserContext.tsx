import React, { createContext, useContext, useState, type ReactNode } from 'react';

export type UserRole = 'admin' | 'gebruiker';

export interface User {
  username: string;
  role: UserRole;
}

interface UserContextType {
  user: User | null;
  login: (role: UserRole) => void;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
};

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = (role: UserRole) => {
    setUser(
      role === 'admin'
        ? { username: 'Admin', role: 'admin' }
        : { username: 'Jan Peters', role: 'gebruiker' }
    );
  };

  const logout = () => setUser(null);

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};