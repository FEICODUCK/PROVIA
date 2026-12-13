import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

// Data awal akun yang sudah terdaftar di sistem
const INITIAL_USERS = [
  {
    id: 1,
    name: "Fery Harmawan",
    identifier: "2505619", // NIM
    email: "fery@provia.ac.id",
    password: "123",
    role: "Mahasiswa",
  },
  {
    id: 2,
    name: "Siti Nurhaliza",
    identifier: "siti.alumni@provia.ac.id",
    email: "siti.alumni@provia.ac.id",
    password: "123",
    role: "Alumni",
  },
  {
    id: 3,
    name: "Dr. Budi Santoso",
    identifier: "0412088501", // NIDN
    email: "budi.dosen@provia.ac.id",
    password: "123",
    role: "Dosen",
  },
  {
    id: 4,
    name: "Fery",
    identifier: "admin",
    email: "fery.admin@provia.ac.id",
    password: "123",
    role: "Admin",
  },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = Guest
  const [registeredUsers, setRegisteredUsers] = useState(INITIAL_USERS);

  // Login berdasarkan peran yang sesuai dengan URL (/login -> Mahasiswa, /login/dosen -> Dosen, dst)
  const login = (expectedRole, identifier, password) => {
    const foundUser = registeredUsers.find(
      (u) =>
        u.role.toLowerCase() === expectedRole.toLowerCase() &&
        (u.email.toLowerCase() === identifier.toLowerCase() ||
          u.identifier.toLowerCase() === identifier.toLowerCase()) &&
        u.password === password
    );

    if (!foundUser) {
      return {
        success: false,
        message: `Akun ${expectedRole} tidak ditemukan atau kata sandi salah.`,
      };
    }

    setUser(foundUser);
    return { success: true };
  };

  // Register mandiri khusus Mahasiswa
  const registerMahasiswa = ({ name, nim, email, password }) => {
    const isExist = registeredUsers.some(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() ||
        u.identifier.toLowerCase() === nim.toLowerCase()
    );

    if (isExist) {
      return {
        success: false,
        message: "NIM atau Email sudah terdaftar. Silakan login.",
      };
    }

    const newStudent = {
      id: Date.now(),
      name,
      identifier: nim,
      email,
      password,
      role: "Mahasiswa",
    };

    setRegisteredUsers((prev) => [...prev, newStudent]);
    setUser(newStudent); // Otomatis login setelah berhasil daftar
    return { success: true };
  };

  // Pendaftaran akun Dosen atau Alumni khusus oleh Admin
  const registerByAdmin = ({ name, identifier, email, password, role }) => {
    if (!["Dosen", "Alumni"].includes(role)) {
      return { success: false, message: "Peran tidak valid." };
    }

    const isExist = registeredUsers.some(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() ||
        u.identifier.toLowerCase() === identifier.toLowerCase()
    );

    if (isExist) {
      return {
        success: false,
        message: `Email atau ID ${role} sudah terdaftar di sistem.`,
      };
    }

    const newAccount = {
      id: Date.now(),
      name,
      identifier,
      email,
      password,
      role,
    };

    setRegisteredUsers((prev) => [...prev, newAccount]);
    return {
      success: true,
      message: `Akun ${role} atas nama ${name} berhasil didaftarkan.`,
    };
  };

  const updateUser = (updatedData) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updatedData };
      setRegisteredUsers((list) =>
        list.map((u) => (u.id === updated.id ? updated : u))
      );
      return updated;
    });
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        registeredUsers,
        login,
        registerMahasiswa,
        registerByAdmin,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);