import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import axios from "axios";

const AppointmentPage = () => {
  const [step, setStep] = useState(1);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  // Form Verileri (Artık date ve time ayrı!)
  const [formData, setFormData] = useState({
    departmentId: "",
    doctorId: "",
    date: "", // Sadece YYYY-MM-DD
    time: "", // Sadece HH:mm (Örn: 09:20)
    notes: "",
  });

  // Pazar Günü Sunumu İçin: Dolu Saatleri Simüle Ediyoruz (Mock Data)
  const mockBookedSlots = ["10:00", "10:20", "14:00", "14:40"];

  // 09:00 - 17:00 arası 20 dakikalık slotları üreten motor
  const generateTimeSlots = () => {
    const slots = [];
    for (let h = 9; h < 17; h++) {
      ["00", "20", "40"].forEach((m) => {
        slots.push(`${h.toString().padStart(2, "0")}:${m}`);
      });
    }
    return slots;
  };

  // Kullanıcının bulunduğu saat dilimine göre "Bugün" tarihini YYYY-MM-DD olarak verir
  const getTodayLocalString = () => {
    const today = new Date();
    // Zaman dilimi farkını milisaniyeye çevirip bugünün tarihinden çıkarıyoruz
    const offset = today.getTimezoneOffset() * 60000;
    return new Date(today - offset).toISOString().split("T")[0];
  };
  const timeSlots = generateTimeSlots();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const token = localStorage.getItem("token");
        const depRes = await axios.get(
          "/api/Departments/getall",
          { headers: { Authorization: `Bearer ${token}` } },
        );
        const docRes = await axios.get(
          "/api/Doctors/getall",
          { headers: { Authorization: `Bearer ${token}` } },
        );

        if (depRes.data.success) setDepartments(depRes.data.data);
        if (docRes.data.success) setDoctors(docRes.data.data);
      } catch (error) {
        console.error("Sistem verileri çekilemedi:", error);
      }
    };
    fetchInitialData();
  }, []);

  const getPatientIdFromToken = () => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        window
          .atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join(""),
      );
      const payloadObject = JSON.parse(jsonPayload);
      return (
        payloadObject[
          "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
        ] || payloadObject.nameid
      );
    } catch (error) {
      return null;
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();

    // Tarih ve saat (slot) seçilmediyse formu gönderme
    if (!formData.date || !formData.time) {
      toast.error("Lütfen randevu tarihi ve saatini (slot) seçiniz!");
      return;
    }
    // --- ZAMAN MAKİNESİ ENGELİ ---
    // Tarihi "2026-04-09" metninden [2026, 4, 9] sayılarına parçalıyoruz
    const [year, month, day] = formData.date.split("-").map(Number);

    // Bugünün gerçek rakamlarını alıyoruz
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();

    // Saf matematiksel kıyaslama! (Saat dilimi veya metin hatası ihtimali %0)
    if (
      year < currentYear ||
      (year === currentYear && month < currentMonth) ||
      (year === currentYear && month === currentMonth && day < currentDay)
    ) {
      toast.error(
        "Geçmiş bir tarihe randevu alamazsınız! Zaman makinesi henüz icat edilmedi 😅",
      );
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const realPatientId = getPatientIdFromToken();

      if (!realPatientId) {
        toast.error("Oturum süreniz dolmuş. Lütfen tekrar giriş yapın.");
        return;
      }

      // Backend'e göndermek için Tarih ve Saati (Slotu) birleştiriyoruz
      const combinedDateTime = `${formData.date}T${formData.time}:00`;

      const appointmentPayload = {
        patientId: realPatientId,
        doctorId: formData.doctorId,
        appointmentDate: combinedDateTime,
        notes: formData.notes,
        status: "Active",
      };

      const response = await axios.post(
        "/api/Appointments/add",
        appointmentPayload,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.data.success) {
        toast.success(
          "Randevunuz sisteme başarıyla işlendi! Doktorunuz sizi bekliyor olacak.",
        );
        setStep(1);
        setFormData({
          departmentId: "",
          doctorId: "",
          date: "",
          time: "",
          notes: "",
        });
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Randevu alınırken bir hata oluştu.",
      );
    }
  };

  const filteredDoctors = doctors.filter(
    (doc) => doc.departmentId === formData.departmentId,
  );

  return (
    <div className="container py-4">
      <div
        className="card shadow-lg border-0"
        style={{ borderRadius: "20px", overflow: "hidden" }}
      >
        <div className="bg-primary p-4 text-center text-white">
          <h3 className="fw-bold mb-0">Tektürk Akıllı Randevu Sistemi</h3>
          <p className="mb-0 text-white-50">
            Çakışma Kontrollü 20 Dakikalık Periyotlar
          </p>
        </div>

        <div className="card-body p-5 bg-light">
          {step === 1 ? (
            <div className="text-center py-5">
              <h4 className="text-dark fw-bold mb-4">
                Yeni bir muayene randevusu almak ister misiniz?
              </h4>
              <button
                className="btn btn-lg btn-warning px-5 py-3 fw-bold shadow-sm"
                onClick={() => setStep(2)}
              >
                📅 Randevu Akışını Başlat
              </button>
            </div>
          ) : (
            <form onSubmit={handleBooking} className="row g-4">
              {/* 1. Poliklinik Seçimi */}
              <div className="col-md-6">
                <label className="form-label fw-bold text-secondary">
                  1. Poliklinik Seçimi
                </label>
                <select
                  className="form-select shadow-sm border-0"
                  required
                  value={formData.departmentId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      departmentId: e.target.value,
                      doctorId: "",
                    })
                  }
                >
                  <option value="">Seçiniz...</option>
                  {departments.map((dep) => (
                    <option key={dep.id} value={dep.id}>
                      {dep.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Doktor Seçimi */}
              <div className="col-md-6">
                <label className="form-label fw-bold text-secondary">
                  2. Doktor Seçimi
                </label>
                <select
                  className="form-select shadow-sm border-0"
                  required
                  disabled={!formData.departmentId}
                  value={formData.doctorId}
                  onChange={(e) =>
                    setFormData({ ...formData, doctorId: e.target.value })
                  }
                >
                  <option value="">Seçiniz...</option>
                  {filteredDoctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.title} {doc.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <hr className="text-muted my-4" />

              {/* 3. Tarih Seçimi */}
              <div className="col-md-4">
                <label className="form-label fw-bold text-secondary">
                  3. Randevu Tarihi
                </label>
                <input
                  type="date"
                  className="form-control shadow-sm border-0"
                  required
                  disabled={!formData.doctorId}
                  value={formData.date}
                  // BUGÜNDEN ÖNCEKİ GÜNLERİ SEÇİLEMEZ YAPAR:
                  min={getTodayLocalString()}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />
              </div>

              {/* 4. AKILLI SAAT (SLOT) SEÇİMİ - MÜKEMMEL KISIM BURASI */}
              <div className="col-md-8">
                <label className="form-label fw-bold text-secondary">
                  4. Müsait Saatler (20 Dk Periyot)
                </label>
                <div className="d-flex flex-wrap gap-2">
                  {!formData.date ? (
                    <div className="text-muted small mt-2">
                      Lütfen önce gün seçiniz...
                    </div>
                  ) : (
                    timeSlots.map((slot) => {
                      const isBooked = mockBookedSlots.includes(slot);
                      const isSelected = formData.time === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() =>
                            setFormData({ ...formData, time: slot })
                          }
                          className={`btn btn-sm fw-bold shadow-sm ${isBooked ? "btn-danger opacity-50 text-decoration-line-through" : isSelected ? "btn-success px-4" : "btn-outline-primary"}`}
                          style={{
                            width: isSelected ? "100px" : "75px",
                            transition: "all 0.3s",
                          }}
                        >
                          {slot}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <hr className="text-muted my-4" />

              {/* 5. Şikayet ve Onay */}
              <div className="col-12">
                <label className="form-label fw-bold text-secondary">
                  5. Şikayetiniz / Eklemek İstedikleriniz
                </label>
                <textarea
                  className="form-control shadow-sm border-0"
                  rows="2"
                  placeholder="Doktorunuza iletmek istediğiniz şikayetlerinizi buraya yazın..."
                  required
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                ></textarea>
              </div>

              <div className="col-12 text-end mt-4">
                <button
                  type="button"
                  className="btn btn-outline-danger me-3 px-4 fw-bold"
                  onClick={() => setStep(1)}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary px-5 py-2 fw-bold shadow-sm"
                >
                  Randevuyu Onayla
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppointmentPage;
