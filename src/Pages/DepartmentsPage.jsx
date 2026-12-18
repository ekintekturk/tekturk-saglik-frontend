import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import axios from "axios";

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // HATA 2 DÜZELTİLDİ: Eksik olan state'ler eklendi
  const [name, setName] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  // HATA 3 DÜZELTİLDİ: Fonksiyonu dışarı aldık ki herkes kullanabilsin
  const fetchDepartments = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "/api/Departments/getall",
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
        "/api/Departments/add",
        { name: name }, // HATA 1 DÜZELTİLDİ: Buraya virgül eklendi!
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        toast.success("Poliklinik başarıyla sisteme eklendi!");
        setName("");
        setShowForm(false);
        fetchDepartments(); // Artık hata vermeyecek, tabloyu anında güncelleyecek
      }
    } catch (error) {
      console.error("Poliklinik eklenirken hata oluştu:", error);
      toast.error(
        error.response?.data?.message ||
          "Ekleme başarısız! Admin yetkiniz olduğundan emin olun.",
      );
    }
  };

  // Arama kutusuna gore anlik filtreleme (buyuk/kucuk harf duyarsiz)
  const filteredDepartments = departments.filter((dep) =>
    dep.name.toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr")),
  );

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
          <div className="p-3 border-bottom">
            <div className="input-group" style={{ maxWidth: "320px" }}>
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Poliklinik ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="table-responsive">
            <table
              className="table table-hover mb-0"
              style={{ overflow: "hidden" }}
            >
              <thead className="table-light text-secondary">
                <tr>
                  <th className="ps-4">#</th>
                  <th>Poliklinik Adı</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepartments.map((dep, index) => (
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
                {filteredDepartments.length === 0 && (
                  <tr>
                    <td
                      colSpan="3"
                      className="text-center py-5 text-muted fw-medium"
                    >
                      {search
                        ? "Aramanızla eşleşen poliklinik bulunamadı."
                        : "Sistemde kayıtlı poliklinik bulunmamaktadır."}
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
