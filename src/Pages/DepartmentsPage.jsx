import { useState, useEffect } from "react";
import axios from "axios";

const DepartmentsPage = () => {
  // poliklinikleri tutacağımız listenin state i başlangıçta boş bir dizi
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true); // yükleniyor animasyonu için

  // sayfa ekrana gelince çalışacak kod kısmı
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        // tokeni(bileti) alıyoruz
        const token = localStorage.getItem("token");

        //c# a istek atıyoruz ama bu sefer tokeni headersin içinde gönderiyoruz
        const response = await axios.get(
          "https://d1ah2s77tmg9lu.cloudfront.net/api/Departments/getall",
          {
            headers: {
              Authorization: `Bearer ${token}`, // güvenliğe bileti gösterdik :D
            },
          },
        );

        // Backend bize succes dönerse gelen bilgiyi state e yazıyoruz
        if (response.data.success) {
          setDepartments(response.data.data);
        }
      } catch (error) {
        console.error("Veriler çekilirken hata oluştu!", error);
      } finally {
        setLoading(false); // işlem bitince yükleniyoru kaldırıyoruz
      }
    };
    fetchDepartments(); // yukarıdaki fonksyon tetikleniyor
  }, []); // bunu sadece sayfa ilk açıldığında bir kere yap demek bu boş köşeli parantez

  return (
    <div>
      <h4 className="fw-bold text-secondary mb-4">Poliklinik Listesi</h4>

      {loading ? (
        <div className="text-center text-primary mt-5">
          <div className="spinner-border" role="status"></div>
          <p className="mt-2">Veriler yükleniyor...</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table
            className="table table-hover bg-white shadow-sm rounded"
            style={{ overflow: "hidden" }}
          >
            <thead className="table-primary">
              <tr>
                <th>#</th>
                <th>Poliklinik Adı</th>
                <th>Açıklama</th>
                <th>Durum</th>
              </tr>
            </thead>
            <tbody>
              {/* departments listesinin içindeki her bir eleman için bir tablo satırı (tr) oluşturuyoruz */}
              {departments.map((dept, index) => (
                <tr key={dept.id}>
                  <td className="fw-bold">{index + 1}</td>
                  <td>{dept.name}</td>
                  <td className="text-muted">{dept.description}</td>
                  <td>
                    <span className="badge bg-success">Aktif</span>
                  </td>
                </tr>
              ))}

              {/* Eğer liste boşsa bilgi ver */}
              {departments.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-muted">
                    Sistemde henüz kayıtlı poliklinik bulunmamaktadır.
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

export default DepartmentsPage;
