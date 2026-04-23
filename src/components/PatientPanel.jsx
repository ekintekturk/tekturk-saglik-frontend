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

        // DİREKT C#'A "BEN KİMİM?" DİYE SORUYORUZ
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
        <div
          className="spinner-border text-primary"
          style={{ width: "3rem", height: "3rem" }}
        ></div>
        <p className="mt-3 fw-bold text-muted">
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
    <div className="container-fluid py-2">
      {/* KARŞILAMA VE PROFİL KARTI */}
      <div
        className="card border-0 shadow-sm mb-4 bg-primary text-white"
        style={{
          borderRadius: "15px",
          backgroundImage: "linear-gradient(45deg, #0d6efd, #0dcaf0)",
        }}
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
            <div className="card-header bg-white border-bottom-0 pt-4 pb-0 px-4">
              <h5 className="fw-bold text-primary">📅 Randevularım</h5>
            </div>
            <div className="card-body p-4">
              {patientData.appointments &&
              patientData.appointments.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {patientData.appointments.map((app, i) => (
                    <div
                      key={i}
                      className="alert alert-light border shadow-sm rounded p-3 mb-0 border-start border-warning border-4"
                    >
                      <span className="badge bg-warning text-dark mb-2 shadow-sm">
                        Yaklaşan
                      </span>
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
                <div className="text-center p-4 text-muted small border border-dashed rounded bg-light">
                  <div className="fs-1 mb-2">📭</div>
                  Aktif randevunuz bulunmamaktadır.
                </div>
              )}
              <button
                onClick={() => navigate("/appointment")}
                className="btn btn-outline-primary w-100 fw-bold mt-4 shadow-sm"
              >
                + Yeni Randevu Al
              </button>
            </div>
          </div>
        </div>

        {/* SAĞ KOLON: SAĞLIK VERİLERİ (AŞILAR, TANILAR, REÇETELER) */}
        <div className="col-lg-8">
          <div className="row g-4 mb-4">
            {/* TANILAR */}
            <div className="col-md-6">
              <div
                className="card border-0 shadow-sm h-100 bg-light"
                style={{ borderRadius: "15px" }}
              >
                <div className="card-body p-4">
                  <h5 className="fw-bold text-danger mb-4">
                    📋 Teşhis ve Tanılar
                  </h5>
                  {patientData.diagnoses && patientData.diagnoses.length > 0 ? (
                    <div className="d-flex flex-column gap-3">
                      {patientData.diagnoses.map((d, i) => (
                        <div
                          key={i}
                          className="bg-white p-3 rounded border-start border-danger border-4 shadow-sm"
                        >
                          <div className="fw-bold text-dark">{d.name}</div>
                          <div className="small text-muted mt-1">
                            {new Date(d.createdDate).toLocaleDateString(
                              "tr-TR",
                            )}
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

            {/* REÇETELER */}
            <div className="col-md-6">
              <div
                className="card border-0 shadow-sm h-100 bg-light"
                style={{ borderRadius: "15px" }}
              >
                <div className="card-body p-4">
                  <h5 className="fw-bold text-primary mb-4">
                    💊 E-Reçetelerim
                  </h5>
                  {patientData.prescriptions &&
                  patientData.prescriptions.length > 0 ? (
                    <div className="d-flex flex-column gap-3">
                      {patientData.prescriptions.map((p, i) => (
                        <div
                          key={i}
                          className="bg-white p-3 rounded border-start border-primary border-4 shadow-sm"
                        >
                          <div className="fw-bold text-dark">
                            {p.medicationName}
                          </div>
                          <div className="small text-muted mt-1">
                            <span className="fw-bold text-secondary">Doz:</span>{" "}
                            {p.dosage} <br />
                            <span className="fw-bold text-secondary">
                              Kullanım:
                            </span>{" "}
                            {p.instructions}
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

          {/* AŞI KARTI VE RAPORLAR YANYANA */}
          <div className="row g-4">
            <div className="col-md-7">
              <div
                className="card border-0 shadow-sm h-100"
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
                        <thead className="table-light text-secondary small">
                          <tr>
                            <th>Aşı Adı</th>
                            <th>Doz Bilgisi</th>
                            <th>Tarih</th>
                            <th>Durum</th>
                          </tr>
                        </thead>
                        <tbody>
                          {patientData.vaccinations.map((v, i) => (
                            <tr key={i}>
                              <td className="fw-bold text-dark">
                                {v.vaccineName}
                              </td>
                              <td>
                                <span className="badge bg-info text-dark shadow-sm">
                                  {v.doseNumber}
                                </span>
                              </td>
                              <td className="text-muted small">
                                {new Date(
                                  v.administeredDate,
                                ).toLocaleDateString("tr-TR")}
                              </td>
                              <td>
                                <span className="badge bg-success shadow-sm">
                                  ✅
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center p-3 bg-light rounded border border-dashed">
                      <h6 className="fw-bold text-muted mb-0">
                        Sistemde Kayıtlı Aşı Bulunamadı
                      </h6>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RAPORLAR BÖLÜMÜ (Yeni Eklenen Modül Hazırlığı) */}
            <div className="col-md-5">
              <div
                className="card border-0 shadow-sm h-100 bg-dark text-white"
                style={{ borderRadius: "15px" }}
              >
                <div className="card-body p-4 d-flex flex-column justify-content-center align-items-center text-center">
                  <div className="display-4 mb-3">📄</div>
                  <h5 className="fw-bold mb-2">Tıbbi Raporlar</h5>
                  <p className="small text-white-50 mb-4">
                    Tahlil sonuçlarınızı ve doktor raporlarınızı PDF formatında
                    indirebilirsiniz.
                  </p>
                  <button
                    className="btn btn-light fw-bold text-dark shadow w-100"
                    disabled
                  >
                    Raporlarım (Yakında)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientPanel;
