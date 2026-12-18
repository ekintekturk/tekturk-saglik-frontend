import React from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "react-hot-toast";
import App from "./App.jsx";
import "bootstrap/dist/css/bootstrap.min.css"; // EN ÜSTTE BU OLSUN
import "bootstrap-icons/font/bootstrap-icons.css"; // Profesyonel ikon seti (emoji yerine)
import "./index.css"; // Tasarım dokunuşlarımız
import "./api-setup.js"; // Merkezi API ayarı: otomatik token + oturum süresi kontrolü

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: { fontFamily: "inherit", fontSize: "0.9rem" },
      }}
    />
  </React.StrictMode>,
);
