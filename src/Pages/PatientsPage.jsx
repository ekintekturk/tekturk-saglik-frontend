import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import axios from "axios";

const PatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // --- DÜZENLEME (UPDATE) STATE'LERİ ---
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState(null);

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const commonDiagnoses = [
    { code: "J03.9", name: "Akut Tonsillit (Bademcik İltihabı)" },
    { code: "E11.9", name: "Tip 2 Diabetes Mellitus (Komplikasyonsuz)" },
    { code: "I10", name: "Esansiyel (Primer) Hipertansiyon" },
    { code: "J01.9", name: "Akut Sinüzit, Tanımlanmamış" },
  ];
  const commonDrugs = [
    "Augmentin 1000mg Film Tablet",
    "Parol 500mg Tablet",
    "Glifor 1000mg Film Tablet",
    "Beloc Zok 50mg",
    "Majezik 100mg Film Tablet",
  ];
  const commonVaccines = [
    "Biontech (mRNA)",
    "Sinovac (İnaktif)",
    "Tetanoz",
    "Hepatit B",
    "Kuduz",
  ];

  const [examForm, setExamForm] = useState({
    doctorId: "",
    diagnosisCode: "",
    diagnosisDetails: "",
    medication: "",
    dosage: "",
    instructions: "",
  });
  const [vaccineForm, setVaccineForm] = useState({
    doctorId: "",
    vaccineName: "",
    doseNumber: "",
    administeredDate: new Date().toISOString().split("T")[0],
  });

  const [formData, setFormData] = useState({
    fullName: "",
    identityNumber: "",
    email: "",
    password: "",
    dateOfBirth: "",
  });

  const calculateAge = (dobString) => {
    if (!dobString) return null;
    const dob = new Date(dobString);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  };

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }
      const patRes = await axios.get(
        "/api/Patients/getall",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (patRes.data.success) setPatients(patRes.data.data);

      const docRes = await axios.get(
        "/api/Doctors/getall",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (docRes.data.success) setDoctors(docRes.data.data);
    } catch (error) {
      console.error("Sistem verileri çekilemedi:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openPatientCard = async (patientId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `/api/Patients/getdetailsbyid/${patientId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (response.data.success) {
        setSelectedPatient(response.data.data);
        setActiveTab("overview");
      }
    } catch (error) {
      const fallbackPatient = patients.find((p) => p.id === patientId);
      if (fallbackPatient) {
        setSelectedPatient(fallbackPatient);
        setActiveTab("overview");
      }
    }
  };

  const handleAddPatient = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        "/api/Patients/register",
        formData,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (response.data.success) {
        toast.success("Hasta hesabı başarıyla oluşturuldu!");
        setShowForm(false);
        fetchData();
        setFormData({
          fullName: "",
          identityNumber: "",
          email: "",
          password: "",
          dateOfBirth: "",
        });
      }
    } catch (error) {
      toast.error("Ekleme başarısız! Lütfen bilgileri kontrol edin.");
    }
  };

  const handleOpenEditModal = (patient, e) => {
    e.stopPropagation();
    setEditFormData({
      ...patient,
      dateOfBirth: patient.dateOfBirth ? patient.dateOfBirth.split("T")[0] : "",
    });
    setShowEditModal(true);
  };

  const handleUpdatePatient = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        "/api/Patients/update",
        editFormData,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (response.data.success) {
        toast.success("Hasta bilgileri başarıyla güncellendi!");
        setShowEditModal(false);
        fetchData();
      }
    } catch (error) {
      toast.error("Güncelleme başarısız oldu!");
    }
  };

  const handleSaveExamination = async () => {
    if (!examForm.doctorId) {
      toast.error("Lütfen işlemi gerçekleştiren doktoru seçiniz!");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const payload = {
        patientId: selectedPatient.id,
        doctorId: examForm.doctorId,
        diagnosisCode: examForm.diagnosisCode,
        diagnosisDetails: examForm.diagnosisDetails,
        medication: examForm.medication,
        dosage: examForm.dosage,
        instructions: examForm.instructions,
      };
      const response = await axios.post(
        "/api/Examinations/complete",
        payload,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (response.data.success) {
        toast.success("Muayene başarıyla kaydedildi!");
        setActiveTab("overview");
        setExamForm({
          doctorId: "",
          diagnosisCode: "",
          diagnosisDetails: "",
          medication: "",
          dosage: "",
          instructions: "",
        });
        openPatientCard(selectedPatient.id);
      }
    } catch (error) {
      const backendMesaji = error.response?.data?.message || error.message;
      toast.error("Sistem Uyarı Veriyor:\n" + backendMesaji);
    }
  };

  const handleSaveVaccine = async () => {
    if (
      !vaccineForm.doctorId ||
      !vaccineForm.vaccineName ||
      !vaccineForm.doseNumber
    ) {
      toast.error("Lütfen doktor, aşı adı ve dozajını eksiksiz seçiniz!");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const payload = {
        patientId: selectedPatient.id,
        doctorId: vaccineForm.doctorId,
        vaccineName: vaccineForm.vaccineName,
        doseNumber: vaccineForm.doseNumber,
        administeredDate: new Date(vaccineForm.administeredDate).toISOString(),
      };
      const response = await axios.post(
        "/api/Vaccinations/add",
        payload,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (response.data.success) {
        toast.success("Aşı başarıyla hastanın e-Nabız sistemine işlendi!");
        setActiveTab("overview");
        setVaccineForm({
          doctorId: "",
          vaccineName: "",
          doseNumber: "",
          administeredDate: new Date().toISOString().split("T")[0],
        });
        openPatientCard(selectedPatient.id);
      }
    } catch (error) {
      toast.error("Aşı kaydedilirken bir hata oluştu!");
    }
  };

  return (
    <div className="position-relative">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold text-secondary m-0">
            Hasta Kayıt ve Triyaj Birimi
          </h4>
          <span className="text-muted small">
            Mavi: Pediatri | Kırmızı: 65+ Riskli Grup
          </span>
        </div>
        <button
          className={`btn ${showForm ? "btn-danger" : "btn-success"} shadow-sm fw-bold`}
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "İptal Et" : "+ Yeni Hasta Kaydı"}
        </button>
      </div>

      {/* YENİ HASTA FORMU */}
      {showForm && (
        <div className="card shadow-sm mb-4 border-0 border-top border-success border-3">
          <div className="card-body bg-light p-4">
            <h5 className="mb-4 text-success fw-bold border-bottom pb-2">
              Yeni Hasta Kabul Formu
            </h5>
            <form onSubmit={handleAddPatient} className="row g-3">
              <div className="col-md-6">
                <label className="form-label text-muted fw-bold">
                  İletişim E-Postası
                </label>
                <input
                  type="email"
                  className="form-control border-0 shadow-sm"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>
              <div className="col-md-6">
                <label className="form-label text-muted fw-bold">
                  Sistem Şifresi
                </label>
                <input
                  type="password"
                  className="form-control border-0 shadow-sm"
                  required
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                />
              </div>
              <div className="col-md-4">
                <label className="form-label text-muted fw-bold">
                  TC Kimlik No
                </label>
                <input
                  type="text"
                  maxLength="11"
                  className="form-control border-0 shadow-sm"
                  required
                  value={formData.identityNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, identityNumber: e.target.value })
                  }
                />
              </div>
              <div className="col-md-4">
                <label className="form-label text-muted fw-bold">
                  Hasta Adı Soyadı
                </label>
                <input
                  type="text"
                  className="form-control border-0 shadow-sm"
                  required
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                />
              </div>
              <div className="col-md-4">
                <label className="form-label text-muted fw-bold">
                  Doğum Tarihi
                </label>
                <input
                  type="date"
                  className="form-control border-0 shadow-sm"
                  required
                  value={formData.dateOfBirth}
                  onChange={(e) =>
                    setFormData({ ...formData, dateOfBirth: e.target.value })
                  }
                />
              </div>
              <div className="col-12 text-end mt-3">
                <button
                  type="submit"
                  className="btn btn-success px-5 fw-bold shadow-sm"
                >
                  Hastayı Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HASTA LİSTESİ TABLOSU */}
      {loading ? (
        <div className="text-center text-success mt-5">
          <div className="spinner-border"></div>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover table-striped bg-white shadow-sm rounded">
            <thead className="table-light text-secondary">
              <tr>
                <th>#</th>
                <th>TC Kimlik No</th>
                <th>Hasta Adı Soyadı</th>
                <th className="text-end pe-4">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((pat, index) => {
                const age = calculateAge(pat.dateOfBirth);
                let rowClass = "align-middle ";
                let badge = null;
                if (age !== null) {
                  if (age >= 65) {
                    rowClass += "table-danger text-danger";
                    badge = (
                      <span className="badge bg-danger ms-2 shadow-sm">
                        👴 65+ Riskli
                      </span>
                    );
                  } else if (age < 18) {
                    rowClass += "table-info text-primary";
                    badge = (
                      <span className="badge bg-primary ms-2 shadow-sm">
                        👶 Pediatri
                      </span>
                    );
                  }
                }
                return (
                  <tr
                    key={pat.id}
                    className={rowClass}
                    style={{ cursor: "pointer" }}
                    onClick={() => openPatientCard(pat.id)}
                  >
                    <td className="fw-bold">{index + 1}</td>
                    <td>{pat.identityNumber}</td>
                    <td className="fw-medium">
                      {pat.fullName} {badge}
                    </td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-primary fw-bold bg-white me-2 shadow-sm"
                        onClick={(e) => handleOpenEditModal(pat, e)}
                      >
                        ⚙️ Düzenle
                      </button>
                      <button
                        className="btn btn-sm btn-outline-dark fw-bold bg-white shadow-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          openPatientCard(pat.id);
                        }}
                      >
                        🩺 İşlem Yap
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* DÜZENLEME (UPDATE) MODALI */}
      {showEditModal && editFormData && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div
              className="modal-content border-0 shadow-lg"
              style={{ borderRadius: "15px" }}
            >
              <div className="modal-header bg-primary text-white p-4">
                <h5 className="modal-title fw-bold">
                  ⚙️ Hasta Bilgilerini Düzenle
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowEditModal(false)}
                ></button>
              </div>
              <div className="modal-body p-4 bg-light">
                <form onSubmit={handleUpdatePatient}>
                  <div className="mb-3">
                    <label className="form-label fw-bold text-muted">
                      Hasta Adı Soyadı
                    </label>
                    <input
                      type="text"
                      className="form-control shadow-sm border-0"
                      required
                      value={editFormData.fullName}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          fullName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-bold text-muted">
                      TC Kimlik No
                    </label>
                    <input
                      type="text"
                      maxLength="11"
                      className="form-control shadow-sm border-0"
                      required
                      value={editFormData.identityNumber}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          identityNumber: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-bold text-muted">
                      Doğum Tarihi
                    </label>
                    <input
                      type="date"
                      className="form-control shadow-sm border-0"
                      required
                      value={editFormData.dateOfBirth}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          dateOfBirth: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="text-end">
                    <button
                      type="button"
                      className="btn btn-secondary px-4 fw-bold me-2"
                      onClick={() => setShowEditModal(false)}
                    >
                      İptal
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary px-4 fw-bold shadow-sm"
                    >
                      💾 Değişiklikleri Kaydet
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DEV MODAL - HASTA KARTI */}
      {selectedPatient && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1050 }}
        >
          <div className="modal-dialog modal-xl modal-dialog-centered">
            <div
              className="modal-content border-0 shadow-lg"
              style={{ borderRadius: "15px", overflow: "hidden" }}
            >
              <div
                className={`modal-header text-white p-4 ${
                  activeTab === "exam"
                    ? "bg-danger"
                    : activeTab === "vaccine"
                      ? "bg-success"
                      : activeTab === "profile"
                        ? "bg-info text-dark"
                        : "bg-primary"
                }`}
              >
                <div>
                  <h4 className="modal-title fw-bold mb-1">
                    {activeTab === "exam"
                      ? "Aktif Muayene: "
                      : activeTab === "vaccine"
                        ? "Aşı Uygulaması: "
                        : activeTab === "profile"
                          ? "Kişisel Veriler: "
                          : "Hasta Dosyası: "}
                    {selectedPatient.fullName}
                  </h4>
                  <span
                    className={`badge ${activeTab === "profile" ? "bg-dark" : "bg-light text-dark"}`}
                  >
                    TC: {selectedPatient.identityNumber}
                  </span>
                </div>
                <button
                  type="button"
                  className={`btn-close ${activeTab === "profile" ? "" : "btn-close-white"}`}
                  onClick={() => setSelectedPatient(null)}
                ></button>
              </div>

              <div className="bg-white border-bottom px-4 pt-3">
                <ul className="nav nav-tabs border-0">
                  <li className="nav-item">
                    <button
                      className={`nav-link fw-bold border-0 ${activeTab === "overview" ? "active text-primary border-bottom border-primary border-3" : "text-muted"}`}
                      onClick={() => setActiveTab("overview")}
                    >
                      📋 Geçmiş Kayıtlar
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link fw-bold border-0 ${activeTab === "exam" ? "active text-danger border-bottom border-danger border-3" : "text-muted"}`}
                      onClick={() => setActiveTab("exam")}
                    >
                      🩺 Yeni Muayene
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link fw-bold border-0 ${activeTab === "vaccine" ? "active text-success border-bottom border-success border-3" : "text-muted"}`}
                      onClick={() => setActiveTab("vaccine")}
                    >
                      💉 Aşı Uygula
                    </button>
                  </li>
                  {/* YENİ EKLENEN PROFİL SEKMESİ */}
                  <li className="nav-item">
                    <button
                      className={`nav-link fw-bold border-0 ${activeTab === "profile" ? "active text-info border-bottom border-info border-3" : "text-muted"}`}
                      onClick={() => setActiveTab("profile")}
                    >
                      👤 Hasta Profili
                    </button>
                  </li>
                </ul>
              </div>

              <div
                className="modal-body p-4 bg-light"
                style={{ minHeight: "400px" }}
              >
                {/* --- PROFİL SEKMESİ İÇERİĞİ --- */}
                {activeTab === "profile" && (
                  <div className="row justify-content-center">
                    <div className="col-md-8">
                      <div
                        className="card border-0 shadow-sm"
                        style={{ borderRadius: "15px" }}
                      >
                        <div className="card-body p-5 text-center">
                          <div className="display-1 mb-3">👤</div>
                          <h3 className="fw-bold text-dark">
                            {selectedPatient.fullName}
                          </h3>
                          <p className="text-muted mb-4">
                            {selectedPatient.email ||
                              "E-posta bilgisi kayıtlı değil"}
                          </p>

                          <ul className="list-group list-group-flush text-start shadow-sm rounded border">
                            <li className="list-group-item d-flex justify-content-between align-items-center p-3">
                              <span className="fw-bold text-secondary">
                                TC Kimlik No:
                              </span>
                              <span className="text-dark fw-medium fs-5">
                                {selectedPatient.identityNumber}
                              </span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between align-items-center p-3">
                              <span className="fw-bold text-secondary">
                                Doğum Tarihi:
                              </span>
                              <span className="text-dark fw-medium fs-5">
                                {selectedPatient.dateOfBirth
                                  ? new Date(
                                      selectedPatient.dateOfBirth,
                                    ).toLocaleDateString("tr-TR")
                                  : "Belirtilmemiş"}
                              </span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between align-items-center p-3">
                              <span className="fw-bold text-secondary">
                                Güncel Yaş:
                              </span>
                              <span className="badge bg-info text-dark rounded-pill fs-6 px-3 py-2">
                                {calculateAge(selectedPatient.dateOfBirth) !==
                                null
                                  ? `${calculateAge(selectedPatient.dateOfBirth)} Yaşında`
                                  : "Hesaplanamadı"}
                              </span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "overview" && (
                  <div className="row g-4">
                    <div className="col-md-4">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-header bg-white fw-bold text-danger border-0 pb-0">
                          📋 Geçmiş Tanılar
                        </div>
                        <div className="card-body">
                          {selectedPatient.diagnoses &&
                          selectedPatient.diagnoses.length > 0 ? (
                            <ul className="list-group list-group-flush">
                              {selectedPatient.diagnoses.map((d, i) => (
                                <li
                                  key={i}
                                  className="list-group-item px-0 small"
                                >
                                  {d.name} <br />
                                  <span className="text-muted">
                                    {new Date(
                                      d.createdDate,
                                    ).toLocaleDateString()}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="text-muted small mt-2">
                              Kayıt bulunamadı.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-header bg-white fw-bold text-primary border-0 pb-0">
                          💊 Reçeteler
                        </div>
                        <div className="card-body">
                          {selectedPatient.prescriptions &&
                          selectedPatient.prescriptions.length > 0 ? (
                            <ul className="list-group list-group-flush">
                              {selectedPatient.prescriptions.map((p, i) => (
                                <li
                                  key={i}
                                  className="list-group-item px-0 small fw-bold"
                                >
                                  {p.medicationName} <br />
                                  <span className="text-muted fw-normal">
                                    {p.dosage} - {p.instructions}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="text-muted small mt-2">
                              Kayıt bulunamadı.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-header bg-white fw-bold text-success border-0 pb-0">
                          💉 Aşı Geçmişi
                        </div>
                        <div className="card-body">
                          {selectedPatient.vaccinations &&
                          selectedPatient.vaccinations.length > 0 ? (
                            <ul className="list-group list-group-flush">
                              {selectedPatient.vaccinations.map((v, i) => (
                                <li
                                  key={i}
                                  className="list-group-item px-0 small fw-bold"
                                >
                                  {v.vaccineName} <br />
                                  <span className="text-muted fw-normal">
                                    {v.doseNumber} -{" "}
                                    {new Date(
                                      v.administeredDate,
                                    ).toLocaleDateString()}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="text-muted small mt-2">
                              Kayıt bulunamadı.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "exam" && (
                  <div className="row g-3">
                    <div className="col-12 mb-2">
                      <label className="form-label fw-bold text-primary">
                        👨‍⚕️ Sorumlu / Muayene Eden Doktor
                      </label>
                      <select
                        className="form-select border-0 shadow-sm"
                        value={examForm.doctorId}
                        onChange={(e) =>
                          setExamForm({ ...examForm, doctorId: e.target.value })
                        }
                      >
                        <option value="">
                          Lütfen Sorumlu Doktoru Seçiniz...
                        </option>
                        {doctors.map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.title} {doc.fullName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <h5 className="text-danger border-bottom pb-2 mb-3 mt-4">
                      1. Tanı (Diagnosis) Girişi
                    </h5>
                    <div className="col-md-6">
                      <label className="form-label fw-bold">
                        ICD-10 Tanı Kodu
                      </label>
                      <select
                        className="form-select border-0 shadow-sm"
                        value={examForm.diagnosisCode}
                        onChange={(e) =>
                          setExamForm({
                            ...examForm,
                            diagnosisCode: e.target.value,
                          })
                        }
                      >
                        <option value="">Tanı Seçiniz...</option>
                        {commonDiagnoses.map((d) => (
                          <option key={d.code} value={`${d.code} - ${d.name}`}>
                            {d.code} - {d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Doktor Notu</label>
                      <input
                        type="text"
                        className="form-control border-0 shadow-sm"
                        placeholder="Örn: Hasta 3 gündür ateşli..."
                        value={examForm.diagnosisDetails}
                        onChange={(e) =>
                          setExamForm({
                            ...examForm,
                            diagnosisDetails: e.target.value,
                          })
                        }
                      />
                    </div>
                    <h5 className="text-primary border-bottom pb-2 mt-4 mb-3">
                      2. E-Reçete Yazımı
                    </h5>
                    <div className="col-md-4">
                      <label className="form-label fw-bold">İlaç Seçimi</label>
                      <select
                        className="form-select border-0 shadow-sm"
                        value={examForm.medication}
                        onChange={(e) =>
                          setExamForm({
                            ...examForm,
                            medication: e.target.value,
                          })
                        }
                      >
                        <option value="">İlaç Listesi...</option>
                        {commonDrugs.map((drug) => (
                          <option key={drug} value={drug}>
                            {drug}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-bold">Dozaj</label>
                      <input
                        type="text"
                        className="form-control border-0 shadow-sm"
                        placeholder="Örn: 2x1"
                        value={examForm.dosage}
                        onChange={(e) =>
                          setExamForm({ ...examForm, dosage: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-bold">
                        Kullanım Şekli
                      </label>
                      <input
                        type="text"
                        className="form-control border-0 shadow-sm"
                        placeholder="Örn: Tok Karnına"
                        value={examForm.instructions}
                        onChange={(e) =>
                          setExamForm({
                            ...examForm,
                            instructions: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                )}

                {activeTab === "vaccine" && (
                  <div className="row g-3 justify-content-center">
                    <div className="col-md-12 text-center mb-4">
                      <div className="display-1">💉</div>
                      <h4 className="text-success fw-bold">
                        Aşı Kayıt Sistemi
                      </h4>
                    </div>
                    <div className="col-md-12 mb-3">
                      <label className="form-label fw-bold text-success">
                        👨‍⚕️ Aşıyı Onaylayan Doktor
                      </label>
                      <select
                        className="form-select border-0 shadow-sm form-select-lg"
                        value={vaccineForm.doctorId}
                        onChange={(e) =>
                          setVaccineForm({
                            ...vaccineForm,
                            doctorId: e.target.value,
                          })
                        }
                      >
                        <option value="">
                          Lütfen Sorumlu Doktoru Seçiniz...
                        </option>
                        {doctors.map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.title} {doc.fullName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-bold">Aşı Türü</label>
                      <select
                        className="form-select border-0 shadow-sm"
                        value={vaccineForm.vaccineName}
                        onChange={(e) =>
                          setVaccineForm({
                            ...vaccineForm,
                            vaccineName: e.target.value,
                          })
                        }
                      >
                        <option value="">Seçiniz...</option>
                        {commonVaccines.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-bold">Doz Bilgisi</label>
                      <select
                        className="form-select border-0 shadow-sm"
                        value={vaccineForm.doseNumber}
                        onChange={(e) =>
                          setVaccineForm({
                            ...vaccineForm,
                            doseNumber: e.target.value,
                          })
                        }
                      >
                        <option value="">Seçiniz...</option>
                        <option value="1. Doz">1. Doz</option>
                        <option value="2. Doz">2. Doz</option>
                        <option value="3. Doz (Hatırlatma)">
                          3. Doz (Hatırlatma)
                        </option>
                        <option value="Rapel">Rapel</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-bold">
                        Uygulama Tarihi
                      </label>
                      <input
                        type="date"
                        className="form-control border-0 shadow-sm"
                        value={vaccineForm.administeredDate}
                        onChange={(e) =>
                          setVaccineForm({
                            ...vaccineForm,
                            administeredDate: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer bg-white border-0 p-3">
                <button
                  className="btn btn-secondary px-4 fw-bold shadow-sm"
                  onClick={() => setSelectedPatient(null)}
                >
                  Kapat
                </button>
                {activeTab === "exam" && (
                  <button
                    className="btn btn-danger px-5 fw-bold shadow-sm"
                    onClick={handleSaveExamination}
                  >
                    💾 Muayeneyi Tamamla
                  </button>
                )}
                {activeTab === "vaccine" && (
                  <button
                    className="btn btn-success px-5 fw-bold shadow-sm"
                    onClick={handleSaveVaccine}
                  >
                    💉 Aşıyı Kaydet
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientsPage;
