import { useState, useRef, useEffect } from "react";
import {
  LuUserRound,
  LuChevronDown,
  LuMail,
  LuIdCard,
  LuGraduationCap,
  LuBookOpen,
  LuPencil,
  LuX,
  LuLogOut,
} from "react-icons/lu";
import { useAuth } from "../../services/AuthContext"; // Sesuaikan jika folder kamu ../../context/AuthContext

function AccountDropdown() {
  const { user, updateUser, logout } = useAuth();

  const [isCardOpen, setIsCardOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(user);

  const dropdownRef = useRef(null);

  useEffect(() => {
    setFormData(user);
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsCardOpen(false);
        setIsEditing(false);
        setFormData(user);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [user]);

  if (!user) return null;

  const isMahasiswa = user.role === "Mahasiswa";

  const handleToggleCard = () => {
    if (isCardOpen) {
      setIsCardOpen(false);
      setIsEditing(false);
      setFormData(user);
    } else {
      setFormData(user);
      setIsCardOpen(true);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateUser(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(user);
    setIsEditing(false);
  };

  const handleLogout = () => {
    setIsCardOpen(false);
    setIsEditing(false);
    logout();
  };

  return (
    <div className="relative ml-auto flex items-center" ref={dropdownRef}>
      {/* Tombol Trigger Akun di Kanan Atas */}
      <button
        type="button"
        onClick={handleToggleCard}
        className="group flex items-center gap-2 rounded-lg px-2 py-1 transition-colors duration-200 hover:bg-slate-800"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6cb8f7]/20">
          <LuUserRound size={19} color="#6cb8f7" />
        </div>

        <div className="hidden text-left sm:block">
          <p className="text-sm font-semibold leading-5 text-white">
            {user.name}
          </p>
          <p className="text-xs font-medium leading-4 text-slate-300">
            {user.role}
          </p>
        </div>

        <LuChevronDown
          size={16}
          className={`text-slate-300 transition-transform duration-200 group-hover:text-[#6cb8f7] ${
            isCardOpen ? "rotate-180 text-[#6cb8f7]" : ""
          }`}
        />
      </button>

      {/* Card Profil & Edit Akun */}
      <div
        className={`account-dropdown-card ${
          isCardOpen ? "account-card-open" : "account-card-closed"
        }`}
      >
        <div className="account-card-header">
          <span className="account-card-title">
            {isEditing
              ? "Edit Profil"
              : isMahasiswa
              ? "Profil Mahasiswa"
              : "Informasi Akun"}
          </span>
          <button
            type="button"
            onClick={handleToggleCard}
            className="account-close-btn"
            aria-label="Tutup card akun"
          >
            <LuX size={16} />
          </button>
        </div>

        {isEditing ? (
          <form onSubmit={handleSave} className="account-edit-form">
            <div className="account-form-group">
              <label>Nama Lengkap</label>
              <input
                type="text"
                name="name"
                value={formData?.name || ""}
                onChange={handleChange}
                className="account-input"
                required
              />
            </div>

            {isMahasiswa && (
              <>
                <div className="account-form-group">
                  <label>NIM</label>
                  <input
                    type="text"
                    name="identifier"
                    value={formData?.identifier || ""}
                    onChange={handleChange}
                    className="account-input"
                    required
                  />
                </div>

                <div className="account-form-group">
                  <label>Program Studi</label>
                  <input
                    type="text"
                    name="prodi"
                    value={formData?.prodi || ""}
                    onChange={handleChange}
                    placeholder="Contoh: Teknik Informatika"
                    className="account-input"
                  />
                </div>

                <div className="account-form-group">
                  <label>Semester</label>
                  <input
                    type="number"
                    name="semester"
                    min="1"
                    max="14"
                    value={formData?.semester || ""}
                    onChange={handleChange}
                    placeholder="Contoh: 6"
                    className="account-input"
                  />
                </div>
              </>
            )}

            <div className="account-form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData?.email || ""}
                onChange={handleChange}
                className="account-input"
                required
              />
            </div>

            <div className="account-form-actions">
              <button
                type="button"
                onClick={handleCancel}
                className="account-btn-cancel"
              >
                Batal
              </button>
              <button type="submit" className="account-btn-save">
                Simpan
              </button>
            </div>
          </form>
        ) : (
          <div className="account-view-body">
            <div className="account-avatar-box">
              <div className="account-avatar-circle">
                <LuUserRound size={24} color="#6cb8f7" />
              </div>
              <div>
                <h4 className="account-user-name">{user.name}</h4>
                <span className="account-role-badge">{user.role}</span>
              </div>
            </div>

            {/* Daftar Informasi Profil (Tanpa baris Hak Akses) */}
            <div className="account-info-list">
              {isMahasiswa ? (
                <>
                  <div className="account-info-item">
                    <LuIdCard size={14} color="#6cb8f7" />
                    <span>NIM: {user.identifier || "-"}</span>
                  </div>
                  <div className="account-info-item">
                    <LuGraduationCap size={14} color="#6cb8f7" />
                    <span>Prodi: {user.prodi || "Informatika"}</span>
                  </div>
                  <div className="account-info-item">
                    <LuBookOpen size={14} color="#6cb8f7" />
                    <span>Semester: {user.semester || "6"}</span>
                  </div>
                  <div className="account-info-item">
                    <LuMail size={14} color="#6cb8f7" />
                    <span>{user.email}</span>
                  </div>
                </>
              ) : (
                <>
                  {user.identifier && (
                    <div className="account-info-item">
                      <LuIdCard size={14} color="#6cb8f7" />
                      <span>
                        {user.role === "Dosen" ? "NIDN" : "ID"}: {user.identifier}
                      </span>
                    </div>
                  )}
                  <div className="account-info-item">
                    <LuMail size={14} color="#6cb8f7" />
                    <span>{user.email}</span>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-col gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="account-btn-edit"
              >
                <LuPencil size={13} />
                <span>{isMahasiswa ? "Edit Profil" : "Edit Akun"}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-1.5 rounded-md border border-red-200 bg-red-50 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100"
              >
                <LuLogOut size={13} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AccountDropdown;