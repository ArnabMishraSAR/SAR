import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { authApi } from "../api/auth";
import { tokenStore } from "../api/client";
import { registerForPushNotifications, unregisterPushToken } from "../notifications";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const pushTokenRef = useRef(null);

  const tryRegisterPush = useCallback(async () => {
    if (pushTokenRef.current) return { ok: true, token: pushTokenRef.current };
    const result = await registerForPushNotifications();
    if (result.ok) pushTokenRef.current = result.token;
    return result;
  }, []);

  const refresh = useCallback(async () => {
    try {
      const token = await tokenStore.get();
      if (!token) {
        setUser(null);
        return;
      }
      const data = await authApi.verify();
      setUser(data.user);
      tryRegisterPush();
    } catch (e) {
      await tokenStore.clear();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [tryRegisterPush]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (email, password) => {
    const data = await authApi.login(email, password);
    if (data.otpRequired) {
      return {
        otpRequired: true,
        sessionId: data.sessionId,
        email: data.email,
        ttlMs: data.ttlMs,
        maxAttempts: data.maxAttempts,
      };
    }
    await tokenStore.set(data.token);
    setUser(data.user);
    tryRegisterPush();
    return { user: data.user };
  };

  const completeOtpLogin = async (sessionId, otp) => {
    const data = await authApi.verifyOtp(sessionId, otp);
    await tokenStore.set(data.token);
    setUser(data.user);
    tryRegisterPush();
    return data.user;
  };

  const logout = async () => {
    if (pushTokenRef.current) {
      await unregisterPushToken(pushTokenRef.current);
      pushTokenRef.current = null;
    }
    await tokenStore.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, completeOtpLogin, logout, refresh, setUser, tryRegisterPush }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
