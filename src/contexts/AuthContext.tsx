import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

import api from '../services/api';

interface User {
  id?: string;
  name?: string;
  email: string;
  role?: string;
}

interface AuthContextType {

  user: User | null;

  loading: boolean;

  signUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ error: Error | null }>;

  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: Error | null }>;

  signOut: () => Promise<void>;
}

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

export function AuthProvider({
  children
}: {
  children: React.ReactNode
}) {

  const [user, setUser] =
    useState<User | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    const token =
      localStorage.getItem('token');

    const storedUser =
      localStorage.getItem('user');

    if (token && storedUser) {

      setUser(JSON.parse(storedUser));

    }

    setLoading(false);

  }, []);

  const signUp = async (
    name: string,
    email: string,
    password: string
  ) => {

    try {
await api.post('/auth/register', {
  name,
  email,
  password
});

      return { error: null };

    } catch (err) {

      return {
        error: err as Error
      };

    }
  };

  const signIn = async (
  email: string,
  password: string
) => {

  try {

    const response =
      await api.post(
        '/auth/login',
        {
          email,
          password
        }
      );

    const token =
      response.data.token;

    const loggedInUser = {

      name: response.data.name,

      email: response.data.email,

      role: response.data.role,

    };

    localStorage.setItem(
      'token',
      token
    );

    localStorage.setItem(
      'user',
      JSON.stringify(loggedInUser)
    );

    setUser(loggedInUser);

    return { error: null };

  } catch (err) {

    return {
      error: err as Error
    };

  }
};

  const signOut = async () => {

    localStorage.removeItem('token');

    localStorage.removeItem('user');

    setUser(null);

  };

  const value = {

    user,
    loading,

    signUp,
    signIn,
    signOut,

  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {

  const context = useContext(AuthContext);

  if (context === undefined) {

    throw new Error(
      'useAuth must be used within an AuthProvider'
    );

  }

  return context;
}