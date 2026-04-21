import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const PatientPanel = () => {
  const navigate = useNavigate();
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(
    "Sağlık sisteminde henüz bir hasta kaydınız bulunmuyor.",
  );

  useEffect(() => {
    const fetchMyHealthRecords = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setErrorMessage("Oturum bulunamadı. Lütfen tekrar giriş yapın.");
          setLoading(false);
          return;
        }

        // ARTIK TOKEN ÇÖZMEK VEYA LİSTEDE ARAMAK YOK! DİREKT C#'A "BEN KİMİM?" DİYE SORUYORUZ!
        const response = await axios.get(
          "https://d1ah2s77tmg9lu.cloudfront.net/api/Patients/myprofile",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        if (response.data.success) {
          setPatientData(response.data.data);
        }
      } catch (error) {
        console.error("Veri çekme hatası:", error);
        if (error.response?.status === 404) {
          setErrorMessage(
            "Bu hesaba ait bir hasta kaydı bulunamadı. Lütfen sekreterlikle iletişime geçin.",
          );
        } else {
          setErrorMessage("Sunucuyla bağlantı kurulamadı. Backend ayakta mı?");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMyHealthRecords();
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-2 fw-bold text-muted">
          Sağlık verileriniz E-Nabız üzerinden yükleniyor...
        </p>
      </div>
    );
  }

  if (!patientData) {
    return (
      <div className="container py-5 text-center">
        <h3 className="text-danger fw-bold">⚠️ Sistem Uyarısı</h3>
        <p className="text-muted fw-medium fs-5">{errorMessage}</p>
      </div>
    );
  }

  return (
    <div className="container py-4">
      {/* KARŞILAMA VE PROFİL KARTI */}
      <div
        className="card border-0 shadow-sm mb-4 bg-primary text-white"
        style={{ borderRadius: "15px" }}
      >
        <div className="card-body p-4 d-flex justify-content-between align-items-center">
          <div>
            <h2 className="fw-bold mb-1">Merhaba, {patientData.fullName}</h2>
            <p className="mb-0 opacity-75">
              Tektürk Sağlık - Bireysel Sağlık Portalı (E-Nabız Entegreli)
            </p>
          </div>
          <div className="text-end bg-white text-dark p-3 rounded shadow-sm">
            <div className="small text-muted fw-bold mb-1">TC KİMLİK NO</div>
            <div className="fs-5 fw-bold">{patientData.identityNumber}</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* SOL KOLON: AKTİF RANDEVULAR */}
        <div className="col-lg-4">
          <div
            className="card border-0 shadow-sm h-100"
            style={{ borderRadius: "15px" }}
          >
            <div className="card-body">
              {patientData.appointments &&
              patientData.appointments.length > 0 ? (
                <div className="d-flex flex-column gap-2">
                  {patientData.appointments.map((app, i) => (
                    <div
                      key={i}
                      className="alert alert-light border shadow-sm rounded p-3 mb-0"
                    >
                      <span className="badge bg-warning text-dark mb-2">
                        Yaklaşan
                      </span>
                      {/* C# tarafındaki sütun isimlerine göre buraları değiştirebilirsin */}
                      <h6 className="fw-bold mb-1">
                        {app.departmentName ?? "Poliklinik"}
                      </h6>
                      <p className="small text-muted mb-0">
                        Tarih:{" "}
                        <span className="fw-bold text-dark">
                          {new Date(app.appointmentDate).toLocaleString(
                            "tr-TR",
                          )}
                        </span>
                      </p>
                      <p className="small text-muted mb-0">
                        Durum:{" "}
                        <span className="text-success fw-bold">Onaylandı</span>
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-3 text-muted small border border-dashed rounded">
                  Aktif randevunuz bulunmamaktadır.
                </div>
              )}
              <button
                onClick={() => navigate("/appointment")} // BUNU EKLE (Senin randevu sayfanın URL'i /appointment ise)
                className="btn btn-outline-primary w-100 fw-bold mt-2 shadow-sm"
              >
                + Yeni Randevu Al
              </button>
            </div>
          </div>
        </div>

        {/* SAĞ KOLON: SAĞLIK VERİLERİ (AŞILAR, TANILAR, REÇETELER) */}
        <div className="col-lg-8">
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <div
                className="card border-0 shadow-sm h-100 bg-light"
                style={{ borderRadius: "15px" }}
              >
                <div className="card-body p-4">
                  <h5 className="fw-bold text-danger mb-3">
                    📋 Teşhis ve Tanılar
                  </h5>
                  {patientData.diagnoses && patientData.diagnoses.length > 0 ? (
                    <div className="d-flex flex-column gap-2">
                      {patientData.diagnoses.map((d, i) => (
                        <div
                          key={i}
                          className="bg-white p-3 rounded border-start border-danger border-4 shadow-sm"
                        >
                          <div className="fw-bold">{d.name}</div>
                          <div className="small text-muted">
                            {new Date(d.createdDate).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted small">
                      Kayıtlı tanı bulunmamaktadır.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div
                className="card border-0 shadow-sm h-100 bg-light"
                style={{ borderRadius: "15px" }}
              >
                <div className="card-body p-4">
                  <h5 className="fw-bold text-primary mb-3">
                    💊 E-Reçetelerim
                  </h5>
                  {patientData.prescriptions &&
                  patientData.prescriptions.length > 0 ? (
                    <div className="d-flex flex-column gap-2">
                      {patientData.prescriptions.map((p, i) => (
                        <div
                          key={i}
                          className="bg-white p-3 rounded border-start border-primary border-4 shadow-sm"
                        >
                          <div className="fw-bold">{p.medicationName}</div>
                          <div className="small text-muted">
                            {p.dosage} - {p.instructions}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted small">
                      Kayıtlı e-reçete bulunmamaktadır.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* AŞI KARTI */}
          <div
            className="card border-0 shadow-sm"
            style={{ borderRadius: "15px" }}
          >
            <div className="card-header bg-white border-bottom-0 pt-4 pb-0 px-4">
              <h5 className="fw-bold text-success">💉 Dijital Aşı Kartı</h5>
            </div>
            <div className="card-body p-4">
              {patientData.vaccinations &&
              patientData.vaccinations.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover align-middle border">
                    <thead className="table-light">
                      <tr>
                        <th>Aşı Adı</th>
                        <th>Doz Bilgisi</th>
                        <th>Uygulama Tarihi</th>
                        <th>Durum</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patientData.vaccinations.map((v, i) => (
                        <tr key={i}>
                          <td className="fw-bold">{v.vaccineName}</td>
                          <td>
                            <span className="badge bg-info text-dark">
                              {v.doseNumber}
                            </span>
                          </td>
                          <td className="text-muted">
                            {new Date(v.administeredDate).toLocaleDateString()}
                          </td>
                          <td>
                            <span className="badge bg-success">
                              ✅ Uygulandı
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center p-4 bg-light rounded border border-dashed">
                  <div className="fs-1 mb-2">🛡️</div>
                  <h6 className="fw-bold text-muted">
                    Sistemde Kayıtlı Aşı Bulunamadı
                  </h6>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientPanel;
