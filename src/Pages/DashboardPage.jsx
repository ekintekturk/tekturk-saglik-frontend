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
          "/api/Dashboard/getstats",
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

  // Yaş oranlarını yüzdelik hesaplama (hasta yokken tüm barlar 0 kalmalı)
  const adultPatients =
    stats.totalPatients - stats.pediatricPatients - stats.seniorPatients;
  const pediatricPercent =
    Math.round((stats.pediatricPatients / stats.totalPatients) * 100) || 0;
  const seniorPercent =
    Math.round((stats.seniorPatients / stats.totalPatients) * 100) || 0;
  const adultPercent =
    stats.totalPatients > 0 ? 100 - pediatricPercent - seniorPercent : 0;

  return (
    <div className="container-fluid py-3">
      {/* ÜST İSTATİSTİK KARTLARI */}
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="card stat-card shadow-sm h-100">
            <div className="card-body p-4 d-flex align-items-center gap-3">
              <div className="icon-chip bg-primary bg-opacity-10 text-primary">
                <i className="bi bi-people-fill"></i>
              </div>
              <div>
                <div className="text-muted small fw-semibold">
                  Toplam Kayıtlı Hasta
                </div>
                <h2 className="fw-bold mb-0">{stats.totalPatients}</h2>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card stat-card shadow-sm h-100">
            <div className="card-body p-4 d-flex align-items-center gap-3">
              <div className="icon-chip bg-success bg-opacity-10 text-success">
                <i className="bi bi-activity"></i>
              </div>
              <div>
                <div className="text-muted small fw-semibold">
                  Bugünkü Poliklinik Yoğunluğu
                </div>
                <h2 className="fw-bold mb-0">{stats.todayAppointments}</h2>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card stat-card shadow-sm h-100">
            <div className="card-body p-4 d-flex align-items-center gap-3">
              <div className="icon-chip bg-warning bg-opacity-10 text-warning">
                <i className="bi bi-calendar2-week"></i>
              </div>
              <div>
                <div className="text-muted small fw-semibold">
                  Aktif Randevu Bekleyen
                </div>
                <h2 className="fw-bold mb-0">{stats.activeAppointments}</h2>
              </div>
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
                    {adultPatients} Kişi ({adultPercent}%)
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
                <div className="icon-chip bg-primary bg-opacity-10 text-primary me-3">
                  <i className="bi bi-file-earmark-medical"></i>
                </div>
                <div>
                  <h4 className="fw-bold text-dark mb-0">
                    {stats.totalPrescriptions}
                  </h4>
                  <span className="text-muted">Toplam Yazılan E-Reçete</span>
                </div>
              </div>

              <div className="d-flex align-items-center mb-4 p-3 bg-light rounded">
                <div className="icon-chip bg-info bg-opacity-10 text-info me-3">
                  <i className="bi bi-clipboard2-pulse"></i>
                </div>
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
                <div className="icon-chip bg-success bg-opacity-10 text-success me-3">
                  <i className="bi bi-shield-check"></i>
                </div>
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
