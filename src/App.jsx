import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Dosyaları çağırıyoruz
import LoginPage from "./Pages/LoginPage";
import DepartmentsPage from "./Pages/DepartmentsPage";
import Sidebar from "./components/Sidebar";
import DoctorsPage from "./Pages/DoctorPage";
import PatientsPage from "./Pages/PatientsPage";
import AppointmentPage from "./Pages/AppointmentPage";
import PatientPanel from "./components/PatientPanel";
import DashboardPage from "./Pages/DashboardPage"; // Not: Klasör adın bazen Pages bazen pages olarak yazılmış, hata verirse importu düzelt.

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("userRole") || "");

  // Sayfa yenilendiğinde (F5) state'leri LocalStorage'dan tekrar doldurur.
  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"));
    setRole(localStorage.getItem("userRole") || "");
  }, []);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setRole(localStorage.getItem("userRole") || "Patient");
  };

  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setRole("");
    window.location.href = "/";
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLoginSuccess} />;
  }

  // Güvenlik Görevlisi Fonksiyonu: Yetkisi olmayanı dışarı atar.
  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!allowedRoles.includes(role)) {
      // Yetkisi yoksa, rolüne uygun ana sayfasına şutla!
      if (role === "Admin") return <Navigate to="/dashboard" replace />;
      if (role === "Doctor") return <Navigate to="/patients" replace />;
      if (role === "Patient") return <Navigate to="/my-portal" replace />;
      return <Navigate to="/" replace />;
    }
    return children;
  };

  // Kişi / dizinine veya yanlış bir yere gelirse rolüne göre nereye gideceğine karar verir
  const getDefaultRoute = () => {
    if (role === "Admin") return "/dashboard";
    if (role === "Doctor") return "/patients";
    if (role === "Patient") return "/my-portal";
    return "/";
  };

  return (
    <Router>
      <div className="d-flex vh-100 overflow-hidden">
        {/* SOL MENÜ - Sidebar'ın da sadece yetkili linkleri göstermesini sağlaman gerekecek! */}
        <Sidebar onLogout={handleLogout} userRole={role} />

        {/* SAĞ İÇERİK ALANI */}
        <div className="d-flex flex-column flex-grow-1 bg-light">
          <header className="bg-white shadow-sm p-3 d-flex justify-content-between align-items-center">
            <h5 className="m-0 text-primary fw-bold">
              Tektürk Hastane Otomasyonu
            </h5>
            <div className="d-flex align-items-center gap-3">
              <div className="text-end d-none d-sm-block">
                <div
                  className="fw-bold text-dark"
                  style={{ lineHeight: "1.2" }}
                >
                  {localStorage.getItem("userName") || "Kullanıcı"}
                </div>
                <div
                  className="text-muted"
                  style={{ fontSize: "0.8rem", fontWeight: "500" }}
                >
                  {localStorage.getItem("userRole") === "Doctor"
                    ? "Doktor Paneli"
                    : localStorage.getItem("userRole") === "Admin"
                      ? "Yönetici Paneli"
                      : "Hasta Portalı"}
                </div>
              </div>
              <img
                src={
                  localStorage.getItem("userImage") ||
                  "https://ui-avatars.com/api/?name=User"
                }
                alt="Profile"
                className="rounded-circle border border-primary shadow-sm"
                style={{ width: "45px", height: "45px", objectFit: "cover" }}
              />
            </div>
            <span className="badge bg-success px-3 py-2 text-white shadow-sm">
              Aktif Oturum: {role}
            </span>
          </header>

          <main className="container-fluid p-4 overflow-auto">
            <div
              className="card shadow-sm border-0 p-4 bg-white"
              style={{ borderRadius: "15px" }}
            >
              <Routes>
                {/* Dinamik Ana Sayfa Yönlendirmesi (F5 Bug'ı Çözümü) */}
                <Route
                  path="/"
                  element={<Navigate to={getDefaultRoute()} replace />}
                />

                {/* SADECE ADMİN GÖREBİLİR */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={["Admin"]}>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/departments"
                  element={
                    <ProtectedRoute allowedRoles={["Admin"]}>
                      <DepartmentsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/doctors"
                  element={
                    <ProtectedRoute allowedRoles={["Admin"]}>
                      <DoctorsPage />
                    </ProtectedRoute>
                  }
                />

                {/* ADMİN VE DOKTOR GÖREBİLİR */}
                <Route
                  path="/patients"
                  element={
                    <ProtectedRoute allowedRoles={["Admin", "Doctor"]}>
                      <PatientsPage />
                    </ProtectedRoute>
                  }
                />

                {/* SADECE HASTA GÖREBİLİR */}
                <Route
                  path="/my-portal"
                  element={
                    <ProtectedRoute allowedRoles={["Patient"]}>
                      <PatientPanel />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/appointment"
                  element={
                    <ProtectedRoute allowedRoles={["Patient"]}>
                      <AppointmentPage />
                    </ProtectedRoute>
                  }
                />

                {/* Bilinmeyen url girilirse */}
                <Route
                  path="*"
                  element={<Navigate to={getDefaultRoute()} replace />}
                />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
