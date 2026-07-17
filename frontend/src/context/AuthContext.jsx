import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

const API = import.meta.env?.VITE_API_URL || "http://localhost:5001";

export const AuthProvider = ({ children }) => {
  const [user, setUser]   = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);

  // Admin access: unlocked = false by default, must verify security code
  const [adminUnlocked, setAdminUnlocked] = useState(false);

  useEffect(() => {
    if (token) {
      const stored = localStorage.getItem("user");
      if (stored) setUser(JSON.parse(stored));
    }
  }, [token]);

  const login = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    setAdminUnlocked(false); // Always reset admin access on login
    localStorage.setItem("token", userToken);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setAdminUnlocked(false);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const updateUser = (updatedUserData) => {
    const newUser = { ...user, ...updatedUserData };
    setUser(newUser);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  // Verify security code via backend API
  const verifyAdminCode = async (securityCode) => {
    try {
      const res = await fetch(`${API}/api/auth/verify-admin-code`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ security_code: securityCode }),
      });
      const data = await res.json();
      if (res.ok && data.verified) {
        setAdminUnlocked(true);
        if (data.user) {
          updateUser(data.user);
        }
        return { success: true };
      }
      return { success: false, message: data.message || "Invalid code" };
    } catch (e) {
      return { success: false, message: "Network error" };
    }
  };

  // Lock admin view (switch back to user view)
  const lockAdmin = () => {
    setAdminUnlocked(false);
  };

  // isAdminView = true only when user IS admin AND admin is unlocked
  const isAdminView = user?.isAdmin === true && adminUnlocked === true;

  return (
    <AuthContext.Provider value={{
      user, token, login, logout, updateUser,
      adminUnlocked, isAdminView,
      verifyAdminCode, lockAdmin,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);