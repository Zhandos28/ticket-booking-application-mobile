
import { userService } from '@/services/user';
import { User } from '@/types/user';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { decode as atob } from 'base-64';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';

interface AuthContextProps {
  isLoggedIn: boolean;
  isLoadingAuth: boolean;
  authenticate: (authMode: "login" | "register", email: string, password: string) => Promise<void>;
  logout: VoidFunction;
  user: User | null;
}

const AuthContext = React.createContext({} as AuthContextProps);

export function useAuth() {
  return React.useContext(AuthContext);
}

function getTokenExpiration(token: string | null): number | null {
  try {
    if (token !== null) {
      const payloadBase64 = token.split(".")[1];
      const decoded = JSON.parse(atob(payloadBase64)); // atob → base64 decode
      if (decoded.exp) {
        return decoded.exp * 1000; // переводим в миллисекунды
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}

export function AuthenticationProvider({ children }: React.PropsWithChildren) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    async function checkIfLoggedIn() {
      await AsyncStorage.removeItem("token");
      await AsyncStorage.removeItem("user");

      const token = await AsyncStorage.getItem('token');
      const user = await AsyncStorage.getItem('user');
      const expMillis = getTokenExpiration(token);

      if (token && user && expMillis) {
        setIsLoggedIn(true);
        setUser(JSON.parse(user));
        router.replace('/(authed)/(tabs)/(events)');
      } else {
        setIsLoggedIn(false);
        router.push('/login');
      }
    }

    checkIfLoggedIn();
  }, []);

  async function authenticate(authMode: "login" | "register", email: string, password: string) {
    try {
      setIsLoadingAuth(true);

      const response = await userService[authMode](email, password);

      if (response) {
        setIsLoggedIn(true);
        await AsyncStorage.setItem('token', response.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
        setUser(response.data.user);
        router.replace('/(authed)/(tabs)/(events)');
      }
    } catch (error) {
      setIsLoggedIn(false);
    } finally {
      setIsLoadingAuth(false);
    }
  }

  async function logout() {
    setIsLoggedIn(false);
    setUser(null);
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    router.replace("/login");
  }

  return (
    <AuthContext.Provider
      value={ {
        authenticate,
        logout,
        isLoggedIn,
        isLoadingAuth,
        user,
      } }>
      { children }
    </AuthContext.Provider>
  );
}
