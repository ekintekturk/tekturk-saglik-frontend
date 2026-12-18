import { NavLink } from "react-router-dom";

const Sidebar = ({ onLogout, onNavigate }) => {
  const userRole = localStorage.getItem("userRole");

  const roleLabels = {
    Admin: "Yönetici",
    Doctor: "Doktor",
    Patient: "Hasta",
  };

  return (
    <div
      className="app-sidebar text-white p-3 vh-100 d-flex flex-column"
      style={{ width: "260px" }}
    >
      {/* MARKA */}
      <div className="d-flex align-items-center gap-2 border-bottom border-secondary pb-3 mb-4 px-2">
        <i className="bi bi-heart-pulse-fill text-primary fs-3"></i>
        <div>
          <div className="fw-bold fs-5 lh-1">Tektürk Sağlık</div>
          <small className="text-secondary">Dijital Hastane Sistemi</small>
        </div>
      </div>

      <nav
        className="nav flex-column gap-1 flex-grow-1 overflow-y-auto pe-1"
        style={{ overflowX: "hidden" }}
      >
        {userRole === "Admin" && (
          <>
            <span className="side-label">Yönetim</span>
            <NavLink to="/dashboard" className="nav-link side-link" onClick={onNavigate}>
              <i className="bi bi-speedometer2"></i> Genel Bakış
            </NavLink>
            <NavLink to="/departments" className="nav-link side-link" onClick={onNavigate}>
              <i className="bi bi-building"></i> Poliklinik Yönetimi
            </NavLink>
            <NavLink to="/doctors" className="nav-link side-link" onClick={onNavigate}>
              <i className="bi bi-person-badge"></i> Doktor Yönetimi
            </NavLink>
          </>
        )}

        {(userRole === "Admin" || userRole === "Doctor") && (
          <NavLink to="/patients" className="nav-link side-link" onClick={onNavigate}>
            <i className="bi bi-clipboard2-pulse"></i> Hasta Kayıtları
          </NavLink>
        )}

        {userRole === "Patient" && (
          <>
            <span className="side-label">Sağlık İşlemlerim</span>
            <NavLink to="/my-portal" className="nav-link side-link" onClick={onNavigate}>
              <i className="bi bi-heart-pulse"></i> Sağlık Portalım
            </NavLink>
            <NavLink to="/appointment" className="nav-link side-link" onClick={onNavigate}>
              <i className="bi bi-calendar-plus"></i> Randevu Oluştur
            </NavLink>
          </>
        )}

        <span className="side-label mt-4">Hesap</span>
        <NavLink to="/profile" className="nav-link side-link" onClick={onNavigate}>
          <i className="bi bi-gear"></i> Profil ve Ayarlar
        </NavLink>
      </nav>

      {/* ALT BLOK */}
      <div className="mt-3 border-top border-secondary pt-3">
        <div className="d-flex justify-content-between align-items-center mb-3 px-1">
          <span className="small text-secondary">Oturum</span>
          <span className="badge text-bg-secondary px-3 py-2">
            {roleLabels[userRole] || userRole}
          </span>
        </div>
        <button
          className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
          onClick={onLogout}
        >
          <i className="bi bi-box-arrow-right"></i> Güvenli Çıkış
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
