import React, { useState, useEffect } from "react";
import axios from "axios";

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          "https://d1ah2s77tmg9lu.cloudfront.net/api/Dashboard/getstats",
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error("İstatistikler çekilemedi:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading)
    return <div className="text-center mt-5 spinner-border text-primary"></div>;
  if (!stats)
    return (
      <div className="alert alert-danger text-center">Veri yüklenemedi.</div>
    );

  // Yaş oranlarını yüzdelik hesaplama
  const pediatricPercent =
    Math.round((stats.pediatricPatients / stats.totalPatients) * 100) || 0;
  const seniorPercent =
    Math.round((stats.seniorPatients / stats.totalPatients) * 100) || 0;
  const adultPercent = 100 - pediatricPercent - seniorPercent;

  return (
    <div className="container-fluid py-3">
      {/* ÜST İSTATİSTİK KARTLARI */}
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div
            className="card border-0 shadow-sm bg-primary text-white h-100"
            style={{ borderRadius: "15px" }}
          >
            <div className="card-body p-4">
              <h6 className="text-uppercase fw-bold text-white-50">
                Toplam Kayıtlı Hasta
              </h6>
              <h1 className="display-4 fw-bold mb-0">{stats.totalPatients}</h1>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div
            className="card border-0 shadow-sm bg-success text-white h-100"
            style={{ borderRadius: "15px" }}
          >
            <div className="card-body p-4">
              <h6 className="text-uppercase fw-bold text-white-50">
                Bugünkü Poliklinik Yoğunluğu
              </h6>
              <h1 className="display-4 fw-bold mb-0">
                {stats.todayAppointments}
              </h1>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div
            className="card border-0 shadow-sm bg-warning text-dark h-100"
            style={{ borderRadius: "15px" }}
          >
            <div className="card-body p-4">
              <h6 className="text-uppercase fw-bold text-dark-50">
                Aktif Randevu Bekleyen
              </h6>
              <h1 className="display-4 fw-bold mb-0">
                {stats.activeAppointments}
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* GRAFİKLER BÖLÜMÜ (Barlar ile) */}
      <div className="row g-4">
        {/* HASTA YAŞ DAĞILIMI */}
        <div className="col-md-6">
          <div
            className="card border-0 shadow-sm h-100"
            style={{ borderRadius: "15px" }}
          >
            <div className="card-header bg-white border-0 pt-4 pb-0">
              <h5 className="fw-bold text-secondary">Hasta Yaş Dağılımı</h5>
            </div>
            <div className="card-body p-4">
              <div className="mb-4">
                <div className="d-flex justify-content-between mb-1">
                  <span className="fw-bold text-info">Pediatri (&lt;18)</span>
                  <span className="text-muted">
                    {stats.pediatricPatients} Kişi ({pediatricPercent}%)
                  </span>
                </div>
                <div className="progress" style={{ height: "20px" }}>
                  <div
                    className="progress-bar bg-info"
                    style={{ width: `${pediatricPercent}%` }}
                  ></div>
                </div>
              </div>

              <div className="mb-4">
                <div className="d-flex justify-content-between mb-1">
                  <span className="fw-bold text-primary">Yetişkin (18-65)</span>
                  <span className="text-muted">
                    {stats.totalPatients -
                      stats.pediatricPatients -
                      stats.seniorPatients}{" "}
                    Kişi ({adultPercent}%)
                  </span>
                </div>
                <div className="progress" style={{ height: "20px" }}>
                  <div
                    className="progress-bar bg-primary"
                    style={{ width: `${adultPercent}%` }}
                  ></div>
                </div>
              </div>

              <div className="mb-4">
                <div className="d-flex justify-content-between mb-1">
                  <span className="fw-bold text-danger">Riskli Grup (65+)</span>
                  <span className="text-muted">
                    {stats.seniorPatients} Kişi ({seniorPercent}%)
                  </span>
                </div>
                <div className="progress" style={{ height: "20px" }}>
                  <div
                    className="progress-bar bg-danger"
                    style={{ width: `${seniorPercent}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* OPERASYONEL VERİLER */}
        <div className="col-md-6">
          <div
            className="card border-0 shadow-sm h-100"
            style={{ borderRadius: "15px" }}
          >
            <div className="card-header bg-white border-0 pt-4 pb-0">
              <h5 className="fw-bold text-secondary">Operasyonel Veriler</h5>
            </div>
            <div className="card-body p-4 d-flex flex-column justify-content-center">
              <div className="d-flex align-items-center mb-4 p-3 bg-light rounded">
                <div className="display-6 me-4">📝</div>
                <div>
                  <h4 className="fw-bold text-dark mb-0">
                    {stats.totalPrescriptions}
                  </h4>
                  <span className="text-muted">Toplam Yazılan E-Reçete</span>
                </div>
              </div>

              <div className="d-flex align-items-center mb-4 p-3 bg-light rounded">
                <div className="display-6 me-4">🩺</div>
                <div>
                  <h4 className="fw-bold text-dark mb-0">
                    {stats.activeAppointments + stats.todayAppointments}
                  </h4>
                  <span className="text-muted">
                    Sistemdeki Toplam Randevu Hareketi
                  </span>
                </div>
              </div>

              <div className="d-flex align-items-center p-3 bg-light rounded">
                <div className="display-6 me-4">✅</div>
                <div>
                  <h4 className="fw-bold text-success mb-0">
                    Aktif ve Sorunsuz
                  </h4>
                  <span className="text-muted">Sistem Durumu</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
