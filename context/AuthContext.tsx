import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { validatePassword } from '../utils/passwordValidation';

interface User {
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_KEY = '@gita_users';
const SESSION_KEY = '@gita_session';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSession();
  }, []);

  async function loadSession() {
    try {
      const session = await AsyncStorage.getItem(SESSION_KEY);
      if (session) {
        setUser(JSON.parse(session));
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string) {
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users: Record<string, { name: string; password: string }> = usersJson
      ? JSON.parse(usersJson)
      : {};

    const normalizedEmail = email.trim().toLowerCase();
    const account = users[normalizedEmail];

    if (!account || account.password !== password) {
      return { success: false, error: 'Invalid email or password' };
    }

    const sessionUser = { name: account.name, email: normalizedEmail };
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return { success: true };
  }

  async function signup(name: string, email: string, password: string) {
    if (!name.trim() || !email.trim() || !password.trim()) {
      return { success: false, error: 'Please fill all fields' };
    }

    const passwordCheck = validatePassword(password);
    if (!passwordCheck.valid) {
      return { success: false, error: passwordCheck.error };
    }

    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users: Record<string, { name: string; password: string }> = usersJson
      ? JSON.parse(usersJson)
      : {};

    const normalizedEmail = email.trim().toLowerCase();
    if (users[normalizedEmail]) {
      return { success: false, error: 'Account already exists with this email' };
    }

    users[normalizedEmail] = { name: name.trim(), password };
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

    const sessionUser = { name: name.trim(), email: normalizedEmail };
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return { success: true };
  }

  async function logout() {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
