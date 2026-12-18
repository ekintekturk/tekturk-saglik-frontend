import axios from "axios";
import toast from "react-hot-toast";

// Her API istegine token'i otomatik ekler.
// Boylece sayfalarda tek tek header yazmayi unutma riski kalmaz.
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token suresi dolmussa (401) kullaniciyi kibarca girise geri gonderir.
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.clear();
      toast.error("Oturum süreniz doldu, lütfen tekrar giriş yapın.");
      setTimeout(() => {
        window.location.href = "/";
      }, 1200);
    }
    return Promise.reject(error);
  },
);
