import { NavLink } from "react-router-dom";

const Sidebar = ({ onLogout }) => {
  const userRole = localStorage.getItem("userRole");

  return (
    <div
      className="bg-dark text-white p-3 vh-100 d-flex flex-column shadow"
      style={{ width: "260px" }}
    >
      <h4 className="border-bottom pb-3 mb-4 text-center text-primary fw-bold">
        Tektürk Sağlık
      </h4>

      <nav
        className="nav flex-column gap-2 flex-grow-1 overflow-y-auto pe-2"
        style={{ overflowX: "hidden" }}
      >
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

        {/* İŞTE BURASI! HERKESİN GÖRECEĞİ ORTAK PROFİL LİNKİ */}
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `nav-link text-white rounded mt-4 ${isActive ? "bg-primary fw-bold" : "bg-secondary bg-opacity-25"}`
          }
        >
          ⚙️ Profil ve Ayarlar
        </NavLink>
      </nav>

      {/* İŞTE KUSURSUZ SİMETRİ BURADA! */}
      <div className="mt-3 border-top pt-3">
        <div className="d-flex justify-content-between align-items-center mb-3 px-1">
          <span className="small text-muted fw-bold">Yetki:</span>
          <span className="badge bg-secondary text-white px-3 py-2 shadow-sm">
            {userRole}
          </span>
        </div>
        <button
          className="btn btn-outline-danger w-100 fw-bold shadow-sm"
          onClick={onLogout}
        >
          Güvenli Çıkış
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
