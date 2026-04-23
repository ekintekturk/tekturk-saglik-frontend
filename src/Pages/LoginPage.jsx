import React, { useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("demo@tekturk.com");
  const [password, setPassword] = useState("demo123!");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await axios.post(
        "https://d1ah2s77tmg9lu.cloudfront.net/api/Auth/login",
        {
          email: email,
          password: password,
        },
      );

      if (response.data.success) {
        const token = response.data.data;
        localStorage.setItem("token", token);

        try {
          // --- İŞTE TÜRKÇE KARAKTER ZIRHI BURADA! ---
          // atob yerine UTF-8 destekli, özel token çözücü algoritma:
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

          // Hepsini cebimize koyuyoruz (Artık Türkçe karakterler tertemiz!)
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
        backgroundImage: "url('/back.jpg')", // PUBLIC KLASÖRÜNDEKİ RESİM YOLU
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
          width: "400px",
          backgroundColor: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(10px)",
          borderRadius: "15px",
        }}
      >
        <div className="card-body p-4">
          <div className="text-center mb-4">
            <h2 className="card-title text-center text-primary fw-bold">
              Tektürk Sağlık
            </h2>
            <p className="text-muted small">Dijital Hastane Portalı</p>
          </div>

          {message && (
            <div className={`alert alert-${message.type} py-2`} role="alert">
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
            <div className="d-grid gap-2">
              <button
                className="btn btn-primary fw-bold"
                type="submit"
                disabled={loading}
              >
                {loading ? "Giriş Yapılıyor..." : "Giriş Yap"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
