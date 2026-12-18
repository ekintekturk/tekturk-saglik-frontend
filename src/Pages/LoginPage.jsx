import React, { useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // --- CV İNCELEYENLER İÇİN OTOMATİK DOLDURMA FONKSİYONU ---
  const handleDemoFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setMessage({
      type: "success",
      text: "Demo bilgileri dolduruldu. 'Giriş Yap' butonuna tıklayabilirsiniz.",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await axios.post(
        "/api/Auth/login",
        {
          email: email,
          password: password,
        },
      );

      if (response.data.success) {
        const token = response.data.data;
        localStorage.setItem("token", token);

        // --- PORTFOLYO ZIRHI İÇİN EKLENEN SATIR ---
        // Giriş yapan kişinin mailini kaydediyoruz ki şifre değiştirme sayfasında kim olduğunu bilelim!
        localStorage.setItem("userEmail", email);
        // -----------------------------------------

        try {
          // --- İŞTE TÜRKÇE KARAKTER ZIRHI BURADA! ---
          const base64Url = token.split(".")[1];
          const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
          const jsonPayload = decodeURIComponent(
            window
              .atob(base64)
              .split("")
              .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
              .join(""),
          );

          const payload = JSON.parse(jsonPayload);
          // ------------------------------------------

          const role =
            payload[
              "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
            ] || "Patient";
          const userName =
            payload[
              "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"
            ] || "Değerli Kullanıcı";
          const userImage =
            payload["ProfileImageUrl"] ||
            "https://ui-avatars.com/api/?name=User";

          localStorage.setItem("userRole", role);
          localStorage.setItem("userName", userName);
          localStorage.setItem("userImage", userImage);
        } catch (err) {
          console.error("Token parçalanamadı.");
          localStorage.setItem("userRole", "Patient");
        }

        // app jsx'e giriş başarılı bilgisini yolluyoruz
        if (onLogin) onLogin();
      }
    } catch (error) {
      console.error("Giriş hatası:", error);
      setMessage({
        type: "danger",
        text: "Giriş başarısız. Lütfen bilgilerinizi kontrol edin.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        backgroundImage: "url('/back.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        className="card shadow-lg border-0"
        style={{
          width: "min(420px, 94vw)",
          backgroundColor: "rgba(255, 255, 255, 0.90)",
          backdropFilter: "blur(10px)",
          borderRadius: "15px",
        }}
      >
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <h2 className="card-title text-center text-primary fw-bold">
              Tektürk Sağlık
            </h2>
            <p className="text-muted small">Dijital Hastane Portalı</p>
          </div>

          {message && (
            <div
              className={`alert alert-${message.type} py-2 small`}
              role="alert"
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-bold">E-posta Adresi</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-4">
              <label className="form-label small fw-bold">Şifre</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="d-grid gap-2 mb-4">
              <button
                className="btn btn-primary fw-bold shadow-sm"
                type="submit"
                disabled={loading}
              >
                {loading ? "Giriş Yapılıyor..." : "Sisteme Giriş Yap"}
              </button>
            </div>
          </form>

          {/* İŞTE CV İNCELEYENLER İÇİN DEMO HESAPLAR MODÜLÜ */}
          <div className="border-top pt-4 text-center">
            <p className="small text-muted fw-bold mb-3">
              Portfolyo İncelemesi İçin Hızlı Giriş
            </p>
            <div className="d-flex justify-content-center gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-danger fw-bold"
                onClick={() => handleDemoFill("admin@tekturk.com", "Admin123!")}
              >
                <i className="bi bi-shield-lock me-1"></i>Admin
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-success fw-bold"
                onClick={() =>
                  handleDemoFill("doktor@tekturk.com", "Doktor123!")
                }
              >
                <i className="bi bi-person-badge me-1"></i>Doktor
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-info fw-bold"
                onClick={() => handleDemoFill("hasta@tekturk.com", "Hasta123!")}
              >
                <i className="bi bi-person-heart me-1"></i>Hasta
              </button>
            </div>
            <p className="text-muted mt-3 mb-0" style={{ fontSize: "0.75rem" }}>
              Test etmek istediğiniz role tıklayarak bilgileri otomatik
              doldurabilirsiniz.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
