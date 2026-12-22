
import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [doctor, setDoctor] = useState(() => {
    const savedDoctor = localStorage.getItem("medicare_doctor");

    return savedDoctor ? JSON.parse(savedDoctor) : null;
  });

  const [loading, setLoading] = useState(true);

  // Update doctor information everywhere
  const updateDoctor = (updatedDoctor) => {
    setDoctor(updatedDoctor);

    localStorage.setItem(
      "medicare_doctor",
      JSON.stringify(updatedDoctor)
    );
  };

  // Restore doctor session and latest profile
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("medicare_token");

      if (!token) {
        setDoctor(null);
        setLoading(false);
        return;
      }

      try {
        const response = await API.get("/auth/profile");

        if (response.data.success) {
          updateDoctor(response.data.doctor);
        }
      } catch (error) {
        localStorage.removeItem("medicare_token");
        localStorage.removeItem("medicare_doctor");
        setDoctor(null);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  // Doctor login
  const login = async (email, password) => {
    const response = await API.post("/auth/login", {
      email,
      password
    });

    const { token, doctor } = response.data;

    localStorage.setItem("medicare_token", token);
    localStorage.setItem("medicare_doctor", JSON.stringify(doctor));

    setDoctor(doctor);

    return response.data;
  };

  // Doctor logout
  const logout = () => {
    localStorage.removeItem("medicare_token");
    localStorage.removeItem("medicare_doctor");

    setDoctor(null);
  };

  return (
    <AuthContext.Provider
      value={{
        doctor,
        loading,
        login,
        logout,
        updateDoctor,
        isAuthenticated: !!doctor
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom authentication hook
export const useAuth = () => {
  return useContext(AuthContext);
};
