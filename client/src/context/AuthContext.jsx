import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const checkAuth = useCallback(async () => {
    setLoading(true);
    setAuthError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        method: "GET",
        credentials: "include"
      });

      if (response.status === 401) {
        setUser(null);
        return null;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication check failed.");
      }

      setUser(data.user);
      return data.user;
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : "Authentication check failed.";
      setAuthError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include"
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Logout failed.");
      }

      setUser(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Logout failed.";
      setAuthError(message);
      throw error;
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        authError,
        checkAuth,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
