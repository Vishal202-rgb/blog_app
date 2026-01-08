import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

// ✅ BASE URL
axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

// ✅ ALWAYS ATTACH TOKEN (REFRESH SAFE)
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();

  const [token, setToken] = useState(localStorage.getItem("token"));
  const [blogs, setBlogs] = useState([]);
  const [input, setInput] = useState("");

  // ✅ SINGLE SOURCE OF TRUTH
  const applyToken = (jwtToken) => {
    if (jwtToken) {
      localStorage.setItem("token", jwtToken);
      setToken(jwtToken);
    } else {
      localStorage.removeItem("token");
      setToken(null);
    }
  };

  // ✅ PUBLIC BLOG FETCH (NO TOAST ON REFRESH)
  const fetchBlogs = async () => {
    try {
      const { data } = await axios.get("/api/blog/all");
      if (data.success) {
        setBlogs(data.blogs);
      }
    } catch (error) {
      console.error("Fetch blogs failed:", error.message);
      setBlogs([]);
    }
  };

  // ✅ RUN ONCE
  useEffect(() => {
    fetchBlogs();
  }, []);

  const value = {
    axios,
    navigate,
    token,
    setToken: applyToken,
    blogs,
    setBlogs,
    input,
    setInput,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);
