import React from "react";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();

  // tokendan kullanıcı bilgilerini çözen fonksiyon
  const getUserInfo = () => {
    const token = localStorage.getItem("token");
    if (!token) return { name: "Unknown", role: "Staff" };
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/-/g, "/");
      const jsonPayload = decodeURIComponent(
        window
          .atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join(""),
      );
      const payload = JSON.parse(jsonPayload);
      return {
        name:
          payload[
            "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"
          ]?.split("@")[0] || "User",
        role:
          payload[
            "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
          ] === "Admin"
            ? "System Admin"
            : "Doctor/Staff",
      };
    } catch (error) {
      return { name: "Error", role: "Unknown" };
    }
  };
  const user = getUserInfo();
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
    window.location.reload();
  };
  return (
    <div className="bg-white shadow-sm py-3 px-4 d-flex justify-content-between align-items-center mb-4 rounded">
      <div>
        <h4 className="m-0 fw-bold text-primary">Tektürk Health Systems</h4>
        <span className="text-muted small">Corporate Management Panel</span>
      </div>
      <div className="d-flex align-items-center gap-3">
        <div className="text-end">
          <h6 className="m-0 fw-bold text-dark text-capitalize">{user.name}</h6>
          <span className="badge bg-success">{user.role}</span>
        </div>
        <div
          className="bg-primary text-white rounded-circle d-flex justify-content-center align-items-center fs-5 fw-bold"
          style={{ width: "45px", height: "45px" }}
        >
          {user.name.charAt(0).toUpperCase()}
        </div>
        <button
          onClick={handleLogout}
          className="btn btn-sm btn-outline-danger ms-2 fw-bold"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Header;
