import { createContext, useContext, useState, useEffect } from "react";
import { API_BASE_URL } from "./api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("provia_active_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [registeredUsers, setRegisteredUsers] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/users`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setRegisteredUsers(data);
      })
      .catch((err) => console.error("Gagal memuat daftar user:", err));
  }, []);

  const login = async (role, identifier, password) => {
    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ role, identifier, password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        return { success: false, message: data.message || "Gagal masuk." };
      }

      setUser(data.user);
      localStorage.setItem("provia_active_user", JSON.stringify(data.user));
      return { success: true };
    } catch {
      return {
        success: false,
        message: "Tidak dapat terhubung ke server Laravel.",
      };
    }
  };

  const registerMahasiswa = async ({ name, nim, email, password, dosenId }) => {
  try {
    const res = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name,
        identifier: nim,
        email,
        password,
        role: "Mahasiswa",
        dosen_id: dosenId ? Number(dosenId) : null,
      }),
    });
      const data = await res.json();

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || "Pendaftaran gagal.",
        };
      }

      setUser(data.user);
      setRegisteredUsers((prev) => [...prev, data.user]);
      localStorage.setItem("provia_active_user", JSON.stringify(data.user));
      return { success: true };
    } catch {
      return {
        success: false,
        message: "Tidak dapat terhubung ke server Laravel.",
      };
    }
  };

  const registerByAdmin = async (newUserData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(newUserData),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || "Gagal menambah akun.",
        };
      }

      setRegisteredUsers((prev) => [...prev, data.user]);
      return { success: true, message: "Akun berhasil didaftarkan." };
    } catch {
      return {
        success: false,
        message: "Tidak dapat terhubung ke server Laravel.",
      };
    }
  };

  const updateUserByAdmin = async (id, updatedData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(updatedData),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || "Gagal memperbarui akun.",
        };
      }

      setRegisteredUsers((prev) =>
        prev.map((u) => (u.id === id ? data.user : u))
      );

      if (user?.id === id) {
        setUser(data.user);
        localStorage.setItem("provia_active_user", JSON.stringify(data.user));
      }

      return { success: true, message: data.message };
    } catch {
      return {
        success: false,
        message: "Tidak dapat terhubung ke server Laravel.",
      };
    }
  };

  const deleteUserByAdmin = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.message || "Gagal menghapus akun.",
        };
      }

      setRegisteredUsers((prev) => prev.filter((u) => u.id !== id));
      return { success: true, message: data.message };
    } catch {
      return {
        success: false,
        message: "Tidak dapat terhubung ke server Laravel.",
      };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("provia_active_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        registeredUsers,
        login,
        registerMahasiswa,
        registerByAdmin,
        updateUserByAdmin,
        deleteUserByAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);