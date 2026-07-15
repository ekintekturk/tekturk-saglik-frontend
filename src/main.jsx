import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "bootstrap/dist/css/bootstrap.min.css"; // EN ÜSTTE BU OLSUN
import "bootstrap-icons/font/bootstrap-icons.css"; // Profesyonel ikon seti (emoji yerine)
import "./index.css"; // Tasarım dokunuşlarımız

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
