import React, { useState, useEffect } from "react";
import axios from "axios";

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // HATA 2 DÜZELTİLDİ: Eksik olan state'ler eklendi
  const [name, setName] = useState("");
  const [showForm, setShowForm] = useState(false);

  // HATA 3 DÜZELTİLDİ: Fonksiyonu dışarı aldık ki herkes kullanabilsin
  const fetchDepartments = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "https://d1ah2s77tmg9lu.cloudfront.net/api/Departments/getall",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (response.data.success) {
        setDepartments(response.data.data);
      }
    } catch (error) {
      console.error("Veriler çekilirken hata oluştu!", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleAddDepartment = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "https://d1ah2s77tmg9lu.cloudfront.net/api/Departments/add",
        { name: name }, // HATA 1 DÜZELTİLDİ: Buraya virgül eklendi!
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        alert("Poliklinik başarıyla sisteme eklendi!");
        setName("");
        setShowForm(false);
        fetchDepartments(); // Artık hata vermeyecek, tabloyu anında güncelleyecek
      }
    } catch (error) {
      console.error("Poliklinik eklenirken hata oluştu:", error);
      alert(
        error.response?.data?.message ||
          "Ekleme başarısız! Admin yetkiniz olduğundan emin olun.",
      );
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-secondary m-0">
          Poliklinik / Departman Yönetimi
        </h4>
        <button
          className={`btn ${showForm ? "btn-danger" : "btn-primary"} shadow-sm`}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "İptal Et" : "+ Yeni Poliklinik Ekle"}
        </button>
      </div>

      {showForm && (
        <div className="card shadow-sm mb-4 border-0">
          <div className="card-body bg-light rounded p-4">
            <h5 className="mb-4 text-primary fw-bold border-bottom pb-2">
              Yeni Poliklinik Kayıt Formu
            </h5>
            <form onSubmit={handleAddDepartment} className="row g-3">
              <div className="col-md-8">
                <label className="form-label text-muted fw-bold">
                  Poliklinik Adı
                </label>
                <input
                  type="text"
                  className="form-control border-0 shadow-sm"
                  placeholder="Örn: Nöroloji"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="col-md-4 d-flex align-items-end">
                <button
                  type="submit"
                  className="btn btn-success w-100 fw-bold shadow-sm"
                >
                  Sisteme Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center text-primary mt-5">
          <div className="spinner-border" role="status"></div>
          <p className="mt-2">Veriler yükleniyor...</p>
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="table-responsive">
            <table
              className="table table-hover mb-0"
              style={{ overflow: "hidden" }}
            >
              <thead className="table-primary text-secondary">
                <tr>
                  <th className="ps-4">#</th>
                  <th>Poliklinik Adı</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dep, index) => (
                  <tr key={dep.id} className="align-middle">
                    <td className="fw-bold ps-4">{index + 1}</td>
                    <td className="fw-medium text-dark">{dep.name}</td>
                    <td>
                      <span className="badge bg-success shadow-sm px-3 py-2">
                        Aktif
                      </span>
                    </td>
                  </tr>
                ))}
                {departments.length === 0 && (
                  <tr>
                    <td
                      colSpan="3"
                      className="text-center py-5 text-muted fw-medium"
                    >
                      Sistemde kayıtlı poliklinik bulunmamaktadır.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentsPage;
