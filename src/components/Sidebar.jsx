import { NavLink } from "react-router-dom";

const Sidebar = ({ onLogout }) => {
  // Rolü her renderda taze çekmek için component içine aldık
  const userRole = localStorage.getItem("userRole");

  return (
    <div
      className="bg-dark text-white p-3 vh-100 d-flex flex-column shadow"
      style={{ width: "260px" }}
    >
      <h4 className="border-bottom pb-3 mb-4 text-center text-primary fw-bold">
        Tektürk Sağlık
      </h4>

      <nav className="nav flex-column mb-auto gap-2">
        {/* YENİ EKLENDİ: SADECE ADMİN GÖRÜR: Dashboard */}
        {userRole === "Admin" && (
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `nav-link text-white rounded mb-2 fw-bold ${isActive ? "bg-primary" : "bg-secondary bg-opacity-25"}`
            }
          >
            📊 Dashboard (Özet)
          </NavLink>
        )}

        {/* 1. SADECE ADMİN GÖRÜR: Poliklinik Yönetimi */}
        {userRole === "Admin" && (
          <NavLink
            to="/departments"
            className={({ isActive }) =>
              `nav-link text-white rounded ${isActive ? "bg-primary" : ""}`
            }
          >
            🏢 Poliklinik Yönetimi
          </NavLink>
        )}

        {/* 2. SADECE ADMİN GÖRÜR: Doktor Ekleme/Listeleme */}
        {userRole === "Admin" && (
          <NavLink
            to="/doctors"
            className={({ isActive }) =>
              `nav-link text-white rounded ${isActive ? "bg-primary" : ""}`
            }
          >
            👨‍⚕️ Doktor Yönetimi
          </NavLink>
        )}

        {/* 3. ADMİN VE DOKTOR ORTAK GÖRÜR: Hasta Listesi ve Kartları */}
        {(userRole === "Admin" || userRole === "Doctor") && (
          <NavLink
            to="/patients"
            className={({ isActive }) =>
              `nav-link text-white rounded ${isActive ? "bg-primary" : ""}`
            }
          >
            🩺 Hasta Kayıtları
          </NavLink>
        )}

        {/* 4. SADECE HASTA GÖRÜR: Randevu Alma ve Raporlar Butonu */}
        {userRole === "Patient" && (
          <>
            <NavLink
              to="/my-portal"
              className={({ isActive }) =>
                `nav-link fw-bold rounded shadow-sm mb-2 ${isActive ? "bg-success text-white" : "text-warning"}`
              }
            >
              📋 Sağlık Portalım (E-Nabız)
            </NavLink>
            <NavLink
              to="/appointment"
              className={({ isActive }) =>
                `nav-link text-dark fw-bold rounded shadow-sm ${isActive ? "bg-info" : "bg-warning"}`
              }
            >
              📅 Randevu Oluştur
            </NavLink>
          </>
        )}
      </nav>

      {/* Alt Kısım: Kullanıcı Bilgisi ve Çıkış */}
      <div className="mt-auto border-top pt-3">
        <div className="small text-muted mb-2 text-center">
          Yetki: <span className="text-light fw-bold">{userRole}</span>
        </div>
        <button className="btn btn-outline-danger w-100" onClick={onLogout}>
          Güvenli Çıkış
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
