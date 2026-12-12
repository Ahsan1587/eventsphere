import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/api";
const AuthContext = createContext(null);
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("user")); } catch { return null; } });
  const login = async (email, password) => { const res = await api.post("/auth/login", { email, password }); localStorage.setItem("token", res.data.token); localStorage.setItem("user", JSON.stringify(res.data.user)); setUser(res.data.user); return res.data; };
  const register = async (data) => { const res = await api.post("/auth/register", data); return res.data; };
  const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("user"); setUser(null); };
  const fetchMe = async () => { try { const res = await api.get("/auth/me"); setUser(res.data.user); } catch {} };
  useEffect(() => { if (localStorage.getItem("token")) fetchMe(); }, []);
  return <AuthContext.Provider value={{ user, setUser, login, register, logout }}>{children}</AuthContext.Provider>;
};
export const useAuth = () => useContext(AuthContext);
