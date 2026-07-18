import { useEffect, useState } from 'react';
import api from '../utils/api';
import Toast from '../components/Toast';

const ReportsPage = () => {
  const [report, setReport] = useState({ totalReservations: 0, totalRevenue: 0 });
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchReport = async () => {
    try {
      const { data } = await api.get('/reports/daily');
      setReport(data);
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Gagal memuat laporan', type: 'error' });
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Reports</h2>
          <p>Lihat ringkasan laporan harian Smart Parking.</p>
        </div>
      </div>

      <div className="grid-3">
        <div className="dashboard-card">
          <span>Total Reservasi</span>
          <strong>{report.totalReservations}</strong>
        </div>
        <div className="dashboard-card">
          <span>Total Pendapatan</span>
          <strong>Rp {report.totalRevenue.toLocaleString()}</strong>
        </div>
      </div>

      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
    </div>
  );
};

export default ReportsPage;
