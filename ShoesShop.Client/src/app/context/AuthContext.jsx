import { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/auth.service";
import { setAccessToken, clearAccessToken } from "../services/axiosClient";

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const _clearSession = async (callServer = true) => {
    if (callServer) await authService.logout();
    clearAccessToken();
    setUser(null);
  };

  useEffect(() => {
    const restore = async () => {
      try {
        const tokenData = await authService.refresh();
        const token = tokenData?.accessToken || tokenData?.access_token;
        if (token) {
          setAccessToken(token);
          const profile = await authService.getMe();
          setUser(profile);
        }
      } catch {
        clearAccessToken();
        setUser(null);
      } finally {
        setIsInitialized(true);
      }
    };
    restore();
  }, []);

  const login = async (email, password) => {
    const tokenData = await authService.login(email, password);
    const token = tokenData?.accessToken || tokenData?.access_token;
    setAccessToken(token);
    const profile = await authService.getMe();
    setUser(profile);
  };

  const loginWithToken = async (token) => {
    setAccessToken(token);
    const profile = await authService.getMe();
    setUser(profile);
  };

  const register = async (name, email, password, confirmPassword) => {
    return await authService.register(name, email, password, confirmPassword);
  };

  const refreshUser = async () => {
    try {
      const profile = await authService.getMe();
      setUser(profile);
    } catch {
      await _clearSession(true);
    }
  };

  const logout = async () => {
    await _clearSession(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        loginWithToken,
        refreshUser,
        register,
        logout,
        isAuthenticated: !!user,
        isInitialized,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth phải được dùng bên trong AuthProvider");
  }
  return context;
}
