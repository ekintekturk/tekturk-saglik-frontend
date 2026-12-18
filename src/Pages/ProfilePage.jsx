import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import axios from "axios";

const ProfilePage = () => {
  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState("");
  const [userEmail, setUserEmail] = useState("");

  // Şifre değiştirme state'leri
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Sayfa açıldığında hafızadaki mevcut bilgileri çekiyoruz
    setUserName(localStorage.getItem("userName") || "Kullanıcı");
    setUserRole(localStorage.getItem("userRole") || "Bilinmiyor");

    // Login'de kaydettiğimiz gerçek maili çekiyoruz (yoksa varsayılan)
    setUserEmail(localStorage.getItem("userEmail") || "kullanici@tekturk.com");
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    // --- 🛡️ PORTFOLYO ZIRHI BAŞLANGICI 🛡️ ---
    const loggedInEmail = localStorage.getItem("userEmail");
    const isDemoAccount = [
      "admin@tekturk.com",
      "doktor@tekturk.com",
      "hasta@tekturk.com",
    ].includes(loggedInEmail);

    if (isDemoAccount) {
      toast.error(
        "🛡️ Portfolyo Güvenliği: Demo hesapların e-posta veya şifre bilgileri değiştirilemez!",
      );
      // Şifre kutularını temizleyip adamı geri gönderiyoruz
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      return; // İşlemi anında durdur! Aşağıdaki API kodlarına inmesine izin verme.
    }
    // ------------------------------------------

    if (newPassword && newPassword !== confirmPassword) {
      toast.error("Yeni şifreler birbiriyle uyuşmuyor!");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      const payload = {
        email: userEmail,
        currentPassword: currentPassword,
        newPassword: newPassword,
      };

      const response = await axios.post(
        "/api/Auth/updateprofile",
        payload,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        toast.success("Profil başarıyla güncellendi!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (error) {
      console.error("Profil güncellenirken hata:", error);
      toast.error("Güncelleme başarısız oldu. Lütfen mevcut şifrenizi kontrol edin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-2">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold text-secondary m-0">
            ⚙️ Profil ve Hesap Ayarları
          </h4>
          <span className="text-muted small">
            Hesap bilgilerinizi ve güvenlik ayarlarınızı buradan
            yönetebilirsiniz.
          </span>
        </div>
      </div>

      <div className="row g-4">
        {/* SOL KOLON: PROFİL KARTI */}
        <div className="col-md-4">
          <div
            className="card border-0 shadow-sm text-center"
            style={{ borderRadius: "15px" }}
          >
            <div className="card-body p-5">
              <img
                src={
                  userRole === "Admin"
                    ? "https://ui-avatars.com/api/?name=SA&background=0D6EFD&color=fff&size=128"
                    : localStorage.getItem("userImage") ||
                      "https://ui-avatars.com/api/?name=User&size=128"
                }
                alt="Profile"
                className="rounded-circle border border-primary border-3 shadow-sm mb-3"
                style={{ width: "120px", height: "120px", objectFit: "cover" }}
              />
              <h4 className="fw-bold text-dark">{userName}</h4>
              <span className="badge bg-primary px-3 py-2 fs-6 shadow-sm mb-3">
                Yetki: {userRole}
              </span>
              <p className="text-muted small mb-0">
                Sisteme son giriş: {new Date().toLocaleDateString("tr-TR")}
              </p>
            </div>
          </div>
        </div>

        {/* SAĞ KOLON: AYARLAR FORMU */}
        <div className="col-md-8">
          <div
            className="card border-0 shadow-sm"
            style={{ borderRadius: "15px" }}
          >
            <div className="card-header bg-white border-bottom-0 pt-4 pb-0 px-4">
              <h5 className="fw-bold text-dark">
                Güvenlik ve İletişim Bilgileri
              </h5>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleUpdateProfile}>
                <div className="row g-3">
                  <div className="col-12 mb-2">
                    <label className="form-label fw-bold text-muted">
                      Kayıtlı E-Posta Adresi
                    </label>
                    <input
                      type="email"
                      className="form-control border-0 shadow-sm"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      required
                    />
                  </div>

                  <h6 className="text-danger mt-4 mb-2 border-bottom pb-2">
                    Şifre Değiştirme (İsteğe Bağlı)
                  </h6>

                  <div className="col-md-12">
                    <label className="form-label fw-bold text-muted">
                      Mevcut Şifreniz
                    </label>
                    <input
                      type="password"
                      className="form-control border-0 shadow-sm"
                      placeholder="Güvenlik için mevcut şifrenizi girin"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-bold text-muted">
                      Yeni Şifre
                    </label>
                    <input
                      type="password"
                      className="form-control border-0 shadow-sm"
                      placeholder="Yeni şifrenizi belirleyin"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-bold text-muted">
                      Yeni Şifre (Tekrar)
                    </label>
                    <input
                      type="password"
                      className="form-control border-0 shadow-sm"
                      placeholder="Yeni şifrenizi doğrulayın"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>

                  <div className="col-12 text-end mt-4">
                    <button
                      type="submit"
                      className="btn btn-primary px-5 fw-bold shadow-sm"
                      disabled={loading}
                    >
                      {loading ? "Kaydediliyor..." : "💾 Değişiklikleri Kaydet"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
