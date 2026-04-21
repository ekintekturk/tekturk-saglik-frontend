import { useState, useEffect } from "react";
import axios from "axios";

const DoctorPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);

  // Artık 'users' state'ine ihtiyacımız yok çünkü dropdown'dan seçmiyoruz!

  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // İŞTE TERTEMİZ YENİ STATE'İMİZ (Senin mimarine tam uyumlu)
  const [formData, setFormData] = useState({
    fullName: "",
    title: "",
    specialization: "",
    departmentId: "",
    email: "", // Yeni Kullanıcı Hesabı İçin
    password: "", // Yeni Kullanıcı Hesabı İçin
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { headers: { Authorization: `Bearer ${token}` } };

      // 1. Doktorları Çek
      const docRes = await axios.get(
        "https://d1ah2s77tmg9lu.cloudfront.net/api/Doctors/getall",
        headers,
      );
      if (docRes.data.success) setDoctors(docRes.data.data);

      // 2. Poliklinikleri Çek
      const depRes = await axios.get(
        "https://d1ah2s77tmg9lu.cloudfront.net/api/Departments/getall",
        headers,
      );
      if (depRes.data.success && depRes.data.data.length > 0) {
        setDepartments(depRes.data.data);
        // Dropdown dolu gelsin diye ilk polikliniği otomatik seçtiriyoruz
        setFormData((prev) => ({
          ...prev,
          departmentId: depRes.data.data[0].id,
        }));
      }
    } catch (error) {
      console.error("Veriler çekilirken hata oluştu!", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      // DİKKAT: Artık 'add' ucuna değil, yeni yazdığımız 'register' ucuna gidiyoruz!
      const response = await axios.post(
        "https://d1ah2s77tmg9lu.cloudfront.net/api/Doctors/register",
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.data.success) {
        alert("Doktor hesabı ve profili başarıyla oluşturuldu!");
        setShowForm(false);
        fetchData(); // Tabloyu anında yenile
        // Formu sıfırla
        setFormData({
          fullName: "",
          title: "",
          specialization: "",
          departmentId: departments[0]?.id || "",
          email: "",
          password: "",
        });
      }
    } catch (error) {
      console.error("Doktor eklenirken hata oluştu:", error);
      // C#'tan gelen gerçek hata mesajını (örn: 'Bu mail kullanılıyor') ekrana basıyoruz
      alert(
        error.response?.data?.message ||
          "Ekleme başarısız! Lütfen bilgileri kontrol edin.",
      );
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-secondary m-0">Doktor Yönetimi</h4>
        <button
          className={`btn ${showForm ? "btn-danger" : "btn-primary"} shadow-sm`}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "İptal Et" : "+ Yeni Doktor Tanımla"}
        </button>
      </div>

      {showForm && (
        <div className="card shadow-sm mb-4 border-0">
          <div className="card-body bg-light rounded p-4">
            <h5 className="mb-4 text-primary fw-bold border-bottom pb-2">
              Yeni Doktor Kayıt Formu
            </h5>
            <form onSubmit={handleAddDoctor} className="row g-3">
              {/* HESAP BİLGİLERİ KISMI */}
              <div className="col-md-6">
                <label className="form-label text-muted fw-bold">
                  Kurum E-Postası (Giriş İçin)
                </label>
                <input
                  type="email"
                  className="form-control border-0 shadow-sm"
                  placeholder="dr.ahmet@tekturk.com"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
              <div className="col-md-6">
                <label className="form-label text-muted fw-bold">
                  Geçici Şifre
                </label>
                <input
                  type="password"
                  className="form-control border-0 shadow-sm"
                  placeholder="••••••"
                  required
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                />
              </div>

              <hr className="my-4 text-muted" />

              {/* PROFİL BİLGİLERİ KISMI */}
              <div className="col-md-2">
                <label className="form-label text-muted fw-bold">Unvan</label>
                <input
                  type="text"
                  className="form-control border-0 shadow-sm"
                  placeholder="Prof. Dr."
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
              </div>
              <div className="col-md-5">
                <label className="form-label text-muted fw-bold">
                  Ad Soyad
                </label>
                <input
                  type="text"
                  className="form-control border-0 shadow-sm"
                  placeholder="Ahmet Yılmaz"
                  required
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                />
              </div>
              <div className="col-md-3">
                <label className="form-label text-muted fw-bold">
                  Uzmanlık Alanı
                </label>
                <input
                  type="text"
                  className="form-control border-0 shadow-sm"
                  placeholder="Kardiyolog"
                  required
                  value={formData.specialization}
                  onChange={(e) =>
                    setFormData({ ...formData, specialization: e.target.value })
                  }
                />
              </div>
              <div className="col-md-2">
                <label className="form-label text-muted fw-bold">
                  Poliklinik
                </label>
                <select
                  className="form-select border-0 shadow-sm"
                  value={formData.departmentId}
                  onChange={(e) =>
                    setFormData({ ...formData, departmentId: e.target.value })
                  }
                >
                  {departments.map((dep) => (
                    <option key={dep.id} value={dep.id}>
                      {dep.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 text-end mt-4">
                <button
                  type="submit"
                  className="btn btn-success px-5 fw-bold shadow-sm"
                >
                  Hesabı ve Profili Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center text-primary mt-5">
          <div className="spinner-border" role="status"></div>
        </div>
      ) : (
        <div className="table-responsive">
          <table
            className="table table-hover bg-white shadow-sm rounded"
            style={{ overflow: "hidden" }}
          >
            <thead className="table-primary text-secondary">
              <tr>
                <th>#</th>
                <th>Unvan & Ad Soyad</th>
                <th>Uzmanlık Alanı</th>
                <th>Sistem Durumu</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doc, index) => (
                <tr key={doc.id} className="align-middle">
                  <td className="fw-bold">{index + 1}</td>
                  {/* FullName Düzeltmesi Burada */}
                  <td>
                    {doc.title} {doc.fullName}
                  </td>
                  <td>{doc.specialization}</td>
                  <td>
                    <span className="badge bg-success shadow-sm px-3 py-2">
                      Aktif Görevde
                    </span>
                  </td>
                </tr>
              ))}
              {doctors.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-5 text-muted fw-medium"
                  >
                    Sistemde kayıtlı doktor bulunmamaktadır.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DoctorPage;
